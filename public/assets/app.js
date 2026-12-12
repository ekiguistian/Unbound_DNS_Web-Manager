(() => {
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

  const sidebar = document.querySelector('[data-sidebar-toggle]');
  const sidebarPanel = document.getElementById('app-sidebar');
  const sidebarDesktop = window.matchMedia('(min-width: 1024px)');
  const sidebarPreference = 'unbound-web-sidebar-collapsed';
  const savedSidebarState = () => {
    try { return localStorage.getItem(sidebarPreference) === '1'; } catch (_) { return false; }
  };
  const updateSidebarToggle = () => {
    if (!sidebar) return;
    const expanded = sidebarDesktop.matches
      ? !document.body.classList.contains('sidebar-collapsed')
      : document.body.classList.contains('sidebar-open');
    const label = window.t ? window.t(sidebarDesktop.matches
      ? (expanded ? 'Collapse navigation' : 'Expand navigation')
      : (expanded ? 'Close navigation' : 'Open navigation')) : 'Toggle navigation';
    sidebar.setAttribute('aria-expanded', String(expanded));
    sidebar.setAttribute('aria-label', label);
    sidebar.title = label;
  };
  const closeSidebar = restoreFocus => {
    document.body.classList.remove('sidebar-open');
    updateSidebarToggle();
    if (restoreFocus) sidebar?.focus();
  };
  if (sidebar && sidebarDesktop.matches && savedSidebarState()) document.body.classList.add('sidebar-collapsed');
  updateSidebarToggle();
  sidebar?.addEventListener('click', () => {
    if (sidebarDesktop.matches) {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      try { localStorage.setItem(sidebarPreference, collapsed ? '1' : '0'); } catch (_) { }
    } else {
      const opened = document.body.classList.toggle('sidebar-open');
      if (opened) sidebarPanel?.querySelector('.sidebar-mobile-close')?.focus();
    }
    updateSidebarToggle();
  });
  document.querySelectorAll('[data-sidebar-close]').forEach(button => button.addEventListener('click', () => closeSidebar(true)));
  document.addEventListener('keydown', event => {
    if (sidebarDesktop.matches || !document.body.classList.contains('sidebar-open')) return;
    if (event.key === 'Escape') {
      closeSidebar(true);
      return;
    }
    if (event.key !== 'Tab' || !sidebarPanel) return;
    const focusable = [...sidebarPanel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
      .filter(element => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !sidebarPanel.contains(document.activeElement))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });
  sidebarDesktop.addEventListener('change', event => {
    document.body.classList.remove('sidebar-open');
    if (event.matches) document.body.classList.toggle('sidebar-collapsed', savedSidebarState());
    if (sidebarPanel?.contains(document.activeElement)) sidebar?.focus();
    updateSidebarToggle();
  });
  document.addEventListener('languagechange', updateSidebarToggle);
  const localClock = document.querySelector('[data-local-clock]');
  if (localClock) {
    let clockFormat = new Intl.DateTimeFormat(document.documentElement.lang==='id'?'id-ID':'en-GB', {
      timeZone:'Asia/Jakarta', day:'2-digit', month:'short', year:'numeric',
      hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
    });
    const updateClock = () => {
      const now = new Date();
      localClock.dateTime = now.toISOString();
      localClock.textContent = clockFormat.format(now);
    };
    updateClock();
    window.setInterval(updateClock, 1000);
    document.addEventListener('languagechange',()=>{
      clockFormat=new Intl.DateTimeFormat(document.documentElement.lang==='id'?'id-ID':'en-GB',{
        timeZone:'Asia/Jakarta',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
      });
      updateClock();
    });
  }

  const generator = document.querySelector('[data-unbound-config-generator]');
  if (generator) {
    const form = generator.querySelector('[data-config-form]');
    const output = generator.querySelector('[data-config-output]');
    const summary = generator.querySelector('#config-resource-summary');
    const error = generator.querySelector('[data-config-error]');
    const download = generator.querySelector('[data-config-download]');
    const ipv4 = value => {
      const octets = value.split('.');
      return octets.length === 4 && octets.every(part => /^(?:0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255);
    };
    const ipv6 = value => {
      if (!value.includes(':') || value.includes('%')) return false;
      try { return new URL('http://[' + value + ']/').hostname.startsWith('['); }
      catch (_) { return false; }
    };
    const validIp = value => ipv4(value) || ipv6(value);
    const formatMiB = value => value >= 1024 ? (value / 1024).toFixed(value >= 10240 ? 0 : 1) + ' GiB' : value + ' MiB';
    const formatGiB = value => (value / (1024 ** 3)).toFixed(2).replace(/\.00$/, '') + ' GiB';
    const normalizeCidr = raw => {
      const [address, ...suffix] = raw.split('/');
      if (suffix.length > 1 || !validIp(address)) return null;
      const bits = address.includes(':') ? 128 : 32;
      const prefix = suffix.length ? Number(suffix[0]) : bits;
      if (!Number.isInteger(prefix) || prefix < 0 || prefix > bits || prefix === 0) return null;
      return address.includes(':') ? address.toLowerCase() + '/' + prefix : address + '/' + prefix;
    };
    form.addEventListener('submit', event => {
      event.preventDefault();
      error.textContent = '';
      const data = new FormData(form);
      const serverIp = String(data.get('server_ip') || '').trim();
      const aclItems = String(data.get('acl') || '').split(/[\s,;]+/).filter(Boolean);
      const cpu = Number(data.get('cpu'));
      const ram = Number(data.get('ram'));
      const disk = Number(data.get('disk'));
      const users = Number(data.get('users'));
      if (!validIp(serverIp)) { error.textContent = 'IP Server harus berupa satu alamat IPv4 atau IPv6 yang valid.'; return; }
      const acl = [...new Set(aclItems.map(normalizeCidr))];
      if (!aclItems.length || acl.length !== aclItems.length || acl.some(value => !value)) {
        error.textContent = 'IP ACL harus berisi CIDR IPv4/IPv6 yang valid. Prefix /0 tidak diperbolehkan; ACL tersebut akan membuka resolver untuk semua alamat.';
        return;
      }
      if (!Number.isInteger(cpu) || cpu < 1 || cpu > 512 || !Number.isFinite(ram) || ram < 0.5 || ram > 1048576
          || !Number.isInteger(disk) || disk < 1 || disk > 1048576 || !Number.isInteger(users) || users < 10000 || users > 1000000000) {
        error.textContent = 'Periksa rentang input: CPU 1–512, RAM minimal 0,5 GiB, disk minimal 1 GB, dan target user minimal 10.000.';
        return;
      }

      // NLnet Labs estimates actual cache memory at roughly 2–2.5x configured cache sizes.
      // Reserve about 60% RAM for Unbound overhead, the OS, and other processes.
      const totalCacheMiB = Math.floor((ram * 1024 * 0.16) / cpu);
      const msgMiB = Math.floor(totalCacheMiB / 3);
      const rrsetMiB = totalCacheMiB - msgMiB;
      if (msgMiB < 1 || rrsetMiB < 2) {
        error.textContent = 'RAM terlalu kecil untuk jumlah core ini dengan batas memori aman. Kurangi jumlah core atau tambahkan RAM.';
        return;
      }
      const desiredPerThread = Math.max(128, Math.ceil(users * 0.05 / cpu));
      const queriesPerThread = Math.min(480, desiredPerThread);
      const outgoingRange = Math.max(2 * queriesPerThread, Math.max(200, Math.min(950, Math.floor(1024 / cpu) - 62)));
      const estimatedCacheMemory = 2.5 * (msgMiB + rrsetMiB) * cpu;
      const activeUsersEstimate = Math.ceil(users * 0.05);
      const sizingComment = [
        `# Hasil simulasi spesifikasi: ${cpu} CPU, ${ram} GiB RAM, ${disk} GB disk, target ${users} user.`,
        '# Target user bukan batas koneksi; kapasitas query dihitung dengan asumsi 5% user aktif bersamaan.',
        `# Kapasitas query simultan yang dikonfigurasi: sekitar ${queriesPerThread * cpu} (${queriesPerThread} per thread).`,
        '# Cache di bawah bersifat per thread; estimasi jejak cache memakai overhead 2,5x.',
        '# Tidak mengatur disk/log agar konfigurasi tetap dasar dan tidak menambah penulisan disk.',
        '',
        'server:',
        `    interface: "${serverIp}"`,
        '    port: 53',
        '    do-ip4: yes',
        '    do-ip6: yes',
        '    do-udp: yes',
        '    do-tcp: yes',
        '    access-control: 127.0.0.0/8 allow',
        '    access-control: ::1/128 allow',
        ...acl.map(value => `    access-control: ${value} allow`),
        '    access-control: 0.0.0.0/0 refuse',
        '    access-control: ::0/0 refuse',
        `    num-threads: ${cpu}`,
        `    msg-cache-size: ${msgMiB}m`,
        `    rrset-cache-size: ${rrsetMiB}m`,
        `    outgoing-range: ${outgoingRange}`,
        `    num-queries-per-thread: ${queriesPerThread}`,
        '    so-reuseport: yes',
        '    so-rcvbuf: 4m',
        '    so-sndbuf: 4m',
        '    prefetch: yes',
        '    prefetch-key: yes',
        '    qname-minimisation: yes',
        '    harden-glue: yes',
        '    harden-dnssec-stripped: yes',
        '    hide-identity: yes',
        '    hide-version: yes',
        '    cache-max-ttl: 86400',
        '    cache-min-ttl: 0',
        '    serve-expired: yes',
        '    serve-expired-ttl: 86400',
        '    auto-trust-anchor-file: "/var/lib/unbound/root.key"',
        '',
        ...(data.get('remote_control') === 'yes' ? [
          'remote-control:',
          '    control-enable: yes',
          '    control-interface: 127.0.0.1',
          '    control-interface: ::1',
          '    control-use-cert: no',
          ''
        ] : [])
      ];
      output.value = sizingComment.join('\n');
      output.dataset.generated = 'true';
      download.disabled = false;
      summary.textContent = `Cache message ${formatMiB(msgMiB)} × ${cpu} thread; cache RRset ${formatMiB(rrsetMiB)} × ${cpu} thread. Estimasi jejak cache sekitar ${formatGiB(estimatedCacheMemory)} dari ${ram} GiB RAM (anggaran cache sekitar 40%, sisanya untuk proses dan sistem). Disk ${disk} GB dicatat sebagai spesifikasi saja karena konfigurasi resolver ini tidak memakai cache disk. Asumsi aktif: ${activeUsersEstimate.toLocaleString('id-ID')} dari ${users.toLocaleString('id-ID')} user.`;
    });
    download.addEventListener('click', () => {
      if (!output.value || output.dataset.generated !== 'true') return;
      const blob = new Blob([output.value], {type: 'text/plain;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'hasilgenerate.txt';
      anchor.click();
      URL.revokeObjectURL(url);
    });
  }

  document.querySelectorAll('form[data-api]').forEach((form) => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (form.dataset.confirm && !window.confirm(form.dataset.confirm)) return;
      const button = form.querySelector('[type="submit"]');
      const output = form.querySelector('[data-result]') || document.querySelector(form.dataset.output || '[data-page-result]');
      if (button) { button.disabled = true; button.dataset.oldText = button.innerHTML; button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memproses'; }
      if (output) output.textContent = '';
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        const response = await fetch('/api/action', {
          method: 'POST', headers: {'Content-Type':'application/json','X-CSRF-Token':csrf},
          body: JSON.stringify({...data, action: form.dataset.api})
        });
        const body = await response.text();
        let result;
        try { result = JSON.parse(body); }
        catch (_) { throw new Error('Panel belum menerima hasil (HTTP ' + response.status + '). Muat ulang halaman dan periksa statusnya sebelum mencoba lagi.'); }
        if (output) {
          output.textContent = result.message || (result.ok ? 'Berhasil.' : 'Permintaan gagal.');
        }
        if (result.ok && form.dataset.api === 'encrypted-dns-certificate' && result.files) {
          const toggleForm = document.querySelector('form[data-api="encrypted-dns-toggle"]');
          if (toggleForm) {
            toggleForm.elements.certificate.value = result.files.certificate;
            toggleForm.elements.key.value = result.files.key;
          }
          if (output) {
            output.style.whiteSpace = 'pre-wrap';
            output.textContent += '\nFile sertifikat: ' + result.files.certificate + '\nFile private key: ' + result.files.key;
          }
        }
        if (result.ok && form.dataset.logToggle && result.logging?.option === form.elements.option.value) {
          const enabled = result.logging.enabled === true;
          const label = (enabled ? 'Nonaktifkan ' : 'Aktifkan ') + form.dataset.logToggle;
          const status = form.querySelector('[data-log-state]');
          form.elements.value.value = enabled ? 'no' : 'yes';
          status.textContent = enabled ? 'Aktif' : 'Nonaktif';
          status.dataset.active = String(enabled);
          button.dataset.oldText = label;
        }
        if (result.ok && form.dataset.reload !== 'false') setTimeout(() => location.reload(), 700);
      } catch (error) {
        if (output) output.textContent = 'Permintaan gagal. ' + error.message;
      } finally {
        if (button) { button.disabled = false; button.innerHTML = button.dataset.oldText; }
      }
    });
  });

  document.querySelectorAll('form[data-stream]').forEach((form) => {
    const stop = form.querySelector('[data-stream-stop]');
    const logStatus = stop ? document.getElementById('unbound-log-status') : null;
    let controller;
    stop?.addEventListener('click', () => controller?.abort());
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (controller) return;
      if (form.dataset.confirm && !window.confirm(form.dataset.confirm)) return;
      const button = form.querySelector('[type="submit"]');
      const output = document.querySelector(form.dataset.output || '[data-stream-output]');
      if (button) { button.disabled = true; button.dataset.oldText = button.innerHTML; button.textContent = 'Berjalan…'; }
      if (output) { output.textContent = ''; output.classList.remove('text-rose-300'); }
      if (stop) {
        controller = new AbortController();
        stop.disabled = false;
        logStatus.textContent = 'Menghubungkan…';
      }
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        payload.task = form.dataset.stream;
        const response = await fetch('/api/stream', {
          method: 'POST', headers: {'Content-Type':'application/json','X-CSRF-Token':csrf},
          body: JSON.stringify(payload), signal: controller?.signal
        });
        if (!response.ok || !response.body) throw new Error('Server menolak proses (' + response.status + ').');
        if (!response.headers.get('content-type')?.includes('text/event-stream')) throw new Error('Panel tidak menerima aliran data dari server.');
        if (logStatus) logStatus.textContent = 'Menampilkan log langsung.';
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let streamExitCode = null;
        while (true) {
          const {value, done} = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, {stream:true});
          let boundary;
          while ((boundary = buffer.indexOf('\n\n')) !== -1) {
            const frame = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            const data = frame.split(/\r?\n/).filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trim()).join('\n');
            if (!data) continue;
            try {
              const eventData = JSON.parse(data);
              if (output && typeof eventData.output === 'string') {
                const combined = output.textContent + eventData.output;
                output.textContent = stop && combined.length > 64000 ? combined.slice(-64000) : combined;
              }
              if (eventData.done === true) {
                streamExitCode = Number(eventData.exitCode);
                if (logStatus) logStatus.textContent = streamExitCode === 0 ? 'Log langsung selesai.' : 'Log langsung gagal. Lihat pesan di bawah.';
                else if (output) output.textContent += streamExitCode === 0 ? '\n[SELESAI:0]\n' : '\n[PROSES GAGAL:' + streamExitCode + ']\n';
              }
              if (output) output.scrollTop = output.scrollHeight;
            } catch (_) {
              if (output) output.textContent += data;
            }
          }
        }
        if (streamExitCode === null || !Number.isInteger(streamExitCode)) {
          throw new Error('Koneksi berakhir sebelum hasil diterima.');
        }
        if (output && /\[PROSES GAGAL:/.test(output.textContent)) output.classList.add('text-rose-300');
      } catch (error) {
        if (controller?.signal.aborted) {
          logStatus.textContent = 'Log langsung dihentikan.';
        } else {
          if (logStatus) logStatus.textContent = 'Koneksi log langsung terputus.';
          if (output) { output.textContent += '\n' + error.message; output.classList.add('text-rose-300'); }
        }
      } finally {
        controller = undefined;
        if (stop) stop.disabled = true;
        if (button) {
          button.disabled = false;
          button.innerHTML = button.dataset.oldText;
        }
      }
    });
  });

  for (const select of document.querySelectorAll('select[name="protocol"]')) {
    const port = select.form.elements.port;
    const toggle = () => { port.disabled = !['tcp','udp','tcp-udp'].includes(select.value); };
    select.addEventListener('change', toggle);
    toggle();
  }
  const updatePanel = document.querySelector('[data-update-panel]');
  if (updatePanel) {
    const check = updatePanel.querySelector('[data-update-check]');
    const install = updatePanel.querySelector('[data-update-run]');
    const message = updatePanel.querySelector('[data-update-message]');
    let busy = false;
    let commit = '';
    let timer;
    async function requestUpdate(action) {
      clearTimeout(timer);
      check.disabled = install.disabled = true;
      try {
        const response = await fetch('/api/action', {
          method:'POST', headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},
          body:JSON.stringify({action,commit}), signal:AbortSignal.timeout(36000)
        });
        if (response.status === 401) { location.assign('/login?next=/settings/update'); return; }
        const data = await response.json();
        if (!data.ok) throw new Error(data.message || 'Gagal membaca status pembaruan.');
        const state = data.state;
        commit = state.commit || '';
        busy = ['queued','cloning','installing'].includes(state.phase);
        updatePanel.querySelector('[data-installed]').textContent = state.installed || 'Belum tercatat';
        updatePanel.querySelector('[data-installed-version]').textContent = state.installed_version || 'Belum tercatat';
        updatePanel.querySelector('[data-update-version]').textContent = state.version || '—';
        updatePanel.querySelector('[data-update-commit]').textContent = commit || '—';
        message.textContent = state.message || 'Belum ada pengecekan.';
        install.hidden = state.phase !== 'available';
      } catch (error) {
        message.textContent = busy ? 'Menunggu panel kembali setelah pemasangan…' : error.message;
      } finally {
        check.disabled = install.disabled = busy;
        if (busy) timer = setTimeout(() => requestUpdate('update-status'), 3000);
      }
    }
    check.addEventListener('click', () => requestUpdate('update-check'));
    install.addEventListener('click', () => {
      if (window.confirm('Pasang pembaruan yang baru diperiksa?')) requestUpdate('update-run');
    });
    requestUpdate('update-status');
  }
  const dashboardRoot=document.querySelector('[data-dashboard]');
  const historyRoot=document.querySelector('[data-monitoring-history]');
  if (!dashboardRoot && !historyRoot) return;
  const byId = id => document.getElementById(id);
  const show = (id, value) => { byId(id).textContent = value; };
  const translate = value => window.t ? window.t(value) : value;
  let num = new Intl.NumberFormat(document.documentElement.lang==='id'?'id-ID':'en-US', {maximumFractionDigits:2});
  const fmt = (value, unit = '') => value == null ? '—' : num.format(value) + (unit ? ' ' + unit : '');
  const rate = bits => bits == null ? '—' : bits >= 1000000 ? fmt(bits / 1000000, 'Mbps') : fmt(bits / 1000, 'kbps');
  const charts = new Map();
  const units = {qps:'QPS', cache_hit_ratio:'%', recursion_avg_ms:'ms', cpu_percent:'%', memory_used_mb:'MiB', disk_used_gb:'GiB'};
  const serviceLabels = {active:'Active', inactive:'Inactive', failed:'Failed', activating:'Starting', deactivating:'Stopping', unknown:'Status unknown', 'not-installed':'Not installed'};
  let payload;
  let colors = chartColors();
  let themeRevision = 0;
  let dashboardTime = new Intl.DateTimeFormat(document.documentElement.lang==='id'?'id-ID':'en-GB', {
    timeZone:'Asia/Jakarta', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
  });
  function chartColors() {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(['chart-a','chart-b','chart-c','chart-d','chart-e','chart-f','chart-grid','muted','surface','ink','line']
      .map(key => [key, style.getPropertyValue('--' + key).trim()]));
  }
  const palette = () => ['chart-a','chart-b','chart-c','chart-d','chart-e','chart-f'].map(key => colors[key]);
  const queryTypeNames = {1:'A',2:'NS',5:'CNAME',6:'SOA',12:'PTR',15:'MX',16:'TXT',28:'AAAA',33:'SRV',35:'NAPTR',39:'DNAME',41:'OPT',43:'DS',46:'RRSIG',47:'NSEC',48:'DNSKEY',50:'NSEC3',52:'TLSA',64:'SVCB',65:'HTTPS'};
  const responseCodeNames = {0:'NOERROR',1:'FORMERR',2:'SERVFAIL',3:'NXDOMAIN',4:'NOTIMP',5:'REFUSED',6:'YXDOMAIN',7:'YXRRSET',8:'NXRRSET',9:'NOTAUTH',10:'NOTZONE'};
  const distributionName = (key, raw) => {
    const upper = String(raw).toUpperCase();
    if (key === 'types') return queryTypeNames[upper] || queryTypeNames[Number(upper)] || upper;
    if (key === 'codes') return responseCodeNames[upper] || responseCodeNames[Number(upper)] || upper;
    return upper;
  };
  function timeLabel(seconds) {
    return dashboardTime.format(new Date(seconds * 1000));
  }
  function plot(key, series, unit) {
    if (!window.Chart) return;
    const datasets = series.map(([label, data], i) => ({
      label, data:data.map((y, index) => ({ x:Number(payload.history[index].epoch), y })),
      borderColor:palette()[i % 6], backgroundColor:palette()[i % 6],
      yAxisID:key === 'network' ? (i === 0 ? 'yRx' : 'yTx') : 'y',
      pointRadius:0, pointHoverRadius:3, borderWidth:2, spanGaps:90, tension:.25
    }));
    const formatter = key === 'network' ? rate : value => fmt(value, unit);
    const data = {datasets};
    const chart = charts.get(key);
    const dataNeedsTheme = !chart || chart.themeRevision !== themeRevision;
    const options = dataNeedsTheme ? {
      responsive:true, maintainAspectRatio:false, animation:false, interaction:{mode:'index',intersect:false},
      plugins:{legend:{display:key === 'network',labels:{color:colors.ink}},tooltip:{
        backgroundColor:colors.surface, titleColor:colors.ink, bodyColor:colors.ink,
        borderColor:colors.line, borderWidth:1,
        callbacks:{title:items=>timeLabel(items[0].parsed.x),label:item=>item.dataset.label + ' · ' + formatter(item.parsed.y)}
      }},
      scales:{
        x:{type:'linear',min:payload.now - 30,max:payload.now,
          ticks:{color:colors.muted,maxTicksLimit:5,callback:timeLabel},grid:{color:colors['chart-grid']}},
        ...(key === 'network' ? {
          yRx:{type:'linear',position:'left',beginAtZero:true,title:{display:true,text:'RX (bit/s)',color:colors.muted},
            ticks:{color:colors.muted,maxTicksLimit:4,callback:rate},grid:{color:colors['chart-grid']}},
          yTx:{type:'linear',position:'right',beginAtZero:true,title:{display:true,text:'TX (bit/s)',color:colors.muted},
            ticks:{color:colors.muted,maxTicksLimit:4,callback:rate},grid:{drawOnChartArea:false,color:colors['chart-grid']}}
        } : {y:{beginAtZero:true,ticks:{color:colors.muted,maxTicksLimit:4,callback:formatter},grid:{color:colors['chart-grid']}}})
      }
    } : null;
    if (!chart) {
      const created = new Chart(byId('chart-' + key), {type:'line',data,options});
      created.themeRevision = themeRevision;
      charts.set(key, created);
    } else {
      chart.data = data;
      if (dataNeedsTheme) {
        chart.options = options;
        chart.themeRevision = themeRevision;
      }
      chart.options.scales.x.min = payload.now - 30;
      chart.options.scales.x.max = payload.now;
      chart.update('none');
    }
  }
  function doughnut(key, labels, values) {
    if (!window.Chart) return;
    const valid = labels.map((label, index) => ({label, value:Number(values[index])}))
      .filter(item => Number.isFinite(item.value) && item.value > 0);
    const entries = valid.length ? valid : [{label:'Belum tersedia',value:1}];
    const target = byId('pie-' + key);
    if (!target) return;
    const existing = charts.get('pie-' + key);
    const data = {
      labels:entries.map(item=>item.label),
      datasets:[{data:entries.map(item=>item.value),backgroundColor:entries.map((_,index)=>valid.length ? palette()[index % 6] : colors['chart-grid']),
        borderColor:colors.surface,borderWidth:2,hoverOffset:4}]
    };
    const options = {
      responsive:true,maintainAspectRatio:false,animation:{duration:450},cutout:'62%',
      plugins:{legend:{position:'bottom',labels:{color:colors.muted,boxWidth:9,boxHeight:9,padding:10,font:{size:10}}},
        tooltip:{backgroundColor:colors.surface,titleColor:colors.ink,bodyColor:colors.ink,borderColor:colors.line,borderWidth:1,
          callbacks:{label:item=>{
            const total=item.dataset.data.reduce((sum,value)=>sum+Number(value||0),0);
            const percent=total ? Number(item.raw)/total*100 : 0;
            return ` ${item.label}: ${fmt(item.raw)} (${fmt(percent)}%)`;
          }}}}
    };
    if (!existing) {
      const created = new Chart(target,{type:'doughnut',data,options});
      created.themeRevision=themeRevision;
      charts.set('pie-' + key,created);
    } else {
      existing.data=data;
      if (existing.themeRevision !== themeRevision) {
        existing.options=options;
        existing.themeRevision=themeRevision;
      }
      existing.update('none');
    }
  }
  function setProgress(key, value, total=100) {
    const track=byId('progress-' + key);
    if (!track) return;
    const valid=value!==null && value!==undefined && Number.isFinite(Number(value))
      && total!==null && total!==undefined && Number.isFinite(Number(total)) && Number(total)>0;
    const percent=valid ? Math.max(0,Math.min(100,Number(value)/Number(total)*100)) : null;
    byId('progress-fill-' + key).style.width=(percent ?? 0) + '%';
    track.setAttribute('aria-valuenow',String(percent === null ? 0 : Math.round(percent)));
    byId('progress-label-' + key).textContent=percent === null ? translate('Usage data is unavailable') : `${translate('Usage')} ${fmt(percent)}%`;
  }
  function distribution(key, source, available) {
    const entries=Object.entries(source || {}).map(([name,value])=>[distributionName(key,name),Number(value)])
      .filter(([,value])=>Number.isFinite(value) && value>0)
      .sort((a,b)=>b[1]-a[1]);
    if (entries.length>7) {
      const rest=entries.splice(6);
      entries.push([translate('Other'),rest.reduce((sum,[,value])=>sum+value,0)]);
    }
    const target=byId('pie-' + key);
    if (!target || !window.Chart) return;
    const labels=available && entries.length ? entries.map(([name])=>name) : [translate('Not available')];
    const values=available && entries.length ? entries.map(([,value])=>Number(value)) : [1];
    const total=available ? entries.reduce((sum,[,value])=>sum+value,0) : 0;
    const summary=byId('summary-' + key);
    if (summary) summary.textContent=available && total ? `${fmt(total)} ${translate('events')} · ${entries.length} ${translate('categories')}` : translate('No detailed statistics collected yet');
    const existing=charts.get('pie-' + key);
    const unavailable=labels.length===1 && labels[0]===translate('Not available');
    const data={labels,datasets:[{data:values,backgroundColor:unavailable?[colors['chart-grid']]:labels.map((_,i)=>palette()[i%6]),borderColor:colors.surface,borderWidth:2,hoverOffset:5}]};
    const options={responsive:true,maintainAspectRatio:false,animation:{duration:450},
      plugins:{legend:{position:'bottom',labels:{color:colors.muted,boxWidth:11,boxHeight:11,padding:14,font:{size:11}}},
        tooltip:{backgroundColor:colors.surface,titleColor:colors.ink,bodyColor:colors.ink,borderColor:colors.line,borderWidth:1,
          callbacks:{label:item=>{
            const total=item.dataset.data.reduce((sum,value)=>sum+Number(value||0),0);
            return ` ${item.label}: ${fmt(item.raw)} (${fmt(total ? Number(item.raw)/total*100 : 0)}%)`;
          }}}}};
    if (!existing) {
      const created=new Chart(target,{type:'pie',data,options});
      created.themeRevision=themeRevision;
      charts.set('pie-' + key,created);
    } else {
      existing.data=data;
      if (existing.themeRevision!==themeRevision) { existing.options=options; existing.themeRevision=themeRevision; }
      existing.update('none');
    }
  }
  if (historyRoot) {
    const state=historyRoot.querySelector('[data-history-state]');
    const historyCharts=new Map();
    const historyDate=()=>new Intl.DateTimeFormat(document.documentElement.lang==='id'?'id-ID':'en-GB',{
      timeZone:'Asia/Jakarta',day:'2-digit',month:'short',year:'2-digit',hour:'2-digit',minute:'2-digit'
    });
    const historyAxisDate=()=>new Intl.DateTimeFormat(document.documentElement.lang==='id'?'id-ID':'en-GB',{
      timeZone:'Asia/Jakarta',day:'numeric'
    });
    const historyAxisTime=()=>new Intl.DateTimeFormat(document.documentElement.lang==='id'?'id-ID':'en-GB',{
      timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    });
    const makeOptions=(formatter,range)=>({responsive:true,maintainAspectRatio:false,animation:false,interaction:{mode:'index',intersect:false},
      plugins:{legend:{display:true,position:'bottom',labels:{color:colors.ink}},tooltip:{backgroundColor:colors.surface,titleColor:colors.ink,bodyColor:colors.ink,borderColor:colors.line,borderWidth:1,
        callbacks:{title:items=>historyDate().format(new Date(items[0].parsed.x*1000)),label:item=>`${item.dataset.label} · ${formatter(item.parsed.y)}`}}},
      scales:{x:{type:'linear',min:range.min,max:range.max,ticks:{color:colors.muted,stepSize:range.step,maxTicksLimit:range.maxTicks,autoSkip:true,minRotation:0,maxRotation:0,
        callback:value=>range.showTime?[historyAxisTime().format(new Date(value*1000)),historyAxisDate().format(new Date(value*1000))]:historyAxisDate().format(new Date(value*1000))},grid:{color:colors['chart-grid']}},
        y:{beginAtZero:true,ticks:{color:colors.muted,maxTicksLimit:5,callback:formatter},grid:{color:colors['chart-grid']}}}});
    const historyPlot=(id,sets,unit)=>{
      const formatter=value=>value==null?'—':fmt(value,unit);
      const keys=sets.map(([,key])=>key),rows=payload.history||[],available=rows.filter(row=>keys.some(key=>row[key]!=null&&Number.isFinite(Number(row[key]))));
      const candidates=available.length?available:rows,limitStart=payload.now-2592000;
      let min=Math.max(limitStart,Number(candidates[0]?.epoch??payload.now)),max=Math.min(payload.now,Number(candidates.at(-1)?.epoch??payload.now));
      const mobile=window.matchMedia('(max-width: 620px)').matches,showTime=max-min<=36*3600;
      const step=showTime?(mobile?12:5)*3600:24*3600;
      if(max-min<step){const pad=Math.max(1800,(step-(max-min))/2);min=Math.max(limitStart,min-pad);max=Math.min(payload.now,max+pad);}
      if(max<=min){min=Math.max(limitStart,max-step);}
      const range={min,max,step,maxTicks:showTime?Math.ceil((max-min)/step)+2:31,showTime};
      const datasets=sets.map(([label,key],index)=>{
        const data=payload.history.map(row=>({x:Number(row.epoch),y:row[key]==null?null:Number(row[key])}));
        const validPoints=data.reduce((count,point)=>count+(point.y==null?0:1),0);
        return {label:translate(label),data,borderColor:palette()[index%6],backgroundColor:palette()[index%6],pointRadius:validPoints<80?2.5:0,pointHoverRadius:4,borderWidth:2,spanGaps:false,tension:.2};
      });
      const existing=historyCharts.get(id),options=makeOptions(formatter,range);
      if (!existing) historyCharts.set(id,new Chart(byId(id),{type:'line',data:{datasets},options}));
      else {existing.data={datasets};existing.options=options;existing.update('none');}
    };
    const renderHistory=()=>{
      if (!payload) return;
      const rows=payload.history||[];
      const latest=rows.at(-1)||{};
      const summary=(id,value)=>{const node=byId('history-summary-'+id);if(node)node.textContent=value;};
      summary('cpu',latest.cpu_percent==null?'—':fmt(latest.cpu_percent,'%'));
      summary('memory',latest.memory_used_mb==null?'—':fmt(latest.memory_used_mb,'MiB'));
      summary('dns',latest.total_queries==null?'—':`${fmt(latest.total_queries)} ${translate('queries')} · ${fmt(latest.total_replies)} ${translate('replies')}`);
      const qpsValues=rows.filter(row=>row.avg_qps!=null).map(row=>Number(row.avg_qps)).filter(Number.isFinite);
      summary('qps',qpsValues.length?fmt(qpsValues.reduce((sum,value)=>sum+value,0)/qpsValues.length,'QPS'):'—');
      historyPlot('history-cpu',[['CPU usage','cpu_percent']],'%');
      historyPlot('history-memory',[['Memory used','memory_used_mb']],'MiB');
      historyPlot('history-dns',[['Total queries','total_queries'],['Total replies','total_replies']],'');
      historyPlot('history-qps',[['Average QPS','avg_qps']],'QPS');
    };
    document.addEventListener('themechange',()=>{colors=chartColors();renderHistory();});
    document.addEventListener('languagechange',()=>{num=new Intl.NumberFormat(document.documentElement.lang==='id'?'id-ID':'en-US',{maximumFractionDigits:2});renderHistory();});
    const historyViewport=window.matchMedia('(max-width: 620px)');
    if(typeof historyViewport.addEventListener==='function')historyViewport.addEventListener('change',renderHistory);
    else if(typeof historyViewport.addListener==='function')historyViewport.addListener(renderHistory);
    fetch('/api/monitoring-history',{cache:'no-store',signal:AbortSignal.timeout(15000)})
      .then(async response=>{const data=await response.json();if(!response.ok||!data.ok)throw new Error(data.message||'Could not load monitoring history.');return data;})
      .then(data=>{payload=data;renderHistory();state.textContent=translate(data.history.length?'30-day history loaded':'No history has been recorded yet.');})
      .catch(error=>{state.textContent=error.message;state.dataset.active='false';});
    return;
  }
  const enableStatsButton=byId('enable-extended-statistics');
  if (enableStatsButton) enableStatsButton.addEventListener('click',async()=>{
    const result=byId('extended-statistics-result');
    const token=document.querySelector('meta[name="csrf-token"]')?.content||'';
    enableStatsButton.disabled=true;
    result.textContent=translate('Enabling detailed statistics…');
    try {
      const response=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':token},body:JSON.stringify({action:'monitoring-stats-enable'})});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.message||translate('Could not enable detailed statistics.'));
      result.textContent=translate('Detailed statistics enabled. Collection begins with the next sample.');
      setTimeout(refresh,1000);
    } catch(error) {
      result.textContent=error.message;
      enableStatsButton.disabled=false;
    }
  });
  function render() {
    if (!payload) return;
    const rows = payload.history;
    const latest = rows.at(-1) || {};
    show('host', payload.host);
    show('system-info', payload.os + ' · kernel ' + payload.kernel);
    const service = translate(serviceLabels[payload.services.unbound] ?? payload.services.unbound);
    show('service', [service, payload.services.unbound_version, latest.epoch && latest.total_queries == null ? translate('Statistics unavailable') : ''].filter(Boolean).join(' · '));
    show('sample', latest.epoch ? latest.recorded_at + (payload.now - latest.epoch > 35 ? ' · ' + translate('data is delayed') : '') : translate('No samples yet'));
    for (const [key,unit] of Object.entries(units)) {
      const total = key === 'memory_used_mb' ? latest.memory_total_mb : key === 'disk_used_gb' ? latest.disk_total_gb : null;
      show('value-' + key, total == null ? fmt(latest[key], unit) : fmt(latest[key]) + ' / ' + fmt(total,unit));
      plot(key, [[unit,rows.map(row=>row[key] == null ? null : Number(row[key]))]], unit);
    }
    const cacheHit=Number(latest.cache_hit_ratio);
    if (latest.cache_hit_ratio != null && Number.isFinite(cacheHit) && latest.total_queries != null) {
      doughnut('cache_hit_ratio',[translate('Cache hit'),translate('Cache miss')],[Math.max(0,Math.min(100,cacheHit)),Math.max(0,100-cacheHit)]);
    } else doughnut('cache_hit_ratio',[translate('Not available')],[0]);
    const memoryTotal=Number(latest.memory_total_mb), memoryUsed=Number(latest.memory_used_mb);
    const cpuPercent=Number(latest.cpu_percent);
    setProgress('cpu_percent',latest.cpu_percent);
    if (latest.cpu_percent != null && Number.isFinite(cpuPercent)) {
      doughnut('cpu_percent',[translate('Used'),translate('Available')],[Math.max(0,Math.min(100,cpuPercent)),Math.max(0,100-cpuPercent)]);
    } else doughnut('cpu_percent',[translate('Not available')],[0]);
    setProgress('memory_used_mb',memoryUsed,memoryTotal);
    if (Number.isFinite(memoryTotal) && memoryTotal>0 && Number.isFinite(memoryUsed)) {
      doughnut('memory_used_mb',['Terpakai','Tersedia'],[Math.max(0,memoryUsed),Math.max(0,memoryTotal-memoryUsed)]);
    } else doughnut('memory_used_mb',[translate('Not available')],[0]);
    const diskTotal=Number(latest.disk_total_gb), diskUsed=Number(latest.disk_used_gb);
    if (latest.disk_total_gb != null && latest.disk_used_gb != null && Number.isFinite(diskTotal) && diskTotal>0 && Number.isFinite(diskUsed)) {
      doughnut('disk_used_gb',['Terpakai','Tersedia'],[Math.max(0,diskUsed),Math.max(0,diskTotal-diskUsed)]);
    } else doughnut('disk_used_gb',[translate('Not available')],[0]);
    const select = byId('interface');
    const names = Object.keys(latest.network || {});
    const selected = names.includes(select.value) ? select.value : names.includes(payload.interface) ? payload.interface : names.find(n => n !== 'lo') || names[0];
    if (names.join('\0') !== [...select.options].map(option=>option.value).join('\0')) {
      select.replaceChildren(...names.map(n => new Option(n,n)));
    }
    if (selected) select.value = selected;
    const traffic = latest.network?.[selected] || {};
    show('value-network', 'RX ' + rate(traffic.rx) + ' · TX ' + rate(traffic.tx));
    plot('network',['rx','tx'].map(key=>[key.toUpperCase(),rows.map(row=>row.network[selected]?.[key] ?? null)]),'');
    show('detail-queries',fmt(latest.total_queries));
    show('detail-replies',fmt(latest.total_replies));
    show('detail-load',['load_1m','load_5m','load_15m'].map(k=>fmt(latest[k])).join(' / '));
    show('detail-uptime', latest.uptime_seconds == null ? '—' : Math.floor(latest.uptime_seconds/86400) + ' ' + translate('days') + ' ' + Math.floor(latest.uptime_seconds%86400/3600) + ' ' + translate('hours'));
    for (const [id, data] of [['types',latest.query_types], ['codes',latest.response_codes]]) {
      show('detail-' + id, latest.total_queries == null ? '—' : Object.entries(data || {}).map(([name,value])=>name+' '+fmt(value)).join(' · ') || '—');
    }
    distribution('types',latest.query_types,latest.total_queries != null);
    distribution('codes',latest.response_codes,latest.total_queries != null);
    const statisticsNotice=byId('extended-statistics-notice');
    if(statisticsNotice){
      const hasQueryTypes=Object.keys(latest.query_types||{}).length>0;
      const hasResponseCodes=Object.keys(latest.response_codes||{}).length>0;
      statisticsNotice.hidden=latest.total_queries==null||Number(latest.total_queries)<=0||(hasQueryTypes&&hasResponseCodes);
    }
    plot('dns-totals',[
      ['Kueri',rows.map(row=>row.total_queries == null ? null : Number(row.total_queries))],
      ['Jawaban',rows.map(row=>row.total_replies == null ? null : Number(row.total_replies))]
    ],'');
    plot('load',[
      [translate('1 minute'),rows.map(row=>row.load_1m == null ? null : Number(row.load_1m))],
      [translate('5 minutes'),rows.map(row=>row.load_5m == null ? null : Number(row.load_5m))],
      [translate('15 minutes'),rows.map(row=>row.load_15m == null ? null : Number(row.load_15m))]
    ],'');
  }
  byId('interface').addEventListener('change',render);
  document.addEventListener('languagechange',()=>{
    num=new Intl.NumberFormat(document.documentElement.lang==='id'?'id-ID':'en-US',{maximumFractionDigits:2});
    dashboardTime=new Intl.DateTimeFormat(document.documentElement.lang==='id'?'id-ID':'en-GB',{
      timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
    });
    render();
  });
  document.addEventListener('themechange', () => {
    colors = chartColors();
    themeRevision++;
    render();
  });
  async function refresh() {
    const started = performance.now();
    try {
      const response = await fetch('/api/metrics',{cache:'no-store', signal:AbortSignal.timeout(5000)});
      if (response.status === 401) { location.assign('/login'); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      payload = data;
      render();
    } catch (error) { show('sample',error.message); }
    setTimeout(refresh,Math.max(0,1000-(performance.now()-started)));
  }
  refresh();
})();

// System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource
