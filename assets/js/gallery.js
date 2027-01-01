export function initGallery() {
  // Enhance plain Markdown images only when doing so cannot replace an author's link.
  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    for (const img of document.querySelectorAll('.cyber-prose img[data-gc-preview]')) {
      if (!img.getAttribute('src') || img.closest('a,button,summary,picture') || !/^(https?|file):/.test(img.src)) continue;
      const anchor = document.createElement('a');
      anchor.href = img.src;
      anchor.dataset.galleryImage = '';
      anchor.setAttribute('aria-haspopup', 'dialog');
      img.replaceWith(anchor);
      anchor.append(img);
    }
  }
  const links = [...document.querySelectorAll('.cyber-prose a[data-gallery-image]')];
  if (!links.length) return;
  for (const img of document.querySelectorAll('.gc-picture img[data-original]')) {
    function restore() {
      if (img.dataset.original) {
        img.src = img.dataset.original;
        delete img.dataset.original;
      }
    }
    if (img.complete && !img.naturalWidth) restore();
    else img.addEventListener('error', restore, { once: true });
  }
  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.className = 'gc-viewer';
  dialog.setAttribute('aria-labelledby', 'gc-legend');
  dialog.innerHTML = `
    <div class="gc-viewer-head">
      <span id="gc-count"></span>
      <a target="_blank" rel="noopener"><span data-zh="原图" data-en="Original">原图</span> ↗</a>
      <button type="button" value="close" autofocus><span class="sr-only" data-zh="关闭" data-en="Close">关闭</span>×</button>
    </div>
    <div class="gc-stage"><img alt=""></div>
    <div class="gc-viewer-foot">
      <button type="button" value="prev"><span class="sr-only" data-zh="上一张" data-en="Previous">上一张</span>←</button>
      <span id="gc-legend" aria-live="polite"></span>
      <button type="button" value="next"><span class="sr-only" data-zh="下一张" data-en="Next">下一张</span>→</button>
    </div>`;
  document.body.append(dialog);
  const preview = dialog.querySelector('img');
  const original = dialog.querySelector('a');
  const legend = dialog.querySelector('#gc-legend');
  let group, index;
  function show(n) {
    index = (n + group.length) % group.length;
    const link = group[index];
    const img = link.querySelector('img');
    preview.alt = img.alt;
    original.href = link.href;
    const fallback = img.dataset.original || img.src;
    preview.onerror = () => {
      preview.onerror = null;
      if (preview.src !== fallback) preview.src = fallback;
    };
    preview.src = link.href;
    legend.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent || img.alt;
    dialog.querySelector('#gc-count').textContent = (index + 1) + ' / ' + group.length;
    for (const b of dialog.querySelectorAll('.gc-viewer-foot button')) b.hidden = group.length < 2;
  }
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      const parent = link.closest('.gc-gallery');
      group = links.filter(item => item.closest('.gc-gallery') === parent && item.getClientRects().length);
      if (!group.includes(link)) group = [link];
      show(group.indexOf(link));
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', event => {
    const action = event.target.closest('button')?.value;
    if (action === 'close' || event.target === dialog) dialog.close();
    if (action === 'prev' || action === 'next') show(index + (action === 'next' ? 1 : -1));
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('close', () => {
    preview.onerror = null;
    preview.removeAttribute('src');
  });
}
