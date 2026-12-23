let dict = {};
export const t = (key) => dict[key] ?? key;

export async function loadLang(lang = localStorage.getItem('lang') || 'fr') {
  try {
    const res = await fetch(`i18n/${lang}.json`);
    dict = await res.json();
  } catch { dict = {}; }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  localStorage.setItem('lang', lang);
}
export const currentLang = () => document.documentElement.lang;
