import { initCodeTools } from './code.js';
import { initTypeIt } from './typeit.js';
import './ftg.js';
import { initDiagrams } from './diagrams.js';
import { initWriting } from './writing.js';
import { initSearch } from './search.js';
import { initReading } from './reading.js';
import { initRadio } from './radio.js';
import { initComments } from './comments.js';
import { initGallery } from './gallery.js';
import { initPlayers } from './players.js';
import { initSidebar } from './sidebar.js';
import { initAwayTitle } from './away-title.js';

const root = document.documentElement;
const byId = id => document.getElementById(id);
const preferences = {
  read(key) {
    try { return localStorage.getItem('glitchct_' + key); } catch { return null; }
  },
  save(key, value) {
    try { localStorage.setItem('glitchct_' + key, value); } catch { /* private browsing */ }
  }
};

const archiveLabels = {
  zh: { nav_posts: '文章', nav_tags: '标签', nav_categories: '分类' },
  en: { nav_posts: 'Posts', nav_tags: 'Tags', nav_categories: 'Categories' }
};
let currentLang = preferences.read('lang') === 'en' ? 'en' : 'zh';
const t = (zh, en) => currentLang === 'en' ? en : zh;
function setLanguage(lang) {
  currentLang = root.dataset.lang = lang;
  document.querySelectorAll('[data-zh][data-en], [data-i18n]').forEach(el => {
    const label = el.dataset[lang] || archiveLabels[lang][el.dataset.i18n];
    if (label) el.textContent = label;
  });
  const searchInput = byId('cyberSearchInput');
  if (searchInput) searchInput.placeholder = t('搜索日志、标签…', 'Search logs and tags…');
  byId('crtToggleBtn').title = t('切换 CRT 扫描线', 'Toggle CRT scanlines');
  updateModeButton();
  document.dispatchEvent(new Event('glitchct:language'));
}

const modeButton = byId('modeToggle');
function updateModeButton() {
  const day = root.dataset.mode === 'day';
  const manual = root.dataset.modeSource === 'manual';
  const action = day ? t('切换至夜间模式', 'Switch to night mode') : t('切换至日间模式', 'Switch to day mode');
  modeButton.title = manual
    ? t('恢复跟随系统', 'Follow system again') + ' · ' + action
    : t('跟随系统', 'Following system') + ' · ' + action;
  modeButton.setAttribute('aria-label', modeButton.title);
}
document.addEventListener('glitchct:mode', updateModeButton);
modeButton.addEventListener('click', () => document.dispatchEvent(new Event('glitchct:toggle-mode')));
function setCRT(enabled) {
  document.body.classList.toggle('crt-active', enabled);
  byId('crtToggleBtn').setAttribute('aria-pressed', String(enabled));
}

function initIndicators() {
  const clock = byId('osClock');
  if (clock) {
    const tick = () => { clock.textContent = new Date().toTimeString().slice(0, clock.hasAttribute('data-short') ? 5 : 8); };
    tick();
    setInterval(tick, 1000);
  }
  const progress = byId('readingLaser');
  if (progress) {
    const update = () => {
      const height = root.scrollHeight - innerHeight;
      progress.style.transform = 'scaleX(' + (height ? Math.min(1, scrollY / height) : 0) + ')';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
}

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playClickBlip(freq = 520) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0.035, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.06);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.065);
}

function playMixChord() {
  [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
    setTimeout(() => playClickBlip(f), idx * 55);
  });
}


function initReaderOutline() {
  const disclosure = document.querySelector('.reader-outline');
  const toc = document.querySelector('.toc-widget nav');
  if (!disclosure || !toc) return;

  const topbar = document.querySelector('.os-topbar');
  const widget = toc.closest('.toc-widget');
  const desktopSlot = toc.parentElement;
  const current = disclosure.querySelector('.reader-section');
  const smallScreen = matchMedia('(max-width: 900px)');
  const sections = Array.from(toc.querySelectorAll('a[href^="#"]'), link => ({
    link,
    heading: byId(link.getAttribute('href').slice(1)) || byId(decodeURIComponent(link.hash.slice(1)))
  })).filter(entry => entry.heading);
  if (!sections.length) return;

  let active;
  // Move only the menu's own scrollbar, never the article.
  function revealActive() {
    if (!active || (smallScreen.matches && !disclosure.open)) return;
    const scroller = smallScreen.matches ? toc : desktopSlot;
    const box = scroller.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    if (row.top < box.top + 6 || row.bottom > box.bottom - 6) {
      scroller.scrollTop += row.top - box.top - (scroller.clientHeight - row.height) / 2;
    }
  }
  function update() {
    // Account for the sticky site navigation and the mobile outline.
    const edge = (topbar?.offsetHeight || 0) + disclosure.offsetHeight + 24;
    let start = 0;
    let end = sections.length;
    while (start < end) {
      const mid = (start + end) >> 1;
      if (sections[mid].heading.getBoundingClientRect().top <= edge) start = mid + 1;
      else end = mid;
    }
    const atEnd = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
    const index = atEnd ? sections.length - 1 : Math.max(0, start - 1);
    const link = sections[index].link;
    if (link === active) return;
    active?.removeAttribute('aria-current');
    active = link;
    active.setAttribute('aria-current', 'location');
    current.textContent = active.textContent;
    revealActive();
  }
  function placeOutline() {
    disclosure.open = false;
    disclosure.hidden = !smallScreen.matches;
    widget.hidden = smallScreen.matches;
    (smallScreen.matches ? disclosure : desktopSlot).append(toc);
    update();
    revealActive();
  }
  disclosure.addEventListener("toggle", revealActive);
  window.addEventListener("resize", revealActive);
  placeOutline();
  smallScreen.addEventListener('change', placeOutline);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  document.querySelector('.cyber-prose')?.addEventListener('toggle', update, true);
  disclosure.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      disclosure.open = false;
      disclosure.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (disclosure.open && (!disclosure.contains(event.target) || event.target.closest('a'))) {
      disclosure.open = false;
    }
  });
}

function initReader() {
  initReaderOutline();
  initCodeTools(t);
  initTypeIt();
}



const crt = preferences.read('crt');
setCRT(crt ? crt === 'on' : document.body.classList.contains('crt-active'));
byId('crtToggleBtn').addEventListener('click', () => {
  const enabled = !document.body.classList.contains('crt-active');
  setCRT(enabled);
  preferences.save('crt', enabled ? 'on' : 'off');
});
byId('langToggleBtn').addEventListener('click', () => {
  setLanguage(t('en', 'zh'));
  preferences.save('lang', currentLang);
});

initSidebar({ playClickBlip, playMixChord, getLang: () => currentLang });
initRadio(preferences);
initGallery();
setLanguage(currentLang);
initAwayTitle();
initIndicators();
const back = byId('lostBack');
if (back && history.length > 1) {
  back.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.back();
  });
}

const dialogue = byId('lostDialogue');
if (dialogue) {
  const lines = dialogue.querySelectorAll('.lost-line');
  let index = 0;
  dialogue.addEventListener('click', () => {
    lines[index].hidden = true;
    index = (index + 1) % lines.length;
    lines[index].hidden = false;
    byId('lostPage').textContent = (index + 1) + ' / ' + lines.length;
  });
}
initReader();
initComments();
initPlayers();
initSearch(t);
initReading(preferences, t);
initWriting();
initDiagrams();
