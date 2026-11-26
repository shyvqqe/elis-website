(() => {
  'use strict';
  try {
    const base = new URL(window.VIVIAN_CONFIG?.apiBase);
    if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash) return;
    if (window.location.origin === base.origin) return;
    base.pathname = '/dashboard.html';
    base.search = window.location.search;
    base.hash = window.location.hash;
    window.location.replace(base.href);
  } catch {
    // Leave the page usable if an alternate deployment has no API configured.
  }
})();
