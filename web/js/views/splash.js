import { t } from '../core/i18n.js';
import { navigate } from '../core/router.js';

export function splashView() {
  const el = document.createElement('section');
  el.className = 'splash';
  el.innerHTML = `
    <img src="assets/logo.png" alt="Solving">
    <p class="muted">${t('slogan')}</p>
    <div class="progress" role="progressbar" aria-label="${t('loading')}"></div>`;
  setTimeout(() => navigate('/mode'), 1200);
  return el;
}
