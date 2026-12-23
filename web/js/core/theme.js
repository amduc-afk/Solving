export function initTheme() {
  let saved = 'system';
  try { saved = localStorage.getItem('theme') || 'system'; } catch {}
  document.documentElement.dataset.theme = saved;
}
export const currentTheme = () => document.documentElement.dataset.theme;
