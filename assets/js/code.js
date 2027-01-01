export function initCodeTools(t) {
  document.querySelectorAll('.cyber-prose pre').forEach(pre => {
    if (pre.closest('.highlight')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'highlight';
    pre.replaceWith(wrapper);
    wrapper.append(pre);
  });
  document.querySelectorAll('.cyber-prose .highlight').forEach((block, index) => {
    const code = Array.from(block.querySelectorAll('pre code')).pop() || block.querySelector('pre');
    if (!code || block.querySelector(':scope > .code-tools')) return;
    const toolbar = document.createElement('div');
    toolbar.className = 'code-tools';
    const language = document.createElement('span');
    const frame = block.closest('.gc-code');
    const name = frame?.dataset.title;
    language.textContent = name || code.dataset.lang || 'code';
    if (name) {
      language.className = 'code-name';
      language.title = name;
    }

    // Mermaid already has a native disclosure for its source.
    const foldable = !block.closest('.gc-diagram');
    const fold = document.createElement('button');
    const pane = document.createElement('div');
    const count = document.createElement('small');
    const setOpen = open => {
      if (!foldable) return;
      fold.setAttribute('aria-expanded', String(open));
      block.classList.toggle('code-closed', !open);
      wrap.hidden = !open;
      if (open) pane.removeAttribute('hidden');
      else pane.setAttribute('hidden', 'onbeforematch' in pane ? 'until-found' : '');
      fold.title = open ? t('收起代码', 'Collapse code') : t('展开代码', 'Expand code');
    };
    if (foldable) {
      const lines = code.textContent.replace(/\r?\n$/, '').split('\n').length;
      count.dataset.zh = lines + ' 行';
      count.dataset.en = lines + (lines === 1 ? ' line' : ' lines');
      count.textContent = t(count.dataset.zh, count.dataset.en);
      pane.className = 'code-body';
      pane.id = 'gc-source-' + index;
      pane.append(...block.childNodes);
      block.append(pane);
      fold.type = 'button';
      fold.className = 'code-fold';
      fold.setAttribute('aria-controls', pane.id);
      fold.append(language, count);
      fold.addEventListener('click', () => setOpen(pane.hasAttribute('hidden')));
      pane.addEventListener('beforematch', () => setOpen(true));
      document.addEventListener('glitchct:language', () => {
        fold.title = pane.hasAttribute('hidden') ? t('展开代码', 'Expand code') : t('收起代码', 'Collapse code');
      });
    }

    const wrap = document.createElement('button');
    wrap.type = 'button';
    wrap.setAttribute('aria-pressed', 'false');
    wrap.dataset.zh = '换行';
    wrap.dataset.en = 'Wrap';
    wrap.textContent = t('换行', 'Wrap');
    function toggleWrap(keepPosition) {
      const top = toolbar.getBoundingClientRect().top;
      const enabled = block.classList.toggle('wrap-code');
      wrap.setAttribute('aria-pressed', String(enabled));
      if (enabled) {
        const labels = block.querySelectorAll('.lnt');
        if (labels.length) code.querySelectorAll('.line').forEach((line, i) => {
          line.dataset.line = labels[i]?.textContent.trim() || '';
        });
      }
      // Keep the toolbar in place when long lines change the block height.
      const delta = toolbar.getBoundingClientRect().top - top;
      if (keepPosition && delta) window.scrollBy({ top: delta, behavior: 'instant' });
    }
    wrap.addEventListener('click', () => toggleWrap(true));

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy-btn';
    button.setAttribute('aria-live', 'polite');
    button.dataset.zh = '复制';
    button.dataset.en = 'Copy';
    button.textContent = t('复制', 'Copy');
    let reset;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        // Hugo can place line numbers inside code instead of in a separate column.
        const text = code.cloneNode(true);
        text.querySelectorAll('.ln').forEach(number => number.remove());
        await navigator.clipboard.writeText(text.textContent);
        button.textContent = t('已复制', 'Copied');
      } catch {
        setOpen(true);
        window.getSelection().selectAllChildren(code);
        button.textContent = 'Ctrl + C';
      }
      reset = setTimeout(() => { button.textContent = t('复制', 'Copy'); }, 1600);
    });
    toolbar.append(foldable ? fold : language, wrap, button);
    block.prepend(toolbar);
    if (frame?.hasAttribute('data-wrap')) toggleWrap(false);
    setOpen(!frame?.hasAttribute('data-collapsed') || !!pane.querySelector(':target'));
  });
}
