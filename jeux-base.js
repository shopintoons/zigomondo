/* Moteur commun : sons, voix, dessins, navigation, écran de fin */
const Z = (() => {
  const $ = i => document.getElementById(i);
  const rnd = n => Math.floor(Math.random() * n);
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };
  const games = [];
  let player = 'amir', level = 1, cur = null, sound = true, ac = null, timers = [], raf = 0, keyFn = null, over = false, run = 0;

  /* ---------- sons ---------- */
  function audio() { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac }
  function beep(f, d = .15, when = 0, type = 'triangle', vol = .2, f2) {
    if (!sound) return;
    try {
      const a = audio(), o = a.createOscillator(), v = a.createGain(), t = a.currentTime + when;
      o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(v).connect(a.destination); o.start(t); o.stop(t + d);
    } catch (e) { }
  }
  function noise(d, hz, vol = .3) {
    if (!sound) return;
    try {
      const a = audio(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
      s.buffer = b; f.type = 'highpass'; f.frequency.value = hz; v.gain.value = vol; s.connect(f).connect(v).connect(a.destination); s.start();
    } catch (e) { }
  }
  const hush = () => VOIX.stop();
  const said = [];
  function say(t) { said.push(...[].concat(t).map(String).filter(k => !VOIX.has(k))); if (sound) VOIX.say(t) }

  /* ---------- dessins ---------- */
  const svg = (s, box = '0 0 100 100', c = '') => `<svg viewBox="${box}" class="${c}" aria-hidden="true">${s}</svg>`;
  const C = (x, y, r, f, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`;
  const E = (x, y, a, b, f, m = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`;
  const P = (d, f, m = '') => `<path d="${d}" fill="${f}" ${m}/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const K = '#1b2a5c';
  const eyes = (y = 52, d = 14, r = 5) => C(50 - d, y, r, K) + C(50 + d, y, r, K) + C(50 - d + 1.6, y - 1.8, r * .35, '#fff') + C(50 + d + 1.6, y - 1.8, r * .35, '#fff');
  const nose = (f = K, y = 62) => P(`M45 ${y}h10l-5 6z`, f) + L(`M50 ${y + 6}q-6 8-11 2M50 ${y + 6}q6 8 11 2`, K, 2.6);
  const ANI = {
    chat: ['le chat', P('M20 46 24 12 48 28zM80 46 76 12 52 28z', '#f08a2c') + C(50, 56, 33, '#f08a2c') + L('M50 26v10M41 28l2 8M59 28l-2 8', '#c4631a', 4) + L('M14 58l16 3M14 70l16-2M86 58l-16 3M86 70l-16-2', '#fff', 2.4) + eyes() + nose('#d6456b')],
    chien: ['le chien', C(50, 54, 33, '#d9a066') + E(18, 52, 10, 24, '#8a5630', 'transform="rotate(14 18 52)"') + E(82, 52, 10, 24, '#8a5630', 'transform="rotate(-14 82 52)"') + E(50, 68, 18, 14, '#f6dfc0') + eyes(50) + nose(K, 60) + P('M46 74h8v7a4 4 0 0 1-8 0z', '#e8617d')],
    lapin: ['le lapin', E(36, 24, 9, 24, '#dfe3ee') + E(64, 24, 9, 24, '#dfe3ee') + E(36, 26, 4, 17, '#f5a3b8') + E(64, 26, 4, 17, '#f5a3b8') + C(50, 62, 30, '#dfe3ee') + eyes(58, 12) + nose('#e8617d', 66) + P('M46 78h8v7h-8z', '#fff')],
    lion: ['le lion', Array.from({ length: 12 }, (_, i) => C(50 + Math.cos(i * .5236) * 32, 52 + Math.sin(i * .5236) * 32, 13, '#b5541c')).join('') + C(50, 52, 30, '#f7b733') + E(50, 64, 14, 10, '#fde7b5') + eyes(48, 11) + nose('#8a3b12', 57)],
    ours: ['l’ours', C(24, 28, 13, '#7a4a2b') + C(76, 28, 13, '#7a4a2b') + C(24, 28, 6, '#c99368') + C(76, 28, 6, '#c99368') + C(50, 55, 34, '#7a4a2b') + E(50, 67, 17, 13, '#e2b98f') + eyes(50) + nose(K, 60)],
    grenouille: ['la grenouille', C(28, 30, 15, '#4caf3d') + C(72, 30, 15, '#4caf3d') + E(50, 58, 38, 30, '#4caf3d') + C(28, 29, 9, '#fff') + C(72, 29, 9, '#fff') + C(29, 30, 5, K) + C(71, 30, 5, K) + L('M28 62q22 20 44 0', K, 4) + C(24, 60, 5, '#f59bb0') + C(76, 60, 5, '#f59bb0')],
    poussin: ['le poussin', L('M50 22q-6-12-12-10M50 22q4-14 12-12', '#f2a900', 5) + C(50, 54, 34, '#ffe04a') + eyes(48, 15) + P('M38 60 50 53 62 60 50 70z', '#f2701d') + C(26, 60, 5, '#ffb27a') + C(74, 60, 5, '#ffb27a')],
    elephant: ['l’éléphant', C(18, 48, 20, '#8d9bbd') + C(82, 48, 20, '#8d9bbd') + C(18, 48, 11, '#f0b3c3') + C(82, 48, 11, '#f0b3c3') + C(50, 46, 28, '#a5b2d0') + L('M50 56q0 26 12 30', '#a5b2d0', 15) + L('M44 68h9M46 77h9', '#8d9bbd', 2.5) + eyes(42, 13)]
  };
  const animal = (k, c = '') => svg(ANI[k][1], undefined, c);
  const HERO = { amir: { n: 'Amir', c: '#e8383b', hc: '#3a2316' }, ilyas: { n: 'Ilyas', c: '#2456c9', hc: '#2a1a12' }, nassim: { n: 'Nassim', c: '#f0761a', hc: '#33201a' } };
  function heroPart(k) {
    const h = HERO[k], s = '#e9b48a'; let b = '', f = '';
    if (k === 'amir') { for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 9; b += C(50 + Math.cos(a) * 30, 46 + Math.sin(a) * 30, 11, h.hc) } f = [[30, 28], [43, 22], [57, 22], [70, 28]].map(p => C(p[0], p[1], 8.5, h.hc) + `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="none" stroke="#6b452c" stroke-width="2"/>`).join('') }
    if (k === 'ilyas') { b = C(50, 45, 34, h.hc); f = P('M19 48A31 31 0 0 1 81 46Q66 28 52 30 34 34 19 48z', h.hc) }
    if (k === 'nassim') { for (let i = 0; i < 19; i++) { const a = Math.PI * .9 + i * Math.PI * 1.2 / 18; b += C(50 + Math.cos(a) * 34, 47 + Math.sin(a) * 34, 9, h.hc) + C(50 + Math.cos(a + .08) * 42, 47 + Math.sin(a + .08) * 42, 4.6, h.hc) } for (let i = 0; i < 8; i++)f += C(27 + i * 6.6, 28 - Math.sin(i / 7 * 3.14) * 6, 6.5, h.hc) }
    return b + C(20, 54, 7, s) + C(80, 54, 7, s) + C(50, 52, 30, s) + f + L('M28 52H72', h.c, 17) + C(39, 52, 6.5, '#fff') + C(61, 52, 6.5, '#fff') + C(40, 52, 3.4, K) + C(62, 52, 3.4, K) + P('M41 66h18a9 9 0 0 1-18 0z', '#8c2b2b');
  }
  const heroFace = k => svg(heroPart(k), '0 0 100 90');
  const heroBody = k => svg(P('M30 84 12 128h76L70 84z', '#ffd23f') + `<rect x="33" y="80" width="34" height="40" rx="13" fill="${HERO[k].c}"/>` + L('M42 116v16M58 116v16', HERO[k].c, 11) + L('M34 92 20 104M66 92 80 104', HERO[k].c, 9) + heroPart(k), '0 0 100 138');
  const carSide = (c, k) => svg((k ? `<g transform="translate(36 -8) scale(.5)">${heroPart(k)}</g>` : '') + P('M6 62Q6 44 24 42L36 40H88Q112 42 114 62z', c) + P('M90 40Q104 30 108 42z', '#bfe8ff') + `<rect x="4" y="54" width="112" height="14" rx="7" fill="${c}"/>` + C(30, 68, 12, K) + C(30, 68, 5, '#fff') + C(90, 68, 12, K) + C(90, 68, 5, '#fff') + C(112, 56, 4, '#ffe58a'), '0 -8 120 90');
  const carTop = c => svg([[4, 20], [64, 20], [4, 82], [64, 82]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="12" height="26" rx="5" fill="${K}"/>`).join('') + `<rect x="10" y="4" width="60" height="116" rx="24" fill="${c}"/><rect x="18" y="34" width="44" height="20" rx="8" fill="#bfe8ff"/><rect x="18" y="92" width="44" height="13" rx="6" fill="#bfe8ff"/>` + C(22, 10, 5, '#ffe58a') + C(58, 10, 5, '#ffe58a') + `<rect x="36" y="58" width="8" height="30" fill="#fff"/>`, '0 0 80 124');
  const cloud = (f = '#fff') => svg(P('M24 60a18 18 0 0 1 4-36 26 26 0 0 1 48-6 22 22 0 0 1 32 16 14 14 0 0 1 0 26z', f), '0 0 126 64');

  /* ---------- outils pour les jeux ---------- */
  const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e };
  const tap = (e, fn) => { e.addEventListener('pointerdown', v => { v.preventDefault(); try { e.releasePointerCapture(v.pointerId) } catch (_) { } fn(v) }); e.addEventListener('click', v => { if (v.detail === 0) fn(v) }) };
  const wiggle = e => { e.classList.remove('no'); void e.offsetWidth; e.classList.add('no') };
  const good = () => { beep(620, .14); beep(930, .22, .09) };
  const bad = () => beep(210, .2);
  function bits(x, y, n = 14) {
    const s = $('stage'); for (let i = 0; i < n; i++) {
      const b = el('bit'), a = Math.random() * 6.28, d = 60 + rnd(130);
      b.style.cssText = `left:${x}px;top:${y}px;background:${['#ffd23f', '#e8383b', '#2fa84f', '#fff', '#7a3fc4'][i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 40}px`; s.append(b); after(() => b.remove(), 1100)
    }
  }
  const bitsOn = (e, n) => { const a = e.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); bits(a.left - s.left + a.width / 2, a.top - s.top + a.height / 2, n) };
  function after(fn, ms) { const r = run; timers.push(setTimeout(() => { if (r === run) fn() }, ms)) }
  function loop(fn) { const r = run; let l = performance.now(); const f = t => { if (r !== run) return; const d = Math.min(.05, Math.max(0, (t - l) / 1000)); l = t; if (fn(d) !== false) raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }
  function ask(t, talk = true) { $('asktxt').textContent = t.replace(/ ([!?:])/g, '\u00a0$1'); if (talk) say(talk === true ? t : talk) }
  function dots(n, tot) { $('dots').innerHTML = Array.from({ length: tot }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('') }
  function win(msg, face) {
    if (over) return; over = true; keyFn = null;
    [523, 659, 784, 1047].forEach((f, i) => beep(f, .3, i * .13));
    const s = $('stage'); for (let i = 1; i < 4; i++)bits(s.clientWidth * i / 4, s.clientHeight * .4, 18);
    msg = msg || 'Bravo ' + HERO[player].n + ' !'; say(msg);
    after(() => { $('endtxt').textContent = msg; $('endpic').innerHTML = heroFace(face || player); $('end').hidden = false; $('again').focus({ preventScroll: true }) }, 1000)
  }

  /* ---------- navigation ---------- */
  function stop() { run++; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); keyFn = null; over = false; $('stage').innerHTML = ''; $('end').hidden = true; $('dots').innerHTML = ''; hush(); $('top').hidden = false }
  function play(id, lv = 1) {
    stop(); cur = games.find(g => g.id === id); level = lv; $('hub').hidden = true; $('game').hidden = false; $('game').style.background = cur.bg;
    const s = el('full'); $('stage').append(s);
    if (cur.page) { const f = el('full', '', 'iframe'); f.style.cssText = 'width:100%;height:100%;border:0'; f.title = cur.name; f.src = cur.page + '#' + player; $('stage').append(f); $('top').hidden = true; after(() => f.focus(), 300); return }
    cur.start(s, { level, player, name: HERO[player].n, keys: f => keyFn = f });
  }
  function hub() { const id = cur && cur.id; stop(); cur = null; $('game').hidden = true; $('hub').hidden = false; const b = id && document.querySelector(`[data-id="${id}"]`); if (b) b.focus({ preventScroll: false }) }
  function arrows(e) {
    if (e.key === 'Escape') { if (window.tvBack()) e.preventDefault(); return }
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (keyFn && keyFn(e, d)) { e.preventDefault(); return }
    if (!d) return; e.preventDefault();
    const box = !$('end').hidden ? $('end') : cur ? $('game') : $('hub');
    const l = [...box.querySelectorAll('button')].filter(b => b.offsetWidth && !b.disabled), a = document.activeElement;
    if (!l.includes(a)) { (l.find(b => $('stage').contains(b)) || l[0])?.focus(); return }
    const c = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, [x, y] = c(a);
    let best = null, bs = 1e9; for (const b of l) { if (b === a) continue; const [u, v] = c(b), m = (u - x) * d[0] + (v - y) * d[1], o = Math.abs((u - x) * d[1]) + Math.abs((v - y) * d[0]); if (m > 4 && m + o * 2 < bs) { bs = m + o * 2; best = b } }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }) }
  }
  function boot() {
    /* ouvert depuis Zigomondo : même joueur, et un bouton pour y revenir */
    const zigo = location.hash === '#zigo'; $('retour').hidden = !zigo; $('retour').onclick = () => location.href = 'index.html';
    if (zigo) try { const w = JSON.parse(localStorage.getItem('zigomondo') || '{}').who; player = { 0: 'ilyas', 1: 'amir', 3: 'nassim' }[w] || player } catch (e) { }
    window.tvBack = () => { if (cur) hub(); else if (zigo) location.href = 'index.html'; else return false; return true };
    addEventListener('message', e => { if (e.source !== window && e.data === 'jeux-accueil' && cur) hub() });
    const who = () => $('who').innerHTML = Object.keys(HERO).map(k => `<button data-p="${k}" aria-pressed="${k === player}">${heroFace(k)}${HERO[k].n}</button>`).join('');
    who(); $('who').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; player = b.dataset.p; who(); document.querySelector(`[data-p=${player}]`).focus(); beep(660); say('Salut ' + HERO[player].n + ' !') };
    document.querySelectorAll('.cards').forEach(c => {
      c.innerHTML = games.filter(g => g.age == c.dataset.g).map(g => `<button data-id="${g.id}" style="background:${g.bg}">${g.icon()}${g.name}</button>`).join('');
      c.onclick = e => { const b = e.target.closest('[data-id]'); if (b) { beep(880); play(b.dataset.id) } }
    });
    $('quit').onclick = $('tohub').onclick = hub; $('again').onclick = () => play(cur.id, level + 1);
    $('mute').onclick = () => { sound = !sound; $('waves').style.display = sound ? '' : 'none'; if (!sound) hush() };
    addEventListener('keydown', arrows);
    const hot = window.claude?.hot, go = d => { if (d && HERO[d.player]) { player = d.player; who() } if (d && games.some(g => g.id === d.id)) play(d.id, d.level || 1) };
    hot?.snapshot?.(() => ({ player, level, id: cur?.id || '' })); hot?.ready ? hot.ready(go) : go(hot?.data);
  }
  return { add: g => games.push(g), boot, play, games, rnd, mix, beep, noise, say, svg, C, E, P, L, K, ANI, animal, HERO, heroPart, heroFace, heroBody, carSide, carTop, cloud, el, tap, wiggle, good, bad, bits, bitsOn, after, loop, ask, dots, win, said, get over() { return over } };
})();
