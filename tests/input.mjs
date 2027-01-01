import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const load = name => readFileSync(new URL('../docs/keyboard/' + name, import.meta.url), 'utf8');

function studio(t, hash='') {
  const dom = new JSDOM(load('index.html'), { url:'https://example.org/keyboard/'+hash, runScripts:'outside-only' });
  const w = dom.window;
  t.after(() => w.close());
  const $ = id => w.document.getElementById(id);
  w.matchMedia = () => ({matches:false});
  w.eval(load('ftg.js'));
  w.eval(load('deck.js'));
  const send = (code,type='keydown',repeat=false) => w.document.body.dispatchEvent(
    new w.KeyboardEvent(type,{code,repeat,bubbles:true,cancelable:true}));
  return { w,$,send, tap: code => { send(code); send(code,'keyup'); } };
}

test('104 physical positions, opt-in recording, chord boundaries, copy and blur', async t => {
  const {w,$,send,tap} = studio(t);
  const keys = Array.from($('board').querySelectorAll('button'), btn => btn.dataset.code);
  assert.equal(new Set(keys).size,104);
  const del = $('board').querySelector('[data-code=Delete]');
  assert.equal(del.querySelector('kbd').innerHTML,'Del');
  assert.ok($('board').querySelector('[data-code=Backspace] svg.key-icon'));
  del.click();
  assert.equal($('preview').querySelector('.keycap').innerHTML,'Delete');
  assert.equal($('source').textContent,'{{< kbd "Delete" >}}');
  $('clear').click();
  const right = $('board').querySelector('[data-code=ShiftRight]');
  assert.ok(send('ShiftRight'));
  assert.ok(right.classList.contains('down'));
  assert.equal($('copy').disabled,true);
  send('ShiftRight','keyup');
  assert.equal(right.classList.contains('down'),false);
  $('record').click();
  assert.equal(send('ControlLeft'),false);
  send('KeyK');
  send('KeyK','keydown',true);
  send('KeyK','keyup');
  send('ControlLeft','keyup');
  assert.equal($('source').textContent,'{{< kbd "Ctrl+K" >}}');
  $('next').click();
  send('ControlRight'); tap('KeyC'); send('ControlRight','keyup');
  assert.equal($('source').textContent,'{{< kbd "Ctrl+K Ctrl+C" >}}');
  let saved;
  w.navigator.clipboard = {writeText:async text=>{saved=text;}};
  $('copy').click();
  await Promise.resolve();
  assert.equal(saved,'{{< kbd "Ctrl+K Ctrl+C" >}}');
  $('clear').click();
  $('record').click();
  tap('KeyB'); tap('KeyA'); tap('Escape');
  assert.equal($('source').textContent,'{{< kbd "A" >}}');
  assert.equal($('record').getAttribute('aria-pressed'),'false');
  $('record').click();
  send('ShiftRight');
  w.dispatchEvent(new w.Event('blur'));
  assert.equal(right.classList.contains('down'),false);
  assert.equal($('record').getAttribute('aria-pressed'),'false');
  $('clear').click();
  right.click();
  $('board').querySelector('[data-code=Enter]').click();
  assert.equal($('source').textContent,'{{< kbd "Shift+Enter" >}}');
  $('undo').click();
  assert.equal($('source').textContent,'{{< kbd "Shift" >}}');
  $('clear').click();
  $('board').querySelector('[data-code=Backslash]').click();
  assert.equal($('source').textContent,'{{< kbd `\\` >}}');
});

test('numpad motions, six attacks, concurrent buttons and replay with repeat keys', t => {
  const {w,$,tap} = studio(t,'#ftg');
  const preview = $('preview');
  $('record').click();
  for (const k of ['Numpad2','Numpad3','Numpad6','KeyJ']) tap(k);
  assert.equal($('source').textContent,'{{< FTG "236 LK" >}}');
  assert.deepEqual([...preview.querySelectorAll('.ftg-trail')].map(el=>el.getAttribute('d')),
    ['M32 32L32 56A24 24 0 0 0 48.971 48.971A24 24 0 0 0 56 32']);
  $('join').click();
  assert.ok($('copy').disabled);
  tap('KeyI');
  assert.equal($('source').textContent,'{{< FTG "236 LK+MP" >}}');
  assert.equal(preview.querySelector('.ftg-beat').textContent,'+(LK+MP)');
  assert.equal(preview.querySelectorAll('.ftg-beat').length,1);
  $('next').click();
  tap('Digit5'); tap('KeyO');
  assert.equal($('source').textContent,'{{< FTG "236 LK+MP > 5 HP" >}}');
  assert.equal(preview.querySelectorAll('.ftg-beat').length,2);
  assert.equal(preview.querySelectorAll('.ftg-trail')[1].getAttribute('d'),'M32 32');
  const tasks=[];
  w.setTimeout = fn => tasks.push(fn);
  preview.querySelector('button').click();
  assert.equal(preview.querySelector('.ftg-trail').getAttribute('d'),'M32 32L32 56');
  assert.ok(preview.querySelector('.ftg-pad.is-hit'));
  assert.equal($('pad').querySelector('.replaying').textContent,'↓2');
  tasks.shift()();
  assert.equal((preview.querySelector('.ftg-trail').getAttribute('d').match(/A/g)||[]).length,1);
  tasks.shift()();
  assert.equal((preview.querySelector('.ftg-trail').getAttribute('d').match(/A/g)||[]).length,2);
  tasks.shift()();
  assert.deepEqual([...preview.querySelectorAll('.is-hit')].map(n=>n.textContent),['LK','MP']);
  assert.equal($('hits').querySelectorAll('.replaying').length,2);
  while(tasks.length) tasks.shift()();
  assert.equal(preview.querySelector('.is-hit'),null);
  assert.equal($('fighter').querySelector('.replaying'),null);
  assert.ok(preview.querySelector('.ftg-trail').getAttribute('d').endsWith('56 32'));
  $('clear').click();
  ['KeyU','KeyI','KeyO','KeyJ','KeyK','KeyL'].forEach(tap);
  assert.deepEqual([...preview.querySelectorAll('.ftg-hit')].map(n=>n.textContent),['LP','MP','HP','LK','MK','HK']);
});

test('Z motions are straight on the keypad, including the last leg and its mirror', t => {
  const {w,$} = studio(t,'#ftg');
  const trace = input => {
    const move = w.document.createElement('gc-ftg');
    move.textContent = input;
    $('preview').replaceChildren(move);
    return move.querySelector('.ftg-trail').getAttribute('d');
  };
  assert.equal(trace('623MP'),'M32 32L49 32L32 49L49 49');
  assert.equal(trace('421'),'M32 32L15 32L32 49L15 49');
  assert.equal(trace('5623'),'M32 32L49 32L32 49L49 49');
  assert.equal(trace('623623'),trace('623'));
  for (const input of ['46','64','28','82','19','91','37','73','45','65','632146','236','214','5','623','421','689','487','263','241','869','847']) {
    assert.match(trace(input), /^M32 32(?:L|$)/, input);
    const start = $('preview').querySelector('.ftg-start');
    assert.equal(start.getAttribute('cx'), '32', input);
    assert.equal(start.getAttribute('cy'), '32', input);
  }
  assert.equal(trace('46'), 'M32 32L8 32L56 32');
  assert.equal(trace('28'), 'M32 32L32 56L32 8');
  for (const input of ['689','487','263','241','869','847','23','21','63','46','28','19']) {
    assert.doesNotMatch(trace(input), /A/, input);
  }
  for (const [input,steps] of [['236',2],['214',2],['632',2],['412',2],['896',2],['41236',4],['63214',4],['632146',4],['632147896',8]]) {
    assert.equal((trace(input).match(/A/g)||[]).length,steps,input);
  }
});

test('every new direction starts at neutral without recording an extra 5', t => {
  const {w,$} = studio(t,'#ftg');
  const move = w.document.createElement('gc-ftg');
  const keys = ['623', '421', '46', '28', '19', '236', '214', '63214789632147896'];
  move.textContent = keys.join(' > ');
  $('preview').replaceChildren(move);
  const beats = [...move.querySelectorAll('.ftg-beat')];
  assert.equal(beats.length,keys.length);
  for (const beat of beats) assert.match(beat.querySelector('.ftg-trail').getAttribute('d'), /^M32 32L/);
  const tasks = [], frames = [];
  w.setTimeout = fn => tasks.push(fn);
  move.addEventListener('glitchct:ftg-frame', event => frames.push(...event.detail));
  move.querySelector('button').click();
  while (tasks.length) tasks.shift()();
  assert.equal(frames.join(''),keys.join(''));
});

test('only simultaneous attacks get parentheses and the original notation stays copyable', t => {
  const {w,$} = studio(t,'#ftg');
  for(const [input,expected] of [
    ['LK+LP','(LK+LP)'],['lk + lp','(LK+LP)'],['214+LP+LK','+(LP+LK)'],
    ['LK LP','LK›LP'],['623MP','+MP'],['LP+MP+HP > LK+HK','(LP+MP+HP)›(LK+HK)']
  ]) {
    const move=w.document.createElement('gc-ftg');
    move.textContent=input;
    $('preview').replaceChildren(move);
    assert.equal(move.textContent, expected+'▶',input);
  }
  [...$('examples').children].find(b=>b.textContent==='LK+LP').click();
  assert.equal($('source').textContent,'{{< FTG "LK+LP" >}}');
  assert.equal($('preview').querySelector('.ftg-chord').textContent,'(LK+LP)');
});

test('a stroke has just one arrow, with separate pads for reversals and repetitions', t => {
  const {w,$} = studio(t,'#ftg');
  const render = source => {
    const move = w.document.createElement('gc-ftg');
    move.textContent = source;
    $('preview').replaceChildren(move);
    assert.equal(move.textContent, source.includes('>') ? '›▶' : '▶', 'no numeric legends or duplicate direction strips');
    const paths = [...move.querySelectorAll('.ftg-trail')].map(el=>el.getAttribute('d'));
    assert.ok(paths.length && paths.every(d=>!d.includes('NaN')));
    assert.equal(move.querySelectorAll('.ftg-arrow').length,paths.length);
    return paths;
  };
  for(const input of ['236','214','623','421','63214','41236','6','5']) {
    const single = render(input);
    assert.equal(single.length,1);
    assert.deepEqual(render(input.repeat(2)), [...single,...single],input);
    assert.deepEqual(render(input.repeat(3)), [...single,...single,...single],input);
  }
  assert.deepEqual(render('623 > 421'), [...render('623'),...render('421')]);
  assert.deepEqual(render('262'),['M32 32L32 56L56 32','M56 32L32 56']);
  assert.deepEqual(render('525'),['M32 32L32 56','M32 56L32 32']);
  assert.deepEqual(render('464'),['M32 32L8 32L56 32','M56 32L8 32']);
  assert.deepEqual(render('23632'),[...render('236'),'M56 32A24 24 0 0 1 48.971 48.971A24 24 0 0 1 32 56']);
  const [left,right] = render('63214789698741236');
  assert.equal(left.match(/A24 24 0 0 1/g).length,8);
  assert.equal(right.match(/A24 24 0 0 0/g).length,8);
  for(const ring of ['89632147','74123698']) {
    for(let i=0;i<8;i++){
      const cycle=ring.slice(i)+ring.slice(0,i);
      const [first,second,third] = render(cycle.repeat(3)+cycle[0]);
      assert.ok(first.startsWith('M32 32L'));
      assert.equal(first.replace('M32 32L','M'),second);
      assert.equal(second,third);
      assert.equal((second.match(/A/g)||[]).length,8);
      assert.deepEqual(render((cycle+cycle[0]).repeat(2)),[first,second]);
    }
  }
});

test('Zangief 720° pushes once, draws two full turns and replays all 17 positions before HP', t => {
  const {w,$} = studio(t,'#ftg-720');
  const preview = $('preview');
  assert.equal(preview.querySelectorAll('.ftg-pad').length,2);
  $('clear').click();
  const preset = [...$('examples').children].find(btn => btn.textContent === '桑吉尔夫 720°');
  preset.click();
  assert.equal($('source').textContent, '{{< FTG "63214789632147896 HP" >}}');
  assert.equal(preview.textContent,'+HP▶');
  const pads = [...preview.querySelectorAll('.ftg-pad')];
  assert.equal(pads.length,2);
  const path = pad => pad.querySelector('.ftg-trail').getAttribute('d');
  const full = pads.map(path);
  assert.ok(full[0].startsWith('M32 32L56 32A'));
  assert.equal(full[0].replace('M32 32L','M'),full[1]);
  assert.equal(full[1].match(/A24 24 0 0 1/g).length,8);
  const tasks = [], frames = [];
  w.setTimeout = fn => tasks.push(fn);
  preview.querySelector('gc-ftg').addEventListener('glitchct:ftg-frame', event => frames.push(...event.detail));
  preview.querySelector('button').click();
  for (let i=0; i<=16; i++) {
    if (i) tasks.shift()();
    const current = pads[i<=8 ? 0 : 1];
    assert.ok(current.classList.contains('is-hit'));
    assert.equal((path(current).match(/A/g)||[]).length, i<=8 ? i : i-8);
    assert.equal(pads[1].classList.contains('is-pending'),i<=8);
    if (i>=8) assert.equal(path(pads[0]),full[0]);
  }
  tasks.shift()();
  assert.equal($('hits').querySelector('.replaying .ftg-hit').textContent,'HP');
  assert.equal(frames.join(''), '63214789632147896HP');
  tasks.shift()();
  assert.deepEqual(pads.map(path),full);
});

test('animated arcs interpolate between inputs and a restart cancels the previous frame', t => {
  const {w,$} = studio(t,'#ftg-720');
  const frames = new Map();
  let id=0, clock=0;
  w.requestAnimationFrame = fn => { frames.set(++id,fn); return id; };
  w.cancelAnimationFrame = key => frames.delete(key);
  w.performance.now = () => clock;
  const tick = time => {
    clock=time;
    const pending = [...frames.values()];
    frames.clear();
    for (const fn of pending) fn(clock);
  };
  const replay=$('preview').querySelector('button');
  const trail = () => replay.querySelector('.ftg-trail').getAttribute('d');
  replay.click();
  tick(82.5);
  assert.equal(trail(),'M32 32L44 32');
  tick(165);
  assert.ok(replay.querySelector('.ftg-arrow').getAttribute('transform').endsWith('scale(1)'));
  tick(247.5);
  assert.match(trail(),/^M32 32L56 32A24 24 0 0 1 54\.173 41\.184$/);
  replay.click();
  assert.equal(frames.size,1);
  $('clear').click();
  assert.equal(frames.size,0);
});

test('analog stick sectors, neutral, malformed input fallback, repeated motions and reduced motion', t => {
  const { w,$ } = studio(t,'#ftg');
  const stick=$('stick');
  stick.setPointerCapture=()=>{};
  stick.getBoundingClientRect=()=>({width:100,height:100,left:0,top:0});
  stick.onpointerdown({button:0,pointerId:4,clientX:50,clientY:50});
  for(const [x,y] of [[50,90],[50,92],[80,80],[90,50],[50,50]]) {
    stick.onpointermove({pointerId:4,clientX:x,clientY:y});
  }
  stick.onlostpointercapture();
  assert.equal($('source').textContent,'{{< FTG "2365" >}}');
  const move=source=>{
    const node=w.document.createElement('gc-ftg');
    node.textContent=source;
    w.document.body.append(node);
    return node;
  };
  for(const bad of ['20LP','LK++MK','+MP','623H','LP >','<img>']) assert.equal(move(bad).childElementCount,0);
  const combo=move('236236lk mp');
  assert.equal(combo.querySelectorAll('.ftg-pad').length,2);
  assert.equal(combo.querySelectorAll('.ftg-beat').length,2);
  w.matchMedia=()=>({matches:true});
  combo.querySelector('button').click();
  assert.equal(combo.querySelectorAll('.is-hit').length,4);
});
