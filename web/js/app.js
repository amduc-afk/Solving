import { loadLang, t } from './core/i18n.js';
import { initTheme } from './core/theme.js';
import { route, setNotFound, startRouter, navigate } from './core/router.js';
import { splashView } from './views/splash.js';
import { modeView } from './views/mode.js';
import { statusView } from './views/status.js';

initTheme();
await loadLang();

route('/', splashView);
route('/mode', modeView);
route('/status', statusView);
setNotFound(() => {
  const el = document.createElement('section');
  el.className = 'stack center';
  el.innerHTML = `<h1>${t('coming_soon')}</h1><p class="muted">${t('coming_phase4')}</p>
    <button class="btn btn-ghost" id="back">${t('back')}</button>`;
  el.querySelector('#back').addEventListener('click', () => navigate('/mode'));
  return el;
});

startRouter(document.getElementById('app'));

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
