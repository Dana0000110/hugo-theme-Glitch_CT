// Keep the source readable without JS or when parsing fails. Only load the
// local, fingerprinted renderer when the first diagram approaches the viewport.
export function initDiagrams() {
  const diagrams = [...document.querySelectorAll('.gc-diagram[data-library]')];
  if (!diagrams.length) return;
  let library;
  function load() {
    return library ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = diagrams[0].dataset.library;
      script.integrity = diagrams[0].dataset.integrity;
      script.onload = () => resolve(window.mermaid);
      script.onerror = reject;
      document.head.append(script);
    });
  }
  const active = new Set();
  const root = document.documentElement;
  let revision = 0, queue = Promise.resolve();
  function draw(el) {
    const state = revision;
    queue = queue.then(async () => {
      const renderer = await load();
      if (revision !== state) return;
      const style = getComputedStyle(root);
      const color = name => style.getPropertyValue('--' + name).trim();
      const node = el.querySelector('.gc-plot');
      const details = el.querySelector('details');
      const code = [...details.querySelectorAll('pre code')].pop() || details.querySelector('pre');
      const text = code.cloneNode(true);
      text.querySelectorAll('.ln').forEach(line => line.remove());
      renderer.initialize({
        startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true,
        theme: 'base', htmlLabels: false, themeVariables: {
          darkMode: root.dataset.mode !== 'day',
          background: color('panel'), primaryColor: color('bg'),
          primaryTextColor: color('text'), primaryBorderColor: color('cyan'),
          secondaryColor: color('panel'), tertiaryColor: color('bg'),
          lineColor: color('pink'), textColor: color('text'),
          edgeLabelBackground: color('panel'), fontFamily: color('sans')
        }
      });
      const { svg } = await renderer.render('gc-graph-' + diagrams.indexOf(el) + '-' + state, text.textContent);
      if (revision !== state) return;
      const first = !node.firstElementChild;
      node.innerHTML = svg;
      if (first) details.open = false;
    }).catch(() => {
      el.querySelector('.gc-plot').replaceChildren();
      el.querySelector('details').open = true;
    });
  }
  function reveal(el) {
    active.add(el);
    draw(el);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        reveal(entry.target);
      }
    }, { rootMargin: '300px' });
    diagrams.forEach(el => observer.observe(el));
  } else diagrams.forEach(reveal);
  new MutationObserver(() => {
    revision++;
    active.forEach(draw);
  }).observe(root, { attributes: true, attributeFilter: ['data-mode', 'data-cocktail-theme'] });
}
