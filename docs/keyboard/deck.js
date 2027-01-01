(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const t = (zh, english) => en ? english : zh;
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const refreshMode = () => {
    $('mode').textContent = document.documentElement.dataset.mode === 'day' ? t('☾ 夜间','☾ Night') : t('☀ 日间','☀ Day');
  };
  refreshMode();
  document.addEventListener('glitchct:mode', refreshMode);
  $('mode').onclick = () => document.dispatchEvent(new Event('glitchct:toggle-mode'));

  const keys = new Map(), pads = new Map();
  const icons = $('legends').content;
  const cap = (label, modifier = false) => {
    const result = make('kbd', label, modifier ? 'keycap key-modifier' : 'keycap');
    const glyph = icons.getElementById('icon-' + label.replace(' ', '-'));
    if (glyph) {
      result.dataset.key = label.toLowerCase().replace(' ', '-');
      const svg = glyph.cloneNode(true);
      svg.removeAttribute('id');
      result.replaceChildren(make('span',label,'key-name'), svg);
    }
    return result;
  };
  // Position in quarter-key units. Two rows per key allow a half-row function gap.
  function row(y, x, specs) {
    for (const spec of specs) {
      if (typeof spec === 'number') { x += spec; continue; }
      const [code, label = code, width = 4, height = 1, face = label] =
        typeof spec === 'string' ? [spec] : spec;
      const mod = /^(Control|Shift|Meta|Alt)/.test(code);
      const button = make('button', '', 'switch-key');
      button.dataset.code = code;
      button.title = code === label ? label : label + ' · ' + code;
      button.setAttribute('aria-label',button.title);
      button.setAttribute('aria-pressed','false');
      button.style.gridArea = (2*y+1) + ' / ' + (x+1) + ' / span ' + (2*height) + ' / span ' + width;
      button.append(cap(face, mod));
      button.onclick = () => selectKey(code);
      keys.set(code, {button,label,mod});
      $('board').append(button);
      x += width;
    }
  }
  const letters = text => [...text].map(c => ['Key'+c,c]);
  const fn = i => Array.from({length:4}, (_,n) => 'F' + (n+i));
  const num = text => [...text].map(c => ['Numpad'+c,'Num'+c,4,1,c]);
  row(0,0,[['Escape','Esc'],4,...fn(1),2,...fn(5),2,...fn(9)]);
  row(0,62,[['PrintScreen','Print Screen',4,1,'PrtSc'],['ScrollLock','Scroll Lock',4,1,'ScrLk'],'Pause']);
  row(1.5,0,[['Backquote',String.fromCharCode(96)],...[...'1234567890'].map(c=>['Digit'+c,c]),
    ['Minus','-'],['Equal','='],['Backspace','Backspace',8]]);
  row(2.5,0,[['Tab','Tab',6],...letters('QWERTYUIOP'),['BracketLeft','['],['BracketRight',']'],['Backslash','\\',6]]);
  row(3.5,0,[['CapsLock','Caps Lock',7],...letters('ASDFGHJKL'),['Semicolon',';'],['Quote',"'"],['Enter','Enter',9]]);
  row(4.5,0,[['ShiftLeft','Shift',9],...letters('ZXCVBNM'),['Comma',','],['Period','.'],['Slash','/'],['ShiftRight','Shift',11]]);
  row(5.5,0,[['ControlLeft','Ctrl',5],['MetaLeft','Win',5],['AltLeft','Alt',5],['Space','Space',25],
    ['AltRight','Alt',5],['MetaRight','Win',5],['ContextMenu','Menu',5,1,'☰'],['ControlRight','Ctrl',5]]);
  row(1.5,62,[['Insert','Insert',4,1,'Ins'],'Home',['PageUp','Page Up',4,1,'PgUp']]);
  row(2.5,62,[['Delete','Delete',4,1,'Del'],'End',['PageDown','Page Down',4,1,'PgDn']]);
  row(4.5,66,[['ArrowUp','↑']]);
  row(5.5,62,[['ArrowLeft','←'],['ArrowDown','↓'],['ArrowRight','→']]);
  row(1.5,76,[['NumLock','Num Lock',4,1,'Num'],['NumpadDivide','NumDiv',4,1,'/'],
    ['NumpadMultiply','NumMul',4,1,'×'],['NumpadSubtract','NumSub',4,1,'−']]);
  row(2.5,76,[...num('789'),['NumpadAdd','NumAdd',4,2,'+']]);
  row(3.5,76,num('456'));
  row(4.5,76,[...num('123'),['NumpadEnter','Enter',4,2]]);
  row(5.5,76,[['Numpad0','Num0',8,1,'0'],['NumpadDecimal','NumDot',4,1,'.']]);
  document.querySelectorAll('[data-zone]').forEach(button => {
    button.onclick = () => {
      $('scroll').scrollLeft = [0,60,76][button.dataset.zone] * $('board').offsetWidth / 92;
    };
  });

  const stick = $('stick');
  let drag = null;
  function tilt(digit = 5) {
    const x = (digit - 1) % 3 - 1;
    const y = 1 - Math.floor((digit - 1) / 3);
    const scale = x && y ? 32 : 45;
    stick.style.setProperty('--dx', x * scale + '%');
    stick.style.setProperty('--dy', y * scale + '%');
  }
  function moveStick(event) {
    if (event.pointerId !== drag?.id) return;
    const box = stick.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const sector = Math.round(Math.atan2(y,x) * 4 / Math.PI);
    const digit = Math.hypot(x,y) < box.width * .15 ? '5' : '63214789'[(sector + 8) % 8];
    if (digit === drag.last || (digit === '5' && !drag.last)) return;
    pads.get('Digit' + drag.last)?.classList.remove('down');
    drag.last = digit;
    tilt(digit);
    pads.get('Digit' + digit).classList.add('down');
    attack(digit);
  }
  function centerStick() {
    if (drag) pads.get('Digit' + drag.last)?.classList.remove('down');
    drag = null;
    tilt();
  }
  stick.onpointerdown = event => {
    if (event.button !== 0 || drag) return;
    stick.setPointerCapture(event.pointerId);
    drag = { id:event.pointerId };
    moveStick(event);
  };
  stick.onpointermove = moveStick;
  stick.onlostpointercapture = centerStick;
  for (const digit of '789456123') {
    const button = make('button','·↙↓↘←•→↖↑↗'[digit]);
    button.append(make('small',digit));
    button.onpointerdown = event => { button.setPointerCapture(event.pointerId); tilt(digit); };
    button.onlostpointercapture = () => tilt();
    button.onclick = () => attack(digit);
    pads.set('Numpad'+digit,button);
    pads.set('Digit'+digit,button);
    $('pad').append(button);
  }
  const strikes = {U:'LP', I:'MP', O:'HP', J:'LK', K:'MK', L:'HK'};
  for (const [key,label] of Object.entries(strikes)) {
    const button = make('button');
    const hit = make('span',label,'ftg-hit');
    hit.dataset.power = label[0];
    button.append(hit, make('small',key));
    button.onclick = () => attack(label);
    pads.set('Key'+key,button);
    $('hits').append(button);
  }

  let arcade, recording = false;
  const modes = [[],[]], held = new Set();
  const history = () => modes[Number(arcade)];
  const value = () => history().at(-1) || [];
  const chords = () => value().map(group => group.map(code => keys.get(code).label).join('+')).join(' ').trim();
  const notation = () => arcade ? value().join('') : chords();
  function commit(next) {
    const log = history();
    log.push(next);
    if (log.length > 80) log.shift();
    render();
  }
  function selectKey(code, start = false) {
    const next = value().map(group => group.slice());
    if (!next.length) next.push([]);
    if (start) next[next.length - 1] = [];
    const group = next.at(-1);
    const index = group.indexOf(code);
    if (index === -1) {
      if (group.length >= 16 || next.length > 12) return;
      group.push(code);
    } else group.splice(index,1);
    if (!group.length && next.length === 1) next.pop();
    commit(next);
  }
  function attack(token) {
    const steps = value();
    const prev = steps.at(-1);
    if (prev === '+' && !/^[LMH]/.test(token)) return;
    if (token === '+' && !/^[LMH]/.test(prev || '')) return;
    if (token === ' > ' && (!prev || prev === ' > ')) return;
    const next = [...steps];
    if (prev && prev !== ' > ' && prev !== '+' && (prev.length === 2 || token.length === 2) && token !== '+' && token !== ' > ') next.push(' ');
    next.push(token);
    if (next.join('').length <= 160) commit(next);
  }
  function render() {
    $('feedback').textContent = '';
    const raw = notation();
    const complete = !!raw && !(arcade && /[+ ]$/.test(raw));
    $('copy').disabled = !complete;
    $('undo').disabled = $('clear').disabled = !history().length;
    $('join').disabled = !complete || !/[PK]$/.test(raw);
    $('next').disabled = !complete || (!arcade && (!value().at(-1)?.length || value().length >= 12));
    // Hugo treats a backslash before a closing quote as an escape, even if doubled.
    // A trailing space is trimmed by the kbd partial if both delimiters are needed.
    const argument = raw.includes('\\') && !raw.includes('`') ? '`' + raw + '`'
      : '"' + raw + (raw.endsWith('\\') ? ' ' : '') + '"';
    $('source').textContent = complete ? '{{< ' + (arcade ? 'FTG' : 'kbd') + ' ' + argument + ' >}}' : raw || '—';
    $('preview').replaceChildren();
    if (!arcade) {
      const group = value().at(-1) || [];
      for (const [code,key] of keys) key.button.setAttribute('aria-pressed',String(group.includes(code)));
      for (const codes of value()) {
        const combo = make('kbd','','key-combo');
        for (const code of codes) {
          const { label,mod } = keys.get(code);
          if (combo.childNodes.length) combo.append(make('span','+'));
          combo.append(cap(label,mod));
        }
        if (combo.childNodes.length) $('preview').append(combo);
      }
    } else if (raw) {
      const move = make('gc-ftg',raw.replace(/(\+| > )$/,''));
      // Playback mirrors the article animation without feeding keys back into the editor.
      move.addEventListener('glitchct:ftg-frame', event => {
        for (const pad of pads.values()) pad.classList.remove('replaying');
        if (!drag && !held.size) tilt(event.detail[0]?.length === 1 ? event.detail[0] : 5);
        for (const key of event.detail) {
          const code = key.length === 1 ? 'Digit' + key :
            'Key' + Object.keys(strikes).find(k => strikes[k] === key);
          pads.get(code)?.classList.add('replaying');
        }
      });
      $('preview').append(move);
      if (!complete) $('preview').append(make('span',raw.endsWith('+') ? '+ …' : '› …'));
    }
    if (!raw) $('preview').textContent = t('点击上方按键，或选择下方示例','Press an on-screen key or try an example below');
  }

  function release() {
    centerStick();
    for (const code of held) (arcade ? pads.get(code) : keys.get(code)?.button)?.classList.remove('down');
    held.clear();
  }
  function record(active) {
    release();
    recording = active;
    $('record').setAttribute('aria-pressed',String(active));
    $('record').textContent = active ? t('停止 · Esc','Stop · Esc') : t('开始录入','Record keys');
    $('status').textContent = active ? t('录入中','Recording') : t('输入预览','Preview');
    if (active) $('record').blur();
  }
  const doubleTurn = '63214789632147896 HP';
  const loadMove = move => commit(move.match(/[1-9]|[LMH][PK]| > |[ +]/g));
  function switchMode() {
    record(false);
    const demo = location.hash === '#ftg-720';
    arcade = demo || location.hash === '#ftg';
    $('keyboard').setAttribute('aria-pressed',String(!arcade));
    $('arcade').setAttribute('aria-pressed',String(arcade));
    $('computer').hidden = arcade;
    $('fighter').hidden = $('join').hidden = !arcade;
    $('hint').textContent = arcade
      ? t('拖动摇杆或点击按键。开始录入后可按 1–9 和 U I O / J K L。点预览联动重放。','Drag the stick, click the controls or record 1–9 and U I O / J K L. Click the preview to replay.')
      : t('按实体键查看联动。开始录入后按住组合键，松开后可重录。点击键帽可增删按键。','Press physical keys to light them up. Record one chord at a time. Click keycaps to add or remove keys.');
    $('help').href = '../shortcodes/index.html#'+(arcade?'ftg':'kbd');
    if ($('lang')) $('lang').hash = demo ? 'ftg-720' : arcade ? 'ftg' : 'kbd';
    $('examples').replaceChildren();
    const presets = arcade ? ['236 LK','623 MP','421 MP','LK+LP',doubleTurn,'214+LP+LK','5MP > 236 HP','236236 HK','262','66'] :
      [['ControlLeft','ShiftLeft','KeyK'],['MetaLeft','ShiftLeft','KeyS'],['AltLeft','Tab'],['ControlLeft','KeyK',null,'ControlLeft','KeyC']];
    for (const preset of presets) {
      const button = make('button',arcade ? preset : preset.map(c=>keys.get(c)?.label || ' ').join('+').replace('+ +',' '));
      if (preset === doubleTurn) {
        button.textContent = t('桑吉尔夫 720°','Zangief 720°');
        button.title = preset;
      }
      button.onclick = () => {
        if (arcade) loadMove(preset);
        else {
          const groups = [[]];
          for (const code of preset) code ? groups.at(-1).push(code) : groups.push([]);
          commit(groups);
        }
      };
      $('examples').append(button);
    }
    if (demo && notation() !== doubleTurn) loadMove(doubleTurn);
    else render();
  }
  $('keyboard').onclick = () => { location.hash = 'kbd'; };
  $('arcade').onclick = () => { location.hash = 'ftg'; };
  window.addEventListener('hashchange', switchMode);
  $('record').onclick = () => record(!recording);
  $('next').onclick = () => arcade ? attack(' > ') : commit([...value(),[]]);
  $('join').onclick = () => attack('+');
  $('undo').onclick = () => { history().pop(); render(); };
  $('clear').onclick = () => { history().length = 0; render(); };
  $('copy').onclick = async () => {
    record(false);
    try {
      await navigator.clipboard.writeText($('source').textContent);
      $('feedback').textContent = t('已复制','Copied');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('source'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $('feedback').textContent = t('已选中，请手动复制','Selected. Copy manually.');
    }
  };
  function lights(event) {
    for (const lock of ['CapsLock','NumLock','ScrollLock']) $(lock).classList.toggle('lit',event.getModifierState(lock));
  }
  window.addEventListener('keydown', event => {
    if (event.isComposing || event.target.closest?.('input,textarea,select,[contenteditable]')) return;
    lights(event);
    const code = event.code;
    if (recording && code === 'Escape') {
      event.preventDefault();
      record(false);
      return;
    }
    const key = arcade ? pads.get(code) : keys.get(code)?.button;
    if (!key) return;
    const capture = recording && !event.target.closest?.('a,input,textarea,select') &&
      !(event.target.closest?.('button') && ['Enter', 'Space', 'Tab'].includes(code));
    if (capture) event.preventDefault();
    if (event.repeat || held.has(code)) return;
    if (arcade && !strikes[code.slice(3)]) tilt(code.at(-1));
    key.classList.add('down');
    if (capture) {
      if (arcade) attack(strikes[code.slice(3)] || code.at(-1));
      else selectKey(code,!held.size);
    }
    held.add(code);
  });
  window.addEventListener('keyup', event => {
    lights(event);
    held.delete(event.code);
    if (arcade && /^(Digit|Numpad)[1-9]$/.test(event.code)) tilt();
    (arcade ? pads.get(event.code) : keys.get(event.code)?.button)?.classList.remove('down');
  });
  document.addEventListener('focusin', event => {
    if (recording && event.target.matches('a,input,textarea,select')) record(false);
  });
  window.addEventListener('blur', () => record(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) record(false); });
  switchMode();
})();
