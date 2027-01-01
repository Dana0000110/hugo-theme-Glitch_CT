// The article and the Wiki editor use the same renderer. The source is plain text.
(() => {
  if (!window.customElements || customElements.get('gc-ftg')) return;
  const ring = '89632147';
  function parse(source) {
    const text = source.toUpperCase().trim().replace(/\s*\+\s*/g, '+');
    if (!text || text.length > 160) return null;
    const groups = [];
    // Digits describe a continuous motion. An attack after a motion finishes it.
    // Whitespace between attacks starts a new beat, while + is simultaneous.
    for (const chunk of text.split(/\s*[,，>→]\s*/)) {
      if (!chunk) return null;
      let step;
      for (const word of chunk.split(/\s+/)) {
        const tokens = word.match(/[1-9]+|[LMH][PK]|\+/g);
        if (!tokens || tokens.join('') !== word) return null;
        let plus = false;
        for (const token of tokens) {
          if (token === '+') {
            if (plus || !step || tokens[0] === '+') return null;
            plus = true;
          } else if (/^\d/.test(token)) {
            if (plus) return null;
            step = { motion: token, buttons: [] };
            groups.push(step);
          } else {
            if (!step || (step.buttons.length && !plus)) {
              step = { motion: '', buttons: [] };
              groups.push(step);
            }
            step.buttons.push(token);
            plus = false;
          }
        }
        if (plus) return null;
      }
    }
    return groups;
  }

  const el = (name, cls, text = '') => {
    const node = document.createElement(name);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const svg = (name, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };
  // A stroke owns its edges. A turn or a reversal shares its boundary
  // position with the next stroke, but that key is replayed only once.
  function sweep(a, b) {
    if (a === '5' || b === '5') return 0;
    const distance = (ring.indexOf(b) - ring.indexOf(a) + 8) % 8;
    return distance === 1 ? 1 : distance === 7 ? -1 : 0;
  }
  function strokes(motion) {
    const result = [];
    let start = 0, shared = false, winding = 0, onRim = false;
    const edges = new Set();
    const finish = (end, carry) => {
      result.push({ path:motion.slice(start, end), shared, onRim });
      onRim = Math.abs(winding) === 8 && motion[end] === motion[end-1];
      start = end - Number(carry);
      shared = carry;
      edges.clear();
      winding = 0;
    };
    for (let i = 1; i < motion.length; i++) {
      const a = motion[i-1], b = motion[i];
      if (a === b) {
        finish(i, false);
        continue;
      }
      const arc = sweep(a,b);
      const diameter = a !== '5' && b !== '5' && Number(a)+Number(b) === 10;
      // A line across the whole gate also uses both halves through neutral.
      const spans = diameter ? [a+'5', '5'+b] : [a+b];
      const overlap = spans.some(([p,q])=>edges.has(p+q) || edges.has(q+p));
      if (Math.abs(winding) === 8 || overlap) {
        finish(i, true);
      } else if (Math.abs(winding+arc) !== 8 && edges.has(b+motion[i+1])) {
        // A repeated phrase (e.g. 236 236) starts again, without a false
        // diagonal connecting the end of the first sweep to the next.
        finish(i, false);
        continue;
      }
      for (const span of spans) edges.add(span);
      winding = arc ? winding+arc : 0;
    }
    finish(motion.length, false);
    return result;
  }

  // Only consecutive steps in the same direction along the rim make a
  // sweep. The 2→3 in 236 is curved, while the one in 623 is horizontal.
  function geometry(keys) {
    const turns = [...keys].map((key,i) => i ? sweep(keys[i-1],key) : 0);
    const arcs = turns.map((turn,i) =>
      turn === turns[i-1] || turn === turns[i+1] ? turn : 0);
    if (arcs.some(Boolean)) {
      return [...keys].map((key,i) => {
        if (key === '5') return { x:32, y:32, arc:0 };
        const angle = (ring.indexOf(key)-2)*Math.PI/4;
        return { x:32+24*Math.cos(angle), y:32+24*Math.sin(angle), arc:arcs[i] };
      });
    }

    // All straight strokes use the same keypad origin, including mirrored Zs.
    // Fit the corners inside the gate without moving neutral away from (32,32).
    const scale = /[1379]/.test(keys) ? 17 : 24;
    return [...keys].map(key => ({
      x:32+((key-1)%3-1)*scale,
      y:32+(1-Math.floor((key-1)/3))*scale,
      arc:0
    }));
  }
  const coords = (x,y) => [x,y].map(n=>+n.toFixed(3)).join(' ');

  // One uninterrupted stroke and one tangent arrowhead, including during
  // playback. The neutral lead-in is geometry, never a synthetic keystroke.
  function drawStroke({path,shared,onRim}, beat, timeline) {
    const pad = svg('svg', { viewBox:'-3 -3 70 70', class:'ftg-pad', 'aria-hidden':'true' });
    const rail = svg('circle', { cx:32, cy:32, r:24, class:'ftg-track' });
    const trail = svg('path', { class:'ftg-trail' });
    const arrow = svg('path', { class:'ftg-arrow', d:'M0 0L-12 -7L-10 0L-12 7Z' });
    // Only an uninterrupted continuation inherits the previous pad's endpoint.
    const origin = shared || onRim ? path[0] : '5';
    const keys = path.slice(shared ? 1 : 0);
    const points = geometry(origin + keys);
    const compact = points.some(({x,y},i) => {
      if (!i || points[i].arc) return false;
      const length = Math.hypot(x-points[i-1].x, y-points[i-1].y);
      return length > 0 && length < 20;
    });
    if (compact) {
      trail.setAttribute('style', 'stroke-width:3.5');
      arrow.setAttribute('d', 'M0 0L-7 -4L-6 0L-7 4Z');
    }
    const {x:sx, y:sy} = points[0];
    const start = svg('circle', { class:'ftg-start', cx:sx, cy:sy, r:3.2 });
    pad.append(rail, trail, start, arrow);
    beat.append(pad);
    const initial = 'M'+coords(sx,sy);
    let prefix = initial;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i], from = keys[i-1] || origin;
      const {x,y} = points[i], {x:u,y:v,arc} = points[i+1];
      const begin = Math.atan2(y-32,x-32);
      const before = prefix;
      const draw = (progress = 1) => {
        const angle = begin + arc*progress*Math.PI/4;
        const px = arc ? 32+24*Math.cos(angle) : x+(u-x)*progress;
        const py = arc ? 32+24*Math.sin(angle) : y+(v-y)*progress;
        const tangent = arc ? angle + arc*(Math.PI/2-.2) : Math.atan2(v-y,u-x);
        const command = arc ? 'A24 24 0 0 '+Number(arc>0)+' ' : 'L';
        const d = from === key ? before : before+command+coords(px,py);
        // Grow the head only once. Intermediate waypoints must not make it blink.
        const size = before === initial ? Math.min(1, Math.hypot(px-x,py-y)/11) : 1;
        trail.setAttribute('d', d);
        arrow.setAttribute('transform', 'translate('+coords(px,py)+') rotate('+tangent*180/Math.PI+') scale('+size+')');
        start.setAttribute('visibility', origin === key && i > 0 && progress > .65 ? 'hidden' : 'visible');
        return d;
      };
      prefix = draw();
      timeline.push({ nodes:[pad], draw, keys:[key] });
    }
  }

  customElements.define('gc-ftg', class extends HTMLElement {
    connectedCallback() {
      if (this.firstElementChild) return;
      const source = this.textContent.trim();
      const groups = parse(source);
      if (!groups) return; // Never discard unrecognized notation.
      const replay = el('button', 'ftg-replay');
      replay.type = 'button';
      const en = document.documentElement.lang.startsWith('en');
      replay.title = (en ? 'Replay • ' : '重放输入 · ') + source;
      replay.setAttribute('aria-label', replay.title);
      const timeline = [];
      for (const { motion, buttons } of groups) {
        if (timeline.length) replay.append(el('span', 'ftg-next', '›'));
        const beat = el('span', 'ftg-beat');
        if (motion) for (const stroke of strokes(motion)) drawStroke(stroke, beat, timeline);
        if (buttons.length) {
          const nodes = [];
          if (motion) beat.append(el('span', 'ftg-plus', '+'));
          const chord = buttons.length > 1 ? el('span', 'ftg-chord') : beat;
          if (chord !== beat) chord.append(el('span', 'ftg-paren', '('));
          for (const label of buttons) {
            if (nodes.length) chord.append(el('span', 'ftg-plus', '+'));
            const cap = el('span', 'ftg-hit', label);
            cap.dataset.power = label[0];
            nodes.push(cap);
            chord.append(cap);
          }
          if (chord !== beat) {
            chord.append(el('span', 'ftg-paren', ')'));
            beat.append(chord);
          }
          timeline.push({ nodes, keys:buttons });
        }
        replay.append(beat);
      }
      replay.append(el('span', 'ftg-play', '▶'));
      this.replaceChildren(replay);
      let active = [];
      const frame = keys => this.dispatchEvent(new CustomEvent('glitchct:ftg-frame', {detail:keys}));
      const pads = [...replay.querySelectorAll('.ftg-pad')];
      const reset = () => {
        clearTimeout(this.timer);
        if (this.animation != null) window.cancelAnimationFrame(this.animation);
        active.forEach(node => node.classList.remove('is-hit'));
        pads.forEach(node => node.classList.remove('is-pending'));
        replay.classList.remove('is-playing');
        frame([]);
      };
      this.stop = () => {
        reset();
        for (const action of timeline) action.draw?.();
      };
      replay.addEventListener('click', () => {
        this.stop();
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          active = timeline.flatMap(action => action.nodes);
          active.forEach(node => node.classList.add('is-hit'));
          this.timer = setTimeout(reset, 550);
          return;
        }
        replay.classList.add('is-playing');
        pads.forEach(node => node.classList.add('is-pending'));
        const advance = index => {
          active.forEach(node => node.classList.remove('is-hit'));
          const action = timeline[index];
          if (!action) return reset();
          active = action.nodes;
          active.forEach(node => {
            node.classList.remove('is-pending');
            node.classList.add('is-hit');
          });
          frame(action.keys);
          const ms = action.draw ? 165 : 380;
          if (action.draw && window.requestAnimationFrame) {
            const started = performance.now();
            const tick = now => {
              const fraction = Math.max(0, Math.min(1,(now-started)/ms));
              action.draw(fraction);
              if (fraction < 1) this.animation = window.requestAnimationFrame(tick);
              else advance(index+1);
            };
            tick(started);
          } else {
            action.draw?.();
            this.timer = setTimeout(() => advance(index+1), ms);
          }
        };
        advance(0);
      });
    }
    disconnectedCallback() { this.stop?.(); }
  });
})();
