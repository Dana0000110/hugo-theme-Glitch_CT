// Chapter artwork is decorative. Never replace the Markdown title or its inline elements.
const root = document.querySelector('.bio-grid');
const chapters = [...root.querySelectorAll('.bio-spread > .cyber-prose > h2[data-number]')];
const face = root.querySelector('.bio-face');
const desk = root.querySelector('.pour');
const map = root.querySelector('.bio-map');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
const svg = (w,h,shapes,ratio='none') =>
  `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${ratio}" fill="none" focusable="false">${shapes}</svg>`;
const square = shapes => svg(100,100,shapes,'xMidYMid meet');
const star = (x,y,r) => `<path class="spark" d="M${x} ${y-r}l${r*.26} ${r*.74} ${r*.74} ${r*.26} -${r*.74} ${r*.26} -${r*.26} ${r*.74} -${r*.26} -${r*.74} -${r*.74} -${r*.26} ${r*.74} -${r*.26}Z"/>`;
const random = n => Math.abs(Math.sin(n*137.53)*134.761)%1;
const artwork = {
  focus: () => square(`<circle cx="50" cy="50" r="47" class="hair" stroke-dasharray="1 3"/>
    <g class="blades">${repeat(8,i=>`<g transform="rotate(${i*45} 50 50)"><path d="M19 23A41 41 0 0 1 50 9L74 38L52 28Z" class="${i%2?'blue':'rose'}"/></g>`)}</g>`),
  joinery: () => square(`
        <path class="q-ink q-a" d="M12 12H55V22H43V28H22V54H12V43H4V26H12Z"/>
        <path class="q-mark q-b" d="M88 88H45V78H57V72H78V46H88V57H96V74H88Z"/>
        <path class="q-ticks" stroke-width="3" d="M64 17H83V36M17 64V83H36"/>`),
};
const pages = root.querySelector('.bio-pages');
const clamp = v => Math.min(1,Math.max(0,v));

// Animate only the ornament, never a heading, link or paragraph.
function play(art) {
  const run = (selector,frames,duration) => {
    art.querySelectorAll(selector).forEach(el=>{
      el.getAnimations().forEach(a=>a.cancel());
      el.animate(frames,{duration,easing:root.dataset.view==='joinery'?'cubic-bezier(.22,.62,.26,1)':'cubic-bezier(.23,.7,.28,1)'});
    });
  };
  if (root.dataset.view === 'joinery') {
    run('.q-a',[{transform:'translate(-4px,-10px)'},{transform:'none'}],1120);
    run('.q-b',[{transform:'translate(4px,10px)'},{transform:'none'}],1120);
    return;
  }
  run('.blades',[{transform:'rotate(-55deg) scale(.45)'},{transform:'rotate(15deg) scale(1.09)'},{transform:'none'}],1150);
  run('.frame',[{inset:'-8px',opacity:0},{inset:'3px',opacity:1},{inset:'0'}],900);
}

function mount() {
  const view = root.dataset.view;
  if (!Object.hasOwn(artwork,view)) return;
  const quiet = view === 'joinery';
  const draw = artwork[view];
  const seen = new WeakSet();
  root.classList.toggle('bio-quiet',quiet);
  const enabled = !reduce.matches && root.dataset.motion==='true' && !!Element.prototype.animate;
  const group = new AbortController();
  const on = (el,event,fn) => el?.addEventListener(event,fn,{signal:group.signal,passive:true});
  root.classList.add('has-instruments');
  const guide = document.createElement('div');
  guide.className = 'bio-guide';
  guide.setAttribute('aria-hidden','true');
  guide.innerHTML = '<i></i><b></b>';
  pages.append(guide);
  const lamp = document.createElement('div');
  lamp.className = 'bio-lamp';
  lamp.setAttribute('aria-hidden','true');
  const lit = enabled && root.dataset.readingLight !== 'false';
  if (lit) pages.append(lamp);
  const visible = new Set();
  const observer = enabled && 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    if (group.signal.aborted) return;
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting) {
        visible.add(target);
        queue();
        if (!quiet || !seen.has(target)) play(target);
        seen.add(target);
      } else visible.delete(target);
    }
  },quiet ? {rootMargin:'24px 0px'} : {}) : null;
  const instruments = chapters.map(h=>{
    const art = document.createElement('span');
    art.className = 'bio-instrument';
    art.setAttribute('aria-hidden','true');
    art.dataset.number = h.dataset.number;
    art.innerHTML = draw(Number(h.dataset.number));
    if (view==='focus') art.insertAdjacentHTML('beforeend','<i class="frame"></i>');
    h.prepend(art);
    if (observer) observer.observe(art);
    else visible.add(art);
    if (enabled && !quiet) {
      on(h,'pointerenter',e=>{if(e.pointerType==='mouse') play(art);});
      on(h,'focusin',()=>play(art));
    }
    return art;
  });

  // Start visible shapes before first paint so their resting pose never flashes.
  if (quiet && observer) {
    const inFrame = instruments.filter(art=>{
      const box = art.getBoundingClientRect();
      return box.top < innerHeight && box.bottom > 0;
    });
    for (const art of inFrame) {
      play(art);
      seen.add(art);
    }
  }

  // One scroll read per frame. The locator follows the reader even between headings.
  let frame, pointer;
  function update() {
    frame = 0;
    const box = pages.getBoundingClientRect();
    const top = box.top + scrollY;
    const start = Math.max(0,top-innerHeight*.32);
    const end = Math.min(document.documentElement.scrollHeight-innerHeight,top+box.height-innerHeight*.76);
    const read = end>start ? clamp((scrollY-start)/(end-start)) : Number(box.bottom<=innerHeight);
    const x = pointer ? clamp((pointer.x-box.left)/box.width) : null;
    const anchor = pointer ? pointer.y : innerHeight*(.36+.32*read);
    let y = anchor - box.top;
    let height = 0;
    // Hit-test one point. Snap to the line box without splitting or measuring every character.
    if (lit && y >= 0 && y < box.height) {
      const block = document.elementFromPoint(pointer?.x ?? box.left+box.width*.5, anchor)?.closest('p,li');
      if (block && pages.contains(block) && !block.closest('pre,table,figure,blockquote,details')) {
        const r = block.getBoundingClientRect();
        const step = parseFloat(getComputedStyle(block).lineHeight);
        if (step && r.height > 0 && !block.querySelector('img,video,iframe')) {
          height = Math.min(step,r.height);
          const row = Math.floor((anchor-r.top)/height);
          y = r.top - box.top + Math.min((row+.5)*height,r.height-height*.5);
        }
      }
    }
    const line = clamp((y-16)/Math.max(1,box.height-32));
    const positions = [];
    if (enabled && !quiet) for (const art of visible) {
      const r = art.getBoundingClientRect();
      positions.push([art,x ?? clamp(1-(r.top+r.height*.5)/innerHeight)]);
    }
    if (lit) {
      lamp.style.opacity = height ? '1' : '0';
      if (height) {
        lamp.style.height = height+'px';
        lamp.style.transform = 'translateY('+(y-height/2)+'px)';
      }
    }
    map?.style.setProperty('--read',read);
    guide.style.setProperty('--line',line*100+'%');
    for (const [art,pos] of positions) art.style.setProperty('--travel',pos.toFixed(4));
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  const reset = () => {pointer=null;queue();};
  on(window,'scroll',reset);
  on(window,'resize',reset);
  on(window,'load',queue);
  if (enabled) {
    on(pages,'pointermove',e=>{
      if(e.pointerType!=='mouse') return;
      pointer = {x:e.clientX,y:e.clientY};
      queue();
    });
    on(pages,'pointerleave',reset);
    on(pages,'focusin',e=>{
      if (!e.target.matches(':focus-visible')) return;
      const r = e.target.getClientRects()[0];
      if (r) pointer = {x:r.left+r.width/2,y:r.top+r.height/2};
      queue();
    });
    if (!quiet) on(map,'focusin',e=>{
      const id = e.target.hash;
      if (!id) return;
      const section = document.getElementById(decodeURIComponent(id.slice(1)))?.closest('.bio-spread');
      const art = section?.querySelector('.bio-instrument');
      if (art) play(art);
    });
  }
  const resize = new ResizeObserver(queue);
  resize.observe(pages);
  queue();

  let replay, observerDrink;
  const celebrate = (served=false) => {
    if (quiet) {
      if (!served) visible.forEach(play);
      replay?.getAnimations().forEach(a=>a.cancel());
      replay?.animate([{rotate:'0deg'},{rotate:'-18deg'},{rotate:'0deg'}],{duration:930,easing:'ease-in-out'});
      return;
    }
    visible.forEach(play);
    guide.querySelector('b').animate([{scale:'1'},{scale:'1.6'},{scale:'1'}],{duration:820});
    replay?.getAnimations().forEach(a=>a.cancel());
    replay?.animate([{transform:'scale(1)'},{transform:'scale(1.26) rotate(12deg)'},{transform:'none'}],{duration:720});
    for (const spark of replay?.querySelectorAll('i') || []) {
      spark.getAnimations().forEach(a=>a.cancel());
      spark.animate([{transform:'translateY(0) scale(.3)',opacity:0},{opacity:1,offset:.28},
        {transform:'translateY(-64px) scale(1.2)',opacity:0}],{duration:1150,delay:random(+spark.dataset.index)*310});
    }
  };
  if (enabled && face && chapters.length) {
    replay = document.createElement('button');
    replay.type = 'button';
    replay.className = 'bio-replay';
    replay.innerHTML = square(star(42,52,37)+star(78,21,16))+repeat(quiet?0:6,i=>`<i data-index="${i}" style="left:${i*17-24}px"></i>`);
    const label = () => {
      replay.title = document.documentElement.dataset.lang==='en'?'Replay chapter effects':'重播章节动效';
      replay.setAttribute('aria-label',replay.title);
    };
    label();
    on(document,'glitchct:language',label);
    face.append(replay);
    on(replay,'click',()=>celebrate());
  }
  if (enabled && desk) {
    observerDrink = new MutationObserver(()=>{if(desk.dataset.phase==='served') celebrate(true);});
    observerDrink.observe(desk,{attributes:true,attributeFilter:['data-phase']});
  }
  return () => {
    group.abort();
    observer?.disconnect();
    observerDrink?.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    instruments.forEach(art=>art.remove());
    replay?.remove();
    guide.remove();
    lamp.remove();
    map?.style.removeProperty('--read');
    root.classList.remove('has-instruments','bio-quiet');
  };
}

let dispose;
function refresh() {
  dispose?.();
  dispose = mount();
}
refresh();
reduce.addEventListener('change',refresh);
if (document.querySelector('.bio-picker')) {
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-view']});
}
