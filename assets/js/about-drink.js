// The drink is local to this page. Neither the site palette nor the sidebar mix changes.
export function setupDrink(root) {
  const desk = root.querySelector('.bio-shelf > .pour');
  if (!desk) return;
  const find = selector => desk.querySelector(selector);
  const fruit = [...desk.querySelectorAll('[data-taste]')];
  const layers = desk.querySelectorAll('.layer');
  const meter = desk.querySelectorAll('.pour-meter i');
  const line = find('.pour-line');
  const undo = find('.pour-undo');
  const go = find('.pour-go');
  const glass = find('.pour-stage svg');
  const portrait = find('.guest');
  const stage = find('.pour-stage');
  const t = (zh, en) => document.documentElement.dataset.lang === 'en' ? en : zh;
  const validColor = value => /^#[\da-f]{6}$/i.test(value);
  const themeColors = JSON.parse(desk.dataset.colors || '[]');
  const colors = ['#ff497d', '#ffbe38', '#42d7a3'].map((c,i) => validColor(themeColors?.[i]) ? themeColors[i] : c);
  const labelText = find('.pour-heading span').textContent;
  const parts = [];
  let phase = 'pour';
  let drink;

  // Index by ingredient counts (cherry, lemon, mint), not by the order of taps.
  const recipes = {
    '300': ['樱桃霓虹', 'Cherry Neon', '#ff5183', '三份樱桃！等一下，杯底那颗留给我，别收走。', 'Triple cherry! Wait, leave me the last one at the bottom.'],
    '210': ['绯红晚霞', 'Crimson Dusk', '#ff7865', '第一口差点甜得眯起眼，还好你留了一点柠檬。刚刚好。', 'So sweet I almost shut my eyes. That squeeze of lemon is just right.'],
    '201': ['樱桃夜风', 'Cherry Breeze', '#da588b', '先是樱桃，咽下去才吹来一阵凉风。薄荷藏得真好。', 'Cherry first, then a cool breeze. You hid that mint well.'],
    '030': ['柠檬闪光', 'Lemon Flash', '#ffca31', '嘶——好酸！……你怎么知道我还想再喝一口？', 'Ooh, that’s tart! …How did you know I’d go back for another sip?'],
    '120': ['橘色放映厅', 'Amber Cinema', '#ff9537', '刚想说有点酸，就咬到了樱桃。你是故意把它沉在杯底的吧？', 'Just as I was about to say “sour,” I bit into a cherry. You planned that, didn’t you?'],
    '021': ['晴空汽水', 'Clear Skies', '#b7df45', '柠檬和薄荷，喝起来像刚推开窗。来，碰个杯。', 'Lemon and mint. Like opening a window on a clear day. Cheers!'],
    '003': ['薄荷星河', 'Mint Galaxy', '#48e1bf', '呼——连呼出来的气都是凉的。你往杯子里装了台空调吗？', 'Even my breath feels cold. Did you fit an air conditioner in there?'],
    '102': ['绿灯亮起', 'Green Light', '#53d79e', '差点以为满杯都是薄荷。咦，冰块后面还躲着一颗樱桃。', 'I thought it was all mint. Oh, a cherry hiding behind the ice!'],
    '012': ['清晨信号', 'First Light', '#80ebb0', '薄荷够凉，柠檬够酸。好了，现在两只眼睛都睁开了。', 'Cool mint, sharp lemon. All right, both eyes are open now.'],
    '111': ['三色日落', 'Tricolor Sunset', '#ff927e', '刚才那三层真好看，有点舍不得搅开。……嗯，还是喝掉比较好。', 'Those three layers were almost too pretty to stir. Almost.']
  };

  const overrides = JSON.parse(desk.dataset.recipes || '[]');
  for (const item of Array.isArray(overrides) ? overrides : []) {
    if (!item || !Object.hasOwn(recipes, item.mix)) continue;
    const recipe = recipes[item.mix];
    recipes[item.mix] = [
      item.name || recipe[0], item.nameen || item.name || recipe[1],
      validColor(item.color) ? item.color : recipe[2],
      item.reply || recipe[3], item.replyen || item.reply || recipe[4]
    ];
  }

  function handOver() {
    const from = glass.getBoundingClientRect();
    portrait.append(glass);
    const to = glass.getBoundingClientRect();
    if (!glass.animate || root.dataset.motion === "false" || matchMedia('(prefers-reduced-motion: reduce)').matches ||
        to.top < 0 || from.top > innerHeight || to.top > innerHeight) return;
    glass.animate([
      { transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + from.width / to.width + ') rotate(-8deg)' },
      { transform: 'none' }
    ], { duration: 530, easing: 'cubic-bezier(.2,.8,.25,1)' });
  }

  function draw() {
    const editing = phase === 'pour';
    const served = phase === 'served';
    desk.dataset.phase = phase;
    portrait.hidden = editing;

    const names = parts.map(i => fruit[i].textContent.trim()).join(' · ');
    const name = drink && t(drink[0], drink[1]);
    if (editing) {
      line.textContent = parts.length
        ? names + '  ' + parts.length + '/3'
        : t(line.dataset.prompt || '选三份果味，可以重复。', line.dataset.promptEn || 'Pick three flavors. Repeats welcome.');
    } else if (served) {
      line.textContent = t(drink[3], drink[4]);
    } else {
      line.textContent = t('「' + name + '」调好了。把杯子拖给我吧。', name + ' is ready. Drag it over to me.');
    }
    find('.pour-speaker').hidden = !served;
    find('.pour-heading span').textContent = served ? name : labelText;
    stage.hidden = served;
    print.hidden = !served || desk.dataset.coaster === 'false' || typeof ticket.showModal !== 'function';
    const garnish = glass.querySelector('.garnish');
    garnish.replaceChildren();
    if (parts.length) {
      const fruitIcon = fruit[parts.at(-1)].querySelector('svg').cloneNode(true);
      fruitIcon.setAttribute('width', '22');
      fruitIcon.setAttribute('height', '22');
      garnish.append(fruitIcon);
    }
    find('.pour-fruit').hidden = !editing;
    fruit.forEach(button => button.setAttribute('aria-disabled', parts.length === 3));
    layers.forEach((layer, i) => {
      const color = colors[parts[i]] || 'none';
      layer.style.fill = editing ? color : drink[2];
      meter[i].style.backgroundColor = colors[parts[i]] || '';
    });
    undo.hidden = served;
    undo.disabled = !parts.length;
    undo.textContent = editing ? t('撤回', 'Undo') : t('重来', 'Reset');
    go.disabled = parts.length < 3;
    go.textContent = editing ? t('调制', 'Mix') : served ? t('再调一杯', 'Another') : t('递过去', 'Serve');
  }

  function reset() {
    release();
    phase = 'pour';
    parts.length = 0;
    drink = undefined;
    glass.getAnimations?.().forEach(animation => animation.cancel());
    stage.append(glass);
    draw();
    fruit[0].focus({ preventScroll: true });
  }

  for (const [i, key] of fruit.entries()) {
    key.addEventListener('click', () => {
      if (phase !== 'pour' || parts.length >= 3) return;
      parts.push(i);
      draw();
    });
  }
  undo.addEventListener('click', () => {
    if (phase !== 'pour') return reset();
    parts.pop();
    draw();
    if (!parts.length) fruit[0].focus({ preventScroll: true });
  });
  go.addEventListener('click', () => {
    if (phase === 'served') return reset();
    if (phase === 'mixed') {
      phase = 'served';
      handOver();
    } else {
      const counts = fruit.map((_, i) => parts.filter(n => n === i).length);
      drink = recipes[counts.join('')];
      phase = 'mixed';
    }
    draw();

  });
  document.addEventListener('glitchct:language', draw);
  const ticket = find('.coaster');
  const canvas = find('canvas');
  const print = find('.pour-print');
  if (typeof ticket.showModal === 'function') {
    print.addEventListener('click', () => {
      paintCoaster();
      ticket.showModal();
    });
    find('.coaster-save').addEventListener('click', () => {
      const save = document.createElement('a');
      save.href = canvas.toDataURL('image/png');
      save.download = drink[1].replaceAll(' ', '-') + '.png';
      save.click();
    });
  }

  // Draw at a six-pixel grid, entirely offline. Ingredient order sets the skyline.
  function paintCoaster() {
    const c = canvas.getContext('2d');
    const day = document.documentElement.dataset.mode === 'day';
    const dark = '#201433', paper = '#fff4dc', tint = drink[2];
    const ink = day ? dark : paper, bg = day ? paper : dark;
    const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(x,y,w,h); };
    const label = (text,y,size,color,font='monospace') => {
      c.fillStyle=color; c.font = 'bold ' + size + 'px ' + font;
      c.textAlign='center'; c.fillText(text,80,y,140);
    };
    c.save();
    c.scale(6,6);
    c.clearRect(0,0,160,160);
    c.beginPath();
    for(const [x,y] of [[0,12],[12,0],[148,0],[160,12],[160,148],[148,160],[12,160],[0,148]])c.lineTo(x,y);
    c.closePath();
    c.clip();
    rect(0,0,160,160,tint);
    rect(3,3,154,154,bg);
    c.strokeStyle=dark; c.lineWidth=1; c.stroke();
    const now = new Date();
    const stamp = [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
    label(desk.dataset.author + '   /   ' + stamp,15,6,ink);
    const sky = c.createLinearGradient(0,21,0,100);
    sky.addColorStop(0,day?'#78dce5':'#422989'); sky.addColorStop(1,tint);
    rect(10,21,140,80,sky);
    for(let i=-15;i<=15;i++){
      const w=Math.floor(Math.sqrt(225-i*i));
      rect(113-w,46+i,2*w,1,day?'#fffdaf':'#ffe1d7');
    }
    const seed=parts.reduce((n,i)=>n*3+i,0);
    for(let i=0;i<14;i++){
      const h=10+(i*29+seed*11)%34;
      rect(10+i*10,101-h,10,h,'#372356');
      rect(12+i*10,99-h,6,3,'#372356');
      for(let j=0;j<h-4;j+=5)rect(12+i*10,103-h+j,2+(j+i)%5,2,(i+j)%2?'#ffbe71':'#83e4ff');
    }
    rect(10,96,140,6,dark);
    rect(64,36,32,56,paper);rect(66,38,28,51,dark);
    parts.forEach((n,i)=>rect(68,71-i*15,24,15,colors[n]));
    rect(70,40,2,42,'#ffffffaa');rect(84,28,3,18,paper);rect(84,28,11,3,paper);
    rect(60,92,40,4,dark);rect(63,92,34,2,tint);
    for(const [x,y] of [[32,41],[47,56],[103,31],[107,69]]){
      rect(x-3,y,7,1,paper);rect(x,y-3,1,7,paper);
    }
    label(drink[0],120,12,ink,'sans-serif');
    label(drink[1].toUpperCase(),132,6,ink);
    label(parts.map(i=>fruit[i].textContent.trim()).join('  +  '),148,6,ink,'sans-serif');
    canvas.setAttribute('aria-label',drink[0]+' · '+stamp);
    c.restore();
  }

  let drag;
  const room = root;
  function nearPortrait(event) {
    const r = portrait.getBoundingClientRect();
    return event.clientX >= r.left-16 && event.clientX <= r.right+16 &&
           event.clientY >= r.top-16 && event.clientY <= r.bottom+16;
  }
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || phase !== 'mixed' || drag) return;
    stage.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
    room.classList.add('dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    glass.style.transform = 'translate('+(event.clientX-drag.x)+'px,'+(event.clientY-drag.y)+'px)';
    portrait.classList.toggle('is-target',nearPortrait(event));
  });
  function release(event) {
    if (event && drag?.id !== event.pointerId) return;
    const deliver = event?.type === 'pointerup' && nearPortrait(event) && phase === 'mixed';
    drag = undefined;
    glass.style.transform = '';
    room.classList.remove('dragging');
    portrait.classList.remove('is-target');
    if (deliver) go.click();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(type, release);
  document.addEventListener('keydown',event=>{if (drag && event.key === 'Escape') release();});
  draw();
  desk.hidden = false;
}
