/* Custom PWA installation lifecycle. No browser sniffing is used to invoke
   native installation; iOS uses a manual Add to Home Screen guide. */
(() => {
  'use strict';
  let promptEvent = null;
  let installedThisSession = false;
  let knownInstalled = false;
  try { knownInstalled = localStorage.getItem('smart-launcher-installed') === 'yes'; } catch {}
  const remember = value => { knownInstalled = value; try { if(value) localStorage.setItem('smart-launcher-installed','yes'); else localStorage.removeItem('smart-launcher-installed'); } catch {} };
  let busy = false;
  const modes = ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay']
    .map(mode => matchMedia('(display-mode: ' + mode + ')'));
  const button = document.getElementById('installApp');
  const dialog = document.getElementById('installHelp');
  const help = document.getElementById('installHelpText');
  const onIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const chromium = /Chrome|Chromium|Edg|OPR/i.test(navigator.userAgent) && !onIOS;
  const standalone = () => navigator.standalone === true || modes.some(m => m.matches);
  const installed = () => installedThisSession || knownInstalled || standalone();
  const update = () => {
    button.hidden = installed() || busy || !window.isSecureContext || (!promptEvent && !onIOS && !chromium);
  };
  // The browser emits a fresh event when (and only when) eligible to install.
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    installedThisSession = false;
    if (!standalone()) remember(false);
    update();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    installedThisSession = true;
    remember(true);
    update();
    if (dialog.open) dialog.close();
  });
  for (const mode of modes) {
    const onModeChange = () => { if (standalone()) remember(true); update(); };
    if (mode.addEventListener) mode.addEventListener('change', onModeChange);
    else if (mode.addListener) mode.addListener(onModeChange);
  }
  window.addEventListener('pageshow', update);
  button.addEventListener('click', async () => {
    if (installed() || busy) return;
    if (promptEvent) {
      const event = promptEvent;
      promptEvent = null;
      busy = true;
      update();
      try {
        await event.prompt();
        const result = await event.userChoice;
        if (result && result.outcome === 'accepted') { installedThisSession = true; remember(true); }
      } catch (err) {
        // If the browser invalidates a one-shot event, do not reuse it.
        console.warn('Install prompt unavailable:', err);
      } finally {
        busy = false;
        update();
      }
      return;
    }
    if (onIOS && !installed()) {
      help.innerHTML = '<p>1. Buka menu <span>Share / Kongsi</span> pada pelayar.</p>' +
        '<p>2. Pilih <span>Add to Home Screen / Tambah ke Skrin Utama</span>.</p>' +
        '<p>3. Pilih <span>Add</span>, kemudian buka ikon Smart Launcher pada skrin utama.</p>' +
        '<p style="font-size:.82rem">Butang Install akan disembunyikan apabila aplikasi dibuka dalam mod standalone.</p>';
      dialog.showModal();
    } else if (chromium && !installed()) {
      help.innerHTML = '<p>Jika dialog pemasangan automatik belum tersedia, buka menu pelayar <span>⋮ / …</span>.</p>' +
        '<p>Pilih <span>Install app</span> atau <span>Add to Home screen</span>, kemudian sahkan pemasangan.</p>' +
        '<p style="font-size:.82rem">Jika pilihan itu tiada, pastikan laman dibuka melalui HTTPS, muat semula laman dan cuba lagi. Jika aplikasi sudah dipasang, bukanya melalui ikon aplikasi.</p>';
      dialog.showModal();
    }
  });
  document.getElementById('closeInstallHelp').addEventListener('click', () => dialog.close());
  document.getElementById('doneInstallHelp').addEventListener('click', () => dialog.close());
  if (standalone()) remember(true);
  update();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(err => console.warn('Service worker:', err));
    });
  }
})();
