import { t } from '../core/i18n.js';

const ICONS = {
  client: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  solver: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>'
};

export function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message; el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, 2600);
}

export function modeView() {
  let chosen = 'client';
  const el = document.createElement('section');
  el.className = 'stack';
  el.innerHTML = `
    <div class="hero">
      <img src="assets/logo.png" alt="Solving">
      <h1>${t('welcome')}</h1>
      <p>${t('choose_profile')}</p>
    </div>
    <div class="choice-grid">
      ${['client', 'solver'].map((m) => `
        <button class="card choice" data-mode="${m}" aria-pressed="${m === chosen}">
          <span class="icon">${ICONS[m]}</span><strong>${t(m)}</strong>
          <span class="muted">${t(m + '_hint')}</span>
        </button>`).join('')}
    </div>
    <button class="btn" id="go">${t('continue')}</button>
    <p class="center muted">${t('have_account')} <a href="#/login">${t('sign_in')}</a></p>
    <p class="center"><a href="#/status" class="muted">${t('app_status')}</a></p>`;

  el.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
    chosen = b.dataset.mode;
    el.querySelectorAll('.choice').forEach((x) => x.setAttribute('aria-pressed', x === b));
  }));
  el.querySelector('#go').addEventListener('click', () => {
    try { sessionStorage.setItem('signup_mode', chosen); } catch {}
    toast(t('coming_phase4'));
  });
  return el;
}
