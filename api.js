// Services : seul fichier qui parle à Supabase.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';

export const sb = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const back = () => location.origin + location.pathname;

export const auth = {
  signUp: (v) => sb.auth.signUp({ email: v.email, password: v.password, options: {
    emailRedirectTo: back(),
    data: { full_name: v.full_name, phone: v.phone, mode: v.mode, preferred_language: 'fr', terms_accepted: 'true' } } }),
  signIn: (email, password) => sb.auth.signInWithPassword({ email, password }),
  signOut: () => sb.auth.signOut(),
  reset: (email) => sb.auth.resetPasswordForEmail(email, { redirectTo: back() }),
  setPassword: (password) => sb.auth.updateUser({ password }),
  session: async () => (await sb.auth.getSession()).data.session,
};

export const db = {
  profile: async () => { const { data, error } = await sb.rpc('get_my_profile'); return !error && data?.id ? data : null; },
  wallet: () => sb.from('wallets').select('available_balance').maybeSingle(),
  missionCount: (uid) => sb.from('missions').select('id', { count: 'exact', head: true }).eq('client_id', uid),
  categories: () => sb.from('categories').select('id,name_key,icon_key,parent_id,sort_order').order('sort_order'),
  missions: (cid) => sb.from('missions').select('id,title,budget,deadline').eq('category_id', cid)
    .eq('status', 'published').order('published_at', { ascending: false }).range(0, 19),
  skills: (uid) => sb.from('solver_skills').select('category_id').eq('solver_id', uid),
  addSkill: (uid, cid) => sb.from('solver_skills').insert({ solver_id: uid, category_id: cid }),
  rmSkill: (uid, cid) => sb.from('solver_skills').delete().eq('solver_id', uid).eq('category_id', cid),
  setMode: (uid, m) => sb.from('profiles').update(m === 'solver'
    ? { active_mode: 'solver', mode_solver: true } : { active_mode: 'client', mode_client: true }).eq('id', uid),
  ping: async () => {
    const t0 = performance.now();
    const { count, error } = await sb.from('categories').select('id', { count: 'exact', head: true });
    return { ok: !error, ms: Math.round(performance.now() - t0), count };
  },
};
