// Run before styles load so the first frame already matches the OS.
(() => {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const system = () => dark.matches ? 'night' : 'day';
  const key = 'glitchct_tab_mode';
  function apply(mode) {
    const manual = mode !== system();
    try {
      if (manual) sessionStorage.setItem(key, mode);
      else sessionStorage.removeItem(key);
    } catch { /* Storage can be unavailable. */ }
    root.dataset.modeSource = manual ? 'manual' : 'system';
    root.dataset.mode = mode;
    document.dispatchEvent(new Event('glitchct:mode'));
  }
  function restore() {
    let saved;
    try { saved = sessionStorage.getItem(key); } catch {}
    apply(saved === 'day' || saved === 'night' ? saved : system());
  }
  restore();
  dark.addEventListener('change', () => apply(system()));
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  document.addEventListener('glitchct:toggle-mode', () => {
    apply(root.dataset.mode === 'day' ? 'night' : 'day');
  });
})();
