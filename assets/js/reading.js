export function initReading(preferences, t) {
  const controls = document.querySelector('[data-log-layout] .view-switch');
  if (controls) {
    const archive = controls.closest('[data-log-layout]');
    const options = controls.querySelectorAll('button[data-layout]');
    const select = value => {
      archive.dataset.logLayout = value === 'years' ? 'years' : 'cards';
      for (const button of options) button.setAttribute('aria-pressed', String(button.dataset.layout === archive.dataset.logLayout));
    };
    // Card pages beyond the first have no duplicate copy of the entire archive.
    const yearsURL = archive.dataset.yearsUrl;
    const requested = new URL(location.href).searchParams.get('view');
    const preferred = requested === 'years' ? 'years' : preferences.read('archive');
    select(yearsURL ? 'cards' : preferred || archive.dataset.logLayout);
    for (const button of options) button.addEventListener('click', () => {
      const layout = button.dataset.layout;
      preferences.save('archive', layout);
      if (layout === 'years' && yearsURL) {
        location.assign(yearsURL);
        return;
      }
      select(layout);
      if (layout === 'cards' && requested === 'years') {
        const url = new URL(location.href);
        url.searchParams.delete('view');
        history.replaceState(history.state, '', url);
      }
    });
    controls.hidden = false;
  }

  function attachCopy(button, label, hash = '') {
    let reset;
    button.addEventListener('click', async () => {
      const url = new URL(location.href);
      url.search = '';
      url.hash = hash;
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(url.href);
        label.textContent = hash ? '✓' : t('已复制', 'Copied');
        reset = setTimeout(() => { label.textContent = hash ? '#' : t('复制链接', 'Copy link'); }, 1600);
      } catch {
        window.prompt(t('复制链接', 'Copy link'), url.href);
      }
    });
  }
  const link = document.querySelector('.article-link');
  if (link) {
    link.hidden = false;
    attachCopy(link, link.querySelector('span'));
  }
  for (const heading of document.querySelectorAll('.cyber-prose:not([data-no-anchors]) :is(h2,h3,h4,h5,h6)[id]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'heading-link';
    button.textContent = '#';
    const title = heading.textContent.trim();
    const localize = () => {
      button.title = t('复制段落链接', 'Copy section link');
      button.setAttribute('aria-label', button.title + ' ' + title);
    };
    localize();
    document.addEventListener('glitchct:language', localize);
    attachCopy(button, button, encodeURIComponent(heading.id));
    heading.append(button);
  }
}
