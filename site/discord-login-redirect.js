(() => {
  'use strict';
  const status = document.getElementById('login-status');
  const link = document.getElementById('login-link');
  try {
    const base = new URL(window.VIVIAN_CONFIG?.apiBase);
    if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash) {
      throw new Error('Discord sign-in is not configured.');
    }
    base.pathname = '/auth/discord';
    base.search = window.location.search;
    base.hash = window.location.hash;
    link.href = base.href;
    status.textContent = 'Переходим к входу через Discord…';
    window.location.replace(base.href);
  } catch {
    status.textContent = 'Ссылка на вход временно недоступна.';
  }
})();
