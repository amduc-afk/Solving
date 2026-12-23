import { t, currentLang } from '../core/i18n.js';
import { currentTheme } from '../core/theme.js';
import { pingSupabase } from '../services/supabase.js';
import { APP_VERSION } from '../config.js';

const row = (label, value) => `<div class="row"><span>${label}</span><strong>${value}</strong></div>`;

export async function statusView() {
  const r = await pingSupabase();
  const badge = r.ok
    ? `<span class="badge ok">OK (${r.ms} ms)</span>`
    : `<span class="badge err">${t('error')}</span>`;
  const el = document.createElement('section');
  el.className = 'stack';
  el.innerHTML = `
    <a href="#/mode" aria-label="${t('back')}">&larr; ${t('back')}</a>
    <h1>${t('app_status')}</h1>
    <div class="card stack">
      <div class="row"><span>${t('supabase_connection')}</span>${badge}</div>
      ${r.ok ? row(t('categories_loaded'), r.count) : ''}
      ${row(t('version'), APP_VERSION)}
      ${row(t('language'), currentLang())}
      ${row(t('theme'), currentTheme())}
      ${row(t('online'), navigator.onLine ? t('yes') : t('no'))}
    </div>
    <p class="muted">${t('status_help')}</p>`;
  return el;
}
