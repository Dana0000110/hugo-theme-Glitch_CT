// Keep one record per article. Always rank the whole collection before paging.
export function rankPosts(posts, query) {
  const q = query.trim().toLowerCase();
  const groups = [[], [], [], [], []];
  for (const post of posts) {
    const title = post.title.toLowerCase();
    let rank;
    if (!q || title === q) rank = 0;
    else if (title.includes(q)) rank = 1;
    else if (post.tags?.some(tag => tag.toLowerCase().includes(q))) rank = 2;
    else if (post.summary?.toLowerCase().includes(q)) rank = 3;
    else if (post.excerpt?.toLowerCase().includes(q)) rank = 4;
    else continue;
    const source = (rank === 4 ? post.excerpt : post.summary) || '';
    const at = source.toLowerCase().indexOf(q);
    const start = Math.max(0, at - 15);
    groups[rank].push({ post, snippet: (start ? '…' : '') + source.slice(start) });
  }
  return groups.flat();
}

function highlight(el, text, q) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) { el.textContent = text; return; }
  const mark = document.createElement('mark');
  mark.textContent = text.slice(i, i + q.length);
  el.append(text.slice(0, i), mark, text.slice(i + q.length));
}

export function initSearch(t) {
  const dialog = document.getElementById('searchDialog');
  const input = document.getElementById('cyberSearchInput');
  const results = document.getElementById('cyberSearchResults');
  const trigger = document.getElementById('openSearchBtn');
  if (!dialog || !trigger || !input || !results) return;
  let index, pending;
  function render() {
    if (!index) return;
    results.replaceChildren();
    results.scrollTop = 0;
    const query = input.value.trim().toLowerCase();
    const hits = rankPosts(index, query);
    if (!hits.length) {
      results.textContent = t('没有找到相关日志。', 'No matching logs.');
      return;
    }
    const count = document.createElement('div');
    count.className = 'search-count';
    const more = document.createElement('button');
    more.className = 'search-more';
    more.textContent = t('显示更多', 'Show more');
    results.append(count, more);
    let shown = 0;
    function appendBatch() {
      const next = document.createDocumentFragment();
      for (const { post, snippet } of hits.slice(shown, shown + 12)) {
        const link = document.createElement('a');
        link.href = post.permalink;
        const date = document.createElement('time');
        date.textContent = post.date;
        const title = document.createElement('strong');
        highlight(title, post.title, query);
        const excerpt = document.createElement('p');
        highlight(excerpt, snippet, query);
        link.append(date, title, excerpt);
        next.append(link);
        shown++;
      }
      const first = next.firstElementChild;
      more.before(next);
      more.hidden = shown === hits.length;
      count.textContent = t('日志', 'Logs') + '  ' + shown + ' / ' + hits.length;
      return first;
    }
    more.addEventListener('click', () => appendBatch()?.focus());
    appendBatch();
  }
  async function openSearch() {
    dialog.showModal();
    input.select();
    if (!index) {
      results.textContent = t('正在读取档案…', 'Loading…');
      try {
        pending ||= fetch(dialog.dataset.indexUrl).then(response => {
          if (!response.ok) throw Error(response.status);
          return response.json();
        });
        const data = await pending;
        if (!Array.isArray(data)) throw Error('Invalid search index');
        index = data;
      } catch {
        pending = null;
        results.textContent = t('无法载入日志，请稍后重试。', 'Unable to load logs. Try again later.');
        return;
      }
    }
    render();
  }
  trigger.addEventListener('click', openSearch);
  document.getElementById('closeSearchBtn').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('glitchct:language', () => { if (dialog.open) render(); });
  input.addEventListener('input', render);
  dialog.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.target === input && e.key === 'Enter') results.querySelector('a')?.click();
    if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
    const items = [input, ...results.querySelectorAll('a,button:not([hidden])')];
    const current = items.indexOf(e.target);
    if (current < 0) return;
    e.preventDefault();
    items[current + (e.key === 'ArrowDown' ? 1 : -1)]?.focus();
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dialog.open ? dialog.close() : openSearch();
    }
  });
}
