import { setupDrink } from './about-drink.js';

const root = document.querySelector('.bio-grid');
const picker = document.querySelector('.bio-picker');
const cover = root.querySelector('.bio-cover');
const shelf = root.querySelector('.bio-shelf');
setupDrink(root);

// Markdown stays a continuous, readable document without JS. Group only direct
// headings here, leaving the internals of shortcodes, video and code blocks alone.
const pages = root.querySelector('.bio-pages');
const original = pages.querySelector('.cyber-prose');
let chapterNumber = 0;
let copy;
for (const node of [...original.childNodes]) {
  const heading = node.nodeName === 'H2';
  if (!copy && node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) continue;
  if (!copy || heading) {
    const spread = document.createElement(heading ? 'section' : 'div');
    spread.className = heading ? 'bio-spread' : 'bio-lead';
    copy = original.cloneNode(false);
    if (heading) {
      spread.dataset.number = String(++chapterNumber).padStart(2,'0');
      node.dataset.number = spread.dataset.number;
    }
    pages.append(spread);
    spread.append(copy);
  }
  // State-preserving moves keep already initialized players and editors alive.
  if (copy.moveBefore && (node.nodeType === 1 || node.nodeType === 3)) copy.moveBefore(node,null);
  else copy.append(node);
}
original.remove();
for (const section of pages.querySelectorAll(':scope > .bio-spread')) {
  const fraction = (Number(section.dataset.number) - 1) / Math.max(1, chapterNumber - 1);
  section.style.setProperty('--chapter-position', (100 * fraction) + '%');
}

const drink = shelf?.querySelector('.pour');
const invite = cover?.querySelector('.bio-invite');
let showDrink = false;
function arrange(view) {
  root.dataset.view = view;
  const permanent = drink?.dataset.placement === 'open' ||
    (drink?.dataset.placement !== 'toggle' && root.dataset.profile === 'portrait');
  if (drink && invite) {
    invite.hidden = permanent;
    invite.setAttribute('aria-expanded',String(permanent || showDrink));
    invite.querySelector('b').textContent = showDrink ? '−' : '＋';
    drink.hidden = !permanent && !showDrink;
    if (drink.parentElement !== cover) cover.append(drink);
  }
  if (shelf) shelf.hidden = !shelf.querySelector(':scope > :not([hidden])');
}
invite?.addEventListener('click', () => {
  showDrink = !showDrink;
  arrange(root.dataset.view);
});
cover?.addEventListener('keydown',event => {
  if (event.key !== 'Escape' || !showDrink || invite?.hidden || drink?.querySelector('dialog[open]') || root.classList.contains('dragging')) return;
  showDrink = false;
  arrange(root.dataset.view);
  invite.focus();
});
arrange(root.dataset.view);

// Track the actual heading IDs supplied by Hugo, including nested headings.
const track = root.querySelector('.bio-map nav');
if (track) {
  const entries = [...track.querySelectorAll('a[href^="#"]')].map(link => ({
    link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1)))
  })).filter(entry => entry.heading);
  const bar = document.querySelector('.os-topbar');
  let current, frame;
  function follow() {
    frame = null;
    // Match the anchor's actual landing position, including document scroll padding.
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const margin = entries.length ? parseFloat(getComputedStyle(entries[0].heading).scrollMarginTop) || 0 : 0;
    const edge = Math.max((bar?.offsetHeight || 0) + track.offsetHeight, padding + margin) + 2;
    let active = entries[0];
    for (const item of entries) {
      if (item.heading.getBoundingClientRect().top > edge) break;
      active = item;
    }
    // At the end of a short page several anchors can share the same scroll position.
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      const target = entries.find(item => item.link.hash === location.hash && item.heading.getBoundingClientRect().top >= edge - 4);
      active = target || (window.scrollY > 0 ? entries.at(-1) : active);
    }
    if (!active || current === active.link) return;
    root.querySelector('.bio-spread.is-current')?.classList.remove('is-current');
    active.heading.closest('.bio-spread')?.classList.add('is-current');
    current?.removeAttribute('aria-current');
    current = active.link;
    current.setAttribute('aria-current','location');
    const rect = current.getBoundingClientRect(), box = track.getBoundingClientRect();
    if (rect.left < box.left || rect.right > box.right) track.scrollLeft += rect.left - box.left - 12;
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(follow); };
  window.addEventListener('scroll',queue,{ passive:true });
  window.addEventListener('resize',queue);
  window.addEventListener('load',queue);
  window.addEventListener('hashchange',queue);
  follow();
}
if (picker) {
  const select = picker.querySelector('select');
  const fold = picker.querySelector('.fold');
  const options = [...select.options];
  const profile = picker.querySelector('.profile-picker');
  const query = new URLSearchParams(location.search);
  if (['letter','portrait','auto'].includes(query.get('profile'))) profile.value = query.get('profile');
  const requested = query.get('v');
  const pick = options.find(o => o.dataset.number === requested);
  if (pick) select.value = pick.value;
  const apply = () => {
    profile.hidden = false;
    root.dataset.profile = profile.value === 'letter' ? 'letter' : 'portrait';
    showDrink = false;
    arrange(select.value);
  };
  apply();
  const refresh = () => {
    fold.textContent = picker.classList.contains('folded') ? options[select.selectedIndex].dataset.number : '−';
  };
  const switchTo = index => {
    select.selectedIndex = (index + options.length) % options.length;
    const url = new URL(location.href);
    url.hash = '';
    url.searchParams.set('v', options[select.selectedIndex].dataset.number);
    if (profile.value !== 'auto') url.searchParams.set('profile',profile.value);
    else url.searchParams.delete('profile');
    history.replaceState(null, '', url);
    apply();
    refresh();
    window.scrollTo({top:0,behavior:'instant'});
    window.dispatchEvent(new Event('resize'));
  };
  profile.addEventListener('change', () => switchTo(select.selectedIndex));
  select.addEventListener('change', () => switchTo(select.selectedIndex));
  picker.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => switchTo(select.selectedIndex + Number(button.dataset.step))));
  fold.addEventListener('click', () => {
    const small = picker.classList.toggle('folded');
    fold.setAttribute('aria-expanded',String(!small));
    refresh();
  });
  picker.hidden = false;
}
