import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const root = fileURLToPath(new URL('../', import.meta.url));
const js = readFileSync(join(root, 'assets/js/radio.js'), 'utf8').replace('export function', 'function');

function build(t, config, media) {
  const dir = mkdtempSync(join(tmpdir(), 'gc-radio-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'radio.toml');
  writeFileSync(file, config);
  execFileSync('hugo', ['--config', 'hugo.toml,' + file, '--destination', join(dir, 'site'),
    '--baseURL', 'https://example.org/blog/', '--noBuildLock'], {
    cwd: root, env: { ...process.env, HUGO_RESOURCEDIR: join(dir, 'cache') }
  });
  const dom = new JSDOM(readFileSync(join(dir, 'site/index.html'), 'utf8'),
    { url: 'https://example.org/blog/', runScripts: 'outside-only' });
  const win = dom.window;
  if (media) win.matchMedia = () => media;
  t.after(() => win.close());
  const doc = win.document;
  const el = id => doc.getElementById(id);
  const audio = doc.querySelector('.radio-dock audio');
  if (audio) {
    let paused = true;
    Object.defineProperty(audio, 'paused', { get: () => paused });
    audio.play = async () => { paused = false; audio.onplaying(); };
    audio.pause = () => { paused = true; audio.onpause(); };
    audio.load = () => { audio.currentTime = 0; };
  }
  win.eval(js + '\ninitRadio({read: () => null, save: () => {}})');
  return { doc, el, audio, click: id => el(id).click() };
}

test('drawer lives above the footer, preview never loads audio', t => {
  const { doc, el, audio, click } = build(t, '[params]\nicp = "TEST-123"');
  assert.equal(doc.querySelector('.sidebar-stack .radio-dock'), null);
  assert.ok(doc.querySelector('.radio-anchor + .site-footer'));
  assert.equal(doc.querySelector('.footer-icp').href, 'https://beian.miit.gov.cn/');
  assert.equal(doc.querySelector('.footer-icp').textContent, 'TEST-123');
  assert.equal(doc.querySelector('.footer-moe'), null);
  assert.equal(el('radioDeck').hidden, true);
  click('listen');
  assert.equal(el('radioDeck').hidden, false);
  assert.equal(el('radioStatus').textContent, '静音演示');
  assert.equal(audio.hasAttribute('src'), false);
  click('jukeboxNextBtn');
  assert.match(el('radioNumber').textContent, /02/);
  doc.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(el('radioDeck').hidden, true);
  assert.equal(el('radioQuick').getAttribute('aria-pressed'), 'true');
  click('radioQuick');
  assert.equal(el('listen').getAttribute('aria-pressed'), 'false');
});

test('station config, URLs, controls, loading error and shared fallback', async t => {
  const { doc, el, audio, click } = build(t, `
[[params.radio.night]]
title = "Night"
src = "https://example.org/night.mp3?a=1&b=2"
[[params.radio.night]]
title = "Local"
src = "radio/local.mp3"
[[params.radio.tracks]]
title = "Shared"
src = "https://example.org/shared.mp3"
`);
  assert.equal(doc.querySelector('.footer-icp'), null);
  assert.equal(doc.querySelector('.footer-registrations'), null);
  assert.equal(audio.hasAttribute('src'), false);
  click('radioQuick');
  assert.equal(audio.src, 'https://example.org/night.mp3?a=1&b=2');
  audio.currentTime = 21;
  click('radioQuick');
  click('radioQuick');
  assert.equal(audio.currentTime, 21);
  click('jukeboxNextBtn');
  assert.equal(audio.src, 'https://example.org/blog/radio/local.mp3');
  assert.equal(audio.paused, false);
  click('radioMute');
  assert.ok(audio.muted);
  audio.onended();
  assert.equal(el('jukeboxTrackName').textContent, 'Night');
  doc.documentElement.dataset.mode = 'day';
  await Promise.resolve();
  assert.equal(el('jukeboxTrackName').textContent, 'Shared');
  assert.equal(audio.src, 'https://example.org/shared.mp3');
  click('radioQuick');
  audio.play = async () => { throw new Error('Unavailable'); };
  click('radioQuick');
  await new Promise(resolve => setImmediate(resolve));
  assert.match(el('radioStatus').textContent, /失败/);
  assert.equal(el('radioDeck').hidden, false);
  assert.equal(el('radioQuick').getAttribute('aria-pressed'), 'false');
});

test('NetEase embeds mount on demand, survive folding, and unload on track or station changes', async t => {
  // Synthetic identifiers, jsdom does not load external resources.
  const { doc, el, audio, click } = build(t, `
[[params.radio.night]]
title = "First"
netease = "0000"
[[params.radio.night]]
title = "Second"
type = "playlist"
netease = "0001"
[[params.radio.day]]
title = "Day"
type = "album"
netease = "0002"
[[params.radio.day]]
title = "No source"
netease = "invalid"
`);
  const frame = () => doc.querySelector('#radioPlayer iframe');
  assert.equal(frame(), null);
  assert.equal(el('radioFiles'), null);
  assert.equal(el('radioPage'), null);
  click('listen');
  const first = frame();
  assert.equal(first.src, 'https://music.163.com/outchain/player?type=2&id=0000&auto=0&height=66');
  assert.equal(first.height, '86');
  assert.equal(el('radioEject').hidden, false);
  click('radioToggle');
  assert.equal(el('radioDeck').hidden, true);
  assert.equal(frame(), first);
  click('radioToggle');
  assert.equal(frame(), first);
  el('radioQueue').children[1].click();
  assert.equal(first.isConnected, false);
  assert.equal(frame().height, '450');
  assert.equal(new URL(frame().src).searchParams.get('type'), '0');
  click('radioToggle');
  doc.documentElement.dataset.mode = 'day';
  await Promise.resolve();
  assert.equal(frame(), null);
  click('radioToggle');
  assert.equal(new URL(frame().src).searchParams.get('type'), '1');
  el('radioQueue').children[1].click();
  assert.equal(frame(), null);
  assert.equal(el('radioStatus').textContent, '未接入音源');
  doc.documentElement.dataset.mode = 'night';
  await Promise.resolve();
  assert.equal(frame().title, 'First');
  assert.equal(doc.querySelectorAll('#radioPlayer iframe').length, 1);
  click('radioEject');
  assert.equal(frame(), null);
  assert.equal(el('radioDeck').hidden, true);
  assert.equal(el('radioEject').hidden, true);
  assert.equal(audio.hasAttribute('src'), false);
});

test('mobile shortcut folds on document scroll without unloading the player', t => {
  let change;
  const media = { matches: true, addEventListener: (name, fn) => { change = fn; } };
  const { doc, el, click } = build(t, '[[params.radio.night]]\ntitle="First"\nnetease="0000"', media);
  const win = doc.defaultView;
  const scroll = y => { win.scrollY = y; win.dispatchEvent(new win.Event('scroll')); };
  assert.equal(doc.querySelector('.os-controls #radioPocket'), el('radioPocket'));
  assert.equal(el('radioPocket').getAttribute('aria-expanded'), 'false');
  assert.equal(el('radioPlayer').firstChild, null);
  click('radioPocket');
  const frame = el('radioPlayer').firstChild;
  assert.ok(frame);
  assert.equal(el('radioPocket').getAttribute('aria-expanded'), 'true');
  el('radioQueue').dispatchEvent(new win.Event('scroll'));
  scroll(10);
  assert.equal(el('radioDeck').hidden, false);
  scroll(60);
  assert.equal(el('radioDeck').hidden, true);
  assert.equal(doc.activeElement, el('radioPocket'));
  click('radioPocket');
  assert.equal(el('radioPlayer').firstChild, frame);
  doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(doc.activeElement, el('radioPocket'));
  click('radioPocket');
  media.matches = false;
  change();
  assert.equal(el('radioPocket'), null);
  scroll(180);
  assert.equal(el('radioDeck').hidden, false);
  assert.equal(el('radioPlayer').firstChild, frame);
  media.matches = true;
  change();
  click('radioEject');
  assert.equal(el('radioPlayer').firstChild, null);
  assert.equal(doc.activeElement, el('radioPocket'));
});

test('disabled radio leaves no dock or home action', t => {
  const { doc, el } = build(t, '[params]\nenableJukebox = false');
  assert.equal(doc.querySelector('.radio-anchor'), null);
  assert.equal(el('listen'), null);
});

test('Moe registration alone normalizes the full label and uses the static detail page', t => {
  const { doc } = build(t, '[params]\nicp = "   "\nmoeICP = " 萌ICP备00123456号 "');
  assert.equal(doc.querySelector('.footer-icp'), null);
  const link = doc.querySelector('.footer-center .footer-moe');
  assert.equal(link.textContent, '萌ICP备00123456号');
  assert.equal(link.href, 'https://icp.gov.moe/00123456.html');
});

test('both registrations show in order with separate destinations', t => {
  const { doc } = build(t, `
[params]
icp = "TEST-123"
icpURL = "https://example.org/icp"
moeICP = "12345678"
moeICPURL = "https://example.org/moe"
`);
  const links = Array.from(doc.querySelectorAll('.footer-registrations a'));
  assert.deepEqual(links.map(a => a.textContent), ['TEST-123', '萌ICP备12345678号']);
  assert.deepEqual(links.map(a => a.href), ['https://example.org/icp', 'https://example.org/moe']);
});
