import { drinks } from './drinks.js';
import { quotes } from './quotes.js';

// Off-menu result. No flavor means no change to the reader's palette.
const mess = { name: 'A Mess' };
const capacity = 20;
const sum = parts => parts.reduce((total, n) => total + n, 0);
const canDouble = recipe => !recipe.special && sum(recipe.parts) * 2 <= capacity;

function identify(parts, prep) {
  if (!sum(parts) || sum(parts) > capacity) return;
  for (const recipe of drinks) {
    if (recipe.special || recipe.ice !== prep.ice || recipe.aged !== prep.aged || recipe.blend !== prep.blend) continue;
    const matches = size => recipe.parts.every((n, i) => (i === 4 && recipe.optional) || parts[i] === n * size);
    if (matches(1)) return recipe;
    if (canDouble(recipe) && matches(2)) return { ...recipe, double: true };
  }
}

export function initSidebar({ playClickBlip, playMixChord, getLang }) {
  const lang = (zh, en) => getLang() === 'en' ? en : zh;
  const mixer = document.getElementById('btcMixer');
  if (mixer) initMixer(mixer);
  const cat = document.getElementById('kotatsu');
  if (cat) initCat(cat);

  function initCat(panel) {
    const name = panel.dataset.name;
    const button = panel.querySelector('.pet-cat');
    const hint = panel.querySelector('.cat-hint');
    const result = panel.querySelector('#catPick');
    let posts, previous, nap;
    let bag = [];
    function localize() {
      if (button.hasAttribute('aria-busy')) hint.textContent = lang('正在翻书…', 'Looking for a post…');
      else if (!posts) hint.textContent = lang('摸摸 ' + name + '，让它挑一篇文章', 'Pet ' + name + ' for a reading pick');
      else if (posts.length > 1) hint.textContent = lang('再摸摸 ' + name + '，换一篇', 'Pet ' + name + ' for another pick');
      else hint.textContent = lang('再摸摸 ' + name, 'Pet ' + name + ' again');
      if (posts?.length === 0) result.firstElementChild.textContent = lang('呼噜……陪我再睡一会儿吧。', 'Purr… Five more minutes.');
    }
    document.addEventListener('glitchct:language', localize);
    localize();
    button.addEventListener('click', async () => {
      if (button.hasAttribute('aria-busy')) return;
      clearTimeout(nap);
      button.classList.add('awake');
      nap = setTimeout(() => button.classList.remove('awake'), 1800);
      if (!posts) {
        button.setAttribute('aria-busy', 'true');
        localize();
        try {
          const response = await fetch(panel.dataset.archive);
          if (!response.ok) throw Error(response.status);
          posts = (await response.json()).filter(post => post.url !== panel.dataset.current);
        } catch {
          hint.textContent = lang('没翻到书，再摸一下试试', 'No luck. Pet again to retry');
          return;
        } finally {
          button.removeAttribute('aria-busy');
        }
      }
      if (!posts.length) {
        result.replaceChildren(document.createElement('span'));
      } else {
        // Draw without replacement, avoiding a repeat across rounds.
        if (!bag.length) bag = posts.slice();
        let i = Math.floor(Math.random() * bag.length);
        if (bag.length > 1 && bag[i] === previous) i = (i + 1) % bag.length;
        const [post] = bag.splice(i, 1);
        previous = post;
        const link = document.createElement('a');
        link.href = post.url;
        link.textContent = post.title || post.url;
        result.replaceChildren(link);
      }
      localize();
    });
  }

  function initMixer(panel) {
    // A sticky console can already be visible far from its place in the document.
    function revealMixerPart(element) {
      const { top, bottom } = element.getBoundingClientRect();
      if (top < (document.querySelector('.os-topbar')?.offsetHeight || 0) || bottom > window.innerHeight) {
        element.scrollIntoView({ block: 'nearest' });
      }
    }

    const find = selector => panel.querySelector(selector);
    const tanks = Array.from(panel.querySelectorAll('.chem-tank'));
    const controls = Array.from(panel.querySelectorAll('[data-prep]'));
    const mixerButton = find('#mixerMixBtn');
    const recipesButton = find('#recipeToggle');
    const list = find('#recipeList');
    const items = find('#recipeItems');
    const filter = find('#recipeFlavor');
    const double = find('#recipeDouble');
    const reference = find('#recipeReference');
    const fillButton = find('#recipeFill');
    const unpin = find('#recipeUnpin');
    const popup = find('#drinkPopup');
    const advance = find('#drinkAdvance');
    const close = find('#drinkClose');
    const line = find('#drinkLine');
    const removeButtons = tanks.map(tank => find('[data-remove="' + tank.dataset.chem + '"]'));
    const meters = tanks.map(tank => tank.querySelectorAll('.chem-meter i'));
    const covered = panel.querySelectorAll('.chem-grid, .mixer-prep, .mixer-actions');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const counts = tanks.map(() => 0);
    const prep = { ice: false, aged: false, blend: false };
    const flavors = {
      sweet: ['甜味', 'Sweet'], sour: ['酸味', 'Sour'], spicy: ['辛辣', 'Spicy'],
      bitter: ['苦味', 'Bitter'], bubbly: ['气泡', 'Bubbly'], bottled: ['直饮', 'Bottled']
    };
    let doubled = false;
    // Snapshot the serving size too. Browsing or resetting the shaker never edits the reference.
    let pinned;
    let bottle;
    let served;
    let notice;
    let timer;

    const servingName = () => served === mess ? lang('乱七八糟的饮品', mess.name) : served.name;
    const servingFlavor = () => served === mess ? '???' : lang(...flavors[served.flavor]);

    function setTheme(theme) {
      document.documentElement.dataset.cocktailTheme = theme;
      try { localStorage.setItem('glitchct_cocktail_theme', theme); } catch { /* Storage unavailable. */ }
    }

    function render() {
      const total = sum(counts);
      find('#mixTotal').textContent = String(total).padStart(2, '0');
      find('.shaker').style.setProperty('--level', (total * 100 / capacity) + '%');
      tanks.forEach((tank, i) => {
        meters[i].forEach((cell, index) => cell.classList.toggle('lit', index < counts[i]));
        const remove = removeButtons[i];
        remove.disabled = counts[i] === 0;
        remove.title = lang('减少一份 ', 'Remove one ') + tank.dataset.name;
        remove.setAttribute('aria-label', remove.title);
        tank.querySelector('.chem-cnt').textContent = counts[i];
        tank.classList.toggle('poured', counts[i] > 0);
        tank.title = tank.dataset.name + lang(' · ' + tank.dataset.flavor + '（右键减一份）', ' (right-click to remove one)');
        tank.setAttribute('aria-label', lang('加入 ', 'Add ') + tank.dataset.name + ' · ' + counts[i]);
      });
      controls.forEach(button => button.setAttribute('aria-pressed', String(prep[button.dataset.prep])));
      find('#mixerDrinkTitle').textContent = served ? servingName() : '';
      const comment = find('#mixerJillComment');
      if (served) comment.textContent = servingFlavor() + (served.double ? ' ×2' : '');
      else if (notice) comment.textContent = lang(...notice);
      else if (total) comment.textContent = lang('已加入 ', 'Added ') + total + ' / ' + capacity;
      else comment.textContent = lang('点选原料，调制一杯特调', 'Select ingredients to mix');
    }

    function finishLine() {
      clearInterval(timer);
      popup.classList.remove('typing');
      line.firstElementChild.textContent = line.dataset.line;
    }

    function showLine(localizing = false) {
      const text = lang(...quotes[served.name]);
      popup.dataset.drink = served.name;
      find('#drinkFlavor').textContent = servingFlavor();
      find('#drinkName').textContent = servingName() + (served.double ? ' ×2' : '');
      advance.setAttribute('aria-label', text);
      close.setAttribute('aria-label', lang('关闭', 'Close'));
      line.dataset.line = text;
      if (localizing) return finishLine();
      line.firstElementChild.textContent = '';
      popup.hidden = false;
      covered.forEach(group => { group.inert = true; });
      advance.focus({ preventScroll: true });
      revealMixerPart(popup);
      clearInterval(timer);
      if (reduceMotion.matches) return finishLine();
      popup.classList.add('typing');
      const chars = Array.from(text);
      let i = 0;
      timer = setInterval(() => {
        line.firstElementChild.textContent += chars[i++];
        if (i >= chars.length) finishLine();
      }, lang(48, 25));
    }

    function dismiss(restoreFocus = false) {
      if (popup.hidden) return;
      clearInterval(timer);
      popup.classList.remove('typing');
      popup.hidden = true;
      covered.forEach(group => { group.inert = false; });
      if (restoreFocus) {
        mixerButton.focus({ preventScroll: true });
      }
    }

    reduceMotion.addEventListener?.('change', event => {
      if (event.matches && !popup.hidden) finishLine();
    });
    panel.addEventListener('keydown', event => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
    });
    advance.addEventListener('click', () => popup.classList.contains('typing') ? finishLine() : dismiss(true));
    close.addEventListener('click', () => dismiss(true));

    document.addEventListener('glitchct:mode', () => {
      if (document.documentElement.dataset.mode === 'day') {
        dismiss();
        showRecipes(false);
      }
    });

    // Only the dialogue is an overlay. The recipe book stays open while mixing.
    document.addEventListener('click', event => {
      const target = event.target;
      if (target.closest?.('#langToggleBtn, #modeToggle')) return;
      if (!popup.hidden && !popup.contains(target)) dismiss();
    }, true);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      if (!popup.hidden) dismiss(popup.contains(document.activeElement));
      else if (!list.hidden && panel.contains(event.target)) {
        const restoreFocus = list.contains(document.activeElement);
        showRecipes(false);
        if (restoreFocus) recipesButton.focus();
      }
    });

    function serve(recipe) {
      served = recipe;
      if (recipe.flavor) setTheme(recipe.flavor);
      render();
      showLine();
      playMixChord();
    }

    function changeAmount(i, delta) {
      if (!popup.hidden || counts[i] + delta < 0) return;
      bottle = served = notice = null;
      if (sum(counts) + delta > capacity) {
        notice = ['摇酒器已满', 'Shaker full'];
      } else {
        counts[i] += delta;
        playClickBlip(440 + counts[i] * 35);
      }
      render();
    }

    tanks.forEach((tank, i) => {
      tank.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown');
      tank.addEventListener('click', event => changeAmount(i, event.shiftKey ? -1 : 1));
      tank.addEventListener('contextmenu', event => {
        event.preventDefault();
        changeAmount(i, -1);
      });
      tank.addEventListener('keydown', event => {
        if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        changeAmount(i, event.key === 'ArrowUp' ? 1 : -1);
      });
      removeButtons[i].addEventListener('click', () => {
        changeAmount(i, -1);
        if (!counts[i]) tank.focus({ preventScroll: true });
      });
    });

    controls.forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.prep;
      prep[key] = !prep[key];
      bottle = served = notice = null;
      render();
    }));

    mixerButton.addEventListener('click', () => {
      if (!popup.hidden) return dismiss(true);
      if (bottle) return serve(bottle);
      if (sum(counts)) return serve(identify(counts, prep) ?? mess);
      served = null;
      notice = ['先选一种原料吧', 'Pick an ingredient first'];
      render();
    });

    function fill(recipe, size = 1) {
      bottle = recipe?.special ? recipe : null;
      counts.forEach((_, i) => { counts[i] = recipe ? recipe.parts[i] * size : 0; });
      Object.keys(prep).forEach(key => { prep[key] = Boolean(recipe?.[key]); });
      served = notice = null;
    }

    find('#mixerResetBtn').addEventListener('click', () => {
      dismiss();
      fill();
      doubled = false;
      filter.value = '';
      renderChoices();
      setTheme('default');
      playClickBlip(220);
      render();
    });

    function showRecipes(open) {
      list.hidden = !open;
      recipesButton.setAttribute('aria-expanded', String(open));
      if (open) {
        dismiss();
        revealMixerPart(list);
      }
    }

    function prepare(recipe, size) {
      showRecipes(false);
      fill(recipe, size);
      const label = recipe.name + (size === 2 ? ' ×2' : '');
      notice = [label + ' · 待调制', label + ' · Ready'];
      render();
      mixerButton.focus({ preventScroll: true });
      revealMixerPart(find('.mixer-desk'));
    }

    function instructions(recipe) {
      const steps = [lang(...flavors[recipe.flavor])];
      if (recipe.secret) steps.push(lang('隐藏', 'Secret'));
      if (recipe.ice) steps.push(lang('加冰', 'Ice'));
      if (recipe.aged) steps.push(lang('陈化', 'Aged'));
      if (!recipe.special) steps.push(recipe.blend ? lang('烈摇', 'Blend') : lang('调和', 'Mix'));
      return steps.join(' · ');
    }

    function renderParts(container, recipe, size, labeled = false) {
      container.replaceChildren();
      recipe.parts.forEach((n, i) => {
        const cell = document.createElement('span');
        const optional = i === 4 && recipe.optional;
        const amount = optional ? lang('可选', 'Opt.') : String(n * size);
        const code = tanks[i].dataset.chem.toUpperCase();
        cell.title = tanks[i].dataset.name + ' · ' + amount;
        cell.toggleAttribute('data-zero', !n && !optional);
        if (labeled) {
          const label = document.createElement('b');
          label.textContent = code;
          cell.append(label, amount);
        } else {
          cell.textContent = optional ? '＊' : amount;
        }
        container.append(cell);
      });
    }

    function renderReference() {
      reference.hidden = !pinned;
      if (!pinned) return;
      const { recipe, size } = pinned;
      find('#recipeTitle').textContent = recipe.name + (size === 2 ? ' ×2' : '');
      find('#recipeSteps').textContent = instructions(recipe);
      renderParts(find('#recipeParts'), recipe, size, true);
      unpin.title = lang('取消固定 ', 'Unpin ') + recipe.name;
      unpin.setAttribute('aria-label', unpin.title);
    }

    function setReference(next) {
      pinned = next;
      showRecipes(false);
      renderReference();
      renderChoices();
      (pinned ? fillButton : recipesButton).focus({ preventScroll: true });
      revealMixerPart(panel);
    }

    unpin.addEventListener('click', () => setReference(null));
    fillButton.addEventListener('click', () => {
      if (pinned) prepare(pinned.recipe, pinned.size);
    });

    function renderChoices() {
      if (filter.value === 'bottled') doubled = false;
      double.disabled = filter.value === 'bottled';
      double.setAttribute('aria-pressed', String(doubled));
      find('.recipe-guide').hidden = find('.recipe-tip').hidden = filter.value === 'bottled';
      items.replaceChildren();
      const size = doubled ? 2 : 1;
      for (const recipe of drinks) {
        if (filter.value && filter.value !== recipe.flavor) continue;
        if (doubled && !canDouble(recipe)) continue;
        const row = document.createElement('div');
        row.className = 'recipe-row';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'recipe-choice';
        btn.dataset.recipe = recipe.name;
        const name = document.createElement('span');
        name.className = 'recipe-name';
        name.textContent = recipe.name;
        const detail = document.createElement('small');
        detail.textContent = instructions(recipe);
        name.append(detail);
        const ratio = document.createElement('span');
        if (recipe.special) {
          ratio.className = 'serve-now';
          ratio.textContent = lang('选择直饮 →', 'Select →');
        } else {
          ratio.className = 'recipe-ratio';
          renderParts(ratio, recipe, size);
        }
        btn.append(name, ratio);
        btn.addEventListener('click', () => prepare(recipe, size));
        row.append(btn);
        if (!recipe.special) {
          const pin = document.createElement('button');
          pin.type = 'button';
          pin.className = 'recipe-pin';
          pin.append(unpin.querySelector('svg').cloneNode(true));
          const active = pinned?.recipe === recipe && pinned.size === size;
          pin.setAttribute('aria-pressed', String(active));
          pin.title = (active ? lang('取消固定 ', 'Unpin ') : lang('固定配方 ', 'Pin recipe ')) + recipe.name + (size === 2 ? ' ×2' : '');
          pin.setAttribute('aria-label', pin.title);
          pin.addEventListener('click', () => setReference(active ? null : { recipe, size }));
          row.append(pin);
        }
        items.append(row);
      }
    }

    recipesButton.addEventListener('click', event => {
      showRecipes(list.hidden);
      if (!list.hidden && !event.detail) filter.focus({ preventScroll: true });
    });
    items.addEventListener('keydown', event => {
      const current = event.target.closest('.recipe-row');
      if (!current) return;
      const targets = {
        ArrowUp: current.previousElementSibling || items.lastElementChild,
        ArrowDown: current.nextElementSibling || items.firstElementChild,
        Home: items.firstElementChild,
        End: items.lastElementChild
      };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      const row = targets[event.key];
      const pin = event.target.closest('.recipe-pin') && row.querySelector('.recipe-pin');
      (pin || row.querySelector('.recipe-choice')).focus();
    });
    filter.addEventListener('change', renderChoices);
    double.addEventListener('click', () => {
      doubled = !doubled;
      renderChoices();
    });
    function localizeMixer() {
      const selected = filter.value;
      filter.replaceChildren(new Option(lang('全部风味', 'All flavors') + ' · ' + drinks.length, ''));
      for (const [value, label] of Object.entries(flavors)) filter.add(new Option(lang(...label), value));
      filter.value = selected;
      renderReference();
      renderChoices();
      render();
      if (!popup.hidden) showLine(true);
    }
    document.addEventListener('glitchct:language', localizeMixer);
    localizeMixer();
  }
}
