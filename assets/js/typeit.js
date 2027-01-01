// The original, complete transcript stays in the accessibility tree throughout.
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const glyphs = text => Array.from(segmenter.segment(text), entry => entry.segment);
const enabled = value => !/^(false|off|0|no)$/i.test(String(value));
const number = (value, fallback) => Number.isFinite(+value) ? Math.max(0, +value) : fallback;

function settings(raw) {
  const loop = String(raw.loop ?? false).toLowerCase();
  return {
    speed: number(raw.speed, 55),
    deleteSpeed: number(raw.deletespeed, 30),
    pause: number(raw.pause, 1200),
    startDelay: number(raw.startdelay, 0),
    loopDelay: number(raw.loopdelay, 1500),
    loops: loop === 'true' ? Infinity : Math.max(1, Math.floor(number(loop, 1))),
    keepLines: enabled(raw.breaklines),
    lifeLike: enabled(raw.lifelike ?? false),
    typoRate: Math.min(1, number(raw.typorate, 0)),
    typoDelay: number(raw.typodelay, 350),
    mistakes: glyphs(String(raw.typochars ?? '杯盏雨伞灯光酒夜')),
    cursor: enabled(raw.cursor) ? String(raw.cursorchar ?? '▍') : '',
    blink: number(raw.cursorspeed, 900),
    duration: enabled(raw.cursorpersist ?? false) || Number(raw.duration) === -1 ? Infinity : number(raw.duration, 0),
    visible: enabled(raw.waituntilvisible)
  };
}

// One timer per instance. A typo is a transient glyph, never part of the source or a future attempt.
function* sequence(display, lines, options) {
  const pace = ms => options.lifeLike ? ms * (0.65 + Math.random() * 0.7) : ms;
  const typed = [];
  const paint = () => { display.textContent = typed.join(''); };
  function* erase() {
    while (typed.length) {
      yield pace(options.deleteSpeed);
      typed.pop();
      paint();
    }
  }
  for (let cycle = 1; cycle <= options.loops; cycle++) {
    for (const [index, line] of lines.entries()) {
      if (index > 0) {
        yield options.pause;
        if (options.keepLines) {
          typed.push('\n');
          paint();
        } else yield* erase();
      }
      for (const glyph of line) {
        yield pace(options.speed);
        if (options.typoRate && /[\p{Letter}\p{Number}]/u.test(glyph) && Math.random() < options.typoRate) {
          const pool = options.mistakes.filter(other => other !== glyph);
          if (pool.length) {
            display.textContent = typed.join('') + pool[Math.floor(Math.random() * pool.length)];
            yield options.typoDelay;
            paint();
            yield pace(options.speed);
          }
        }
        typed.push(glyph);
        paint();
      }
    }
    if (cycle < options.loops) {
      yield options.loopDelay;
      yield* erase();
    }
  }
}

function animate(el, lines, options, motion) {
  const display = document.createElement('div');
  display.className = 'gc-type-display';
  display.setAttribute('aria-hidden', 'true');
  display.dataset.cursor = options.cursor;
  display.style.setProperty('--type-blink', options.blink + 'ms');
  if (!options.blink) display.classList.add('gc-type-steady');
  // Size a replacing sequence to its longest line, even when a narrow screen wraps the text.
  const measure = document.createElement('div');
  measure.className = 'gc-type-measure';
  measure.setAttribute('aria-hidden', 'true');
  if (!options.keepLines) {
    for (const line of lines) {
      const item = document.createElement('span');
      item.textContent = line.join('');
      measure.append(item);
    }
    el.classList.add('gc-type-replace');
    el.append(measure);
  }
  el.classList.add('gc-type-running');
  el.append(display);
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'gc-type-skip';
  skip.dataset.zh = '显示全文';
  skip.dataset.en = 'Show all';
  skip.textContent = document.documentElement.dataset.lang === 'en' ? skip.dataset.en : skip.dataset.zh;
  const frames = sequence(display, lines, options);
  let timer;
  function restore() {
    clearTimeout(timer);
    motion.removeEventListener?.('change', restore);
    el.classList.remove('gc-type-running', 'gc-type-replace');
    display.remove();
    measure.remove();
    skip.remove();
  }
  // Show all also doubles as a stop control for long or continuously looping animations.
  if (lines.length > 1 || options.loops > 1 || options.duration || options.startDelay + lines[0].length * options.speed > 5000) {
    skip.addEventListener('click', restore);
    el.append(skip);
  }
  function finish() {
    if (options.keepLines) restore();
    else delete display.dataset.cursor;
  }
  function tick() {
    if (!el.isConnected || motion.matches) return restore();
    const { value, done } = frames.next();
    if (!done) timer = setTimeout(tick, value);
    else if (!options.cursor || !options.duration) finish();
    else if (options.duration !== Infinity) timer = setTimeout(finish, options.duration);
  }
  motion.addEventListener?.('change', restore);
  if (options.startDelay) timer = setTimeout(tick, options.startDelay);
  else tick();
}

export function initTypeIt() {
  const items = document.querySelectorAll('.typeit-wrapper[data-typeit]');
  if (!items.length || !segmenter) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const waiting = new WeakMap();
  let observer;
  for (const el of items) {
    const source = el.querySelector(':scope > .gc-type-source');
    if (!source || source.querySelector(':not(br)')) continue;
    const text = Array.from(source.childNodes, node => node.nodeName === 'BR' ? '\n' : node.textContent).join('').trim();
    if (!text) continue;
    const options = settings(JSON.parse(el.dataset.typeit));
    const lines = text.split('\n').filter(line => options.keepLines || line.trim()).map(glyphs);
    const play = () => animate(el, lines, options, motion);
    if (!options.visible) play();
    else if ('IntersectionObserver' in window) {
      observer ??= new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (!motion.matches) waiting.get(target)?.();
          waiting.delete(target);
        }
      });
      waiting.set(el, play);
      observer.observe(el);
    }
  }
}
