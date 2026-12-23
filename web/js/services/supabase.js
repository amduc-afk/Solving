import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../config.js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// Test de connexion : lecture publique des catégories actives (autorisée par la RLS).
export async function pingSupabase() {
  const start = performance.now();
  const { count, error } = await supabase
    .from('categories').select('id', { count: 'exact', head: true });
  return { ok: !error, ms: Math.round(performance.now() - start), count, error };
}
