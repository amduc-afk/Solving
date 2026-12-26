// Noyau : DOM sûr (jamais d'innerHTML avec des données), i18n, thème, composants.
import { auth, db } from './api.js';

export const S = { session: null, profile: null };
let D = {};
export const t = (k) => D[k] ?? k;
export const go = (p) => { location.hash = '#' + p; };
export const fmt = (n) => new Intl.NumberFormat('fr-FR').format(n ?? 0).replace(/[\u202f\u00a0]/g, ' ');
export const ic = (name) => h('i', { 'data-lucide': name });

export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
  return e;
}

export async function loadLang() {
  try { D = await (await fetch('fr.json')).json(); } catch { D = {}; }
  document.documentElement.lang = 'fr';
}
export function applyTheme(v) {
  try { if (v) localStorage.setItem('theme', v); v = localStorage.getItem('theme') || 'system'; } catch { v = v || 'system'; }
  document.documentElement.dataset.theme = v;
}
export async function refresh() {
  S.session = await auth.session();
  S.profile = S.session ? await db.profile() : null;
}
export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast.id); toast.id = setTimeout(() => { el.hidden = true; }, 2800);
}
export const errMsg = (e) => {
  const m = (e?.message || '').toLowerCase();
  return t(m.includes('invalid login') ? 'err.invalid_login' : m.includes('not confirmed') ? 'err.email_not_confirmed'
    : m.includes('is invalid') ? 'err.email_refused' : m.includes('already') ? 'err.already_registered' : m.includes('password') ? 'err.weak_password'
    : m.includes('rate') ? 'err.rate' : 'err.generic');
};

const NAV = [['/home', 'home', 'nav.home'], ['/categories', 'layout-grid', 'nav.categories'],
  ['/skills', 'badge-check', 'nav.skills', 1], ['/settings', 'user', 'nav.profile']];

export function shell(title, body, o = {}) {
  const solver = S.profile?.active_mode === 'solver';
  return h('div', { class: 'app' },
    h('header', { class: 'hd' },
      o.back ? h('a', { href: '#' + o.back, class: 'bk', 'aria-label': t('back') }, ic('arrow-left')) : null,
      h('h1', null, title)),
    h('main', { class: 'bd' }, body),
    o.nav && S.session ? h('nav', { class: 'nav' },
      NAV.filter((n) => !n[3] || solver).map((n) =>
        h('a', { href: '#' + n[0], class: n[0] === o.nav ? 'on' : '' }, ic(n[1]), h('span', null, t(n[2]))))) : null);
}

export function field(label, type, name, o = {}) {
  const input = h('input', { type, name, id: name, placeholder: o.ph, autocomplete: o.ac || 'off',
    inputmode: o.im, value: o.val, required: true });
  return { el: h('label', { class: 'fld' }, h('span', null, label), input), input };
}

export function form(fields, label, onSubmit) {
  const err = h('p', { class: 'err', role: 'alert' });
  const btn = h('button', { class: 'btn', type: 'submit' }, label);
  const f = h('form', { class: 'stack', novalidate: true, onsubmit: async (e) => {
    e.preventDefault(); err.textContent = ''; btn.disabled = true;
    try { await onSubmit(Object.fromEntries(new FormData(f)), (m) => { err.textContent = m; }); }
    finally { btn.disabled = false; }
  } }, ...fields, err, btn);
  return f;
}
