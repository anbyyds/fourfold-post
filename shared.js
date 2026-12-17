const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const siteName = location.pathname.split('/').at(-2);
try {
  const key = 'fourfold.visits';
  const visits = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  visits.add(siteName);
  localStorage.setItem(key, JSON.stringify([...visits]));
} catch { /* Visitors can still use the site when storage is disabled. */ }
