// Démarrage, routeur par hash, vues principales (accueil, catégories, compétences, profil).
import { h, t, S, go, ic, fmt, toast, shell, loadLang, applyTheme, refresh } from './ui.js';
import { sb, db, auth } from './api.js';
import { login, register, forgot, reset } from './auth.js';
import { APP_VERSION } from './config.js';

const root = document.getElementById('app');
const COL = ['#7C3AED', '#2563EB', '#DB2777', '#16A34A', '#D97706', '#0284C7'];
let CATS = null;
const loadCats = async () => CATS ?? (CATS = (await db.categories()).data || []);

function splash() {
  setTimeout(() => { if (location.hash.length < 3) go(S.session ? '/home' : '/mode'); }, 900);
  return h('div', { class: 'splash' }, h('div', { class: 'badge' }, h('img', { src: 'logo.png', alt: 'Solving' })),
    h('p', { class: 'mu' }, t('slogan')), h('i', { class: 'bar' }));
}

function mode() {
  let m = 'client';
  try { m = sessionStorage.getItem('mode') || 'client'; } catch {}
  const cards = ['client', 'solver'].map((k) => h('button', { class: 'card choice', type: 'button',
    'aria-pressed': String(k === m), onclick: (e) => { m = k;
      cards.forEach((c) => c.setAttribute('aria-pressed', String(c === e.currentTarget))); } },
    h('span', { class: 'ico' }, ic(k === 'client' ? 'user' : 'briefcase')), h('b', null, t(k)), h('small', { class: 'mu' }, t(k + '_hint'))));
  return h('div', { class: 'app' },
    h('div', { class: 'hero' }, h('div', { class: 'badge sm' }, h('img', { src: 'logo.png', alt: 'Solving' })),
      h('h1', null, t('welcome')), h('p', null, t('choose_profile'))),
    h('main', { class: 'bd stack' }, h('div', { class: 'g2' }, cards),
      h('button', { class: 'btn', onclick: () => { try { sessionStorage.setItem('mode', m); } catch {} go('/register'); } }, t('continue')),
      h('p', { class: 'ct mu' }, t('have_account') + ' ', h('a', { href: '#/login' }, t('sign_in'))),
      h('p', { class: 'ct' }, h('a', { href: '#/categories', class: 'mu' }, t('browse_categories')))));
}

function modeSwitch(p) {
  return h('div', { class: 'seg' }, ['client', 'solver'].map((m) => h('button', { type: 'button',
    'aria-pressed': String(p.active_mode === m), onclick: async () => {
      if (p.active_mode === m) return;
      const { error } = await db.setMode(p.id, m);
      if (error) return toast(t('err.generic'));
      await refresh(); render();
    } }, t(m))));
}
const stat = (label, value, icon) => h('div', { class: 'card stat' }, h('span', { class: 'ico' }, ic(icon)),
  h('small', { class: 'mu' }, label), h('b', null, value));
const action = (icon, label, href) => h(href ? 'a' : 'div', { class: 'card act' + (href ? '' : ' off'), href: href ? '#' + href : null },
  h('span', { class: 'ico' }, ic(icon)), h('b', null, label), href ? null : h('small', { class: 'chip' }, t('soon')));

async function home() {
  const p = S.profile, solver = p.active_mode === 'solver';
  const [w, x] = await Promise.all([db.wallet(), solver ? db.skills(p.id) : db.missionCount(p.id)]);
  return shell(t('hello') + ' ' + p.full_name.split(' ')[0], h('div', { class: 'stack' }, modeSwitch(p),
    h('div', { class: 'g2' }, stat(t('wallet_available'), fmt(w.data?.available_balance) + ' FCFA', 'wallet'),
      solver ? stat(t('my_skills'), x.data?.length ?? 0, 'badge-check') : stat(t('my_missions'), x.count ?? 0, 'briefcase')),
    h('div', { class: 'g2' }, action('layout-grid', t('browse_categories'), '/categories'),
      solver ? action('badge-check', t('choose_skills'), '/skills') : action('plus-circle', t('create_mission')))), { nav: '/home' });
}

async function cats(pid) {
  const all = await loadCats();
  const parent = pid ? all.find((c) => c.id === pid) : null;
  const tiles = all.filter((c) => (c.parent_id || null) === (pid || null)).map((c, i) =>
    h('a', { class: 'tile', style: '--tint:' + COL[i % 6], href: '#/categories/' + c.id + (pid ? '/missions' : '') },
      h('span', { class: 'ti' }, ic(c.icon_key)), h('b', null, t(c.name_key))));
  return shell(parent ? t(parent.name_key) : t('categories'), h('div', { class: 'grid' }, tiles),
    { back: parent ? '/categories' : S.session ? '/home' : '/mode', nav: '/categories' });
}

async function catMissions(id) {
  const all = await loadCats();
  const c = all.find((x) => x.id === id);
  const { data } = await db.missions(id);
  const list = (data || []).map((m) => h('div', { class: 'card stack' }, h('b', null, m.title),
    h('div', { class: 'row' }, h('span', { class: 'mu' }, m.deadline ? new Date(m.deadline).toLocaleDateString('fr-FR') : t('no_deadline')),
      h('b', { class: 'pr' }, fmt(m.budget) + ' FCFA'))));
  return shell(c ? t(c.name_key) : t('categories'), list.length ? h('div', { class: 'stack' }, list)
    : h('div', { class: 'card ct mu' }, t('no_missions')), { back: c?.parent_id ? '/categories/' + c.parent_id : '/categories', nav: '/categories' });
}

async function skills() {
  if (S.profile.active_mode !== 'solver') { go('/home'); return h('div'); }
  const all = await loadCats();
  const { data } = await db.skills(S.profile.id);
  const mine = new Set((data || []).map((r) => r.category_id));
  const toggle = (c) => async (e) => {
    const b = e.currentTarget, on = b.getAttribute('aria-pressed') === 'true';
    b.disabled = true;
    const { error } = on ? await db.rmSkill(S.profile.id, c.id) : await db.addSkill(S.profile.id, c.id);
    b.disabled = false;
    if (error) toast(t('err.generic')); else b.setAttribute('aria-pressed', String(!on));
  };
  return shell(t('nav.skills'), h('div', { class: 'stack' }, h('p', { class: 'mu' }, t('skills_help')),
    all.filter((c) => !c.parent_id).map((r) => h('section', { class: 'card stack' }, h('b', null, t(r.name_key)),
      h('div', { class: 'chips' }, all.filter((c) => c.parent_id === r.id).map((c) =>
        h('button', { type: 'button', class: 'chip', 'aria-pressed': String(mine.has(c.id)), onclick: toggle(c) }, t(c.name_key))))))),
    { nav: '/skills' });
}

function settings() {
  const p = S.profile, cur = document.documentElement.dataset.theme;
  return shell(t('nav.profile'), h('div', { class: 'stack' },
    h('div', { class: 'card row' }, h('div', { class: 'av' }, p.full_name[0].toUpperCase()),
      h('div', { class: 'grow' }, h('b', null, p.full_name), h('div', { class: 'mu' }, S.session.user.email), h('div', { class: 'mu' }, p.phone || ''))),
    modeSwitch(p),
    h('div', { class: 'card stack' }, h('b', null, t('theme')), h('div', { class: 'seg' }, ['system', 'light', 'dark'].map((v) =>
      h('button', { type: 'button', 'aria-pressed': String(cur === v), onclick: (e) => { applyTheme(v);
        [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, t('theme.' + v))))),
    h('a', { class: 'card row', href: '#/status' }, t('app_status'), ic('chevron-right')),
    h('button', { class: 'btn o', onclick: async () => { await auth.signOut(); S.session = S.profile = null; go('/mode'); } }, t('logout'))),
    { nav: '/settings' });
}

async function status() {
  const r = await db.ping();
  const row = (a, b) => h('div', { class: 'row' }, h('span', null, a), b);
  return shell(t('app_status'), h('div', { class: 'card stack' },
    row(t('supabase_connection'), h('b', { class: r.ok ? 'ok' : 'err' }, r.ok ? 'OK (' + r.ms + ' ms)' : t('error'))),
    r.ok ? row(t('categories_loaded'), h('b', null, r.count)) : null,
    row(t('version'), h('b', null, APP_VERSION)), row(t('theme'), h('b', null, document.documentElement.dataset.theme)),
    row(t('online'), h('b', null, navigator.onLine ? t('yes') : t('no')))), { back: S.session ? '/settings' : '/mode' });
}

const R = { '': splash, mode, login, register, forgot, reset, home, skills, settings, status, categories: () => cats(null) };
const PRIVATE = ['home', 'skills', 'settings'], GUEST = ['mode', 'login', 'register', 'forgot'];

async function render() {
  const parts = (location.hash.slice(1).split('?')[0] || '/').split('/').filter(Boolean);
  const k = parts[0] || '';
  if (S.session && !S.profile) {
    await refresh();
    if (!S.profile) { await auth.signOut(); S.session = null; toast(t('err.no_profile')); }
  }
  if (PRIVATE.includes(k) && !S.session) return go('/login');
  if (GUEST.includes(k) && S.session) return go('/home');
  let view = R[k];
  if (k === 'categories' && parts[1]) view = () => (parts[2] === 'missions' ? catMissions(parts[1]) : cats(parts[1]));
  try {
    root.replaceChildren(view ? await view() : h('div', { class: 'ct' }, h('p', null, t('not_found')), h('a', { href: '#/' }, t('back'))));
  } catch {
    root.replaceChildren(h('div', { class: 'ct stack' }, h('p', null, t('error')), h('button', { class: 'btn', onclick: render }, t('retry'))));
  }
  window.lucide?.createIcons();
  window.scrollTo(0, 0);
}

(async () => {
  await loadLang(); applyTheme(); await refresh();
  sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') go('/reset'); });
  window.addEventListener('hashchange', render);
  await render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
