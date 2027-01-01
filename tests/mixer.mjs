// Run from the theme root: node tests/mixer.mjs [Hugo output directory].
// Only use trusted local builds. The tests execute the page's own compiled JS.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { drinks } from '../assets/js/drinks.js';
import { quotes } from '../assets/js/quotes.js';

// Also allow jsdom to be installed outside the repository via NODE_PATH.
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const output = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../exampleSite/public/', import.meta.url));
const html = readFileSync(join(output, 'index.html'), 'utf8');

function setup(t, reducedMotion = false, markup = html) {
  const dom = new JSDOM(markup, { url: 'https://example.test/', runScripts: 'outside-only' });
  const { window } = dom;
  const { document } = window;
  const errors = [];
  window.addEventListener('error', event => errors.push(event.message));
  t.after(() => {
    window.close();
    assert.deepEqual(errors, [], 'No uncaught errors during interactions');
  });

  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.matchMedia = query => Object.assign(new window.EventTarget(), {
    matches: query.includes('prefers-color-scheme') || reducedMotion && query.includes('prefers-reduced-motion')
  });

  const all = selector => Array.from(document.querySelectorAll(selector));
  const get = selector => {
    const el = document.querySelector(selector);
    assert.ok(el, 'Missing element ' + selector);
    return el;
  };
  const click = selector => get(selector).click();
  const key = (selector, key) => get(selector).dispatchEvent(
    new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  );

  // Ignore stale fingerprints, inline scripts and external resources.
  const entry = all('script[src]').map(script => new URL(script.src).pathname)
    .map(path => path.match(/\/js\/(main(?:\.[a-f0-9]+)?\.js)$/i)?.[1]).find(Boolean);
  assert.ok(entry, 'Build the site with Hugo before running the tests');
  new Script(get('#glitchct-appearance').textContent).runInContext(dom.getInternalVMContext());
  const filename = join(output, 'js', entry);
  new Script(readFileSync(filename, 'utf8'), { filename }).runInContext(dom.getInternalVMContext());
  if (markup === html) get('#btcMixer');

  function assertAmount(amount) {
    assert.equal(get('#mixTotal').textContent, String(amount).padStart(2, '0'));
    assert.equal(get('.shaker').style.getPropertyValue('--level'), amount * 5 + '%');
  }
  return { window, document, all, get, click, key, assertAmount };
}

test('single ingredient adjustments, empty shaker, capacity and reset', t => {
  const { window, document, all, get, click, key, assertAmount } = setup(t);
  assertAmount(0);
  assert.ok(all('[data-remove]').every(button => button.disabled));
  click('#mixerMixBtn');
  assert.ok(get('#drinkPopup').hidden);

  const ade = '[data-chem=ade]';
  click(ade);
  key(ade, 'ArrowUp');
  assertAmount(2);
  get(ade).dispatchEvent(new window.MouseEvent('contextmenu', { bubbles: true }));
  assertAmount(1);
  click('[data-remove=ade]');
  assert.equal(document.activeElement, get(ade));
  key(ade, 'ArrowDown');
  assertAmount(0);

  for (let i = 0; i < 21; i++) click('[data-chem=kar]');
  assertAmount(20);
  assert.equal(get('[data-chem=kar] .chem-cnt').textContent, '20');
  assert.equal(all('[data-chem=kar] .chem-meter .lit').length, 10);
  click('#mixerMixBtn');
  assert.equal(get('#drinkPopup').hidden, false);
  assert.equal(get('#drinkPopup').dataset.drink, 'A Mess');
  assert.equal(window.localStorage.getItem('glitchct_cocktail_theme'), null);
  click('#drinkClose');
  click('#mixerResetBtn');
  assertAmount(0);
  assert.equal(all('.chem-meter .lit').length, 0);
});

test('off-menu drink preserves the current theme and the mixture for another try', t => {
  const { window, document, click, get, key, all, assertAmount } = setup(t);
  const popup = get('#drinkPopup');
  click('#recipeToggle');
  assert.equal(all('.recipe-choice').length, 29);
  click('[data-recipe="Beer"]');
  click('#mixerMixBtn');
  click('#drinkClose');
  click('[data-prep=ice]');
  click('#mixerMixBtn');
  assert.equal(popup.dataset.drink, 'A Mess');
  assert.equal(get('#drinkName').textContent, '乱七八糟的饮品');
  assert.equal(get('#drinkFlavor').textContent, '???');
  assert.ok(get('.drink-art > .mess'));
  assert.ok(popup.classList.contains('typing'));
  click('#drinkAdvance');
  assert.equal(get('#drinkLine').textContent, quotes['A Mess'][0]);
  click('#langToggleBtn');
  assert.equal(get('#drinkName').textContent, 'A Mess');
  assert.equal(get('#drinkLine').textContent, quotes['A Mess'][1]);
  key('#drinkAdvance', 'Escape');
  assert.equal(document.activeElement, get('#mixerMixBtn'));
  assert.equal(get('#mixerDrinkTitle').textContent, 'A Mess');
  assert.equal(document.documentElement.dataset.cocktailTheme, 'bubbly');
  assert.equal(window.localStorage.getItem('glitchct_cocktail_theme'), 'bubbly');
  assertAmount(10);
  assert.equal(get('[data-prep=ice]').getAttribute('aria-pressed'), 'true');
  click('[data-prep=ice]');
  click('#mixerMixBtn');
  assert.equal(popup.dataset.drink, 'Beer');
});

test('dialogue completion, focus, language, preparation and recipe navigation', t => {
  const { document, get, click, key, all } = setup(t);
  const popup = get('#drinkPopup');
  const controls = all('.chem-grid, .mixer-prep, .mixer-actions');
  click('[data-chem=ade]');
  click('[data-chem=ade]');
  click('[data-chem=del]');
  click('#mixerMixBtn');
  assert.equal(popup.dataset.drink, 'Sugar Rush');
  assert.ok(popup.classList.contains('typing'));
  assert.ok(controls.every(group => group.inert));
  assert.equal(document.activeElement, get('#drinkAdvance'));
  click('#drinkAdvance');
  assert.equal(get('#drinkLine').textContent, quotes['Sugar Rush'][0]);
  assert.equal(popup.hidden, false);
  click('#drinkAdvance');
  assert.ok(popup.hidden);
  assert.ok(controls.every(group => !group.inert));
  assert.equal(document.activeElement, get('#mixerMixBtn'));

  click('[data-prep=aged]');
  click('#mixerMixBtn');
  assert.equal(popup.dataset.drink, 'Sparkle Star');
  click('#langToggleBtn');
  assert.equal(get('#drinkFlavor').textContent, 'Sweet');
  assert.equal(get('#drinkLine').textContent, quotes['Sparkle Star'][1]);
  key('#drinkAdvance', 'Escape');
  assert.ok(popup.hidden);

  click('#mixerMixBtn');
  click('#recipeToggle');
  assert.ok(popup.hidden);
  assert.equal(get('#recipeList').hidden, false);
  key('.recipe-choice', 'ArrowDown');
  assert.equal(document.activeElement, all('.recipe-choice')[1]);
  key('.recipe-choice', 'Escape');
  assert.ok(get('#recipeList').hidden);
  assert.equal(document.activeElement, get('#recipeToggle'));

  click('#recipeToggle');
  get('#recipeFlavor').value = 'bottled';
  get('#recipeFlavor').dispatchEvent(new document.defaultView.Event('change'));
  assert.equal(all('.recipe-choice').length, 4);
  assert.ok(get('#recipeDouble').disabled);
  click('[data-recipe="Mulan Tea"]');
  assert.ok(popup.hidden);
  click('#mixerMixBtn');
  assert.equal(popup.dataset.drink, 'Mulan Tea');
  click('#drinkClose');
  assert.equal(document.activeElement, get('#mixerMixBtn'));
  click('#recipeToggle');
  click('[data-recipe="Rum"]');
  click('#mixerMixBtn');
  click('body');
  assert.ok(popup.hidden);
  click('#mixerResetBtn');
  assert.equal(document.documentElement.dataset.cocktailTheme, 'default');
});

test('all recipes, optional KAR, valid doubles and direct serves with reduced motion', t => {
  const { window, get, click, all, assertAmount } = setup(t, true);
  click('#langToggleBtn');
  let mixed = 0;
  let bottled = 0;
  for (const size of [1, 2]) {
    click('#mixerResetBtn');
    click('#recipeToggle');
    if (size === 2) click('#recipeDouble');
    const choices = all('.recipe-choice').map(button => button.dataset.recipe);
    for (const drink of drinks) {
      const total = drink.parts.reduce((sum, n) => sum + n, 0) * size;
      const available = total <= 20 && (!drink.special || size === 1);
      assert.equal(choices.includes(drink.name), available, drink.name + ' ×' + size);
      if (!available) continue;
      if (get('#recipeList').hidden) click('#recipeToggle');
      click('[data-recipe="' + drink.name + '"]');
      assert.ok(get('#drinkPopup').hidden, 'Selection waits for Mix: ' + drink.name);
      const maxKAR = drink.optional ? 20 - total : 0;
      for (let extra = 0; extra <= maxKAR; extra++) {
        if (extra) click('[data-chem=kar]');
        assertAmount(total + extra);
        if (drink.special) bottled++;
        else mixed++;
        click('#mixerMixBtn');
        assert.equal(get('#drinkPopup').hidden, false, drink.name);
        assert.equal(get('#drinkPopup').dataset.drink, drink.name);
        assert.equal(get('#drinkName').textContent, drink.name + (size === 2 ? ' ×2' : ''));
        assert.equal(get('#drinkLine').textContent, quotes[drink.name][1]);
        assert.equal(window.localStorage.getItem('glitchct_cocktail_theme'), drink.flavor);
        click('#drinkAdvance');
        assert.ok(get('#drinkPopup').hidden);
      }
    }
  }
  assert.equal(mixed, 226);
  assert.equal(bottled, 4);
});

test('open book allows every manual control, reset and mixing without collapsing', t => {
  const { click, get, all, assertAmount } = setup(t, true);
  click('#recipeToggle');
  click('[data-chem=bro]');
  click('[data-remove=bro]');
  assertAmount(0);
  for (const key of ['ice', 'aged', 'blend']) {
    click('[data-prep=' + key + ']');
    assert.equal(get('[data-prep=' + key + ']').getAttribute('aria-pressed'), 'true');
    assert.ok(!get('#recipeList').hidden);
  }
  click('#mixerResetBtn');
  assert.ok(all('[data-prep]').every(button => button.getAttribute('aria-pressed') === 'false'));
  click('[data-chem=ade]');
  click('[data-chem=ade]');
  click('[data-chem=del]');
  click('#mixerMixBtn');
  assert.equal(get('#drinkPopup').dataset.drink, 'Sugar Rush');
  click('#drinkClose');
  assert.equal(get('#recipeToggle').getAttribute('aria-expanded'), 'true');
  click('#recipeToggle');
  assert.ok(get('#recipeList').hidden);
});

test('pin collapses the book without filling, snapshots size and stays through reset and language changes', t => {
  const { click, get, all, key, document, assertAmount } = setup(t, true);
  const parts = () => all('#recipeParts span').map(cell => cell.lastChild.textContent);
  click('[data-chem=bro]');
  click('[data-prep=blend]');
  click('#recipeToggle');
  click('#recipeDouble');
  key('#recipeItems .recipe-pin', 'ArrowDown');
  assert.equal(document.activeElement, all('#recipeItems .recipe-pin')[1]);
  click('[data-recipe="Blue Fairy"] + .recipe-pin');
  assert.ok(get('#recipeList').hidden);
  assert.equal(get('#recipeToggle').getAttribute('aria-expanded'), 'false');
  assert.equal(get('#recipeReference').hidden, false);
  assert.equal(get('#recipeTitle').textContent, 'Blue Fairy ×2');
  assert.deepEqual(parts(), ['8', '0', '0', '2', '可选']);
  assertAmount(1);
  assert.equal(get('[data-chem=bro] .chem-cnt').textContent, '1');
  assert.equal(get('[data-prep=blend]').getAttribute('aria-pressed'), 'true');
  assert.equal(get('[data-prep=aged]').getAttribute('aria-pressed'), 'false');
  click('#mixerResetBtn');
  assertAmount(0);
  click('#langToggleBtn');
  assert.match(get('#recipeSteps').textContent, /Aged/);
  assert.deepEqual(parts(), ['8', '0', '0', '2', 'Opt.']);
  click('#recipeFill');
  assertAmount(10);
  assert.ok(get('#drinkPopup').hidden);
  assert.equal(get('[data-prep=aged]').getAttribute('aria-pressed'), 'true');
  click('[data-chem=kar]');
  click('#mixerMixBtn');
  assert.equal(get('#drinkName').textContent, 'Blue Fairy ×2');
  click('#drinkClose');
  click('#recipeToggle');
  click('[data-recipe="Flaming Moai"] + .recipe-pin');
  assert.ok(get('#recipeList').hidden);
  assert.equal(get('#recipeTitle').textContent, 'Flaming Moai');
  assertAmount(11);
  click('#recipeUnpin');
  assert.ok(get('#recipeReference').hidden);
  assertAmount(11);
});

test('manual edits and reset cancel an unconfirmed bottled order', t => {
  const { click, get, assertAmount } = setup(t, true);
  for (const action of ['[data-chem=ade]', '[data-prep=aged]', '#mixerResetBtn']) {
    click('#recipeToggle');
    click('[data-recipe="Rum"]');
    assertAmount(0);
    click(action);
    click('#mixerMixBtn');
    if (action === '[data-chem=ade]') {
      assert.equal(get('#drinkPopup').dataset.drink, 'A Mess');
      click('#drinkClose');
    } else assert.ok(get('#drinkPopup').hidden);
  }
});

test('daytime cat skips the current page and keeps the night shift intact', async t => {
  const { window, document, get, click, assertAmount } = setup(t);
  const cat = get('#kotatsu.day-only');
  get('#btcMixer.night-only');
  assert.ok(get('.cat-hint').textContent.includes('摸摸 ' + cat.dataset.name));
  const posts = [cat.dataset.current, '/a/', '/b/', '/c/'].map(url => ({ url, title: 'Read ' + url }));
  let fetches = 0;
  window.fetch = async url => {
    assert.equal(url, cat.dataset.archive);
    fetches++;
    return { ok: true, json: async () => posts };
  };
  click('[data-chem=ade]');
  click('[data-prep=ice]');
  click('#mixerMixBtn');
  click('#modeToggle');
  assert.equal(document.documentElement.dataset.mode, 'day');
  assert.ok(get('#drinkPopup').hidden);
  assert.equal(fetches, 0);
  const picks = [];
  for (let i = 0; i < 4; i++) {
    click('.pet-cat');
    await new Promise(resolve => setImmediate(resolve));
    picks.push(get('#catPick a').getAttribute('href'));
  }
  assert.equal(fetches, 1);
  assert.deepEqual(picks.slice(0, 3).sort(), ['/a/', '/b/', '/c/']);
  assert.notEqual(picks[2], picks[3]);
  click('#langToggleBtn');
  assert.match(get('.cat-hint').textContent, /another pick/);
  click('#modeToggle');
  assertAmount(1);
  assert.equal(get('[data-prep=ice]').getAttribute('aria-pressed'), 'true');
  assert.equal(get('#catPick a').getAttribute('href'), picks[3]);
});

test('cat can retry an unavailable list and has a quiet empty state', async t => {
  const { window, get, click, all } = setup(t);
  click('#modeToggle');
  window.fetch = async () => ({ ok: false, status: 404 });
  click('.pet-cat');
  await new Promise(resolve => setImmediate(resolve));
  assert.match(get('.cat-hint').textContent, /试试/);
  window.fetch = async () => ({ ok: true, json: async () => [] });
  click('.pet-cat');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(all('#catPick a').length, 0);
  assert.match(get('#catPick').textContent, /呼噜/);
});

test('404 keeps the navigation, switches scenes and advances the original dialogue', t => {
  const page = readFileSync(join(output, '404.html'), 'utf8');
  const { get, all, click, document } = setup(t, true, page);
  get('.os-topbar');
  get('main.lost-route');
  assert.equal(all('aside, .desktop-workspace, .site-footer, #btcMixer, #kotatsu').length, 0);
  assert.equal(all('.lost-scene img').length, 2);
  assert.equal(all('.lost-cans .chem-can').length, 5);
  const home = get('.lost-home').getAttribute('href');
  assert.equal(get('#lostBack').getAttribute('href'), home + '#logs');
  assert.equal(get('a.mixer-shortcut.night-only').getAttribute('href'), home + '#btcMixer');
  assert.match(get('.lost-line:not([hidden])').textContent, /Bad Touch/);
  click('#lostDialogue');
  assert.equal(get('#lostPage').textContent, '2 / 2');
  click('#langToggleBtn');
  assert.match(get('.lost-line:not([hidden])').textContent, /Nanites/);
  click('#lostDialogue');
  assert.equal(get('#lostPage').textContent, '1 / 2');
  const mode = document.documentElement.dataset.mode;
  click('#modeToggle');
  assert.notEqual(document.documentElement.dataset.mode, mode);
  assert.match(get('.lost-message').textContent, /kotatsu/);
  assert.match(get('#osClock').textContent, /^\d\d:\d\d$/);
});

test('visible mixer interactions do not scroll the article, offscreen recipe list is revealed', t => {
  const { window, get, click } = setup(t, true);
  const reveals = [];
  window.HTMLElement.prototype.scrollIntoView = function () { reveals.push(this.id); };
  for (const selector of ['#btcMixer', '#recipeList', '#drinkPopup']) {
    get(selector).getBoundingClientRect = () => ({ top: 248, bottom: 573 });
  }
  click('#recipeToggle');
  click('[data-recipe="Sugar Rush"]');
  click('#mixerMixBtn');
  assert.equal(get('#drinkPopup').hidden, false);
  assert.deepEqual(reveals, []);
  click('#drinkClose');
  get('#recipeList').getBoundingClientRect = () => ({ top: 540, bottom: window.innerHeight + 80 });
  click('#recipeToggle');
  assert.deepEqual(reveals, ['recipeList']);
});

test('first paint follows system, manual overrides are temporary and legacy settings are ignored', t => {
  const dom = new JSDOM(html, { url: 'https://example.test/', runScripts: 'outside-only' });
  const w = dom.window;
  t.after(() => w.close());
  const system = Object.assign(new w.EventTarget(), { matches: false });
  w.matchMedia = query => { assert.equal(query, '(prefers-color-scheme: dark)'); return system; };
  w.localStorage.setItem('glitchct_mode', 'night');
  const root = w.document.documentElement;
  w.eval(w.document.getElementById('glitchct-appearance').textContent);
  const toggle = () => w.document.dispatchEvent(new w.Event('glitchct:toggle-mode'));
  assert.equal(root.dataset.mode, 'day');
  assert.equal(root.dataset.modeSource, 'system');
  toggle();
  assert.equal(root.dataset.mode, 'night');
  assert.equal(root.dataset.modeSource, 'manual');
  toggle();
  assert.equal(root.dataset.mode, 'day');
  assert.equal(root.dataset.modeSource, 'system');
  toggle();
  system.matches = true;
  system.dispatchEvent(new w.Event('change'));
  assert.equal(root.dataset.modeSource, 'system');
  assert.equal(root.dataset.mode, 'night');
  assert.equal(w.sessionStorage.getItem('glitchct_tab_mode'), null);
  system.matches = false;
  system.dispatchEvent(new w.Event('change'));
  assert.equal(root.dataset.mode, 'day');
});
