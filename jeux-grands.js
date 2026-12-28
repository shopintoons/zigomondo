/* Jeux 7 à 11 */
{
const { rnd, mix, beep, noise, say, svg, C, E, P, L, K, ANI, HERO, heroFace, heroBody, carSide, carTop, cloud, el, tap, wiggle, good, bad, bitsOn, after, loop, ask, dots, win } = Z;

/* 7. La course des lettres */
Z.add({ id: 'lettres', name: 'La course des lettres', age: 5, bg: '#2fa84f',
  icon: () => svg(`<g transform="translate(6 2) scale(.76)">${carTop('#e8383b').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>` + C(78, 30, 20, '#fff', `stroke="${K}" stroke-width="4"`) + `<text x="78" y="42" font-size="34" font-weight="800" text-anchor="middle" fill="#e8383b">A</text>`),
  start(s, g) {
    const words = [g.name, 'PAPA', 'MAMAN', 'LION', 'VELO', 'LAPIN', 'MAISON'], w = words[(g.level - 1) % words.length].toUpperCase(), sp = .24 + Math.min(g.level, 6) * .025; let i = 0, lane = 1, ls = [], wait = .3, since = 0, off = 0;
    const road = el('road', [1, 2].flatMap(l => [0, 1, 2, 3, 4, 5].map(j => `<i data-j="${j}" style="left:${l * 33.33}%"></i>`)).join('')), car = el('car7', carTop(HERO[g.player].c)), wd = el('word'); road.append(car); s.append(road, wd);
    const marks = [...road.querySelectorAll('i')], place = () => car.style.left = (lane * 2 + 1) / 6 * 100 + '%', word = () => wd.innerHTML = [...w].map((c, j) => `<b class="${j < i ? 'on' : j === i ? 'now' : ''}">${c}</b>`).join('');
    place(); word(); dots(0, 0); const tell = () => ask('Attrape le ' + w[i] + ' !', ['lettre ' + w[i]]); ask('Écris ' + w + ' !', ['mot ' + w, 'lettre ' + w[0]]);
    road.onpointerdown = e => { const r = road.getBoundingClientRect(); lane = Math.max(0, Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3))); place() }; road.onpointermove = e => { if (e.buttons) road.onpointerdown(e) };
    g.keys((e, d) => { if (!d || !d[0]) return false; lane = Math.max(0, Math.min(2, lane + d[0])); place(); return true }); Z.road = { set: l => { lane = l; place() }, get ls() { return ls }, get want() { return w[i] } };
    loop(d => {
      if (Z.over) return false; const W = road.clientWidth, H = road.clientHeight; off = (off + d * sp) % .2; marks.forEach(m => m.style.top = (m.dataset.j * 20 - 20 + off * 100) + '%');
      if ((wait -= d) <= 0) { wait = .3 / sp; const ok = since >= 2 || Math.random() < .5, abc = 'ABEILMNOPRSTU'.replace(w[i], ''); since = ok ? 0 : since + 1; const c = ok ? w[i] : abc[rnd(abc.length)], e = el('lt', c); road.append(e); ls.push({ c, e, l: rnd(3), y: -.06 }) }
      ls = ls.filter(o => {
        o.y += sp * d; o.e.style.transform = `translate(${(o.l * 2 + 1) / 6 * W}px,${o.y * H}px)`; const cy = H * .96 - 63;
        if (o.l === lane && Math.abs(o.y * H - cy) < 62 && !o.no) { if (o.c === w[i]) { good(); bitsOn(o.e, 10); o.e.remove(); i++; word(); if (i >= w.length) win(); else tell(); return false } o.no = true; o.e.style.opacity = .35; wiggle(car); bad() }
        if (o.y > 1.1) { o.e.remove(); return false } return true
      })
    })
  } });

/* 8. Le saut des nombres */
Z.add({ id: 'nuages', name: 'Le saut des nombres', age: 5, bg: '#2456c9',
  icon: () => svg(`<g transform="translate(4 48) scale(.72)">${P('M24 60a18 18 0 0 1 4-36 26 26 0 0 1 48-6 22 22 0 0 1 32 16 14 14 0 0 1 0 26z', '#fff')}</g><text x="50" y="42" font-size="42" font-weight="800" text-anchor="middle" fill="#ffd23f">2+1</text>`),
  start(s, g) {
    let n = 0; const T = 6, me = el('jmp', heroBody(g.player)), home = el('cl', cloud()), sum = el('sum'); s.append(sum, home, me); home.style.cssText = 'left:50%;top:84%'; dots(0, T);
    const rest = () => { me.style.transition = 'none'; me.style.left = '50%'; me.style.top = '87%'; void me.offsetWidth; me.style.transition = '' };
    const round = () => {
      rest(); s.querySelectorAll('.cl.a').forEach(e => e.remove()); const max = g.level === 1 ? 5 : 10, minus = g.level > 2 && rnd(2); let a, b, r;
      if (minus) { a = 3 + rnd(7); b = 1 + rnd(a - 1); r = a - b } else { r = 2 + rnd(max - 1); a = 1 + rnd(r - 1); b = r - a }
      const pt = (k, c = '') => `<span class="${c}">${'<i></i>'.repeat(k)}</span>`; sum.innerHTML = `${a} ${minus ? '−' : '+'} ${b}<div class="pts">${minus ? `<span>${'<i></i>'.repeat(r)}</span>` + pt(b, 'less') : pt(a) + pt(b)}</div>`;
      ask('Combien ça fait ?', [a, minus ? 'moins' : 'plus', b, 'Combien ça fait ?']); let done = false;
      const o = new Set([r]); while (o.size < 3) o.add(Math.max(0, r + rnd(5) - 2)); mix([...o]).forEach((v, i) => {
        const c = el('cl a pop', cloud() + `<b>${v}</b>`, 'button'); c.style.left = [18, 50, 82][i] + '%'; c.style.top = [52, 44, 52][i] + '%'; if (v === r) c.dataset.ok = 1;
        c.onclick = () => { if (done || c.classList.contains('off')) return; if (v !== r) { c.classList.add('off'); bad(); say('Compte les points.'); return } done = true; me.style.left = c.style.left; me.style.top = parseFloat(c.style.top) + 3 + '%'; beep(300, .4, 0, 'sine', .25, 900); after(() => { good(); bitsOn(c); say([a, minus ? 'moins' : 'plus', b, 'égale', r]) }, 450); dots(++n, T); after(() => n >= T ? win() : round(), 2100) }; s.append(c)
      })
    }; round()
  } });

/* 9. Le détective */
const FE = [
  { z: [4, 4, 36, 36], d: [C(22, 22, 12, '#ffd23f') + L('M22 4v3M22 37v3M4 22h3M37 22h3', '#ffd23f', 3), C(22, 22, 12, '#ff6b4a') + L('M22 4v3M22 37v3M4 22h3M37 22h3', '#ff6b4a', 3)] },
  { z: [50, 8, 40, 22], d: [P('M56 28a6 6 0 0 1 2-12 9 9 0 0 1 17-2 7 7 0 0 1 10 14z', '#fff'), ''] },
  { z: [106, 8, 24, 26], d: [C(117, 30, 4, '#e9edf5') + C(121, 22, 5, '#e9edf5') + C(126, 13, 6, '#e9edf5'), ''] },
  { z: [138, 12, 26, 20], d: [L('M142 20q5-6 9 1 4-7 9-1', K, 3), ''] },
  { z: [166, 8, 28, 50], d: [L('M180 38q-4 8 0 16', '#fff', 1.5) + E(180, 24, 11, 14, '#e8383b'), L('M180 38q-4 8 0 16', '#fff', 1.5) + E(180, 24, 11, 14, '#7a3fc4')] },
  { z: [18, 42, 42, 40], d: [C(30, 58, 3.6, '#e8383b') + C(44, 52, 3.6, '#e8383b') + C(46, 68, 3.6, '#e8383b') + C(33, 71, 3.6, '#e8383b'), ''] },
  { z: [72, 60, 17, 18], d: ['<rect x="75" y="64" width="12" height="12" fill="#ffd23f"/>', '<rect x="75" y="64" width="12" height="12" fill="#1b2a5c"/>'] },
  { z: [91, 68, 17, 32], d: ['<rect x="93" y="74" width="14" height="25" rx="3" fill="#2456c9"/>', '<rect x="93" y="74" width="14" height="25" rx="3" fill="#2fa84f"/>'] },
  { z: [136, 80, 58, 32], d: [0, 1].map(i => P('M140 104q0-10 8-11l6-9h20l8 9q8 1 8 11z', ['#ff8a1f', '#d946a0'][i]) + P('M156 92l3-6h5v6zM167 92v-6h6l4 6z', '#bfe8ff') + C(151, 104, 5.5, K) + C(180, 104, 5.5, K)) },
  { z: [10, 98, 30, 30], d: [L('M25 126v-14', '#1d6b3b', 2.5) + [0, 72, 144, 216, 288].map(a => E(25, 104, 3.4, 5, '#ff5fa2', `transform="rotate(${a} 25 109)"`)).join('') + C(25, 109, 3, '#ffd23f'), L('M25 126v-14', '#1d6b3b', 2.5) + [0, 72, 144, 216, 288].map(a => E(25, 104, 3.4, 5, '#fff', `transform="rotate(${a} 25 109)"`)).join('') + C(25, 109, 3, '#ffd23f')] },
  { z: [96, 102, 30, 26], d: [`<g transform="translate(99 103) scale(.24)">${ANI.chat[1]}</g>`, ''] },
  { z: [52, 102, 34, 26], d: [C(69, 115, 9, '#fff') + P('M60 115a9 9 0 0 1 18 0z', '#e8383b'), ''] }
];
const BACK = '<rect width="200" height="130" fill="#6fd0f5"/><path d="M0 92q50-16 100-4t100-4v46H0z" fill="#6cc24a"/><rect x="35" y="74" width="8" height="26" fill="#7b4a26"/><circle cx="39" cy="62" r="20" fill="#2f8f3e"/><rect x="72" y="56" width="52" height="44" fill="#fff3d6"/><rect x="112" y="34" width="9" height="18" fill="#a34a2c"/><path d="M66 58 98 34l32 24z" fill="#c9472f"/>';
Z.add({ id: 'diff', name: 'Le détective', age: 5, bg: '#b8327a',
  icon: () => svg(L('M64 64 90 90', '#ffd23f', 14) + C(42, 42, 34, '#bfe8ff', 'stroke="#fff" stroke-width="8"') + `<g transform="translate(22 22) scale(.4)">${ANI.chat[1]}</g>`),
  start(s, g) {
    const T = Math.min(8, 2 + g.level), base = FE.map(() => rnd(3) ? 0 : 1), dif = new Set(mix(FE.map((_, i) => i)).slice(0, T)); let n = 0; const box = el('dif'); s.append(box); dots(0, T); ask('Trouve les ' + T + ' différences !');
    const pics = [0, 1].map(p => { const q = el('sc', svg(BACK + FE.map((f, i) => f.d[p && dif.has(i) ? 1 - base[i] : base[i]]).join(''), '0 0 200 130')); box.append(q); return q });
    FE.forEach((f, i) => { const bs = pics.map(q => { const b = el('', '', 'button'); b.setAttribute('aria-label', 'Endroit ' + (i + 1)); if (dif.has(i)) b.dataset.ok = 1; b.style.cssText = `left:${f.z[0] / 2}%;top:${f.z[1] / 1.3}%;width:${f.z[2] / 2}%;height:${f.z[3] / 1.3}%`; q.append(b); return b }); bs.forEach(b => b.onclick = () => { if (b.classList.contains('hit') || Z.over) return; if (!dif.has(i)) { bad(); say('C’est pareil.'); return } bs.forEach(o => o.classList.add('hit')); good(); bitsOn(b, 8); dots(++n, T); if (n >= T) after(() => win(), 700); else say('Oui !') }) })
  } });

/* 10. La grande course */
Z.add({ id: 'course', name: 'La grande course', age: 0, bg: '#1b2a5c',
  icon: () => svg(`<g transform="translate(0 16) scale(.82)">${carSide('#e8383b', 'amir').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`),
  start(s, g) {
    const ks = Object.keys(HERO), pos = [0, 0, 0], last = [-9, -9, -9]; let on = false, t = 0;
    const box = el('rc', ks.map(k => `<div class="tr"><div class="fin"></div>${carSide(HERO[k].c, k)}</div>`).join('') + '<div class="pads"></div>'), cd = el('cd', '3'), cars = [...box.querySelectorAll('.tr>svg')]; s.append(box, cd);
    const draw = () => cars.forEach((c, i) => c.style.left = `calc((100% - 34cqw) * ${pos[i] / 100})`), go = (i, d) => { if (!on) return; pos[i] = Math.min(100, pos[i] + d); if (pos[i] >= 100) { on = false; draw(); win(HERO[ks[i]].n + ' gagne !', ks[i]) } };
    const pads = ks.map((k, i) => { const b = el('', heroFace(k) + HERO[k].n, 'button'); b.style.background = HERO[k].c; tap(b, () => { if (!on) return; last[i] = t; beep(180 + i * 60 + pos[i] * 3, .08, 0, 'square', .06); go(i, 2.7) }); box.lastChild.append(b); return b });
    g.keys(e => { const i = '123'.indexOf(e.key); if (i < 0 || e.repeat) return false; pads[i].click(); return true });
    ask('Tapez vite sur votre couleur !'); [3, 2, 1].forEach((v, i) => after(() => { cd.textContent = v; beep(440, .2) }, 1200 + i * 800)); after(() => { cd.textContent = ''; beep(880, .5); say('Partez !'); on = true }, 3600);
    loop(d => { if (on) { t += d; for (let i = 0; i < 3; i++)if (t - last[i] > 2 && t > 1.5) go(i, d * (6 + g.level * .7 + i % 2 + Math.sin(t * 2 + i * 2) * 3)) } draw() })
  } });

/* Les Super-Frères : une page à part, ouverte dans la même fenêtre */
Z.add({ id: 'bolides', name: 'Les Zigo-Bolides', age: 0, bg: '#c2408f', page: 'jeux-bolides.html', icon: () => carSide('#ffd23f', 'amir') });
Z.add({ id: 'heros', name: 'Les Super-Frères', age: 0, bg: '#35b6ee', page: 'jeux-heros.html', icon: () => heroBody('nassim') });

/* 11. L'orchestre */
const N = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si', 'do'], F = [262, 294, 330, 349, 392, 440, 494, 523], CO = ['#e8383b', '#f0761a', '#e3a900', '#2fa84f', '#17a2a2', '#2456c9', '#7a3fc4', '#d63a8c'];
const SONGS = [['Au clair de la lune', '0 0 0 1 2 1 0 2 1 1 0'], ['Ah vous dirai-je maman', '0 0 4 4 5 5 4 3 3 2 2 1 1 0'], ['Frère Jacques', '0 1 2 0 0 1 2 0 2 3 4 2 3 4']];
const drum = (c, r) => svg(`<path d="M8 34v40a42 16 0 0 0 84 0V34z" fill="${c}"/>` + L('M12 44 30 86 50 50 70 86 88 44', '#ffffffa0', 3) + E(50, 34, 42, 16, '#fff6e0', `stroke="${K}" stroke-width="3"`));
Z.add({ id: 'orchestre', name: 'L’orchestre', age: 0, bg: '#0d5c63',
  icon: () => drum('#e8383b') ,
  start(s, g) {
    let song = null, at = 0, si = 0; const box = el('orc', '<div class="sg"></div><div class="xy"></div><div class="pn"></div><div class="dr"></div>'); s.append(box); ask('Fais de la musique !');
    const flash = b => { b.classList.add('hit'); after(() => b.classList.remove('hit'), 130) }, b0 = el('pl', '', 'button'); box.children[0].append(b0);
    const mark = () => xs.forEach((b, i) => b.classList.toggle('now', !!song && song[at] === i)), label = () => b0.textContent = song ? 'Arrêter la chanson' : 'Apprendre : ' + SONGS[si][0];
    const note = i => { if (!song || song[at] !== i) return; if (++at >= song.length) { song = null; si = (si + 1) % SONGS.length; after(() => { good(); s.isConnected && Z.bits(s.clientWidth / 2, s.clientHeight / 3, 30); say('Bravo !') }, 400); ask('Bravo ! Une autre ?', false) } mark(); label() };
    const xs = N.map((n, i) => { const b = el('', n, 'button'); b.style.cssText = `background:${CO[i]};--i:${i}`; tap(b, () => { beep(F[i] * 2, .7, 0, 'sine', .28); beep(F[i] * 8, .12, 0, 'sine', .05); flash(b); note(i) }); box.children[1].append(b); return b });
    N.forEach((n, i) => { const b = el('', n, 'button'); tap(b, () => { beep(F[i], 1, 0, 'triangle', .3); beep(F[i] * 2, .5, 0, 'sine', .08); flash(b); note(i) }); box.children[2].append(b) });
    [['#e8383b', () => beep(150, .35, 0, 'sine', .6, 45), 'Grosse caisse'], ['#2456c9', () => { noise(.18, 1200); beep(220, .1, 0, 'triangle', .2, 120) }, 'Tambour'], ['#f0761a', () => beep(320, .3, 0, 'sine', .45, 130), 'Tam-tam']].forEach(q => { const b = el('', drum(q[0]), 'button'); b.setAttribute('aria-label', q[2]); tap(b, () => { q[1](); flash(b) }); box.children[3].append(b) });
    const cy = el('', svg(L('M50 50v46M34 96h32', K, 5) + E(50, 40, 46, 12, '#ffd23f', `stroke="${K}" stroke-width="3"`) + E(50, 36, 12, 6, '#e3a900')), 'button'); cy.setAttribute('aria-label', 'Cymbale'); tap(cy, () => { noise(.7, 5000, .25); flash(cy) }); box.children[3].append(cy);
    b0.onclick = () => { if (song) song = null; else { song = SONGS[si][1].split(' ').map(Number); at = 0; ask(SONGS[si][0], 'Touche la barre entourée.') } mark(); label() }; label()
  } });
}
