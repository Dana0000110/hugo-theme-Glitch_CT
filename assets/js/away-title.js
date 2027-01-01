export function initAwayTitle() {
  const config = document.getElementById('away-titles');
  if (!config) return;
  const lines = JSON.parse(config.textContent);
  const choices = list => Array.isArray(list)
    ? [...new Set(list.filter(s => typeof s === 'string' && s.trim()).map(s => s.trim()))]
    : [];
  const zh = choices(lines.zh);
  const en = choices(lines.en);
  let original, previous;

  function leave() {
    if (original !== undefined) return;
    const pool = document.documentElement.dataset.lang === 'en' && en.length ? en : zh.length ? zh : en;
    if (!pool.length) return;
    const options = pool.length === 1 ? pool : pool.filter(s => s !== previous);
    original = document.title;
    previous = options[Math.floor(Math.random() * options.length)];
    document.title = previous;
  }
  function restore() {
    if (original === undefined) return;
    document.title = original;
    original = undefined;
  }
  function sync() {
    if (document.hidden || !document.hasFocus()) leave();
    else restore();
  }
  window.addEventListener('blur', leave);
  window.addEventListener('focus', restore);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', restore);
  window.addEventListener('pageshow', sync);
  sync();
}
