/* Les Zigo-Bolides : la course (conduite, adversaires, bonus, sons, menus) */
{
  const $ = i => document.getElementById(i), PI = Math.PI, { PILOTES, CIRCUITS, OBJ } = MONDE, IDS = Object.keys(PILOTES);
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), ang = a => Math.atan2(Math.sin(a), Math.cos(a)), R = Math.random;
  const TOURS = 3;
  let qui = 'amir', aide = true, etat = 'menu', son = true, C = null, K = [], moi = null, t = 0, depart = 0, fin = null, pause = false;
  let sauve = {}; try { sauve = JSON.parse(localStorage.getItem('zigobolides') || '{}') || {} } catch (e) { }
  const garder = () => { try { localStorage.setItem('zigobolides', JSON.stringify(sauve)) } catch (e) { } };

  /* ---------- sons ---------- */
  let ac = null, moteur = null, vMot = null, note = 0, tNote = 0, tVoix = 0;
  function audio() {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); moteur = ac.createOscillator(); moteur.type = 'sawtooth'; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; vMot = ac.createGain(); vMot.gain.value = 0; moteur.connect(f).connect(vMot).connect(ac.destination); moteur.start() }
    if (ac.state === 'suspended') ac.resume(); return ac
  }
  function bip(f, d = .14, q = 0, type = 'triangle', vol = .16, f2) {
    if (!son) return; try { const a = audio(), o = a.createOscillator(), g = a.createGain(), n = a.currentTime + q; o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d); g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(a.destination); o.start(n); o.stop(n + d) } catch (e) { }
  }
  const dire = (p, force) => { if (!son || !VOIX.has(p) || (!force && t - tVoix < 4)) return; tVoix = t; VOIX.say(p) };
  const GAMME = [[0, 2, 4, 7, 9], [0, 2, 4, 5, 7], [0, 1, 4, 5, 7]], PAS = [0, -1, 2, 4, -1, 2, 1, -1, 3, -1, 1, 0, -1, 2, 4, 3], BAS = [0, 0, 5, 7];
  function musique() {
    if (!ac || !son || etat !== 'course' || pause) return; const n = ac.currentTime; if (tNote < n) tNote = n + .05;
    while (tNote < n + .2) { const g = GAMME[C.num], m = (note >> 4) & 3, p = PAS[(note + (m === 3 ? 5 : 0)) & 15], q = tNote - n, f = x => 220 * 2 ** (x / 12); if (p >= 0) bip(f(g[p] + 12 + (m === 2 ? 5 : 0)), .16, q, 'triangle', .045); if (!(note & 3)) bip(f(BAS[m] - 12), .22, q, 'square', .022); if (note % 4 === 2) bip(3200, .03, q, 'square', .008); note++; tNote += moi && moi.lap === TOURS - 1 ? .115 : .135 }
  }

  /* ---------- rendu ---------- */
  const cv = $('vue'); let rd;
  try { rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }) } catch (e) { $('bolnom').textContent = 'Cet appareil ne sait pas afficher la 3D.'; throw e }
  let pr = Math.min(devicePixelRatio || 1, 1.5), lent = 0, nImg = 0, sImg = 0;
  const cam = new THREE.PerspectiveCamera(60, 1, .3, 420);
  function taille() { const w = innerWidth || 1, h = innerHeight || 1; rd.setPixelRatio(pr); rd.setSize(w, h, false); cam.aspect = w / h }
  addEventListener('resize', taille); taille();
  const champ = f => { const a = cam.aspect; cam.fov = a < 1.2 ? Math.min(84, 2 * Math.atan(Math.tan(f * PI / 360) * 1.2 / a) * 180 / PI) : f; cam.updateProjectionMatrix() };

  /* vitrine du menu */
  const salon = new THREE.Scene(); salon.add(new THREE.HemisphereLight('#ffffff', '#c9b79a', .75)); { const l = new THREE.DirectionalLight('#fff4da', .5); l.position.set(6, 14, 14); salon.add(l) }
  const modeles = {}; IDS.forEach((k, i) => { const b = modeles[k] = MONDE.bolide(k); b.position.x = i * 5; salon.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, .5, 28), new THREE.MeshLambertMaterial({ color: '#ffffff' })); s.position.set(i * 5, -.25, 0); salon.add(s) });
  let mx = 0; const fond = new THREE.Color(PILOTES.amir.c), but = new THREE.Color(); salon.background = fond;

  /* ---------- icônes ---------- */
  const ic = s => `<svg viewBox="0 0 80 80" aria-hidden="true">${s}</svg>`, tr = 'stroke="#1b2a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const BONUS = {
    turbo: { v: 'Baguette turbo !', i: ic(`<path d="M14 66Q6 56 18 44L48 14Q60 6 66 14T62 32L34 62Q22 74 14 66z" fill="#e8a24a" ${tr}/><path d="M26 44l10 8M37 33l10 8M48 22l10 8" fill="none" ${tr}/>`) },
    savon: { v: 'Attention, ça glisse !', i: ic(`<rect x="12" y="34" width="46" height="30" rx="12" fill="#ff9ecb" ${tr}/><circle cx="56" cy="24" r="11" fill="#bfeeff" ${tr}/><circle cx="34" cy="20" r="7" fill="#bfeeff" ${tr}/>`) },
    klaxon: { v: 'Klaxon géant !', i: ic(`<path d="M12 34v14h12l22 16V18L24 34z" fill="#ff7a3d" ${tr}/><path d="M56 30q8 11 0 22M66 22q14 19 0 38" fill="none" ${tr}/>`) },
    bulle: { v: 'Bulle magique !', i: ic(`<circle cx="40" cy="40" r="29" fill="#9fe8ff" ${tr}/><path d="M24 34q4-12 16-13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`) }
  };

  /* ---------- préparation d'une course ---------- */
  const mondes = {}; let caisses = [], fraises = [], savons = [], gros = [], iCa, iFr, iPa, parts = [], ordre = [];
  const O = new THREE.Object3D();
  const lieu = (k, d) => { const n = C.n, a = ((k % n) + n) % n, q = C.s[Math.floor(a)]; return { x: q.x + q.nx * d, z: q.z + q.nz * d, a: Math.atan2(q.tx, q.tz) } };
  function inst(mesh, n) { const m = new THREE.InstancedMesh(mesh.geometry, mesh.material, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); C.scene.add(m); return m }
  function preparer(num) {
    if (C) K.forEach(k => C.scene.remove(k.m));
    if (!mondes[num]) { /* un seul circuit gardé en mémoire */
      for (const a in mondes) { mondes[a].scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); } }); delete mondes[a] }
      C = mondes[num] = MONDE.construire(num); C.num = num;
      caisses = []; fraises = []; for (const u of [.09, .24, .42, .55, .77, .91]) for (const d of [-4.6, 0, 4.6]) caisses.push({ k: u * C.n, d, off: 0 });
      [[.05, 0], [.16, 3], [.33, -3.5], [.47, 2.5], [.63, -2], [.73, 0], [.87, 3.5]].forEach(([u, d]) => { for (let i = 0; i < 6; i++) fraises.push({ k: u * C.n + i * 1.9, d: d + Math.sin(i * .9) * 1.4, off: 0 }) });
      for (const o of [...caisses, ...fraises]) Object.assign(o, lieu(o.k, o.d));
      iCa = inst(OBJ.cagette(), caisses.length); iFr = inst(OBJ.fraise(), fraises.length);
      iPa = new THREE.InstancedMesh(new THREE.BoxGeometry(.42, .42, .42), new THREE.MeshBasicMaterial(), 70); iPa.frustumCulled = false; C.scene.add(iPa); parts = Array.from({ length: 70 }, () => ({ v: 0 })); const col = new THREE.Color(); parts.forEach((p, i) => iPa.setColorAt(i, col.set('#fff')));
      gros = [.2, .39, .66, .86].map((u, i) => { const m = OBJ[['ballon', 'chariot', 'tajine'][num]](); C.scene.add(m); return { k: u * C.n, m, p: i * 1.7, w: .55 + i * .08 } });
      savons = Array.from({ length: 6 }, () => { const m = OBJ.savon(); m.visible = false; C.scene.add(m); return { m, v: 0, x: 0, z: 0 } });
    } else C = mondes[num];
    [...caisses, ...fraises].forEach(o => o.off = 0); savons.forEach(s => { s.v = 0; s.m.visible = false }); parts.forEach(p => p.v = 0);
    const autres = IDS.filter(k => k !== qui).sort(() => R() - .5), rangs = [...autres.slice(0, 2), qui, ...autres.slice(2)];
    K = rangs.map((id, i) => {
      const k = C.n - 6 - i * 3.6 / C.pas * 1.25, d = i & 1 ? 3.2 : -3.2, l = lieu(k, d), m = modeles[id]; m.visible = true; C.scene.add(m); m.rotation.set(0, 0, 0); m.corps.rotation.set(0, 0, 0); m.flamme.visible = m.bulle.visible = false;
      return { id, m, x: l.x, z: l.z, y: 0, vy: 0, h: l.a, v: 0, k: Math.round(k), d, lap: -1, prog: 0, st: 0, spin: 0, boost: 0, bulle: 0, bonus: null, tb: 0, fr: 0, voie: d, tv: 0, rang: i + 1, fini: 0, ia: id !== qui, tal: [.93, .96, .99, 1.01][i > 2 ? i - 1 : i] || 1, roue: 0, choc: 0 }
    }); moi = K.find(k => !k.ia); K.forEach(suivre);
    ordre = [...K]; dessinerPlan();
  }
  function dessinerPlan() {
    const s = C.s, xs = s.map(p => p.x), zs = s.map(p => p.z), a = Math.min(...xs), b = Math.min(...zs), w = Math.max(...xs) - a, h = Math.max(...zs) - b;
    $('plan').setAttribute('viewBox', `${a - 12} ${-b - h - 12} ${w + 24} ${h + 24}`);
    const d = chemin(s); $('plan').innerHTML = `<path d="${d}" fill="none" stroke="#1b2a5c" stroke-width="19"/><path d="${d}" fill="none" stroke="#fff" stroke-width="11"/>` + K.filter(k => k !== moi).concat(moi).map(k => `<circle id="pt-${k.id}" r="${k === moi ? 13 : 9}" fill="${PILOTES[k.id].c}" stroke="${k === moi ? '#1b2a5c' : '#fff'}" stroke-width="4"/>`).join('')
  }
  const chemin = s => 'M' + s.filter((_, i) => i % 5 === 0).map(p => p.x.toFixed(1) + ' ' + (-p.z).toFixed(1)).join('L') + 'z';

  /* ---------- conduite ---------- */
  function suivre(b) { /* où est le bolide sur la piste ? */
    const n = C.n; let bi = b.k, bd = 1e9; for (let j = -5; j < 9; j++) { const i = (b.k + j + n) % n, q = C.s[i], e = (q.x - b.x) ** 2 + (q.z - b.z) ** 2; if (e < bd) { bd = e; bi = i } }
    if (b.k > n * .75 && bi < n * .25) b.lap++; else if (b.k < n * .25 && bi > n * .75) b.lap--;
    b.k = bi; const q = C.s[bi]; b.d = (b.x - q.x) * q.nx + (b.z - q.z) * q.nz; b.prog = b.lap * n + bi + lim(((b.x - q.x) * q.tx + (b.z - q.z) * q.tz) / C.pas, -1, 1)
  }
  const poudre = (x, y, z, n, cols, f = 6) => { const c = new THREE.Color(); for (const p of parts) { if (n <= 0) break; if (p.v > 0) continue; n--; Object.assign(p, { v: .5 + R() * .5, x, y, z, a: (R() - .5) * f, b: 2 + R() * f, c: (R() - .5) * f }); iPa.setColorAt(parts.indexOf(p), c.set(cols[n % cols.length])) } if (iPa.instanceColor) iPa.instanceColor.needsUpdate = true };
  const CONF = ['#ffd23f', '#ff4f8b', '#4fe0d2', '#fff', '#7ac943'];
  function toupie(b, d = 1) { if (b.spin > 0 || b.choc > 0 || b.boost > .3 && b.ia) return; if (b.bulle > 0) { b.bulle = 0; b.choc = 1; poudre(b.x, 1.5, b.z, 10, ['#9fe8ff', '#fff']); if (b === moi) bip(900, .2, 0, 'sine', .15, 300); return } b.spin = b === moi && aide ? d * .7 : d; b.choc = b.spin + 1.4; if (b === moi) { bip(500, .5, 0, 'sine', .15, 120) } poudre(b.x, 1, b.z, 8, CONF) }
  function pousser(b, s) { b.boost = Math.max(b.boost, s); if (b === moi) bip(240, .5, 0, 'sawtooth', .07, 900) }
  function lancer(b) {
    if (!b.bonus || b.spin > 0 || etat !== 'course' || depart > 0) return; const o = b.bonus; b.bonus = null; if (b === moi) { boutonBonus(); dire(BONUS[o].v) }
    if (o === 'turbo') pousser(b, 1.9);
    if (o === 'bulle') { b.bulle = 8; if (b === moi) bip(400, .3, 0, 'sine', .15, 1000) }
    if (o === 'savon') { const s = savons.reduce((a, c) => c.v < a.v ? c : a); s.v = 25; s.de = b; s.age = 0; s.x = b.x - Math.sin(b.h) * 4; s.z = b.z - Math.cos(b.h) * 4; s.m.position.set(s.x, .03, s.z); s.m.visible = true }
    if (o === 'klaxon') { const p = Math.hypot(b.x - moi.x, b.z - moi.z) < 60; if (p) { bip(330, .5, 0, 'sawtooth', .13); bip(415, .5, 0, 'sawtooth', .13) } K.forEach(a => { if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 32) { if (a.bulle > 0) { a.bulle = 0; return } a.vy = 7; a.y = Math.max(a.y, .05); a.v *= .45; if (a === moi) message('Oups !') } }); poudre(b.x, 2, b.z, 16, CONF, 14) }
  }
  function hasard(b) { const r = b.rang; return r === 1 ? ['savon', 'bulle', 'savon', 'klaxon'][R() * 4 | 0] : r > 3 ? ['turbo', 'turbo', 'klaxon', 'bulle'][R() * 4 | 0] : ['turbo', 'savon', 'klaxon', 'bulle'][R() * 4 | 0] }

  function avancer(b, dt) {
    const W = C.half, max = aide ? 25 : 31; let dir = 0, frein = false, vmax = max;
    const auto = b.ia || b.fini;
    if (auto) {
      b.tv -= dt; if (b.tv < 0) { b.tv = 1.2 + R() * 2; b.voie = (R() - .5) * W * 1.35 }
      for (const s of savons) if (s.v > 0 && Math.hypot(s.x - b.x, s.z - b.z) < 22 && R() < .06) b.voie = b.d > 0 ? -4 : 4;
      const g = lieu(b.k + 9 / C.pas, b.voie), e = ang(Math.atan2(g.x - b.x, g.z - b.z) - b.h); dir = lim(e * 3.2, -1.3, 1.3);
      vmax *= b.fini ? .7 : b.tal * (aide ? .985 : 1) * (1 + lim((moi.prog - b.prog) / C.n * 1.1, -.15, .13));
      if (b.bonus) { b.tb -= dt; if (b.tb < 0) lancer(b) }
    } else {
      b.st += (cmd.dir - b.st) * Math.min(1, dt * 9); dir = b.st * (aide ? 1.25 : 1.75); frein = cmd.frein;
      const q = C.s[(b.k + Math.round(6 / C.pas)) % C.n], e = ang(Math.atan2(q.tx, q.tz) - b.h);
      if (aide) { dir += e * 3.1; if (Math.abs(b.d) > W - 2.2) dir -= Math.sign(b.d) * (Math.abs(b.d) - W + 2.2) * .5 }
      else { dir += e * (Math.abs(cmd.dir) < .1 ? 1.1 : .35); if (Math.abs(e) > 2 && b.v < 8) dir += Math.sign(e) * 1.5 }
    }
    vmax *= 1 + Math.min(b.fr, 10) * .006; if (Math.abs(b.d) > W) vmax *= .62; if (frein) vmax *= .25; if (b.boost > 0) { vmax = max * 1.42; b.boost -= dt }
    b.choc -= dt; b.bulle -= dt; if (b.spin > 0) { b.spin -= dt; vmax = 5; dir *= .2 }
    if (depart > 0) vmax = 0;
    b.v += (vmax - b.v) * Math.min(1, dt * (b.boost > 0 ? 4 : b.v > vmax ? 2.4 : 1.15)); b.h = ang(b.h + dir * dt * lim(b.v / 9, 0, 1)); b.dir = dir;
    b.x += Math.sin(b.h) * b.v * dt; b.z += Math.cos(b.h) * b.v * dt; const av = b.k; suivre(b);
    const M = W + 1.9; if (Math.abs(b.d) > M) { const q = C.s[b.k], c = Math.sign(b.d); b.x -= q.nx * (b.d - c * M); b.z -= q.nz * (b.d - c * M); b.d = c * M; const e = ang(Math.atan2(q.tx, q.tz) - b.h); b.h = ang(b.h + e * Math.min(1, dt * 7)); b.v *= 1 - dt * 1.2 }
    /* tremplins et bandes */
    for (const s of C.sauts) if (b.y <= .01 && Math.abs(b.d) < 4.8) { const a = (b.k - s.k + C.n) % C.n, p = (av - s.k + C.n) % C.n; if (a < 4 && !(p < 4)) { b.vy = 8.5; b.y = .05; if (b === moi) bip(300, .35, 0, 'sine', .14, 800) } }
    if (b.y <= .3) for (const s of C.turbos) { const a = (b.k - s.k + C.n) % C.n; if (a < 5 && Math.abs(b.d - s.d) < 2.9 && b.boost < .4) pousser(b, .9) }
    if (b.y > 0 || b.vy > 0) { b.vy -= 20 * dt; b.y += b.vy * dt; if (b.y <= 0) { b.y = b.vy = 0; if (Math.abs(b.d) < W) poudre(b.x, .3, b.z, 5, ['#fff']) } }
    /* ramassages */
    if (b.y < 2.2) {
      for (const o of caisses) if (o.off <= 0 && (o.x - b.x) ** 2 + (o.z - b.z) ** 2 < 6) { o.off = 4; poudre(o.x, 1.5, o.z, 8, CONF); if (!b.bonus) { b.bonus = hasard(b); b.tb = 1.5 + R() * 5; if (b === moi) { boutonBonus(); bip(660, .1); bip(880, .1, .08); bip(1100, .18, .16) } } }
      for (const o of fraises) if (o.off <= 0 && (o.x - b.x) ** 2 + (o.z - b.z) ** 2 < 4.5) { o.off = 7; b.fr++; if (b === moi) { bip(880 + (b.fr % 10) * 50, .1, 0, 'triangle', .12); $('nfr').textContent = b.fr } if (b.fr % 10 === 0) pousser(b, 1.4) }
      for (const s of savons) if (s.v > 0 && !(s.de === b && s.age < 1.5) && (s.x - b.x) ** 2 + (s.z - b.z) ** 2 < 5) { s.v = 0; s.m.visible = false; toupie(b, 1.1) }
      for (const g of gros) if ((g.x - b.x) ** 2 + (g.z - b.z) ** 2 < 6.5) toupie(b, .9)
    }
    if (!b.fini && b.lap >= TOURS) { b.fini = t; if (b === moi) arrivee() }
  }
  function cogner() { for (let i = 0; i < K.length; i++)for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j], x = b.x - a.x, z = b.z - a.z, d = Math.hypot(x, z) || .01; if (d < 2.5 && Math.abs(a.y - b.y) < 2) { const p = (2.5 - d) / 2; a.x -= x / d * p; a.z -= z / d * p; b.x += x / d * p; b.z += z / d * p; if ((a === moi || b === moi) && t - (cogner.t || 0) > .5) { cogner.t = t; bip(140, .12, 0, 'square', .07) } } } }

  /* ---------- affichage en course ---------- */
  const cible = new THREE.Vector3(), oeil = new THREE.Vector3(); let hc = 0, zoom = 60;
  function dessinerCourse(dt, net) {
    for (const g of gros) { const l = lieu(g.k, Math.sin(t * g.w + g.p) * (C.half - 2.2)); g.x = l.x; g.z = l.z; g.m.position.set(l.x, 0, l.z); g.m.rotation.y = l.a + PI / 2; if (C.num === 0) { g.m.position.y = 0; g.m.rotation.z = 0; g.m.position.y = Math.abs(Math.sin(t * 4 + g.p)) * 1.1 } }
    const pose = (im, l, h) => { l.forEach((o, i) => { o.off -= dt; const vu = o.off <= 0; O.position.set(o.x, vu ? h + Math.sin(t * 3 + i) * .15 : -9, o.z); O.rotation.set(0, t * 1.6 + i, 0); O.scale.setScalar(vu ? Math.min(1, -o.off * 4 + .01) : .001); O.updateMatrix(); im.setMatrixAt(i, O.matrix) }); im.instanceMatrix.needsUpdate = true }; pose(iCa, caisses, .3); pose(iFr, fraises, .25);
    parts.forEach((p, i) => { p.v -= dt; if (p.v > 0) { p.b -= 14 * dt; p.x += p.a * dt; p.y = Math.max(.1, p.y + p.b * dt); p.z += p.c * dt } O.position.set(p.x || 0, p.y || 0, p.z || 0); O.rotation.set(p.v * 9, p.v * 7, 0); O.scale.setScalar(p.v > 0 ? Math.min(1, p.v * 2) : .001); O.updateMatrix(); iPa.setMatrixAt(i, O.matrix) }); iPa.instanceMatrix.needsUpdate = true;
    for (const s of savons) if (s.v > 0) { s.v -= dt; s.age += dt; if (s.v <= 0) s.m.visible = false }
    for (const b of K) {
      const m = b.m, w = b.dir || 0; m.position.set(b.x, b.y, b.z); m.rotation.y = b.h; b.roue += b.v * dt * 2.5; b.pen = (b.pen || 0) + (lim(w, -1.6, 1.6) - (b.pen || 0)) * Math.min(1, dt * 8);
      m.corps.rotation.y = b.spin > 0 ? b.spin * 11 : b.pen * .13; m.corps.rotation.z = b.pen * .07; m.corps.rotation.x = b.y > .1 ? lim(-b.vy * .03, -.25, .25) : 0; m.corps.position.y = Math.sin(t * 24 + b.tal * 40) * .025; m.ombre.position.y = .07 - b.y;
      m.roues.forEach((r, i) => { r.rotation.x = b.roue; r.rotation.y = i < 2 ? b.pen * .3 : 0 }); m.flamme.visible = b.boost > 0; if (b.boost > 0) m.flamme.scale.set(1, 1, .7 + R() * .7); m.bulle.visible = b.bulle > 0
    }
    const vus = () => { for (const b of K) b.m.visible = b === moi || Math.hypot(cam.position.x - b.x, cam.position.z - b.z) > 4.5; for (const m of C.morceaux) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(cam.position) - s.radius < C.brume } };
    if (fin) { fin.a += dt * .5; const g = moi; cam.position.set(g.x + Math.sin(fin.a) * 9, 4.2, g.z + Math.cos(fin.a) * 9); cam.lookAt(g.x, 1.4, g.z); champ(55); vus(); return }
    const q = C.s[(moi.k + Math.round(8 / C.pas)) % C.n], th = moi.h + ang(Math.atan2(q.tx, q.tz) - moi.h) * .35, f = net ? 1 : Math.min(1, dt * 5.5); hc = ang(hc + ang(th - hc) * f);
    oeil.set(moi.x - Math.sin(hc) * 8.6, 4.7 + moi.y * .5, moi.z - Math.cos(hc) * 8.6); cam.position.copy(oeil); cible.set(moi.x + Math.sin(hc) * 7, 1.7 + moi.y * .6, moi.z + Math.cos(hc) * 7); cam.lookAt(cible); zoom += ((moi.boost > 0 ? 74 : 61) - zoom) * Math.min(1, dt * 5); champ(zoom); vus()
  }
  let tHud = 0;
  function hud() {
    ordre = [...K].sort((a, b) => (a.fini && b.fini) ? a.fini - b.fini : a.fini ? -1 : b.fini ? 1 : b.prog - a.prog); ordre.forEach((b, i) => b.rang = i + 1);
    const h = moi.rang + (moi.rang === 1 ? '<small>er</small>' : '<small>e</small>'); if ($('place').innerHTML !== h) $('place').innerHTML = h;
    $('tour').textContent = 'Tour ' + lim(moi.lap + 1, 1, TOURS) + ' / ' + TOURS; for (const b of K) { const p = $('pt-' + b.id); p.setAttribute('cx', b.x.toFixed(1)); p.setAttribute('cy', (-b.z).toFixed(1)) }
    if (moi.lap === TOURS - 1 && !moi.der) { moi.der = 1; message('Dernier tour !'); dire('Dernier tour !', true) }
  }
  function boutonBonus() { $('bonus').className = moi.bonus ? 'plein' : ''; $('bonus').innerHTML = moi.bonus ? BONUS[moi.bonus].i : '' }
  let tMsg = 0; function message(x, d = 1.4) { const m = $('msg'); m.textContent = x; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); tMsg = d }
  function arrivee() {
    hud(); const place = moi.rang, n = PILOTES[qui].n, cl = sauve.p = sauve.p || {}, cle = qui + C.id; cl[cle] = Math.min(cl[cle] || 9, place); garder(); fin = { a: moi.h + PI, t: 0, place }; message(place === 1 ? 'Gagné !' : 'Arrivée !', 2.5); [523, 659, 784, 1047].forEach((f, i) => bip(f, .3, i * .13)); poudre(moi.x, 2, moi.z, 60, CONF, 14);
    dire(place === 1 ? n + ' gagne !' : 'Bravo ' + n + ' !', true)
  }
  function podium() {
    etat = 'fin'; $('hud').hidden = true; const g = ordre[0], n = PILOTES[qui].n;
    $('vt').textContent = fin.place === 1 ? n + ' gagne !' : 'Bravo ' + n + ' !'; $('vl').innerHTML = ordre.map((b, i) => `<li class="${b === moi ? 'moi' : ''}" style="--c:${PILOTES[b.id].c}">${i + 1}. ${PILOTES[b.id].n}</li>`).join('');
    voile([['Encore !', () => course(C.num)], ['Autre circuit', () => ecran('choix')], ['Autre pilote', () => ecran('menu')]])
  }
  function voile(b) { $('vb').innerHTML = b.map((x, i) => `<button class="${i ? 'pl' : 'big'}">${x[0]}</button>`).join('');[...$('vb').children].forEach((e, i) => e.onclick = () => { $('voile').hidden = true; b[i][1]() }); $('voile').hidden = false; $('vb').firstChild.focus({ preventScroll: true }) }
  function mettrePause() { if (etat !== 'course' || pause || fin) return; pause = true; VOIX.stop(); if (vMot) vMot.gain.value = 0; $('vt').textContent = 'Pause'; $('vl').innerHTML = ''; voile([['Continuer', () => { pause = false }], ['Recommencer', () => course(C.num)], ['Quitter', () => ecran('menu')]]) }

  /* ---------- menus ---------- */
  function ecran(e) {
    etat = e; pause = false; fin = null; $('voile').hidden = true; $('menu').hidden = e !== 'menu'; $('choix').hidden = e !== 'choix'; $('hud').hidden = e !== 'course'; if (vMot) vMot.gain.value = 0;
    if (e !== 'course') IDS.forEach((k, i) => { const m = modeles[k]; m.visible = true; salon.add(m); m.position.set(i * 5, 0, 0); m.rotation.set(0, 0, 0); m.corps.rotation.set(0, 0, 0); m.corps.position.y = 0; m.ombre.position.y = .06; m.flamme.visible = m.bulle.visible = false; m.roues.forEach(r => r.rotation.set(0, 0, 0)) });
    if (e === 'menu') { pilotes(); $('pil').querySelector('[aria-pressed=true]').focus({ preventScroll: true }) }
    if (e === 'choix') { circuits(); $('cir').firstChild.focus({ preventScroll: true }); dire('Choisis ton circuit !', true) }
  }
  function pilotes() { $('pil').innerHTML = IDS.map(k => `<button data-k="${k}" aria-pressed="${k === qui}" style="--c:${PILOTES[k].c}">${PILOTES[k].n}</button>`).join(''); $('bolnom').textContent = PILOTES[qui].n + ' : ' + PILOTES[qui].b.toLowerCase() }
  function choisir(k, parle) { if (qui !== k) { qui = k; modeles[k].saute = 1 } pilotes(); $('pil').querySelector(`[data-k=${k}]`).focus({ preventScroll: true }); if (parle) { bip(620, .1); t = tVoix + 9; dire('Salut ' + PILOTES[k].n + ' !', true) } }
  $('pil').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === qui && e.detail === 0) { ecran('choix'); return } choisir(b.dataset.k, true) };
  const traces = CIRCUITS.map(c => MONDE.trace(c).s);
  function circuits() {
    $('cir').innerHTML = CIRCUITS.map((c, i) => { const s = traces[i], xs = s.map(p => p.x), zs = s.map(p => -p.z), a = Math.min(...xs) - 14, b = Math.min(...zs) - 14, p = (sauve.p || {})[qui + c.id]; return `<button data-c="${i}" style="--c:${c.bg}"><svg viewBox="${a} ${b} ${Math.max(...xs) + 14 - a} ${Math.max(...zs) + 14 - b}" aria-hidden="true"><path d="${chemin(s)}" fill="none" stroke="#1b2a5c" stroke-width="22"/><path d="${chemin(s)}" fill="none" stroke="#fff" stroke-width="13"/></svg>${c.n}${p ? `<b>Record : ${p === 1 ? '1er' : p + 'e'}</b>` : ''}</button>` }).join('');
    [...$('aide').children].forEach(b => b.setAttribute('aria-pressed', String((b.dataset.a === '1') === aide)))
  }
  $('cir').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { bip(880); course(+b.dataset.c) } };
  $('aide').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { aide = b.dataset.a === '1'; (sauve.a = sauve.a || {})[qui] = aide; garder(); bip(620, .1); circuits(); b.focus() } };
  $('versCir').onclick = () => { bip(880); aide = (sauve.a || {})[qui] ?? !(qui === 'papa' || qui === 'maman'); ecran('choix') };
  $('retPil').onclick = () => ecran('menu'); $('pause').onclick = mettrePause;
  $('sortir').onclick = () => { VOIX.stop(); if (parent !== self) parent.postMessage('jeux-accueil', '*'); else location.href = 'jeux.html' };
  document.querySelectorAll('.son').forEach(b => b.onclick = () => { son = !son; document.querySelectorAll('.ondes').forEach(o => o.style.display = son ? '' : 'none'); if (!son) { VOIX.stop(); if (vMot) vMot.gain.value = 0 } });
  let dernier = 4;
  function course(n) { try { audio() } catch (e) { } VOIX.stop(); ecran('course'); preparer(n); t = 0; tVoix = -9; depart = 3.8; dernier = 4; hc = moi.h; zoom = 61; cmd.dir = 0; touches.clear(); doigts.clear(); $('nfr').textContent = 0; boutonBonus(); $('msg').textContent = ''; dessinerCourse(.001, true); hud(); if (document.activeElement) document.activeElement.blur() }

  /* ---------- commandes : clavier, télécommande, doigts, manette ---------- */
  const cmd = { dir: 0, frein: false }, touches = new Set(), doigts = new Map(); let padAv = {};
  /* sur l'écran, tourner à droite fait diminuer l'angle du bolide */
  function lire() {
    let g = touches.has('ArrowLeft') || touches.has('q') || touches.has('a'), d = touches.has('ArrowRight') || touches.has('d'); for (const c of doigts.values()) c < 0 ? g = true : d = true;
    $('fg').classList.toggle('on', g); $('fd').classList.toggle('on', d); let x = (g ? 1 : 0) - (d ? 1 : 0), f = touches.has('ArrowDown') || touches.has('s'), p = null; try { p = [...navigator.getGamepads()].find(a => a && a.connected) } catch (e) { }
    if (p) { const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0; if (Math.abs(ax) > .2) x = -ax; if (b(14)) x = 1; if (b(15)) x = -1; if (b(6) || b(1)) f = true; const e = { ok: b(0) || b(2) || b(5) || b(7), pause: b(9), ret: b(1), g: b(14) || ax < -.6, d: b(15) || ax > .6, h: b(12) || p.axes[1] < -.6, b: b(13) || p.axes[1] > .6 }, n = k => e[k] && !padAv[k]; if (etat === 'course' && !pause && !fin) { if (n('ok')) lancer(moi); if (n('pause')) mettrePause() } else { if (n('ok')) document.activeElement?.click?.(); if (n('ret')) retour(); for (const [k, v] of [['g', [-1, 0]], ['d', [1, 0]], ['h', [0, -1]], ['b', [0, 1]]]) if (n(k)) bouger(v) } padAv = e }
    cmd.dir = x; cmd.frein = f
  }
  function retour() { if (etat === 'choix') ecran('menu'); else if (etat === 'fin') { $('voile').hidden = true; ecran('choix') } else if (etat === 'course') { if (pause) { pause = false; $('voile').hidden = true } else mettrePause() } else $('sortir').click() }
  function bouger(d) {
    const boite = !$('voile').hidden ? $('voile') : etat === 'menu' ? $('menu') : $('choix'), l = [...boite.querySelectorAll('button')].filter(b => b.offsetWidth), a = document.activeElement; if (!l.includes(a)) { l[l.length - 1]?.focus(); return }
    const c = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, [x, y] = c(a); let m = null, bs = 1e9; for (const b of l) { if (b === a) continue; const [u, v] = c(b), s = (u - x) * d[0] + (v - y) * d[1], o = Math.abs((u - x) * d[1]) + Math.abs((v - y) * d[0]); if (s > 4 && s + o * 2 < bs) { bs = s + o * 2; m = b } }
    if (m) { m.focus(); if (m.dataset.k && m.dataset.k !== qui) choisir(m.dataset.k, true) }
  }
  addEventListener('keydown', e => {
    const k = e.key; if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); retour(); return }
    if (etat === 'course' && !pause && !fin) { touches.add(k.length === 1 ? k.toLowerCase() : k); if ((k === 'Enter' || k === ' ' || k === 'ArrowUp') && !e.repeat) lancer(moi); if (k === 'p') mettrePause(); if (/^Arrow|^Enter$|^ $/.test(k)) e.preventDefault(); return }
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (d) { e.preventDefault(); bouger(d) }
  });
  addEventListener('keyup', e => touches.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') document.body.classList.add('tact') }, true);
  cv.addEventListener('pointerdown', e => { if (etat === 'course') { e.preventDefault(); doigts.set(e.pointerId, e.clientX < innerWidth / 2 ? -1 : 1) } });
  cv.addEventListener('pointermove', e => { if (doigts.has(e.pointerId)) doigts.set(e.pointerId, e.clientX < innerWidth / 2 ? -1 : 1) });
  for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => doigts.delete(e.pointerId));
  $('bonus').addEventListener('pointerdown', e => { e.preventDefault(); if (moi) lancer(moi) }); cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', () => { touches.clear(); doigts.clear() }); document.addEventListener('visibilitychange', () => { if (document.hidden) mettrePause() });

  /* ---------- boucle ---------- */
  function pas(dt) {
    if (pause) return; t += dt;
    if (depart > 0) { depart -= dt; const n = Math.ceil(depart - .3); if (n < dernier && n >= 0 && n <= 3) { dernier = n; message(n ? n : 'Partez !', 1); bip(n ? 440 : 880, n ? .2 : .5); dire(n ? String(n) : 'Partez !', true) } if (depart <= .3 && depart > 0) depart = 0 }
    if (tMsg > 0 && (tMsg -= dt) <= 0) $('msg').textContent = '';
    const n = Math.max(1, Math.ceil(dt / .02)); for (let i = 0; i < n; i++) { K.forEach(b => avancer(b, dt / n)); cogner() }
    if (vMot) { vMot.gain.setTargetAtTime(son && !fin ? .035 : 0, ac.currentTime, .1); moteur.frequency.setTargetAtTime(48 + moi.v * 3.4 + (moi.boost > 0 ? 45 : 0), ac.currentTime, .08) }
    if (!fin && (tHud += dt) > .12) { tHud = 0; hud() } if (fin && etat === 'course' && (fin.t += dt) > 3.2) { hud(); podium() }
  }
  let prec = 0;
  function image(now) {
    const brut = prec ? now - prec : 16, dt = lim(brut / 1000, .001, .05); prec = now; lire(); musique();
    if (etat === 'course' || etat === 'fin') { pas(dt); if (!pause) dessinerCourse(dt); rd.render(C.scene, cam) }
    else {
      t += dt; const i = IDS.indexOf(qui); mx += (i * 5 - mx) * Math.min(1, dt * 7); fond.lerp(but.set(PILOTES[qui].c).lerp(new THREE.Color('#ffffff'), .28), Math.min(1, dt * 6));
      IDS.forEach((k, j) => { const m = modeles[k]; m.rotation.y = k === qui ? Math.sin(t * .9) * .75 : 0; if (m.saute > 0) m.saute -= dt * 2.2; m.position.y = m.saute > 0 ? Math.sin(m.saute * PI) * 1.3 : 0; m.ombre.position.y = .06 - m.position.y });
      const bas = innerHeight < 430; cam.position.set(mx, 3.3, 10.4); cam.lookAt(mx, etat === 'choix' ? 4 : bas ? -.1 : .55, 0); champ(bas ? 38 : 42); rd.render(salon, cam)
    }
    /* image plus petite si l'appareil peine */
    if (brut < 200) { sImg += brut; if (++nImg === 45) { const m = sImg / 45; if (m > 26 && pr > .55) { pr = Math.max(.55, pr * .8); taille() } nImg = sImg = 0 } }
  }
  const h0 = location.hash.slice(1); if (PILOTES[h0]) qui = h0; mx = IDS.indexOf(qui) * 5; ecran('menu');
  window.JEU = { image, course, choisir, ecran, pas, get K() { return K }, get moi() { return moi }, get etat() { return etat }, get C() { return C }, cmd, rd, touches, lancer, BONUS, stop: false };
  const boucle = n => { if (!JEU.stop) image(n); requestAnimationFrame(boucle) }; requestAnimationFrame(boucle);
}
