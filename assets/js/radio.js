// The cassette preview is a visual clock only. Audio comes exclusively from site config.
const tapes = {
  night: ['Every Day Is Night', 'Welcome to VA-11 Hall-A', 'Neon District'],
  day: ['A New Frontier', 'Your Love Is a Drug', 'Safe Haven']
};
const pad = n => String(n).padStart(2, '0');
const clock = s => pad(Math.floor(s / 60)) + ':' + pad(Math.floor(s % 60));

export function initRadio(preferences) {
  const dock = document.querySelector('.radio-dock');
  if (!dock) return;
  const root = document.documentElement;
  const byId = id => document.getElementById(id);
  const audio = dock.querySelector('audio');
  const deck = byId('radioDeck'), toggle = byId('radioToggle');
  const play = byId('jukeboxPlayBtn'), quick = byId('radioQuick'), home = byId('listen');
  const prev = byId('jukeboxPrevBtn'), next = byId('jukeboxNextBtn');
  const seek = byId('radioSeek'), volume = byId('radioVolume'), mute = byId('radioMute');
  const player = byId('radioPlayer'), queue = byId('radioQueue'), eject = byId('radioEject');
  const sources = Array.from(dock.querySelectorAll('[data-station]'), el => ({
    ...el.dataset, template: el.content
  }));
  const t = (zh, en) => root.dataset.lang === 'en' ? en : zh;
  let playlist, index, track, state, timer, started, elapsed, request = 0;
  const running = () => state === 'playing' || state === 'loading';

  // The mobile shortcut opens the same deck. Never move the audio or iframe.
  const controls = document.querySelector('.os-topbar .os-controls');
  const anchor = dock.closest('.radio-anchor');
  const mobile = controls && anchor && window.matchMedia?.('(max-width: 900px)');
  let shortcut, openedAt;

  function foldOnScroll() {
    // Ignore small scroll corrections and scrolls inside the playlist.
    if (Math.abs(window.scrollY - openedAt) >= 32) expand(false);
  }
  function syncMobile() {
    if (mobile?.matches && !shortcut) {
      shortcut = document.createElement('button');
      shortcut.type = 'button';
      shortcut.id = 'radioPocket';
      shortcut.setAttribute('aria-controls', deck.id);
      shortcut.setAttribute('aria-labelledby', 'radioStation');
      shortcut.append(toggle.querySelector('.radio-meter').cloneNode(true));
      shortcut.onclick = () => {
        expand(deck.hidden);
        if (!deck.hidden) toggle.focus({ preventScroll: true });
      };
      controls.prepend(shortcut);
      anchor.classList.add('has-radio-pocket');
    } else if (!mobile?.matches && shortcut) {
      if (document.activeElement === shortcut) toggle.focus({ preventScroll: true });
      shortcut.remove();
      shortcut = null;
      anchor.classList.remove('has-radio-pocket');
    }
    syncShortcut();
  }
  function syncShortcut() {
    window.removeEventListener('scroll', foldOnScroll);
    if (!shortcut) return;
    shortcut.setAttribute('aria-expanded', String(!deck.hidden));
    if (!deck.hidden) {
      openedAt = window.scrollY;
      window.addEventListener('scroll', foldOnScroll, { passive: true });
    }
  }
  if (mobile) {
    syncMobile();
    mobile.addEventListener('change', syncMobile);
  }

  function expand(open) {
    if (!open && shortcut && dock.contains(document.activeElement)) {
      shortcut.focus({ preventScroll: true });
    }
    deck.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    dock.classList.toggle('expanded', open);
    if (mobile) syncShortcut();
    if (open) mountPlayer();
  }
  // Never create a third-party frame on page load. Keep it alive when the drawer folds.
  function mountPlayer() {
    if (!track?.template?.firstElementChild || player.firstChild || deck.hidden) return;
    player.append(track.template.cloneNode(true));
    eject.hidden = false;
  }
  function unloadPlayer() {
    player.replaceChildren();
    eject.hidden = true;
  }
  eject.onclick = () => {
    unloadPlayer();
    expand(false);
    (shortcut || toggle).focus({ preventScroll: true });
  };

  function renderQueue() {
    queue.replaceChildren();
    queue.hidden = !playlist.some(item => item.template);
    if (queue.hidden) return;
    playlist.forEach((item, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.title || 'Track ' + pad(i + 1);
      button.dataset.number = pad(i + 1);
      button.onclick = () => { if (index !== i) select(i, false); };
      queue.append(button);
    });
  }
  toggle.onclick = () => expand(deck.hidden);
  document.addEventListener('click', e => {
    if (!deck.hidden && !dock.contains(e.target) && !home?.contains(e.target) && !shortcut?.contains(e.target)) expand(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !deck.hidden) {
      expand(false);
      (shortcut || toggle).focus({ preventScroll: true });
    }
  });

  function label(el, text) {
    el.title = text;
    el.setAttribute('aria-label', text);
  }
  function update() {
    const active = running();
    dock.classList.toggle('playing', state === 'playing');
    for (const button of [play, quick, home]) {
      if (!button) continue;
      button.setAttribute('aria-pressed', String(active));
      label(button, active ? t('暂停', 'Pause') : t('播放', 'Play'));
    }
    play.querySelector('span').textContent = active ? 'PAUSE' : 'PLAY';
    label(prev, t('上一首', 'Previous track'));
    label(next, t('下一首', 'Next track'));
    label(seek, t('播放进度', 'Position'));
    label(volume, t('音量', 'Volume'));
    const statuses = {
      idle: 'STANDBY', loading: t('缓冲中', 'BUFFERING'), playing: 'ON AIR',
      paused: 'PAUSE', error: t('播放失败 · 重试', 'ERROR · RETRY')
    };
    label(eject, t('停止并卸载播放器', 'Stop and unload player'));
    const status = byId('radioStatus');
    if (track.template) {
      status.textContent = track.template.firstElementChild ? t('网易云音乐', 'NETEASE') : t('未接入音源', 'NO SOURCE');
      if (home) label(home, t('展开电台', 'Open radio'));
    } else {
      status.textContent = track.url ? statuses[state] : t('静音演示', 'DEMO');
    }
    byId('radioArtist').textContent = track.artist || (track.url || track.template ? '' : 'VA-11 HALL-A');
    updateVolume();
  }
  function updateVolume() {
    const silent = audio.muted || !audio.volume;
    mute.setAttribute('aria-pressed', String(silent));
    label(mute, silent ? t('取消静音', 'Unmute') : t('静音', 'Mute'));
    volume.value = silent ? 0 : Math.round(audio.volume * 100);
    byId('radioLevel').textContent = volume.value + '%';
  }
  const saved = Number(preferences.read('radio_volume') ?? 35);
  audio.volume = saved >= 0 && saved <= 100 ? saved / 100 : .35;
  volume.oninput = () => {
    audio.muted = false;
    audio.volume = Number(volume.value) / 100;
    preferences.save('radio_volume', volume.value);
    updateVolume();
  };
  mute.onclick = () => {
    if (!audio.volume) { audio.muted = false; audio.volume = .35; }
    else audio.muted = !audio.muted;
    updateVolume();
  };

  function position() {
    if (track.url) return audio.currentTime || 0;
    return elapsed + (running() ? (performance.now() - started) / 1000 : 0);
  }
  function progress() {
    if (track.template) return;
    const duration = track.url ? audio.duration : track.seconds;
    const current = position();
    if (!track.url && current >= duration && running()) return change(1);
    seek.disabled = !Number.isFinite(duration) || !duration;
    seek.max = seek.disabled ? 1 : duration;
    seek.value = seek.disabled ? 0 : current;
    seek.setAttribute('aria-valuetext', clock(current));
    byId('radioTime').textContent = clock(current);
    byId('radioLength').textContent = duration === Infinity ? 'LIVE' : seek.disabled ? '--:--' : clock(duration);
  }
  seek.oninput = () => {
    if (track.url) audio.currentTime = Number(seek.value);
    else {
      elapsed = Number(seek.value);
      started = performance.now();
    }
    progress();
  };
  function stop() {
    request++;
    clearInterval(timer);
    elapsed = position();
    state = 'paused';
    if (!audio.paused) audio.pause();
    update();
  }
  function failed() {
    stop();
    state = 'error';
    update();
    expand(true);
  }
  async function start() {
    const id = ++request;
    if (!track.url) {
      started = performance.now();
      state = 'playing';
      timer = setInterval(progress, 500);
      update();
      return;
    }
    state = 'loading';
    update();
    try {
      if (!audio.hasAttribute('src') || audio.error) audio.src = track.url;
      await audio.play();
    } catch {
      if (id === request) failed();
    }
  }
  function select(i, resume) {
    if (track) stop();
    unloadPlayer();
    index = i;
    track = playlist[i];
    elapsed = 0;
    state = 'idle';
    if (audio.hasAttribute('src')) {
      audio.removeAttribute('src');
      audio.load();
    }
    byId('radioNumber').textContent = 'TRK ' + pad(i + 1) + ' / ' + pad(playlist.length);
    byId('jukeboxTrackName').textContent = track.title || 'Track ' + pad(i + 1);
    dock.classList.toggle('radio-embedded', Boolean(track.template));
    Array.from(queue.children).forEach((button, n) => button.setAttribute('aria-pressed', String(n === i)));
    dock.querySelector('.radio-volume').hidden = !track.url;
    update();
    if (track.template) return mountPlayer();
    progress();
    if (resume) start();
  }
  function change(step) {
    select((index + step + playlist.length) % playlist.length, running());
  }
  function tune() {
    const mode = root.dataset.mode === 'day' ? 'day' : 'night';
    let list = sources.filter(item => item.station === mode);
    if (!list.length) list = sources.filter(item => item.station === 'tracks');
    if (list.length && playlist?.[0] === list[0]) return;
    playlist = list.length ? list : tapes[mode].map((title, i) => ({ title, seconds: 180 + 17 * i }));
    renderQueue();
    // A silent preview must never start a real stream on a theme switch.
    select(0, running() && Boolean(track.url) === Boolean(playlist[0].url));
  }
  audio.onplaying = () => {
    if (running()) { state = 'playing'; update(); }
  };
  audio.onwaiting = () => {
    if (running()) { state = 'loading'; update(); }
  };
  audio.onpause = () => {
    if (audio.paused && !audio.ended && running() && track.url) stop();
  };
  audio.onended = () => change(1);
  audio.onerror = () => { if (track.url && audio.error && audio.hasAttribute('src')) failed(); };
  audio.ontimeupdate = audio.ondurationchange = progress;
  prev.onclick = () => change(-1);
  next.onclick = () => change(1);
  play.onclick = () => {
    if (track.template) return expand(true);
    if (running()) stop();
    else start();
  };
  quick.onclick = () => {
    if (!track.url && !running()) expand(true);
    play.click();
  };
  if (home) home.onclick = () => { expand(true); if (!track.template) play.click(); };
  document.addEventListener('glitchct:language', update);
  new MutationObserver(tune).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  tune();
  dock.hidden = false;
}
