<?php
declare(strict_types=1);

require_once __DIR__ . '/functions.php';

function page_start(string $title, bool $admin = false, string $view = ''): void
{
    $fullTitle = e($title) . ' | Unbound Web Manager';
    $csrfMeta = admin_logged_in() ? '<meta name="csrf-token" content="' . e(csrf_token()) . '">' : '';
    $cssVersion = (string)(@filemtime(__DIR__ . '/../public/assets/app.css') ?: 1);
    $fontAwesomeVersion = (string)(@filemtime(__DIR__ . '/../public/assets/fontawesome/css/solid.min.css') ?: 1);
    $themeVersion = (string)(@filemtime(__DIR__ . '/../public/assets/theme.js') ?: 1);
    $i18nVersion = (string)(@filemtime(__DIR__ . '/../public/assets/i18n.js') ?: 1);
    $logoWordmarkVersion = (string)(@filemtime(__DIR__ . '/../public/assets/img/logo-wordmark.png') ?: 1);
    $logoIconVersion = (string)(@filemtime(__DIR__ . '/../public/assets/img/logo-icon.png') ?: 1);
    $favicon16Version = (string)(@filemtime(__DIR__ . '/../public/assets/img/favicon-16.png') ?: 1);
    $favicon32Version = (string)(@filemtime(__DIR__ . '/../public/assets/img/favicon-32.png') ?: 1);
    $appleIconVersion = (string)(@filemtime(__DIR__ . '/../public/assets/img/apple-touch-icon.png') ?: 1);
    $bodyClass = $view === 'login' ? 'login-page' : '';
    echo <<<HTML
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  $csrfMeta
  <title>$fullTitle</title>
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png?v=$favicon32Version">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png?v=$favicon16Version">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/img/apple-touch-icon.png?v=$appleIconVersion">
  <script src="/assets/theme.js?v=$themeVersion"></script>
  <script src="/assets/i18n.js?v=$i18nVersion" defer></script>
  <link rel="stylesheet" href="/assets/utilities.css">
  <link rel="stylesheet" href="/assets/fontawesome/css/solid.min.css?v=$fontAwesomeVersion">
  <script src="/assets/chart.umd.js"></script>
  <link rel="stylesheet" href="/assets/app.css?v=$cssVersion">
</head>
<body class="min-h-screen antialiased $bodyClass">
<div class="app-frame">
<a class="skip-link" href="#main-content">Lewati navigasi</a>
HTML;
    if ($admin) {
        $path = parse_url((string)($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
        $path = str_starts_with((string)$path, '/admin/') ? '/settings/' . substr($path, 7) : $path;
        $groups = [
            ['Dashboard', [
                ['/', 'Dashboard', 'fa-chart-pie'],
                ['/settings/last-30-days', 'Last 30 Days', 'fa-chart-area'],
            ]],
            ['DNS Resolver', [
                ['/settings/unbound', 'Kontrol & konfigurasi', 'fa-server'],
                ['/settings/unbound-config', 'Generator konfigurasi', 'fa-wand-magic-sparkles'],
                ['/settings/unbound-dot', 'Listener DoT', 'fa-lock'],
                ['/settings/unbound-log', 'Log langsung', 'fa-file-lines'],
                ['/settings/blocklists', 'Blocklist', 'fa-shield-halved'],
                ['/settings/cron', 'Jadwal', 'fa-clock'],
                ['/settings/dnsperf', 'Uji DNS', 'fa-gauge-high'],
                ['/settings/domains', 'Domain uji', 'fa-list'],
            ]],
            ['Administrasi', [
                ['/settings/zabbix', 'Zabbix Agent', 'fa-chart-line'],
                ['/settings/firewall', 'Firewall', 'fa-fire'],
                ['/settings/update', 'Pembaruan', 'fa-cloud-arrow-down'],
                ['/settings/account', 'Akun', 'fa-user-gear'],
            ]],
        ];
        echo '<aside class="app-sidebar" id="app-sidebar"><a class="sidebar-brand" href="/" aria-label="Unbound Web Manager" title="Unbound Web Manager"><img class="brand-logo-wordmark" src="/assets/img/logo-wordmark.png?v=' . e($logoWordmarkVersion) . '" alt=""><img class="brand-logo-icon" src="/assets/img/logo-icon.png?v=' . e($logoIconVersion) . '" alt=""><span class="sidebar-brand-text"><strong>Unbound</strong><small>DNS WEB MANAGER</small></span></a><button class="sidebar-mobile-close" type="button" data-sidebar-close aria-label="Close navigation" title="Close navigation"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button><nav class="sidebar-nav" aria-label="Navigasi admin">';
        foreach ($groups as [$groupTitle, $items]) {
            echo '<div class="sidebar-group"><p class="sidebar-group-title">' . e($groupTitle) . '</p>';
            foreach ($items as [$href, $label, $icon]) {
                $active = $href === '/' ? $path === '/' : ($path === $href || str_starts_with($path, $href . '/'));
                $classes = $active ? 'nav-link nav-active' : 'nav-link';
                echo '<a class="' . $classes . '" href="' . e($href) . '" aria-label="' . e($label) . '" title="' . e($label) . '"' . ($active ? ' aria-current="page"' : '') . '><i class="fa-solid ' . e($icon) . '" aria-hidden="true"></i><span>' . e($label) . '</span></a>';
            }
            echo '</div>';
        }
        echo '</nav><div class="sidebar-bottom"><div class="sidebar-time" role="group" aria-label="System time · Asia/Jakarta UTC+7" title="System time · Asia/Jakarta UTC+7"><i class="fa-solid fa-clock" aria-hidden="true"></i><span><strong>System time</strong><small>Asia/Jakarta · UTC+7</small></span></div><form method="post" action="/logout"><input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '"><button type="submit" class="nav-link" aria-label="Log out" title="Log out"><i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i><span>Keluar</span></button></form></div></aside><button class="sidebar-backdrop" type="button" data-sidebar-close aria-label="Tutup menu"></button>';
    }
    echo '<div class="app-main-shell"><header class="app-topbar"><div class="topbar-start">';
    if ($admin) echo '<button class="sidebar-toggle" type="button" data-sidebar-toggle aria-controls="app-sidebar" aria-expanded="true" aria-label="Collapse navigation" title="Collapse navigation"><i class="fa-solid fa-bars" aria-hidden="true"></i></button>';
    if ($view === 'login') {
        echo '<span class="login-brand"><img class="login-brand-logo" src="/assets/img/logo-wordmark.png?v=' . e($logoWordmarkVersion) . '" alt="Unbound DNS Web Manager"></span>';
    } else {
        echo '<a class="mobile-header-brand" href="/" aria-label="Unbound Web Manager"><img src="/assets/img/logo-icon.png?v=' . e($logoIconVersion) . '" alt=""><span>Unbound</span></a><span class="topbar-caption">DNS INFRASTRUCTURE</span>';
    }
    echo '</div><div class="topbar-end"><span class="timezone-pill"><i class="fa-solid fa-clock" aria-hidden="true"></i><span>WIB <b>UTC+7</b></span><time data-local-clock datetime="' . e(date(DATE_ATOM)) . '">' . e(date('d M Y H:i:s')) . '</time></span><label class="language-picker"><i class="fa-solid fa-language" aria-hidden="true"></i><select data-language-picker aria-label="Language"><option value="en">English</option><option value="id">Bahasa Indonesia</option></select></label><label class="theme-picker"><i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i><select data-theme-picker aria-label="Tema tampilan"><option value="system">Sistem</option><option value="light">Terang</option><option value="dark">Gelap</option></select></label></div></header>';
    $mainClass = $view === 'dashboard' ? 'monitor-page' : ($view === 'login' ? 'login-main' : 'max-w-7xl');
    echo '<main id="main-content" class="app-content mx-auto w-full ' . $mainClass . '"><header class="page-heading"><div><p class="page-eyebrow">' . ($view === 'login' ? 'SECURE ADMINISTRATION' : 'UNBOUND WEB MANAGER') . '</p>';
    if ($view !== 'login') echo '<h1>' . e($title) . '</h1>';
    echo '</div></header>';
}

function page_end(): void
{
    $jsVersion = (string)(@filemtime(__DIR__ . '/../public/assets/app.js') ?: 1);
    echo '</main><footer class="site-footer">Created With Love By Eki Guistian · Asia/Jakarta (UTC+7)</footer></div></div>';
    echo '<script src="/assets/app.js?v=' . e($jsVersion) . '" defer></script></body></html>';
}

function card(string $title, string $icon, string $body, string $href): void
{
    echo '<a href="' . e($href) . '" class="panel group block p-5 transition hover:border-cyan-400/40 hover:bg-slate-900">';
    echo '<span class="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300"><i class="fa-solid ' . e($icon) . '"></i></span>';
    echo '<h2 class="font-semibold text-white">' . e($title) . '</h2><p class="mt-2 text-sm leading-6 text-slate-400">' . e($body) . '</p>';
    echo '<span class="mt-4 inline-block text-sm font-medium text-cyan-300">Buka <i class="fa-solid fa-arrow-right ml-1 transition group-hover:translate-x-1"></i></span></a>';
}

function panel_password_fields(bool $required = true): void
{
    $mandatory = $required ? ' required' : '';
    ?>
    <label class="block">Password baru
      <input class="form-input" name="new_password" type="password" autocomplete="new-password"
        pattern="<?=e(PANEL_PASSWORD_PATTERN)?>" title="Gunakan 4–12 karakter" aria-describedby="password-hint"<?=$mandatory?>>
      <span id="password-hint" class="mt-1 block text-sm text-slate-400">Gunakan 4–12 karakter.<?=$required ? '' : ' Kosongkan jika password tetap sama.'?></span>
    </label>
    <label class="block">Ulangi password baru
      <input class="form-input" name="confirm_password" type="password" autocomplete="new-password"
        pattern="<?=e(PANEL_PASSWORD_PATTERN)?>" title="Gunakan 4–12 karakter"<?=$mandatory?>>
    </label>
    <?php
}

function field(string $label, string $name, string $value = '', string $type = 'text', string $hint = '', bool $required = true): void
{
    echo '<label class="block"><span class="mb-2 block text-sm font-medium text-slate-200">' . e($label) . '</span>';
    echo '<input class="form-input" name="' . e($name) . '" type="' . e($type) . '" value="' . e($value) . '"' . ($required ? ' required' : '') . '>';
    if ($hint !== '') {
        echo '<span class="mt-1.5 block text-xs text-slate-500">' . e($hint) . '</span>';
    }
    echo '</label>';
}

function notice(string $text, string $kind = 'info'): void
{
    $styles = $kind === 'error' ? 'border-rose-500/40 bg-rose-500/10 text-rose-200' : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-100';
    echo '<div class="mb-5 rounded-xl border px-4 py-3 text-sm ' . $styles . '">' . e($text) . '</div>';
}

// System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource
