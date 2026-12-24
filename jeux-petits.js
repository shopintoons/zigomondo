/* Jeux 1 à 6 */
{
const { rnd, mix, beep, say, svg, C, E, P, L, K, ANI, animal, heroPart, el, tap, wiggle, good, bad, bitsOn, after, loop, ask, dots, win } = Z;
const NAMES = Object.keys(ANI);

/* 1. Les bulles */
Z.add({ id: 'bulles', name: 'Les bulles', age: 3, bg: '#1fa2d8',
  icon: () => svg(C(50, 50, 44, '#ffffff50', 'stroke="#fff" stroke-width="4"') + `<g transform="translate(22 22) scale(.56)">${ANI.poussin[1]}</g>` + E(32, 24, 9, 5, '#fff', 'transform="rotate(-35 32 24)"')),
  start(s, g) {
    let n = 0, bag = [], bs = []; const T = 10; ask('Éclate les bulles !'); dots(0, T);
    const make = first => {
      const W = s.clientWidth, H = s.clientHeight, r = Math.min(W, H) * Math.max(.1, .15 - g.level * .008), e = el('bub', '', 'button');
      e.setAttribute('aria-label', 'Bulle'); e.style.width = e.style.height = r * 2 + 'px';
      const b = { e, r, x: r + Math.random() * (W - 2 * r), y: first ? r + Math.random() * (H - 2 * r) : H + r, p: rnd(6), v: (26 + rnd(22)) * (1 + g.level * .18) };
      tap(e, () => pop(b)); bs.push(b); s.append(e)
    };
    const pop = b => {
      if (!bs.includes(b) || Z.over) return; const f = document.activeElement === b.e; bs = bs.filter(o => o !== b); b.e.remove(); beep(900, .1, 0, 'sine', .3, 300);
      if (!bag.length) bag = mix(NAMES); const k = bag.pop(), o = el('out', animal(k, 'pop') + ANI[k][0]);
      o.style.left = Math.max(80, Math.min(s.clientWidth - 80, b.x)) + 'px'; o.style.top = Math.max(100, Math.min(s.clientHeight - 90, b.y)) + 'px'; s.append(o); say(ANI[k][0]); bitsOn(o, 8);
      after(() => o.remove(), 1500); dots(++n, T); if (n >= T) return after(() => win(), 900); make(); if (f) bs[0].e.focus({ preventScroll: true })
    };
    for (let i = 0; i < 6; i++)make(true); let t = 0;
    loop(d => { t += d; const W = s.clientWidth, H = s.clientHeight; for (const b of bs) { b.y -= b.v * d; if (b.y < -b.r) { b.y = H + b.r; b.x = b.r + Math.random() * (W - 2 * b.r) } b.e.style.transform = `translate(${b.x - b.r + Math.sin(t * 1.3 + b.p) * 12}px,${b.y - b.r}px)` } })
  } });

/* 2. Cache-cache */
const HIDE = {
  arbre: `<rect x="43" y="62" width="14" height="36" fill="#7b4a26"/>` + C(32, 48, 20, '#2f8f3e') + C(68, 48, 20, '#2f8f3e') + C(50, 36, 24, '#37a348') + C(50, 58, 20, '#2f8f3e'),
  maison: `<rect x="16" y="46" width="68" height="52" fill="#fff"/>` + P('M8 48 50 16 92 48z', '#e8383b') + `<rect x="42" y="66" width="18" height="32" rx="4" fill="#2456c9"/><rect x="22" y="58" width="14" height="14" fill="#ffd23f"/><rect x="66" y="58" width="14" height="14" fill="#ffd23f"/>`,
  buisson: C(22, 74, 22, '#1f7a34') + C(78, 74, 22, '#1f7a34') + C(50, 62, 30, '#279040') + `<rect x="8" y="74" width="84" height="24" rx="12" fill="#1f7a34"/>` + C(34, 62, 4, '#ff7eb6') + C(62, 54, 4, '#ff7eb6') + C(74, 76, 4, '#ff7eb6'),
  rocher: P('M6 98Q8 56 34 44 54 28 74 46 94 62 94 98z', '#8f98b0') + P('M34 44Q54 28 74 46 60 44 50 60z', '#b4bccf'),
  tente: P('M4 98 50 24 96 98z', '#7a3fc4') + P('M36 98 50 50 64 98z', '#40206f') + L('M50 24V14', '#40206f', 3) + P('M50 12l16 5-16 5z', '#ffd23f'),
  bateau: `<rect x="48" y="16" width="5" height="50" fill="#7b4a26"/>` + P('M55 18 88 60H55z', '#ffd23f') + P('M46 24 18 60h28z', '#fff') + P('M4 66h92L82 98H18z', '#e8383b')
};
Z.add({ id: 'cache', name: 'Cache-cache', age: 3, bg: '#3fb6e8',
  icon: () => svg(`<g transform="translate(24 -4) scale(.52)">${ANI.lapin[1]}</g>` + `<g transform="translate(0 4)">${HIDE.buisson}</g>`),
  start(s, g) {
    let n = 0, last = ''; const T = 5, num = Math.min(6, 2 + g.level * 2 - (g.level > 1 ? 0 : 0));
    const round = () => {
      s.innerHTML = '<div class="hills"></div>'; const w = el('spots'); w.style.setProperty('--c', 2); s.append(w);
      const k = mix(NAMES.filter(a => a !== last))[0], places = mix(Object.keys(HIDE)).slice(0, num), ok = rnd(num); last = k; let done = false;
      ask('Où est ' + ANI[k][0] + ' ?');
      const show = { arbre: '-8%', maison: '-2%', buisson: '6%', rocher: '8%', tente: '2%', bateau: '2%' };
      places.forEach((p, i) => {
        const b = el('spot', (i === ok ? animal(k, 'an') : '') + svg(HIDE[p]), 'button'); b.setAttribute('aria-label', p); if (i === ok) b.dataset.ok = 1;
        const low = '30%', a = b.querySelector('.an'); b.style.setProperty('--t', g.level < 3 ? show[p] : low);
        if (a && g.level >= 3) { const peek = () => { if (done) return; b.style.setProperty('--t', show[p]); after(() => { b.style.setProperty('--t', low); after(peek, 1500) }, 900) }; after(peek, 500) }
        tap(b, () => { if (done) return; if (i !== ok) { wiggle(b); bad(); return } done = true; b.classList.add('found'); good(); say(['Trouvé !', ANI[k][0]]); bitsOn(b); dots(++n, T); after(() => n >= T ? win() : round(), 1500) });
        w.append(b)
      })
    }; dots(0, T); round()
  } });

/* 3. Le train des formes */
const SH = {
  rond: ['le rond', f => C(50, 50, 42, f)], carré: ['le carré', f => `<rect x="10" y="10" width="80" height="80" rx="6" fill="${f}"/>`],
  triangle: ['le triangle', f => P('M50 8 94 90H6z', f, 'stroke-linejoin="round"')], étoile: ['l’étoile', f => P('M50 4 63 36 97 38 71 60 80 94 50 75 20 94 29 60 3 38 37 36z', f)],
  coeur: ['le cœur', f => P('M50 90C-20 44 14 4 50 30 86 4 120 44 50 90z', f)], losange: ['le losange', f => P('M50 4 88 50 50 96 12 50z', f)]
};
Z.add({ id: 'train', name: 'Le train des formes', age: 3, bg: '#ef7d22',
  icon: () => svg(`<rect x="4" y="38" width="58" height="36" rx="6" fill="#2456c9"/><rect x="50" y="16" width="38" height="58" rx="6" fill="#e8383b"/><rect x="58" y="24" width="22" height="18" rx="4" fill="#bfe8ff"/><rect x="12" y="20" width="12" height="20" fill="#1b2a5c"/>` + C(18, 10, 7, '#fff') + C(22, 78, 12, K) + C(48, 78, 12, K) + C(76, 78, 12, K)),
  start(s, g) {
    const kinds = g.level === 1 ? ['rond', 'carré', 'triangle'] : mix(Object.keys(SH)).slice(0, 3), cols = ['#2fa84f', '#2456c9', '#7a3fc4']; let n = 0, k = '', lock = false, prev = ''; const T = 6;
    const tr = el('train', `<div class="loco">${Z.games.find(x => x.id === 'train').icon()}</div>`); s.append(tr); dots(0, T);
    const wags = kinds.map((q, i) => { const w = el('wag', svg(SH[q][1]('#0000003a')), 'button'); w.style.background = cols[i]; w.dataset.k = q; w.setAttribute('aria-label', 'Wagon ' + q); w.addEventListener('click', () => drop(w)); tr.append(w); return w });
    let p;
    const next = () => {
      lock = false; k = mix(kinds.filter(q => n < 3 || q !== prev))[0]; if (n < 3) k = kinds[n]; prev = k;
      p = el('piece', svg(SH[k][1](['#ffd23f', '#fff', '#ff9ec4'][n % 3]), undefined, 'pop')); s.append(p); ask('Où va ' + SH[k][0] + ' ?');
      wags.forEach(w => w.dataset.ok = w.dataset.k === k ? 1 : '');
      let o = null; p.onpointerdown = e => { o = [e.clientX, e.clientY]; p.setPointerCapture(e.pointerId) };
      p.onpointermove = e => { if (o) p.style.transform = `translate(${e.clientX - o[0]}px,${e.clientY - o[1]}px)` };
      p.onpointerup = p.onpointercancel = () => { if (!o) return; o = null; const a = p.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height / 2, w = wags.find(w => { const r = w.getBoundingClientRect(); return x > r.left - 12 && x < r.right + 12 && y > r.top - 40 && y < r.bottom + 40 }); if (w) drop(w); if (!lock) { p.style.transition = 'transform .25s'; p.style.transform = ''; const q = p; after(() => q.style.transition = '', 260) } }
    };
    const drop = w => {
      if (lock || Z.over) return; if (w.dataset.k !== k) { wiggle(w); bad(); return }
      lock = true; good(); w.innerHTML = svg(SH[k][1]('#ffd23f'), undefined, 'pop'); bitsOn(w, 10); p.remove(); dots(++n, T);
      if (n >= T) { say('Tchou tchou !'); beep(440, .35, .1, 'square', .08); beep(440, .5, .55, 'square', .08); after(() => tr.classList.add('go'), 500); return after(() => win(), 2100) }
      after(() => { w.innerHTML = svg(SH[w.dataset.k][1]('#0000003a')); next() }, 900)
    }; next()
  } });

/* 4. Memory */
Z.add({ id: 'memory', name: 'Memory', age: 4, bg: '#7a3fc4',
  icon: () => svg(`<rect x="6" y="18" width="42" height="60" rx="9" fill="#ffd23f" transform="rotate(-8 27 48)"/><rect x="50" y="20" width="44" height="60" rx="9" fill="#fff" transform="rotate(7 72 50)"/><g transform="translate(53 30) scale(.4) rotate(7)">${ANI.chat[1]}</g>`),
  start(s, g) {
    const n = [3, 4, 6, 8][Math.min(3, g.level - 1)], col = n > 6 ? 4 : n === 4 ? 2 : 3, land = n === 3 ? 3 : 4, box = el('mem');
    const size = () => { const wide = innerWidth >= 700, c = wide ? land : (n === 3 ? 2 : col), r = Math.ceil(n * 2 / c); box.style.setProperty('--c', c); box.style.setProperty('--l', c); box.style.setProperty('--w', Math.floor(Math.min((s.clientWidth - 24 - 10 * c) / c, (s.clientHeight - 24 - 10 * r) / r, 170)) + 'px') };
    let open = [], ok = 0, lock = false; dots(0, n); ask('Trouve les deux pareils !');
    mix(mix(NAMES).slice(0, n).flatMap(k => [k, k])).forEach(k => {
      const b = el('mc back', svg(C(50, 50, 30, '#ffffff90') + C(50, 50, 14, '#7a3fc4')), 'button'), back = b.innerHTML; b.setAttribute('aria-label', 'Carte'); b.dataset.k = k;
      b.onclick = () => {
        if (lock || !b.classList.contains('back')) return; b.className = 'mc pop'; b.innerHTML = animal(k); beep(500, .1); open.push({ b, k, back });
        if (open.length < 2) return say(ANI[k][0]);
        const [x, y] = open; open = []; if (x.k === y.k) { [x, y].forEach(o => o.b.classList.add('ok')); good(); say(ANI[k][0]); bitsOn(b, 8); dots(++ok, n); if (ok === n) after(() => win(), 700) }
        else { lock = true; after(() => { [x, y].forEach(o => { o.b.className = 'mc back'; o.b.innerHTML = o.back }); lock = false }, 1100) }
      }; box.append(b)
    }); s.append(box); size(); const ro = new ResizeObserver(size); ro.observe(s)
  } });

/* 5. Le petit cuisinier */
const ING = {
  tomate: ['tomate', 'tomates', C(50, 50, 40, '#e8383b') + C(50, 50, 31, '#ff7a6b') + [0, 72, 144, 216, 288].map(a => E(50, 32, 5, 9, '#ffe0a0', `transform="rotate(${a} 50 50)"`)).join('')],
  olive: ['olive', 'olives', E(50, 50, 32, 32, '#2b2f3f') + C(50, 50, 13, '#e8383b')],
  champignon: ['champignon', 'champignons', P('M8 52a42 38 0 0 1 84 0q-20 8-28 4v28a14 10 0 0 1-28 0V56q-8 4-28-4z', '#e8d5b8') + P('M8 52a42 38 0 0 1 84 0q-42-14-84 0z', '#a8764a')],
  fromage: ['fromage', 'fromages', P('M8 74 84 26 94 74z', '#ffc928') + C(46, 64, 7, '#e89f00') + C(72, 50, 6, '#e89f00') + C(78, 66, 5, '#e89f00')]
};
const SPOT = [[70, 62], [126, 58], [100, 100], [58, 108], [142, 104], [84, 142], [122, 138], [98, 44], [156, 76], [44, 82], [104, 72], [78, 88], [120, 114], [146, 132], [58, 134]];
Z.add({ id: 'pizza', name: 'Le petit cuisinier', age: 4, bg: '#d8433b',
  icon: () => svg(P('M50 96 8 18Q50-4 92 18z', '#e0a052') + P('M50 88 17 24Q50 8 83 24z', '#ffd45c') + C(40, 34, 8, '#e8383b') + C(62, 36, 8, '#e8383b') + C(50, 58, 8, '#e8383b')),
  start(s, g) {
    let n = 0; const T = 3;
    const round = () => {
      const max = Math.min(5, 2 + g.level), ks = mix(Object.keys(ING)).slice(0, g.level > 2 ? 3 : 2), want = {}, put = []; ks.forEach(k => want[k] = 1 + rnd(max)); let done = false;
      const word = k => want[k] + ' ' + ING[k][want[k] > 1 ? 1 : 0];
      ask('Prépare la pizza !', ['pizza', ...ks.flatMap((k, i) => i ? ['et', want[k] + ' ' + k] : [want[k] + ' ' + k])]); s.innerHTML = '';
      const box = el('kit', `<div class="order">${ks.map(k => `<span>${want[k]} ${svg(ING[k][2])}</span>`).join('')}</div><div class="pz"></div><div class="ing"></div><div class="kb"></div>`), pz = box.children[1]; s.append(box);
      const draw = () => pz.innerHTML = svg(C(100, 100, 98, '#d9964a') + C(100, 100, 84, '#e8573b') + C(100, 100, 78, '#ffdc73') + put.map((k, i) => `<g data-i="${i}" transform="translate(${SPOT[i][0] - 14} ${SPOT[i][1] - 14}) scale(.28)">${ING[k][2]}</g>`).join(''), '0 0 200 200'); draw();
      pz.onclick = e => { const q = e.target.closest('[data-i]'); if (q && !done) { put.splice(+q.dataset.i, 1); beep(300, .1); draw() } };
      Object.keys(ING).forEach(k => { const b = el('', svg(ING[k][2]), 'button'); b.setAttribute('aria-label', ING[k][0]); b.dataset.n = want[k] || 0; b.onclick = () => { if (done || put.length >= SPOT.length) return wiggle(b); put.push(k); const c = put.filter(q => q === k).length; beep(440 + c * 60, .12); say('' + c); draw() }; box.children[2].append(b) });
      const clr = el('pl', 'Effacer', 'button'), rdy = el('big', 'C’est prêt !', 'button'); box.children[3].append(clr, rdy); clr.onclick = () => { if (!done) { put.length = 0; draw() } };
      rdy.id = 'ready'; rdy.onclick = () => {
        if (done) return; const cnt = k => put.filter(q => q === k).length, w = Object.keys(ING).find(k => cnt(k) !== (want[k] || 0));
        if (w) { wiggle(pz); bad(); ask(want[w] ? 'Il faut ' + word(w) : 'Pas ' + (w === 'olive' ? 'd’' : 'de ') + ING[w][0] + ' !', want[w] ? ['Il faut', want[w] + ' ' + w] : ['pas ' + w]); return }
        done = true; good(); bitsOn(pz, 20); say('Miam ! Merci !'); dots(++n, T); after(() => n >= T ? win() : round(), 1500)
      }
    }; dots(0, T); round()
  } });

/* 6. Le labyrinthe */
Z.add({ id: 'maze', name: 'Le labyrinthe', age: 4, bg: '#2a9d57',
  icon: () => svg(`<rect x="6" y="6" width="88" height="88" rx="12" fill="#fff"/>` + L('M22 6v50h22M44 24h34v30M62 94V74h16M22 78h20', K, 7) + C(62, 40, 7, '#e8383b')),
  start(s, g) {
    const big = 4 + Math.min(g.level, 6), ratio = s.clientHeight / s.clientWidth, c = ratio > 1 ? big : Math.round(big / ratio), r = ratio > 1 ? Math.min(Math.round(big * ratio), big + 5) : big;
    const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]], open = new Array(c * r).fill(0), seen = new Set([0]), st = [0];
    while (st.length) { const q = st[st.length - 1], x = q % c, y = (q - x) / c, o = mix(D).find(d => x + d[0] >= 0 && x + d[0] < c && y + d[1] >= 0 && y + d[1] < r && !seen.has(q + d[0] + d[1] * c)); if (!o) { st.pop(); continue } const t = q + o[0] + o[1] * c; open[q] |= o[2]; open[t] |= o[3]; seen.add(t); st.push(t) }
    let w = ''; for (let y = 0; y < r; y++)for (let x = 0; x < c; x++) { const o = open[y * c + x]; if (!(o & 1)) w += `M${x * 10} ${y * 10}h10`; if (!(o & 8)) w += `M${x * 10} ${y * 10}v10`; if (y === r - 1) w += `M${x * 10} ${r * 10}h10`; if (x === c - 1) w += `M${c * 10} ${y * 10}v10` }
    s.innerHTML = `<svg class="maze" viewBox="-2 -2 ${c * 10 + 4} ${r * 10 + 4}"><rect x="-1" y="-1" width="${c * 10 + 2}" height="${r * 10 + 2}" rx="2" fill="#fff6d8"/><path id="trk" fill="none" stroke="#ffb02e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${L(w, '#1d6b3b', 1.7)}<g transform="translate(${c * 10 - 9} ${r * 10 - 9}) scale(.08)">${`<rect x="6" y="40" width="88" height="50" rx="6" fill="#8a4f1f"/>` + P('M6 42a44 34 0 0 1 88 0z', '#b26a2c') + `<rect x="42" y="36" width="16" height="20" rx="4" fill="#ffd23f"/>` + C(24, 30, 9, '#ffd23f') + C(76, 30, 9, '#ffd23f')}</g><g id="me"><g transform="scale(.082) translate(10 14)">${heroPart(g.player)}</g></g></svg>`;
    const v = s.firstChild, me = v.querySelector('#me'), trk = v.querySelector('#trk'); let x = 0, y = 0, path = [[0, 0]]; ask('Va jusqu’au trésor !');
    Z.maze = { c, r, open };
    const draw = () => { me.setAttribute('transform', `translate(${x * 10} ${y * 10})`); trk.setAttribute('d', 'M' + path.map(p => `${p[0] * 10 + 5} ${p[1] * 10 + 5}`).join('L')) };
    const step = (dx, dy) => { const d = D.find(q => q[0] === dx && q[1] === dy); if (Z.over || !d || !(open[y * c + x] & d[2])) return false; x += dx; y += dy; const p = path[path.length - 2]; if (p && p[0] === x && p[1] === y) path.pop(); else path.push([x, y]); beep(330 + path.length * 6, .05, 0, 'sine', .1); draw(); if (x === c - 1 && y === r - 1) { good(); win() } return true };
    let on = false; const mv = e => { if (!on) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(v.getScreenCTM().inverse()); for (let i = 0; i < 4; i++) { const ax = p.x / 10 - x - .5, ay = p.y / 10 - y - .5, h = [Math.sign(ax), 0], k = [0, Math.sign(ay)], a = Math.abs(ax) > .6, b = Math.abs(ay) > .6; const o = Math.abs(ax) > Math.abs(ay) ? [a && h, b && k] : [b && k, a && h]; if (!o.some(q => q && step(...q))) break } };
    v.onpointerdown = e => { on = true; v.setPointerCapture(e.pointerId); mv(e) }; v.onpointermove = mv; v.onpointerup = v.onpointercancel = () => on = false;
    g.keys((e, d) => { if (!d) return false; if (!step(...d)) bad(); return true }); draw()
  } });
}
