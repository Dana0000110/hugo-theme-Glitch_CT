// Only attached to pages containing GitHub badges. No credentials, third-party scripts or HTML.
(() => {
  const pending = new Map();
  const ttl = 10 * 60 * 1000;
  async function metrics(path, release) {
    const key = 'glitchct_badge:' + path;
    try {
      const cached = JSON.parse(sessionStorage.getItem(key));
      if (cached && cached.until > Date.now()) return cached.values;
    } catch { /* private browsing */ }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch('https://api.github.com/repos/' + path, {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      if (!response.ok) throw new Error('GitHub unavailable');
      const data = await response.json();
      const values = release
        ? { 'github-release': data[0]?.tag_name }
        : { 'github-stars': data.stargazers_count, 'github-forks': data.forks_count };
      try {
        sessionStorage.setItem(key, JSON.stringify({ until: Date.now() + ttl, values }));
      } catch { /* use the response without caching */ }
      return values;
    } finally {
      clearTimeout(timeout);
    }
  }
  async function update(badge) {
    const { repo, metric } = badge.dataset;
    const release = metric === 'github-release';
    const path = repo.toLowerCase() + (release ? '/releases?per_page=1' : '');
    if (!pending.has(path)) pending.set(path, metrics(path, release));
    try {
      const value = (await pending.get(path))[metric];
      if (release ? typeof value !== 'string' || !value.trim() : !Number.isSafeInteger(value) || value < 0) return;
      badge.querySelector('.gc-badge-text').textContent = release ? value : value.toLocaleString('en-US');
    } catch { /* keep the author's fallback and working repository link */ }
  }
  const badges = document.querySelectorAll('.gc-badge[data-repo][data-metric]');
  if (!('IntersectionObserver' in window)) return badges.forEach(update);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      update(entry.target);
    }
  }, {rootMargin: '160px'});
  badges.forEach(badge => observer.observe(badge));
})();
