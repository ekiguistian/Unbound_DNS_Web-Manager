<?php
declare(strict_types=1);
require_once __DIR__ . '/../../app/layout.php';
require_once __DIR__ . '/../../app/smtp.php';
require_admin();

$error = '';
$mustChangePassword = account_must_change_password();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = form_string($_POST, 'action');
    try {
        if (!hash_equals(csrf_token(), form_string($_POST, 'csrf_token'))) {
            throw new DomainException('Sesi formulir berakhir. Muat ulang halaman.');
        }
        if ($mustChangePassword && $action !== 'account') {
            throw new DomainException('Ganti password administrator terlebih dahulu.');
        }
        switch ($action) {
            case 'account':
                $version = change_panel_account(db(), $_POST);
                session_regenerate_id(true);
                $_SESSION['admin_session_version'] = $version;
                unset($_SESSION['csrf_token']);
                $_SESSION['account_notice'] = 'Pengaturan akun tersimpan.';
                break;
            case 'smtp':
                save_panel_smtp(db(), $_POST);
                $_SESSION['account_notice'] = 'Pengaturan SMTP tersimpan.';
                break;
            case 'smtp-test':
                send_panel_smtp_test(db());
                $_SESSION['account_notice'] = 'Tes SMTP berhasil. Email dikirim ke alamat pemulihan.';
                break;
            default:
                throw new DomainException('Aksi tidak tersedia.');
        }
        header('Location: /settings/account', true, 303);
        exit;
    } catch (DomainException $failure) {
        $error = $failure->getMessage();
    } catch (Throwable $failure) {
        if ($action === 'smtp-test') {
            error_log('Unbound Web SMTP: pengiriman email tes gagal.');
            $error = 'Tes SMTP gagal. Periksa pengaturan dan koneksi ke server SMTP.';
        } else {
            error_log('Unbound Web account: gagal menyimpan pengaturan.');
            $error = 'Pengaturan gagal disimpan.';
        }
    }
}
$account = panel_account(db());
$mustChangePassword = !empty($account['must_change_password']);
$smtp = panel_smtp_settings(db());
$message = $_SESSION['account_notice'] ?? '';
unset($_SESSION['account_notice']);
page_start('Akun panel', true);
if ($message !== '') notice($message);
if ($error !== '') notice($error, 'error');
if ($mustChangePassword) notice('Sebelum menggunakan panel, buat password baru untuk akun admin. Password saat ini tidak diperlukan.', 'info');
?>
<div class="grid gap-4 sm:grid-cols-2">
  <form method="post" class="panel p-5 space-y-4">
    <h2 class="font-semibold"><?=$mustChangePassword ? 'Ganti password administrator' : 'Profil administrator'?></h2>
    <input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>">
    <input type="hidden" name="action" value="account">
    <input type="hidden" name="username" value="admin">
    <p class="text-sm"><span>Akun Administrator</span><br><span>Username : </span><strong>admin</strong></p>
    <?php if (!$mustChangePassword): ?>
    <label class="block">Email pemulihan
      <input class="form-input" name="recovery_email" value="<?=e($account['recovery_email'])?>" type="email" autocomplete="email" maxlength="254">
    </label>
    <?php else: ?><input type="hidden" name="recovery_email" value="<?=e((string)($account['recovery_email'] ?? ''))?>"><?php endif; ?>
    <?php panel_password_fields($mustChangePassword); ?>
    <button class="btn-primary" type="submit"><?=$mustChangePassword ? 'Simpan password baru' : 'Simpan perubahan'?></button>
  </form>
  <?php if (!$mustChangePassword): ?>
  <section class="panel p-5 space-y-4">
    <h2 class="font-semibold">SMTP pemulihan</h2>
    <form method="post" class="space-y-4">
      <input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>">
      <input type="hidden" name="action" value="smtp">
      <label class="flex items-center gap-2">
        <input type="checkbox" role="switch" name="enabled" value="1" <?= $smtp['enabled'] ? 'checked' : '' ?>>
        Aktifkan SMTP
      </label>
      <?php field('Server SMTP', 'host', $smtp['host'], required: false); ?>
      <label class="block">Keamanan koneksi
        <select class="form-select" name="encryption">
          <?php foreach (['starttls' => 'STARTTLS', 'ssl' => 'SSL/TLS', 'none' => 'None'] as $value => $label): ?>
            <option value="<?=e($value)?>" <?= $smtp['encryption'] === $value ? 'selected' : '' ?>><?=e($label)?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label class="block">Port
        <input class="form-input" name="port" type="number" min="1" max="65535" value="<?=e($smtp['port'])?>" required>
      </label>
      <?php field('Nama pengguna SMTP', 'smtp_username', $smtp['username'], hint: 'Kosongkan untuk relay tanpa autentikasi.', required: false); ?>
      <?php field('Email pengirim', 'sender', $smtp['sender'], 'email', required: false); ?>
      <label class="block">Password SMTP
        <input class="form-input" name="smtp_password" type="password" autocomplete="new-password" maxlength="512"
          <?= $smtp['encrypted_password'] !== null ? 'placeholder="Kosongkan untuk memakai password tersimpan"' : '' ?>>
      </label>
      <label class="block">Password panel saat ini
        <input class="form-input" name="current_password" type="password" autocomplete="current-password" required>
      </label>
      <button class="btn-primary" type="submit">Simpan SMTP</button>
    </form>
    <form method="post" class="space-y-2">
      <input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>">
      <input type="hidden" name="action" value="smtp-test">
      <button class="btn-secondary" type="submit">Tes SMTP</button>
      <p class="text-sm">Email tes dikirim ke alamat pemulihan memakai pengaturan yang tersimpan.</p>
    </form>
  </section>
  <?php endif; ?>
</div>
<?php page_end(); ?>

<?php // System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource
