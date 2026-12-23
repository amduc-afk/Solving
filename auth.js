// Vues d'authentification : inscription légère (aucun document), connexion, mot de passe oublié.
import { h, t, S, go, ic, shell, field, form, errMsg, refresh, toast } from './ui.js';
import { auth } from './api.js';

const logo = () => h('div', { class: 'ct' }, h('img', { src: 'logo.png', class: 'lg', alt: 'Solving' }));
const pwd = (name, label, ac) => {
  const f = field(label, 'password', name, { ac });
  f.el.append(h('button', { type: 'button', class: 'eye', 'aria-label': t('show_password'),
    onclick: () => { f.input.type = f.input.type === 'password' ? 'text' : 'password'; } }, ic('eye')));
  return f;
};

export function login() {
  const e = field(t('email'), 'email', 'email', { ac: 'email', im: 'email' });
  const p = pwd('password', t('password'), 'current-password');
  const f = form([e.el, p.el, h('a', { href: '#/forgot', class: 'lk' }, t('forgot_link'))], t('sign_in'),
    async (v, fail) => {
      const { error } = await auth.signIn(v.email.trim(), v.password);
      if (error) return fail(errMsg(error));
      await refresh(); go('/home');
    });
  return shell(t('sign_in'), h('div', { class: 'stack' }, logo(), f,
    h('p', { class: 'ct mu' }, t('no_account') + ' ', h('a', { href: '#/mode' }, t('register')))), { back: '/mode' });
}

export function register() {
  let mode = 'client';
  try { mode = sessionStorage.getItem('mode') || 'client'; } catch {}
  const sub = h('span');
  const seg = h('div', { class: 'seg' }, ['client', 'solver'].map((m) => h('button', { type: 'button',
    'aria-pressed': String(m === mode), onclick: (ev) => {
      mode = m; sub.textContent = t('register_as_' + m);
      [...ev.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === ev.currentTarget)));
    } }, t(m))));
  sub.textContent = t('register_as_' + mode);
  const n = field(t('full_name'), 'text', 'full_name', { ac: 'name', ph: 'Ex. : Traoré Moussa' });
  const ph = field(t('phone'), 'tel', 'phone', { ac: 'tel', im: 'tel', val: '+223 ' });
  const em = field(t('email'), 'email', 'email', { ac: 'email', im: 'email' });
  const pw = pwd('password', t('password_min'), 'new-password');
  const terms = h('label', { class: 'chk' }, h('input', { type: 'checkbox', name: 'terms' }), h('span', null, t('accept_terms')));
  const body = h('div', { class: 'stack' });
  const f = form([n.el, ph.el, em.el, pw.el, terms], t('register'), async (v, fail) => {
    const phone = (v.phone || '').replace(/\s/g, '');
    if ((v.full_name || '').trim().length < 3) return fail(t('err.name'));
    if (!/^\+\d{8,15}$/.test(phone)) return fail(t('err.phone'));
    if (!/^\S+@\S+\.\S+$/.test(v.email || '')) return fail(t('err.email'));
    if ((v.password || '').length < 8) return fail(t('err.password'));
    if (!v.terms) return fail(t('err.terms'));
    const { data, error } = await auth.signUp({ email: v.email.trim(), password: v.password,
      full_name: v.full_name.trim(), phone, mode });
    if (error) return fail(errMsg(error));
    if (data.user && data.user.identities?.length === 0) return fail(t('err.already_registered'));
    if (data.session) { await refresh(); return go('/home'); }
    body.replaceChildren(h('div', { class: 'card ct stack' }, h('span', { class: 'ico big' }, ic('mail-check')),
      h('h2', null, t('check_email_title')), h('p', { class: 'mu' }, t('check_email_text')),
      h('a', { class: 'btn', href: '#/login' }, t('sign_in'))));
    window.lucide?.createIcons();
  });
  body.append(seg, h('p', { class: 'chip on' }, ic('shield-check'), ' ', t('no_documents')), f,
    h('p', { class: 'ct mu' }, t('have_account') + ' ', h('a', { href: '#/login' }, t('sign_in'))));
  return shell(t('register'), body, { back: '/mode' });
}

export function forgot() {
  const e = field(t('email'), 'email', 'email', { ac: 'email', im: 'email' });
  const f = form([e.el], t('send_link'), async (v, fail) => {
    const { error } = await auth.reset(v.email.trim());
    if (error) return fail(errMsg(error));
    toast(t('link_sent'));
  });
  return shell(t('forgot_title'), h('div', { class: 'stack' }, h('p', { class: 'mu' }, t('forgot_help')), f), { back: '/login' });
}

export function reset() {
  const p = pwd('password', t('new_password'), 'new-password');
  const f = form([p.el], t('save'), async (v, fail) => {
    if ((v.password || '').length < 8) return fail(t('err.password'));
    const { error } = await auth.setPassword(v.password);
    if (error) return fail(errMsg(error));
    toast(t('password_updated')); await refresh(); go('/home');
  });
  return shell(t('reset_title'), f);
}
