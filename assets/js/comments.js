export function initComments() {
  const panel = document.querySelector('.gc-comments');
  if (!panel) return;
  const mount = panel.querySelector('.giscus');
  const status = panel.querySelector('.gc-comment-status');
  const root = document.documentElement;
  const host = 'https://giscus.app';
  const skin = { day: 'gruvbox_light', night: 'transparent_dark' };
  const config = () => ({
    theme: skin[root.dataset.mode] || skin.night,
    lang: root.dataset.lang === 'en' ? 'en' : 'zh-CN'
  });
  const frame = () => mount.querySelector('iframe');
  let timer, script, lastConfig;

  function tellFrame() {
    const next = config();
    if (!frame()?.contentWindow || (lastConfig?.theme === next.theme && lastConfig?.lang === next.lang)) return;
    frame().contentWindow.postMessage({ giscus: { setConfig: next } }, host);
    lastConfig = next;
  }
  // The cross-origin iframe cannot read local HTTP files or CSS served without CORS.
  async function checkSkin(mode) {
    const url = new URL(panel.dataset[mode], location.href);
    if (url.protocol !== 'https:' || url.origin !== location.origin) return;
    try {
      const res = await fetch(url, { method: 'HEAD', credentials: 'omit' });
      const allow = res.headers.get('access-control-allow-origin');
      if (res.ok && ['*', host].includes(allow) && res.headers.get('content-type')?.includes('text/css')) {
        skin[mode] = url.href;
        if (mode === root.dataset.mode) tellFrame();
      }
    } catch { /* Keep the built-in palette. */ }
  }
  function failed() {
    clearTimeout(timer);
    status.hidden = false;
    status.classList.add('failed');
  }
  function connect() {
    status.classList.remove('failed');
    status.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(failed, 18000);
    if (frame()) {
      lastConfig = null;
      frame().src = frame().src;
      return;
    }
    script?.remove();
    script = document.createElement('script');
    const { repo, repoId, category, categoryId } = panel.dataset;
    lastConfig = config();
    Object.assign(script.dataset, { repo, repoId, category, categoryId,
      mapping: 'pathname', strict: '0', reactionsEnabled: '1', emitMetadata: '1',
      inputPosition: 'bottom', ...lastConfig });
    script.src = host + '/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onerror = failed;
    panel.append(script);
  }
  function start() {
    window.addEventListener('message', event => {
      const message = event.data?.giscus;
      if (event.origin !== host || event.source !== frame()?.contentWindow || !message) return;
      if (message.resizeHeight) {
        clearTimeout(timer);
        status.hidden = true;
      }
      const link = message.discussion?.url;
      if (link?.startsWith?.('https://github.com/' + panel.dataset.repo + '/discussions/')) {
        panel.querySelector('header a').href = link;
      }
    });
    mount.addEventListener('load', tellFrame, true);
    new MutationObserver(tellFrame).observe(root, { attributes: true, attributeFilter: ['data-mode','data-lang'] });
    status.querySelector('button').onclick = connect;
    checkSkin('day');
    checkSkin('night');
    connect();
  }
  if (!('IntersectionObserver' in window) || new URLSearchParams(location.search).has('giscus')) return start();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    start();
  }, { rootMargin: '650px 0px' });
  observer.observe(panel);
}
