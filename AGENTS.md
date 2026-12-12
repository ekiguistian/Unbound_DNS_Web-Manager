# Repository Rules and Product Specifications

These instructions apply to every change in this repository. Preserve existing user data and custom Unbound directives unless a task explicitly authorizes a backup-first migration.

## System summary and supported runtime

Unbound DNS Web Manager is a single-administrator web console for monitoring and maintaining Unbound on Ubuntu Server 22.04 LTS or newer supported Ubuntu LTS releases. The production stack is Nginx, PHP 8.4 (CLI and FPM), MySQL 8, Python 3, Bash, systemd, Unbound, and UFW when enabled. PHP renders pages and JSON APIs; Python implements the privileged operation allowlist and host monitoring; MySQL stores account/settings, short live samples, and compact 30-day history. The browser uses vanilla JavaScript, locally bundled Tailwind CSS, Chart.js, and Font Awesome Free. There is no frontend runtime framework or CDN requirement.

## Directory map and important files

| Path | Responsibility |
|---|---|
| `public/index.php` | HTTP front controller, route aliases, and route-to-page mapping. |
| `public/login.php`, `public/forgot-password.php`, `public/logout.php` | Admin sign-in, OTP recovery, and CSRF-protected logout. |
| `public/pages/dashboard.php` | Live monitoring dashboard markup. |
| `public/admin/` | Authenticated pages for Unbound, DoT, configuration, history, blocklists, DNS tests, firewall, accounts, updates, cron, and Zabbix. |
| `public/api/action.php` | CSRF-protected mutation API and dispatch to approved helper operations. |
| `public/api/status.php`, `public/api/monitoring-history.php`, `public/api/stream.php` | Live metrics, bounded 30-day history, and authenticated process streaming APIs. |
| `public/assets/app.js`, `i18n.js`, `theme.js` | Vanilla JS interactions, charting, language switching, and theme preference. |
| `public/assets/utilities.css`, `app.css`, `chart.umd.js`, `fontawesome/` | Locally served Tailwind utility build, UI styles, Chart.js, and Font Awesome Free assets. Keep licenses in `public/assets/THIRD-PARTY.txt`. |
| `public/assets/img/` | Static user-provided logo source, cropped wordmark/icon, favicon sizes, Apple touch icon, and app icons. Logo assets are bundled in the app; do not add logo upload or logo settings flows. |
| `app/bootstrap.php` | Reads `/etc/unbound-web/.env`, sets Jakarta timezone, creates PDO/MySQL session, and applies web security headers. |
| `app/functions.php`, `monitoring.php`, `accounts.php`, `domains.php`, `filters.php`, `smtp.php` | Shared validation, statistics parsing, authentication/session, domain/filter processing, and SMTP/OTP logic. |
| `app/CommandRunner.php` | Array-argument process runner with timeouts; never pass untrusted shell strings. |
| `app/layout.php` | Shared dashboard layout, page helpers, navigation, and form helpers. |
| `app/service-editor.php`, `resolver-controls.php`, `unbound-network.php`, `encrypted-dns.php`, `zabbix-install.php`, `zabbix-metrics.php` | Reusable settings page logic included by route pages. |
| `bin/manage.py` | Root-owned privileged operation dispatcher installed as `/usr/local/sbin/unbound-web-manage`; validate each operation and its positional arguments here. |
| `bin/monitor.py`, `bin/worker.php` | Host/Unbound sampling and periodic database, retention, and Zabbix work. |
| `bin/blocklist-sync.php`, `bin/firewall.php`, `bin/icmp.php`, `bin/dnsperf-run.php` | Filter synchronization, UFW rules, ICMP rules, and bounded DNS benchmark. |
| `bin/update.py`, `bin/release-store.php`, `bin/record-config.php`, `bin/send-otp.py` | Update orchestration, release metadata, config snapshot persistence, and isolated SMTP delivery. |
| `bin/seed-*.php`, `src/dnsperf-domains.txt` | Idempotent initial data seeds and DNS benchmark domains; invoked by the installer or DNS test flow. |
| `database/schema.sql` | MySQL tables and indexes. Installer migration logic in `install.sh` upgrades existing installs. |
| `install.sh`, `update.sh` | Dependency checks, install/update orchestration, service and system configuration, backup/rollback. `update.sh` delegates to `install.sh --update`. |
| `unbound.conf.example`, `docs/`, `README.md` | Base Unbound reference and operator/developer documentation. The example is not a safe blind replacement for an existing host config. |
| `tests/` | PHP account, filter, monitoring, and UFW baseline tests plus Python Unbound network-config tests. |

## Request flow, data, and access control

Nginx serves local assets and directs application requests to `public/index.php`. The front controller maps fixed URL paths to PHP pages or APIs; do not include a path derived from user input. Admin pages and APIs call `require_admin()`, which checks the session's database-backed `session_version` and enforces the initial password-change gate. Mutating form/API requests must verify the session CSRF token. The only admin identity is `admin`; profile password changes rotate `session_version` and do not request the previous password.

Use PDO prepared statements for all values. The bootstrap connection sets the MySQL session timezone to `+07:00` because `DATETIME`, `NOW()`, `FROM_UNIXTIME()`, and retention queries must align with the Asia/Jakarta application clock even when host MySQL defaults to UTC. JSON APIs use `json_response()` with consistent `{ok, message, ...}` responses and correct HTTP status codes. Render user-controlled text with `e()` or `textContent`; do not build HTML from input.

Web PHP invokes only fixed, named operations through sudo and `CommandRunner`; the root-owned dispatcher in `bin/manage.py` validates each operation. Configuration changes must stage a backup, validate with `unbound-checkconf`, apply atomically, reload/restart only after validation, and restore on failure. Scheduled worker and filter jobs are installed by `install.sh` using systemd/cron; confirm service/timer/job references before changing their entrypoints. The browser's monitoring APIs are read-only; mutations use the CSRF-protected action endpoint. `bin/update.py` verifies the fixed `main` branch commit and schedules `update.sh` through systemd.

## Code style and response/UI conventions

- Use strict types for new PHP files, descriptive function names, early input validation, parameterized SQL, and narrowly caught exceptions. Log internal diagnostics server-side; return safe, actionable errors without stack traces or secrets.
- Use Python standard library where practical, typed/structured argument validation at privileged boundaries, and JSON only for machine-readable output. Use Bash `set -Eeuo pipefail`, quote expansions, and fail with a stage-specific message.
- Keep API request field names aligned with `public/assets/app.js` and validate on the server even if browser validation exists.
- Build UI from shared `app/layout.php`; preserve keyboard access, visible focus, semantic labels, responsive layouts, loading/error/empty states, and English-default/Indonesian translations. Do not add duplicated event listeners or attach privileged behavior to inline HTML handlers.
- Keep JavaScript output in `textContent`; use Chart.js local bundle and bound monitoring responses. Never introduce remote fonts, CDN libraries, or DOH controls.
- CLI output uses the macOS-terminal-inspired style below; machine-readable JSON stays plain and stable.

## Local verification commands

Run from the repository root. PHP syntax checks on Windows are useful for language errors, but service and integration behavior must be verified on supported Ubuntu before claiming production health.

```powershell
Get-ChildItem app,bin,public,tests -Recurse -Filter *.php | ForEach-Object { php -l $_.FullName }
php tests/accounts.php
php tests/filters.php
php tests/monitoring.php
php tests/firewall.php
node --check public/assets/app.js
node --check public/assets/i18n.js
python -m py_compile bin/manage.py bin/monitor.py bin/update.py bin/send-otp.py bin/zabbix-metrics.py
```

On Ubuntu/WSL, also run:

```bash
bash -n install.sh update.sh
python3 tests/unbound-network.py
```

The Python network tests need Linux modules such as `fcntl`, so run them on Ubuntu/WSL rather than native Windows Python. PHP unit tests use SQLite locally; set `PANEL_TEST_DSN` to exercise the MySQL-specific account schema and locking SQL. For a real host, additionally run `sudo unbound-checkconf /etc/unbound/unbound.conf`, inspect systemd services/journal, and verify HTTP/API, firewall, DNSSEC, and DNS resolution from a client. Do not treat syntax checks as production integration tests.

## AI agent requirements

- Do not damage stable behavior or change the running architecture without a request. Preserve unrelated workspace changes.
- Keep SQL parameterized, escape rendered output against XSS, validate request input at privileged boundaries, and enforce CSRF/session authorization for protected actions.
- Remove only code proven unused after checking static and dynamic routes, cron/systemd references, helper dispatch, templates, and event registrations. If a reference is uncertain, retain it and document the uncertainty.
- Run the applicable syntax checks and existing tests after each code change; report verification limits accurately.
- Never inspect or modify a real `/etc/unbound-web/.env`, real credentials, keys, or dependency folders (`vendor/`, `node_modules/`, `.venv/`, or `.git/`). Do not expose secrets in output.

## Product and supported platform

- This project is the Unbound DNS Web Manager for Ubuntu Server 22.04 LTS or newer Ubuntu LTS releases supported by the installer, using systemd, Nginx, MySQL, PHP 8.4, Python 3, and Unbound.
- Use PHP for the web application and database-backed workflows, Python for privileged system integration and monitoring helpers, Bash for installation/update orchestration, and vanilla JavaScript for browser interactions.
- Keep the existing blocklist and whitelist behavior and data model compatible. Fix parsing, synchronization, and rollback bugs without discarding configured sources or exceptions.
- Add or update the relevant documentation under `docs/` and the project README when a feature, operation, setting, or deployment behavior changes.

## UI and language

- The default user-interface language is English. Indonesian is the second supported language and must be selectable from the shared interface. Keep locale changes consistent across pages, validation messages, empty states, notifications, and client-side interactions.
- Follow a responsive TailAdmin-style admin dashboard: grouped sidebar, compact top bar, cards, clear status labels, accessible forms, and usable mobile navigation. Use the local Tailwind build in `public/assets/utilities.css`; do not add a CSS framework runtime.
- Use the static brand files in `public/assets/img/` for sidebar, mobile header, login/auth, and browser icons; preserve proportions with `object-fit: contain`, theme contrast, and shared cache-busted layout links. Do not create a logo upload feature.
- The admin sidebar collapses to an icon rail on desktop, remembers the user's preference locally, and becomes an accessible off-canvas drawer on tablet/mobile with Escape/backdrop/close controls and focus containment.
- Use vanilla JavaScript. Bundle Chart.js and Font Awesome Free locally. Do not use CDN assets, remote fonts, or runtime asset downloads.
- Monitoring charts must use Chart.js from `public/assets/chart.umd.js`. Live samples are collected every second and the live dashboard/API display no more than the latest 30 seconds.
- The **Last 30 Days** view retains and charts only CPU percentage, memory used, cumulative total replies, cumulative total queries, and average QPS. Store compact history persistently in MySQL once per minute and retain a rolling 30 days. A host shutdown pauses sampling; stored rows remain in MySQL and sampling resumes when the enabled monitoring service starts after boot. Keep API responses bounded and chart-friendly.
- Choose chart types by data: time-series lines for changing metrics; separate RX/TX axes for network interfaces; doughnut/pie charts for proportions and distributions; animated progress bars for CPU and memory. Include accessible labels, responsive sizing, useful empty states, and theme-aware colors.
- Last 30 Days chart X-axes must fit each metric's available samples instead of leaving an empty 30-day span. Use Asia/Jakarta day-of-month labels for multi-day ranges; for a one-day range, show 5-hour desktop or 12-hour mobile tick intervals. Show point markers when sample counts are low so newly collected data remains visible.

## Time and system services

- The host timezone and application timezone are `Asia/Jakarta` (WIB, UTC+7). Enable an available NTP daemon (`chrony` or `systemd-timesyncd`) and verify that its service is active. Do not require the clock to report synchronized immediately after enabling it. Display dates in the same timezone regardless of browser locale.
- Do not claim NTP is synchronized or a service is healthy based solely on a hard-coded UI label; report actual status where the page presents live health.

## DNS and configuration safety

- DNSSEC validation is strict and enabled by default on a fresh panel installation. Do not silently weaken DNSSEC.
- The default encrypted upstreams are Google Public DNS, Cloudflare, and OpenDNS using native Unbound DNS-over-TLS (DoT) on TCP port 853 with certificate-name verification.
- Do not implement upstream or downstream DNS-over-HTTPS (DoH). Unbound does not natively forward to DoH endpoints. Remove legacy panel DoH controls; migration that removes old DoH listener directives must make a protected backup, validate the result, and restore on failure.
- Use `unbound.conf.example` as the baseline reference. Before any automated change to a host config, create a protected backup, detect server interfaces and applicable addresses, validate with `unbound-checkconf`, and preserve valid custom directives and includes. Never replace a valid operator configuration with the example without explicit authorization.
- Config edits, service reloads, and automated repairs must be atomic or rollback-safe. Do not reload Unbound if validation fails. Keep secrets and private keys out of web roots and logs.
- Install Unbound and `unbound-anchor` automatically when missing. Ensure all declared runtime dependencies are installed by `install.sh` and repaired by `update.sh`.

## Accounts and security

- The sole administrator username is the literal `admin` and is not editable.
- Initial installation and account migrations must require a password change before normal panel use. Changing a password from an authenticated session must not ask for the old password. Preserve CSRF protection, session rotation, login throttling, and OTP recovery controls.
- Use least privilege for PHP, sudoers, systemd units, files, and database grants. Validate all user input before invoking privileged helpers. Avoid shell interpolation of untrusted input.
- When the panel's explicit UFW enable/apply action runs, do not detect listeners or block activation based on SSH process state. Add allow rules for incoming TCP 22, 443, 853 and TCP/UDP 53; set default incoming deny, outgoing allow, and routed deny; then enable UFW. Preserve unrelated existing rules. Do not automatically disable UFW if applying the baseline reports an error; return a clear error and retain state for diagnosis.
- Keep the dashboard menu icons local through Font Awesome Free, use icons that describe each destination, and keep **Last 30 Days** grouped under **Dashboard**. Verify icon font assets load from `public/assets/fontawesome/` and that both language directions cover static and dynamically inserted UI text/attributes.

## Installer and updater

- `install.sh` and `update.sh` must check prerequisites, refresh package indexes, and install missing required packages without prompting in unattended execution. Manual `update.sh` fetches and verifies the latest fixed `main` checkout before repair. Running `install.sh` on an existing panel must enter backup-first repair mode, preserve its database/account/configuration, and roll back on failure; do not silently factory-reset operator data.
- Before an update changes app files, database schema, Unbound configuration, firewall, or system configuration, create a protected backup. If update/migration/health checks fail, attempt rollback of application, database, configuration, and service state; retain backups for diagnosis and report rollback failures clearly.
- Keep update operations idempotent. Do not use blanket destructive cleanup or system-wide package upgrades that cannot be rolled back as part of this updater.
- Validate installer shell syntax and application syntax after changes. Never claim production health checks passed unless run against the target Ubuntu services.

## CLI presentation

- Standardize installer, updater, and supported maintenance CLI output with a clean macOS-terminal-inspired style: concise section headings, clear progress, aligned status labels, green success, amber warnings, red errors, and restrained symbols.
- Detect TTY and `NO_COLOR`; provide plain ASCII/no-color output for logs, automation, and unsupported terminals. Do not make colors or Unicode symbols part of machine-readable JSON/API output.
- Keep errors actionable and include the failed stage/operation. Avoid dumping secrets, full environment files, private keys, or unbounded logs.

## Change and verification discipline

- Preserve unrelated workspace changes. Inspect `git status` before edits and before completion; never discard user changes.
- Add focused tests for behavior changes when a suitable test seam exists. At minimum run syntax checks and existing relevant tests; distinguish Windows/WSL checks from real Ubuntu service verification.
- Keep external dependencies local when the product requires offline assets. Record licenses and attribution in `public/assets/THIRD-PARTY.txt`.
- Do not commit, push, deploy, enable UFW, or modify a live DNS resolver as part of local implementation unless the user explicitly asks for that operation.
