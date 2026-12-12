#!/usr/bin/env bash
set -Eeuo pipefail
export DEBIAN_FRONTEND=noninteractive
export NEEDRESTART_MODE=a
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

cli_color=0
if [[ -t 1 && -z ${NO_COLOR:-} && ${TERM:-dumb} != dumb ]]; then cli_color=1; fi
cli_mark() { if ((cli_color)); then printf '\033[%sm%s\033[0m' "$1" "$2"; else printf '%s' "$3"; fi; }
cli_error() { printf '%s %s\n' "$(cli_mark '1;31' '✗' 'ERROR')" "$*" >&2; }
cli_success() { printf '%s %s\n' "$(cli_mark '1;32' '✓' 'OK')" "$*"; }
die() { cli_error "$*"; exit 1; }
stage='Initial checks'
step() {
    stage=$1
    printf '\n%s %s\n' "$(cli_mark '1;36' '╭─' '---')" "$stage"
}
trap 'code=$?; cli_error "Installer failed during: $stage (line $LINENO, exit $code). Review the preceding output."; exit "$code"' ERR
[[ $EUID = 0 ]] || die 'Jalankan lewat sudo bash install.sh.'
source /etc/os-release
[[ ${ID:-} = ubuntu ]] || die 'Installer membutuhkan Ubuntu Server. Ubuntu 22.04 LTS didukung.'
[[ -d /run/systemd/system ]] || die 'Systemd belum aktif. Jalankan pada Ubuntu Server atau aktifkan systemd di WSL terlebih dahulu.'
src=$(cd -- "$(dirname -- "$0")" && pwd -P)
dest=/opt/www/unbound-web
conf=/etc/unbound-web
mode=${1:-install}
fresh_panel_install=0
[[ $# = 0 || ( $# = 1 && $mode = --update ) ]] || die 'Gunakan install.sh untuk pemasangan atau update.sh untuk pembaruan.'
if [[ $mode = install && -e $conf/.env && ! -s $conf/.env ]]; then
    die "$conf/.env ada tetapi kosong. Pulihkan file konfigurasi dari backup sebelum menjalankan installer."
fi
if [[ $mode = install && -s $conf/.env ]]; then
    mode=--update
    step 'Existing installation detected; using backup-first repair mode'
fi
if [[ $mode = install && ( -d $dest/app || -f $conf/installed-commit ) ]]; then
    die 'File aplikasi lama ditemukan tanpa konfigurasi runtime. Pulihkan /etc/unbound-web/.env dari backup; installer berhenti agar tidak memutus database lama.'
fi
if [[ $mode = --update && ! -s $conf/.env ]]; then
    die 'Panel belum terpasang. Jalankan sudo bash install.sh untuk pemasangan awal.'
fi
[[ $src != "$dest" ]] || die 'Jalankan installer dari checkout proyek.'
for path in /opt /opt/www "$dest"; do
    [[ ! -L $path ]] || die "Direktori aplikasi tidak boleh berupa symlink: $path"
    if [[ -e $path ]]; then
        [[ -d $path && $(stat -c %u "$path") = 0 ]] || die "Direktori aplikasi harus berupa direktori milik root: $path"
        path_mode=$(stat -c %a "$path")
        (( (8#$path_mode & 0022) == 0 )) || die "Direktori aplikasi tidak boleh dapat ditulis grup/publik: $path"
    fi
done
for folder in app bin database public src share; do
    [[ ! -L $dest/$folder ]] || die "Folder aplikasi tidak boleh berupa symlink: $dest/$folder"
done
required_files=(
    app/bootstrap.php app/CommandRunner.php app/functions.php app/monitoring.php app/domains.php app/accounts.php app/filters.php app/smtp.php app/layout.php
    app/service-editor.php app/resolver-controls.php app/unbound-network.php app/encrypted-dns.php app/zabbix-install.php app/zabbix-metrics.php
    bin/manage.py bin/monitor.py bin/worker.php bin/firewall.php bin/icmp.php bin/blocklist-sync.php bin/dnsperf-run.php
    bin/seed-domains.php bin/seed-filters.php bin/seed-account.php bin/send-otp.py bin/record-config.php bin/release-store.php
    bin/update.py bin/zabbix-metrics.py database/schema.sql unbound.conf.example update.sh src/dnsperf-domains.txt
    public/index.php public/login.php public/logout.php public/forgot-password.php public/pages/dashboard.php
    public/admin/index.php public/admin/unbound.php public/admin/unbound-config.php public/admin/unbound-dot.php
    public/admin/unbound-log.php public/admin/blocklists.php public/admin/cron.php public/admin/dnsperf.php
    public/admin/domains.php public/admin/last-30-days.php public/admin/firewall.php public/admin/account.php
    public/admin/update.php public/admin/zabbix.php public/api/action.php public/api/status.php public/api/stream.php
    public/api/monitoring-history.php public/assets/app.css public/assets/app.js public/assets/theme.js public/assets/i18n.js
    public/assets/utilities.css public/assets/chart.umd.js public/assets/THIRD-PARTY.txt
    public/assets/img/logo-source.png public/assets/img/logo-wordmark.png public/assets/img/logo-icon.png
    public/assets/img/favicon-16.png public/assets/img/favicon-32.png public/assets/img/favicon-64.png
    public/assets/img/apple-touch-icon.png public/assets/img/app-icon-192.png public/assets/img/app-icon-512.png
    public/assets/fontawesome/LICENSE.txt public/assets/fontawesome/css/solid.min.css
    public/assets/fontawesome/webfonts/fa-solid-900.woff2
)
for file in "${required_files[@]}"; do
    [[ -f $src/$file ]] || die "Source proyek tidak lengkap. File $file tidak ditemukan. Clone repositori sebelum menjalankan installer."
done
exec 9>/run/unbound-web-install.lock
flock -n 9 || die 'Installer lain sedang berjalan.'
tmp=$(mktemp -d)
update_backup_dir=''
update_database=''
update_backup_ready=0
finish_install() {
    local result=$?
    if [[ $mode = --update && $update_backup_ready = 1 && $result != 0 ]]; then
        local rollback_failed=0
        printf 'Pembaruan gagal; memulihkan aplikasi, konfigurasi, dan database dari %s\n' "$update_backup_dir" >&2
        if [[ -f $update_backup_dir/application.tar ]]; then
            # rsync --delete may have added files that did not exist in the snapshot.
            # Clear only the fixed application directories captured above, then restore them.
            for folder in app bin database public src share; do
                if ! rm -rf -- "$dest/$folder"; then
                    printf 'ERROR Rollback gagal menghapus %s/%s\n' "$dest" "$folder" >&2
                    rollback_failed=1
                fi
            done
            if ! tar -xpf "$update_backup_dir/application.tar" -C /; then
                printf 'ERROR Rollback gagal memulihkan application.tar\n' >&2
                rollback_failed=1
            fi
        fi
        if [[ -f $update_backup_dir/system-config.paths ]]; then
            for path in "${system_paths[@]}"; do
                [[ -n $path ]] || continue
                if ! grep -Fxq -- "$path" "$update_backup_dir/system-config.paths"; then
                    target=/$path
                    if [[ -L $target || -f $target ]]; then
                        if ! rm -f -- "$target"; then
                            printf 'ERROR Rollback gagal menghapus file baru %s\n' "$target" >&2
                            rollback_failed=1
                        fi
                    elif [[ -d $target ]]; then
                        rmdir -- "$target" 2>/dev/null || true
                    fi
                fi
            done
        fi
        if [[ -f $update_backup_dir/system-config.tar ]]; then
            if ! tar -xpf "$update_backup_dir/system-config.tar" -C /; then
                printf 'ERROR Rollback gagal memulihkan system-config.tar\n' >&2
                rollback_failed=1
            fi
        fi
        if [[ -n $update_database && -f $update_backup_dir/database.sql ]]; then
            if ! mysql --protocol=socket --user=root "$update_database" < "$update_backup_dir/database.sql"; then
                printf 'ERROR Rollback gagal memulihkan database %s\n' "$update_database" >&2
                rollback_failed=1
            fi
        fi
        if ! systemctl daemon-reload; then
            printf 'ERROR Rollback gagal memuat ulang konfigurasi systemd.\n' >&2
            rollback_failed=1
        fi
        for unit in mysql unbound php8.4-fpm nginx unbound-web-monitor; do
            if systemctl cat "$unit" >/dev/null 2>&1 && ! systemctl restart "$unit" >/dev/null 2>&1; then
                printf 'ERROR Rollback gagal memulai layanan %s.\n' "$unit" >&2
                rollback_failed=1
            fi
        done
        if ((rollback_failed)); then
            printf 'ERROR Rollback belum lengkap. Cadangan untuk pemulihan manual: %s\n' "$update_backup_dir" >&2
            result=1
        else
            printf 'Rollback aplikasi, konfigurasi, dan database selesai. Cadangan tersedia di %s\n' "$update_backup_dir" >&2
        fi
    fi
    [[ -z ${tmp:-} || ! -d $tmp ]] || rm -rf -- "$tmp"
    exit "$result"
}
trap finish_install EXIT

if [[ $mode = --update ]]; then
    backup_root=/var/backups/unbound-web/updates
    install -d -m 0700 "$backup_root"
    update_backup_dir="$backup_root/$(date +%Y%m%d-%H%M%S)-$$"
    install -d -m 0700 "$update_backup_dir"
    app_paths=()
    for path in opt/www/unbound-web/app opt/www/unbound-web/bin opt/www/unbound-web/database opt/www/unbound-web/public opt/www/unbound-web/src opt/www/unbound-web/share; do
        [[ -e /$path ]] && app_paths+=("$path")
    done
    if ((${#app_paths[@]})); then
        tar -cpf "$update_backup_dir/application.tar" --exclude='opt/www/unbound-web/.updates' -C / "${app_paths[@]}"
    else
        # A repair can recover a missing application tree; an empty archive still
        # lets rollback remove only files created by this attempted installation.
        tar -cf "$update_backup_dir/application.tar" --files-from /dev/null
    fi
    chmod 0600 "$update_backup_dir/application.tar"
    system_paths=(etc/unbound-web etc/unbound etc/cron.d/unbound-web etc/cron.d/unbound-web-filters
        usr/local/sbin/unbound-web-manage etc/nginx/sites-available/unbound-web etc/nginx/sites-enabled/unbound-web
        etc/php/8.4/fpm/pool.d/unbound-web.conf etc/php/8.4/fpm/service.d/unbound-web.conf
        etc/php/8.4/fpm/service.d etc/systemd/system/php8.4-fpm.service.d/unbound-web.conf
        etc/systemd/system/unbound-web-monitor.service etc/systemd/system/unbound-web-update.service
        etc/sudoers.d/unbound-web etc/ufw etc/localtime etc/timezone)
    present_paths=()
    for path in "${system_paths[@]}"; do [[ -e /$path || -L /$path ]] && present_paths+=("$path"); done
    printf '%s\n' "${present_paths[@]}" > "$update_backup_dir/system-config.paths"
    chmod 0600 "$update_backup_dir/system-config.paths"
    if ((${#present_paths[@]})); then
        tar -cpf "$update_backup_dir/system-config.tar" --exclude='etc/unbound/blocklist' -C / "${present_paths[@]}"
        chmod 0600 "$update_backup_dir/system-config.tar"
    fi
    update_backup_ready=1
fi

step "Preparing Ubuntu ${VERSION_ID:-} repositories"
apt=(apt-get -o DPkg::Lock::Timeout=180 -o Acquire::Retries=3)
"${apt[@]}" update
"${apt[@]}" install -y ca-certificates gnupg software-properties-common
add-apt-repository -y -n universe
"${apt[@]}" update
php_packages=(php8.4-fpm php8.4-cli php8.4-mysql)
has_candidate() {
    local candidate
    candidate=$(LC_ALL=C apt-cache policy "$1" | awk '/Candidate:/ {print $2; exit}')
    [[ -n $candidate && $candidate != '(none)' ]]
}
for package in "${php_packages[@]}"; do
    if ! has_candidate "$package"; then
        add-apt-repository -y -n ppa:ondrej/php
        "${apt[@]}" update
        break
    fi
done
for package in "${php_packages[@]}" dnsperf; do
    has_candidate "$package" || die "Paket $package belum tersedia. Periksa repository Ubuntu ${VERSION_CODENAME:-}, universe, dan PPA ondrej/php."
done
step 'Installing MySQL, PHP 8.4, Nginx, and panel dependencies'
"${apt[@]}" install -y mysql-server mysql-client nginx unbound unbound-anchor ufw "${php_packages[@]}" \
    openssl sudo cron curl rsync python3 dnsperf iproute2 git
php8.4 -r 'exit(PHP_VERSION_ID >= 80400 && extension_loaded("pdo_mysql") && extension_loaded("openssl") && in_array("argon2id", password_algos(), true) ? 0 : 1);' || die 'PHP 8.4 membutuhkan pdo_mysql, OpenSSL, dan Argon2id.'

step 'Setting Asia/Jakarta system time and enabling NTP'
timedatectl set-timezone Asia/Jakarta
if systemctl is-active --quiet chrony; then
    ntp_service=chrony
elif systemctl is-active --quiet systemd-timesyncd; then
    ntp_service=systemd-timesyncd
else
    ntp_service=chrony
    has_candidate "$ntp_service" || die 'Paket NTP chrony belum tersedia. Periksa repository Ubuntu.'
    "${apt[@]}" install -y "$ntp_service"
fi
if ! systemctl enable --now "$ntp_service" || ! systemctl is-active --quiet "$ntp_service"; then
    if [[ $ntp_service = chrony ]]; then
        die 'Layanan NTP chrony gagal diaktifkan. Periksa journalctl -u chrony -n 50.'
    fi
    ntp_service=chrony
    has_candidate "$ntp_service" || die 'Layanan timesyncd gagal dan paket fallback chrony tidak tersedia.'
    "${apt[@]}" install -y "$ntp_service"
    systemctl enable --now "$ntp_service" || die 'Layanan NTP chrony gagal diaktifkan. Periksa journalctl -u chrony -n 50.'
fi
[[ $(timedatectl show -p Timezone --value) = Asia/Jakarta ]] || die 'Timezone sistem gagal diatur ke Asia/Jakarta.'
systemctl is-active --quiet "$ntp_service" || die "Daemon NTP $ntp_service belum aktif. Periksa journalctl -u $ntp_service -n 50."
cli_success "Timezone Asia/Jakarta aktif; daemon NTP $ntp_service aktif. Sinkronisasi jam dapat memerlukan waktu."

host=${WEB_HOST:-}
if [[ -z $host && -s $conf/web-host ]]; then
    host=$(cat "$conf/web-host")
fi
if [[ -z $host && -f /etc/nginx/sites-available/unbound-web ]]; then
    host=$(awk '$1 == "server_name" {gsub(/;/, "", $2); if ($2 != "_") print $2; exit}' /etc/nginx/sites-available/unbound-web)
fi
if [[ -z $host ]]; then
    host=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for (i=1; i<NF; i++) if ($i=="src") {print $(i+1); exit}}') || host=''
fi
if [[ -z $host ]]; then
    host=$(ip -4 -o addr show scope global | awk 'NR==1 {split($4,address,"/"); print address[1]}')
fi
san=$(python3 - "$host" <<'PY'
import ipaddress, re, sys
host = sys.argv[1]
try:
    ipaddress.IPv4Address(host)
    print('IP')
except ValueError:
    if len(host) > 253 or not re.fullmatch(r'[A-Za-z0-9.-]+', host) or all(c in '0123456789.' for c in host):
        sys.exit('Atur WEB_HOST ke alamat IPv4 atau nama DNS yang valid.')
    if any(not re.fullmatch(r'[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?', label) for label in host.split('.')):
        sys.exit('Nama DNS WEB_HOST tidak valid.')
    print('DNS')
PY
)

step 'Checking local MySQL access'
systemctl enable --now mysql
mysql=(mysql --protocol=socket --user=root --connect-timeout=10)
"${mysql[@]}" -N -B -e 'SELECT VERSION()' || die 'Login root MySQL gagal. Jika memakai password root, siapkan /root/.my.cnf dengan bagian [client], user=root, dan password yang sesuai (chmod 600).'
"${mysql[@]}" -N -B -e "SHOW COLLATION LIKE 'utf8mb4_0900_ai_ci'" > "$tmp/collation"
[[ -s $tmp/collation ]] || die 'Schema panel membutuhkan MySQL 8.0 atau lebih baru.'

if [[ ! -e $conf/.env ]]; then
    fresh_panel_install=1
    step 'Menyiapkan email pemulihan akun'
    recovery_email=${RECOVERY_EMAIL:-}
    valid_email() {
        printf '%s' "$recovery_email" | php8.4 -r 'require $argv[1]; exit(valid_recovery_email(stream_get_contents(STDIN)) ? 0 : 1);' "$src/app/accounts.php"
    }
    until valid_email; do
        if [[ ! -t 0 || -n ${RECOVERY_EMAIL:-} ]]; then
            die 'Isi RECOVERY_EMAIL dengan alamat yang valid atau jalankan installer dari terminal interaktif.'
        fi
        if [[ -n $recovery_email ]]; then echo 'Alamat email tidak valid.' >&2; fi
        read -r -p 'Email pemulihan akun panel: ' recovery_email || die 'Email pemulihan diperlukan untuk pemasangan awal.'
    done
fi

step 'Installing application files and preparing service accounts'
id unbound-web >/dev/null 2>&1 || useradd --system --user-group --home-dir /nonexistent --shell /usr/sbin/nologin unbound-web
install -d -m 0750 -o root -g unbound-web "$conf"
install -d -m 0750 -o unbound-web -g unbound-web /var/lib/unbound-web
install -d -m 0750 -o root -g unbound-web /var/lib/unbound-web-filters
if [[ -d /etc/unbound && ! -L /etc/unbound/blocklist ]]; then
    if [[ ! -d /etc/unbound/blocklist ]]; then install -d -m 0755 /etc/unbound/blocklist; fi
    printf '# Filter Unbound Web Manager belum aktif.\n' > "$tmp/empty-filter"
    for list in blocklist whitelist; do
        filter_file=/etc/unbound/blocklist/$list.conf
        if [[ ! -e $filter_file && ! -L $filter_file ]]; then
            install -m 0644 "$tmp/empty-filter" "$filter_file"
        fi
    done
fi
install -d -m 0700 -o unbound-web -g unbound-web /var/lib/php/unbound-web-sessions
install -d -m 0755 "$dest"
for folder in app bin database public src; do
    install -d -m 0755 "$dest/$folder"
    rsync -rptgo --delete --chown=root:root --chmod=D755,F644 "$src/$folder/" "$dest/$folder/"
done
install -d -m 0755 "$dest/share"
install -m 0644 -o root -g root "$src/unbound.conf.example" "$dest/share/unbound.conf.example"
install -m 0755 -o root -g root "$src/bin/manage.py" /usr/local/sbin/unbound-web-manage
cat > "$tmp/sudoers" <<'SUDOERS'
unbound-web ALL=(root) NOPASSWD: /usr/local/sbin/unbound-web-manage
Cmnd_Alias UNBOUND_WEB_METRICS = /usr/local/sbin/unbound-web-manage stats, /usr/local/sbin/unbound-web-manage stats-live, /usr/local/sbin/unbound-web-manage service-status
Defaults!UNBOUND_WEB_METRICS !log_allowed, !pam_session
SUDOERS
visudo -cf "$tmp/sudoers"
install -m 0440 "$tmp/sudoers" /etc/sudoers.d/unbound-web

if [[ ! -e $conf/.env ]]; then
    python3 - > "$tmp/env" <<'PY'
import secrets, string
chars = [secrets.choice(string.ascii_uppercase), secrets.choice("!@%+_:.-")]
chars.extend(secrets.choice(string.ascii_lowercase) for _ in range(6))
secrets.SystemRandom().shuffle(chars)
print("DB_HOST=127.0.0.1\nDB_NAME=unbound_web\nDB_USER=unbound_web_" + secrets.token_hex(4))
print("DB_PASS=" + secrets.token_hex(24))
print("ADMIN_USER=admin\nADMIN_PASS=" + "".join(chars))
PY
    printf 'ADMIN_RECOVERY_EMAIL=%s\n' "$recovery_email" >> "$tmp/env"
    install -m 0640 -o root -g unbound-web "$tmp/env" "$conf/.env"
fi
chown root:unbound-web "$conf/.env"
chmod 0640 "$conf/.env"
if [[ ! -e $conf/account.key ]]; then
    openssl rand -hex 32 > "$tmp/account-key"
    install -m 0640 -o root -g unbound-web "$tmp/account-key" "$conf/account.key"
fi
chown root:unbound-web "$conf/account.key"
chmod 0640 "$conf/account.key"
step 'Preparing database and applying migrations'
# Read values with the same parser as the runtime. Never source .env as shell code.
php8.4 -r 'require $argv[1]; foreach (["DB_NAME","DB_USER","DB_HOST","DB_PASS"] as $key) {
    $v = app_env($key); if ($v === "" || strpbrk($v, "\r\n") !== false) exit(1); echo $v, "\n";
}' "$dest/app/bootstrap.php" > "$tmp/settings"
mapfile -t settings < "$tmp/settings"
[[ ${#settings[@]} = 4 ]] || die 'File .env tidak memuat konfigurasi database yang diperlukan.'
db_name=${settings[0]}
db_user=${settings[1]}
db_host=${settings[2]}
db_pass=${settings[3]}
[[ $db_name =~ ^[a-zA-Z0-9_]{1,64}$ && $db_user =~ ^[a-zA-Z0-9_]{1,32}$ ]] || die 'Nama database atau pengguna tidak valid.'
case "${db_name,,}" in mysql|sys|information_schema|performance_schema) die 'Gunakan DB khusus panel.';; esac
[[ $db_host = 127.0.0.1 || $db_host = localhost ]] || die 'Installer ini memakai MySQL lokal.'
if [[ $mode = --update ]]; then
    step 'Mencadangkan database sebelum migrasi'
    mysqldump --protocol=socket --user=root --single-transaction --routines --triggers --events "$db_name" > "$update_backup_dir/database.sql"
    chmod 0600 "$update_backup_dir/database.sql"
    update_database=$db_name
fi
# The identifier alphabet is restricted above. Quote password literals with backslash escaping disabled.
sql_pass=${db_pass//\'/\'\'}
"${mysql[@]}" <<SQL
SET SESSION sql_mode='NO_BACKSLASH_ESCAPES';
CREATE DATABASE IF NOT EXISTS \`$db_name\` CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS '$db_user'@'$db_host' IDENTIFIED BY '$sql_pass';
GRANT SELECT,INSERT,UPDATE,DELETE ON \`$db_name\`.* TO '$db_user'@'$db_host';
SQL
"${mysql[@]}" "$db_name" < "$dest/database/schema.sql"
account_password_flag=$("${mysql[@]}" -N -B "$db_name" -e "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='panel_account' AND column_name='must_change_password'")
if [[ $account_password_flag = 0 ]]; then
    "${mysql[@]}" "$db_name" -e 'ALTER TABLE panel_account ADD COLUMN must_change_password BOOLEAN NOT NULL DEFAULT 1 AFTER password_hash'
fi
# Keep the sole administrator identity stable and require existing installations to rotate credentials once.
"${mysql[@]}" "$db_name" -e "UPDATE panel_account SET username='admin', must_change_password=1 WHERE id=1 AND username<>'admin'"
# Older deployments may predate individual Linux metrics.
while IFS='|' read -r column definition; do
    exists=$("${mysql[@]}" -N -B "$db_name" -e "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='metrics' AND column_name='$column'")
    if [[ $exists = 0 ]]; then
        "${mysql[@]}" "$db_name" -e "ALTER TABLE metrics ADD COLUMN $column $definition"
    fi
done <<'COLUMNS'
query_types_json|LONGTEXT NULL
response_codes_json|LONGTEXT NULL
recursion_avg_ms|DECIMAL(14,4) NOT NULL DEFAULT 0
cpu_percent|DECIMAL(7,3) NOT NULL DEFAULT 0
load_1m|DECIMAL(9,3) NOT NULL DEFAULT 0
load_5m|DECIMAL(9,3) NOT NULL DEFAULT 0
load_15m|DECIMAL(9,3) NOT NULL DEFAULT 0
memory_used_mb|BIGINT UNSIGNED NOT NULL DEFAULT 0
memory_total_mb|BIGINT UNSIGNED NOT NULL DEFAULT 0
disk_used_gb|DECIMAL(12,3) NOT NULL DEFAULT 0
disk_total_gb|DECIMAL(12,3) NOT NULL DEFAULT 0
uptime_seconds|BIGINT UNSIGNED NOT NULL DEFAULT 0
sample_json|JSON NULL
COLUMNS
settings_size=$("${mysql[@]}" -N -B "$db_name" -e "SELECT character_maximum_length FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='app_settings' AND column_name='setting_value'")
if [[ $settings_size -lt 2048 ]]; then
    "${mysql[@]}" "$db_name" -e 'ALTER TABLE app_settings MODIFY setting_value VARCHAR(2048) NOT NULL'
fi
history_initialized=$("${mysql[@]}" -N -B "$db_name" -e 'SELECT EXISTS(SELECT 1 FROM monitoring_history)')
if [[ $history_initialized = 0 ]]; then
    # Preserve recent historical samples on upgrades without repeatedly scanning them.
    "${mysql[@]}" "$db_name" <<'SQL'
INSERT IGNORE INTO monitoring_history (recorded_at,cpu_percent,memory_used_mb,total_replies,total_queries,avg_qps)
SELECT FROM_UNIXTIME(FLOOR(UNIX_TIMESTAMP(m.recorded_at)/60)*60),m.cpu_percent,m.memory_used_mb,
       m.total_replies,m.total_queries,m.qps
FROM metrics m
INNER JOIN (
    SELECT MAX(id) AS id FROM metrics
    WHERE recorded_at >= NOW() - INTERVAL 30 DAY
    GROUP BY FLOOR(UNIX_TIMESTAMP(recorded_at)/60)
) slots ON slots.id=m.id;
SQL
fi
runuser -u unbound-web -- php8.4 -r 'require $argv[1]; db()->query("SELECT id FROM metrics LIMIT 1");' "$dest/app/bootstrap.php"
runuser -u unbound-web -- php8.4 "$dest/bin/seed-account.php"
runuser -u unbound-web -- php8.4 "$dest/bin/seed-domains.php"
runuser -u unbound-web -- php8.4 "$dest/bin/seed-filters.php"
/usr/local/sbin/unbound-web-manage encrypted-dns-remove-doh

step 'Configuring PHP-FPM and scheduled tasks'
pool=/etc/php/8.4/fpm/pool.d/unbound-web.conf
if [[ -f $pool ]]; then cp -p "$pool" "$tmp/previous-pool"; fi
cat > "$tmp/pool" <<'POOL'
[unbound-web]
user = unbound-web
group = unbound-web
listen = /run/php/unbound-web.sock
listen.owner = www-data
listen.group = www-data
listen.mode = 0660
php_admin_value[session.save_path] = /var/lib/php/unbound-web-sessions
pm = ondemand
pm.max_children = 8
pm.process_idle_timeout = 30s
POOL
install -m 0644 "$tmp/pool" "$pool"
if ! php-fpm8.4 -t; then
    if [[ -f $tmp/previous-pool ]]; then cp -p "$tmp/previous-pool" "$pool"; else unlink "$pool"; fi
    die 'Konfigurasi PHP-FPM ditolak. Periksa error php-fpm8.4 di atas.'
fi
# sudo helpers inherit the FPM mount namespace. Keep ProtectSystem=full and allow
# only the configuration directories managed by the panel to be writable by root.
install -d -m 0755 /etc/systemd/system/php8.4-fpm.service.d
cat > "$tmp/fpm-access" <<'UNIT'
[Service]
ReadWritePaths=-/etc/unbound -/etc/cron.d -/etc/zabbix
UNIT
install -m 0644 "$tmp/fpm-access" /etc/systemd/system/php8.4-fpm.service.d/unbound-web.conf
systemctl daemon-reload
systemctl enable --now php8.4-fpm cron
# A reload does not recreate the service's filesystem namespace.
systemctl restart php8.4-fpm
for attempt in {1..20}; do
    [[ ! -S /run/php/unbound-web.sock ]] || break
    sleep 1
done
[[ -S /run/php/unbound-web.sock ]] || die 'Socket PHP-FPM belum tersedia. Cek journalctl -u php8.4-fpm -n 50.'
# Transfer existing worker samples from older deployments.
for file in worker.lock cpu.sample system-status.json; do
    path="/var/lib/unbound-web/$file"
    if [[ -f $path && ! -L $path ]]; then chown -h unbound-web:unbound-web "$path"; fi
done
if [[ -f /etc/cron.d/unbound-web ]]; then unlink /etc/cron.d/unbound-web; fi
cat > "$tmp/monitor-unit" <<'UNIT'
[Unit]
Description=Unbound Web Manager live monitoring (1 second)
After=network.target mysql.service unbound.service

[Service]
Type=simple
User=unbound-web
Group=unbound-web
ExecStart=/usr/bin/python3 -I /opt/www/unbound-web/bin/monitor.py
Restart=always
RestartSec=1
KillMode=control-group
TimeoutStopSec=25
ProtectSystem=full
ProtectHome=true
PrivateTmp=true
UMask=0027

[Install]
WantedBy=multi-user.target
UNIT
install -m 0644 "$tmp/monitor-unit" /etc/systemd/system/unbound-web-monitor.service
cat > "$tmp/update-unit" <<'UNIT'
[Unit]
Description=Update Unbound Web Manager from GitHub main
After=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/bin/python3 -I /opt/www/unbound-web/bin/update.py install
TimeoutStartSec=33min
UMask=0077
UNIT
install -m 0644 "$tmp/update-unit" /etc/systemd/system/unbound-web-update.service
systemctl daemon-reload
systemctl enable unbound-web-monitor
systemctl restart unbound-web-monitor

step "Configuring HTTPS for $host"
install -d -m 0700 "$conf/tls"
cert="$conf/tls/panel.crt"
key="$conf/tls/panel.key"
verify=(-verify_hostname "$host")
[[ $san != IP ]] || verify=(-verify_ip "$host")
if [[ ! -s $cert || ! -s $key ]] || ! openssl verify -CAfile "$cert" "${verify[@]}" "$cert" >/dev/null 2>&1; then
    openssl req -x509 -newkey rsa:3072 -nodes -days 365 -subj "/CN=$host" \
        -addext "subjectAltName=$san:$host" -keyout "$tmp/key" -out "$tmp/crt"
    install -m 0600 "$tmp/key" "$key"
    install -m 0644 "$tmp/crt" "$cert"
fi
site=/etc/nginx/sites-available/unbound-web
link=/etc/nginx/sites-enabled/unbound-web
[[ ! -d $link ]] || die "$link berupa direktori. Nginx membutuhkan file konfigurasi atau symlink."
if [[ -e $link || -L $link ]]; then cp -a "$link" "$tmp/previous-link"; fi
if [[ -f $site ]]; then cp -p "$site" "$tmp/previous-site"; fi
cat > "$tmp/site" <<NGINX
server {
    listen 443 ssl;
    server_name $host;
    ssl_certificate $cert;
    ssl_certificate_key $key;
    root $dest/public;
    client_max_body_size 2m;

    location ^~ /assets/ { try_files \$uri =404; }
    location ~ /\. { deny all; }
    location / {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $dest/public/index.php;
        fastcgi_param HTTPS \$https if_not_empty;
        fastcgi_read_timeout 1250s;
        fastcgi_buffering off;
        fastcgi_pass unix:/run/php/unbound-web.sock;
    }
}
NGINX
install -m 0644 "$tmp/site" "$site"
ln -sfn "$site" "$link"
if ! nginx -t; then
    unlink "$link"
    if [[ -e $tmp/previous-link || -L $tmp/previous-link ]]; then cp -a "$tmp/previous-link" "$link"; fi
    if [[ -f $tmp/previous-site ]]; then cp -p "$tmp/previous-site" "$site"; else unlink "$site"; fi
    die 'Konfigurasi Nginx ditolak.'
fi
systemctl enable --now nginx
systemctl reload nginx
systemctl enable --now unbound
if [[ $fresh_panel_install = 1 ]]; then
    step 'Enabling strict DNSSEC validation for the first installation'
    /usr/local/sbin/unbound-web-manage dnssec-anchor
    /usr/local/sbin/unbound-web-manage dnssec-enable
fi
for unit in mysql php8.4-fpm nginx cron unbound unbound-web-monitor; do
    systemctl is-active --quiet "$unit" || die "Layanan $unit belum aktif. Cek journalctl -u $unit -n 50."
done
step 'Verifying HTTPS and the sign-in page'
curl --fail --silent --show-error --retry 5 --retry-connrefused --connect-timeout 5 --max-time 30 --cacert "$cert" \
    --noproxy '*' --resolve "$host:443:127.0.0.1" "https://$host/login" -o "$tmp/login"
grep -q 'name="password"' "$tmp/login" || die 'Halaman login panel belum dapat diverifikasi.'
printf '%s\n' "$host" > "$tmp/web-host"
install -m 0640 -o root -g unbound-web "$tmp/web-host" "$conf/web-host"
if [[ -d $src/.git ]] && revision=$(git -c "safe.directory=$src" -C "$src" rev-parse --verify HEAD) && git -c "safe.directory=$src" -C "$src" diff-index --quiet HEAD --; then
    printf '%s\n' "$revision" > "$tmp/installed-commit"
    install -m 0640 -o root -g unbound-web "$tmp/installed-commit" "$conf/installed-commit"
    if version=$(/usr/bin/python3 -I "$src/bin/update.py" version "$src" "$revision" 2>/dev/null); then
        runuser -u unbound-web -- php8.4 "$dest/bin/release-store.php" record-install "$revision" "$version"
        printf '{"commit":"%s","version":"%s"}\n' "$revision" "$version" > "$tmp/installed-release"
        install -m 0640 -o root -g unbound-web "$tmp/installed-release" "$conf/installed-release.json"
    else
        runuser -u unbound-web -- php8.4 "$dest/bin/release-store.php" forget-installed
    fi
else
    runuser -u unbound-web -- php8.4 "$dest/bin/release-store.php" forget-installed
    if [[ -f $conf/installed-commit ]]; then unlink "$conf/installed-commit"; fi
fi
if [[ $mode = install && ${UNBOUND_WEB_QUIET_CREDENTIALS:-0} != 1 ]] && grep -q '^ADMIN_RECOVERY_EMAIL=' "$conf/.env"; then
    php8.4 -r 'require $argv[1]; printf("\nURL       https://%s/\nUsername  %s\nPassword  %s\n", $argv[2], app_env("ADMIN_USER"), app_env("ADMIN_PASS"));' "$dest/app/bootstrap.php" "$host"
else
    printf '\nPanel siap di https://%s/\n' "$host"
fi
if grep -Eq '^[[:space:]]*ADMIN_(USER|PASS|RECOVERY_EMAIL)[[:space:]]*=' "$conf/.env"; then
    awk '!/^[[:space:]]*ADMIN_(USER|PASS|RECOVERY_EMAIL)[[:space:]]*=/' "$conf/.env" > "$tmp/runtime-env"
    env_stage=$(mktemp "$conf/.env.XXXXXXXX")
    install -m 0640 -o root -g unbound-web "$tmp/runtime-env" "$env_stage"
    mv -fT -- "$env_stage" "$conf/.env"
fi
cli_success 'Installation and service verification completed.'

# System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource
