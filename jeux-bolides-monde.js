/* Les Zigo-Bolides : circuits, décors et bolides (three.js r128).
   Tout le décor fixe d'un circuit est fondu en une seule forme colorée : très léger à afficher. */
const MONDE = (() => {
  const V = THREE.Vector3, M4 = THREE.Matrix4, PI = Math.PI;
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rand() * a.length)];

  /* ---------- fondeur de formes ---------- */
  const G = {
    box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), cyl: new THREE.CylinderGeometry(.5, .5, 1, 10).toNonIndexed(),
    ball: new THREE.SphereGeometry(.5, 8, 6).toNonIndexed(), cone: new THREE.ConeGeometry(.5, 1, 10).toNonIndexed(),
    tube: new THREE.CylinderGeometry(.5, .5, 1, 16).toNonIndexed(), round: new THREE.SphereGeometry(.5, 16, 12).toNonIndexed(),
    ring: new THREE.TorusGeometry(.5, .12, 6, 16).toNonIndexed(), roof: new THREE.ConeGeometry(.7071, 1, 4).rotateY(PI / 4).toNonIndexed()
  };
  class Pate {
    constructor() { this.p = []; this.n = []; this.c = [] }
    add(g, color, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
      const o = new THREE.Object3D(); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz, 'YXZ'); o.updateMatrix();
      const m = this.base ? new M4().multiplyMatrices(this.base, o.matrix) : o.matrix, nm = new THREE.Matrix3().getNormalMatrix(m), v = new V(), c = new THREE.Color(color);
      const a = G[g].attributes; for (let i = 0; i < a.position.count; i++) {
        v.fromBufferAttribute(a.position, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b)
      } return this
    }
    quad(a, b, c, d, color) { const k = new THREE.Color(color); for (const v of [a, b, c, a, c, d]) { this.p.push(...v); this.n.push(0, 1, 0); this.c.push(k.r, k.g, k.b) } }
    at(x, y, z, ry = 0) { this.base = new M4().makeRotationY(ry).setPosition(x, y, z); return this }
    mesh(mat) {
      const g = new THREE.BufferGeometry(), f = a => new THREE.Float32BufferAttribute(a, 3);
      g.setAttribute('position', f(this.p)); g.setAttribute('normal', f(this.n)); g.setAttribute('color', f(this.c)); return new THREE.Mesh(g, mat)
    }
  }
  const MAT = new THREE.MeshLambertMaterial({ vertexColors: true }), PLAT = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });

  /* ---------- pilotes et bolides ---------- */
  const PILOTES = {
    amir: { n: 'Amir', c: '#ee3b3b', d: '#ffd23f', b: 'La fusée' },
    ilyas: { n: 'Ilyas', c: '#2f7bea', d: '#dff1ff', b: 'Le requin' },
    nassim: { n: 'Nassim', c: '#ff8a1f', d: '#4cb944', b: 'La carotte' },
    papa: { n: 'Papa', c: '#2f9e5b', d: '#f3e3c3', b: 'Le canapé' },
    maman: { n: 'Maman', c: '#9a4fd6', d: '#7de8e0', b: 'La soucoupe' }
  };
  const SK = '#e9b48a', NO = '#21170f', BL = '#ffffff', ROUE = '#20242e';
  function tete(p, k) {
    const y = 1.92, R = 1.02;
    p.add('round', SK, 0, y, 0, R, R, R).add('ball', SK, -.52, y - .04, 0, .2, .26, .2).add('ball', SK, .52, y - .04, 0, .2, .26, .2);
    for (const s of [-1, 1]) { p.add('ball', BL, s * .19, y + .04, .44, .25, .3, .14); p.add('ball', NO, s * .18, y + .03, .51, .12, .16, .08) }
    p.add('ball', '#d99a70', 0, y - .1, .52, .14, .12, .12); p.add('ball', '#9c2f2f', 0, y - .27, .45, .3, .1, .1);
    if (k === 'amir') for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .1 + .42 * Math.sqrt(i / 26); const X = Math.cos(a) * r, Zz = Math.sin(a) * r - .1; p.add('ball', i % 3 ? '#3a2316' : '#54331f', X, y + .5 - r * .55, Zz, .32, .32, .32) }
    if (k === 'ilyas') { p.add('round', '#2a1a12', 0, y + .14, -.1, 1.14, 1, 1.08); p.add('box', '#2a1a12', 0, y + .33, .42, .74, .2, .16) }
    if (k === 'nassim') for (let i = 0; i < 34; i++) { const h = 1 - i / 34 * 1.15, a = i * 2.4, r = Math.sqrt(Math.max(0, 1 - h * h)); const zz = Math.sin(a) * r * .6 - .14; if (zz > .22 && h < .62) continue; p.add('ball', i % 2 ? '#33201a' : '#45291f', Math.cos(a) * r * .64, y + .12 + h * .6, zz, .36, .36, .36) }
    if (k === 'papa') {
      p.add('round', '#1b1b20', 0, y + .16, -.12, 1.1, .92, 1.02); p.add('round', '#1b1b20', 0, y - .3, .06, .98, .56, .92); p.add('ball', '#c76a5a', 0, y - .24, .53, .3, .09, .08);
      for (const s of [-1, 1]) { p.add('box', '#15151a', s * .21, y + .06, .5, .36, .3, .04); p.add('box', '#dcecff', s * .21, y + .06, .525, .28, .22, .03); p.add('ball', NO, s * .2, y + .05, .545, .11, .14, .04) } p.add('box', '#15151a', 0, y + .08, .54, .1, .05, .04)
    }
    if (k === 'maman') { const F = '#1fa7a0'; p.add('round', F, 0, y + .08, -.16, 1.3, 1.28, 1.16).add('round', F, 0, y - .56, .04, 1.12, .52, .98); for (let i = 0; i < 18; i++) { const a = i * PI / 9; p.add('ball', i & 1 ? F : '#27b8b0', Math.cos(a) * .53, y - .02 + Math.sin(a) * .54, .27, .3, .3, .3) } for (const s of [-1, 1]) p.add('ball', '#f2a08c', s * .3, y - .14, .43, .16, .1, .1) }
  }
  function bolide(k) {
    const P = PILOTES[k], p = new Pate(), { c, d } = P;
    if (k === 'amir') { p.add('tube', c, 0, .62, .1, 1.3, 2.7, 1, 0, PI / 2).add('cone', d, 0, .62, 1.95, 1.3, 1.1, 1, 0, PI / 2); for (const s of [-1, 1]) p.add('box', d, s * .85, .75, -1.1, .7, .14, .8, s * .3); p.add('box', d, 0, 1.25, -1.2, .14, .9, .7).add('cyl', '#555b6b', 0, .62, -1.4, .8, .4, .7, 0, PI / 2).add('ball', '#ffb03a', 0, .62, -1.62, .6, .5, .5) }
    if (k === 'ilyas') { p.add('round', c, 0, .66, .1, 1.7, 1.15, 3.9).add('round', d, 0, .48, .2, 1.5, .9, 3.6).add('box', c, 0, 1.35, -1.05, .14, .8, .7, 0, -.5).add('box', c, 0, .95, -1.95, .14, 1.1, .5, 0, -.4); for (const s of [-1, 1]) { p.add('box', c, s * 1, .55, .2, .8, .12, .5, s * .5); p.add('ball', BL, s * .58, .92, 1.3, .3, .32, .3); p.add('ball', NO, s * .66, .93, 1.4, .15, .18, .16) } for (let i = -2; i < 3; i++)p.add('cone', BL, i * .2, .52, 1.95 - Math.abs(i) * .08, .18, .24, .1, 0, PI) }
    if (k === 'nassim') { p.add('cone', c, 0, .66, .75, 1.6, 3.2, 1.25, 0, PI / 2).add('round', c, 0, .66, -.85, 1.6, 1.25, 1.2); for (let i = 0; i < 3; i++)p.add('ring', '#e56f10', 0, .66, -.3 + i * .6, 1.42 - i * .36, 1.12 - i * .28, .5); for (let i = -2; i < 3; i++)p.add('cone', d, i * .22, 1.15 - Math.abs(i) * .1, -1.6, .3, 1.3, .3, 0, -.7, -i * .35) }
    if (k === 'papa') { p.add('box', c, 0, .55, 0, 1.7, .6, 2.3).add('box', c, 0, 1.15, -.95, 1.9, 1.3, .45); for (const s of [-1, 1]) { p.add('box', c, s * .98, .85, .05, .36, .7, 2.1); p.add('tube', '#38b56b', s * .98, 1.2, .05, .42, 2.1, .42, 0, PI / 2); p.add('box', s > 0 ? '#ffd23f' : '#ee3b3b', s * .5, 1.5, -.68, .6, .6, .22, 0, 0, s * .2) } p.add('box', d, 0, .7, .95, 1.4, .34, .7).add('ball', '#ffe58a', -.6, .55, 1.2, .3, .3, .2).add('ball', '#ffe58a', .6, .55, 1.2, .3, .3, .2) }
    if (k === 'maman') { p.add('round', c, 0, .62, 0, 3, .7, 3).add('round', '#c48cf0', 0, .85, 0, 1.9, .7, 1.9); for (let i = 0; i < 10; i++) { const a = i * PI / 5; p.add('ball', i % 2 ? '#ffd23f' : d, Math.cos(a) * 1.38, .64, Math.sin(a) * 1.38, .3, .3, .3) } p.add('cyl', '#dfe3ee', 0, 1.6, -1, .08, 1.4, .08).add('ball', d, 0, 2.35, -1, .34, .34, .34) }
    p.add('round', P.d === '#f3e3c3' ? '#5b606e' : c, 0, 1.12, -.1, .95, .9, .75); p.add('ring', ROUE, 0, 1.22, .55, .6, .6, .5, 0, -.5);
    for (const s of [-1, 1]) p.add('tube', P.d === '#f3e3c3' ? '#5b606e' : c, s * .42, 1.2, .2, .2, .7, .2, 0, PI / 2 - .1).add('ball', SK, s * .28, 1.25, .52, .24, .24, .24);
    tete(p, k);
    const g = new THREE.Group(), corps = p.mesh(MAT); g.add(corps); g.corps = corps; g.roues = [];
    const w = new Pate().add('tube', ROUE, 0, 0, 0, .8, .42, .8, 0, 0, PI / 2).add('tube', d, 0, 0, 0, .42, .46, .42, 0, 0, PI / 2).add('box', '#fff', 0, 0, 0, .48, .1, .34);
    const wg = w.mesh(MAT).geometry; for (const [x, z] of [[-.98, 1], [.98, 1], [-.98, -.95], [.98, -.95]]) { const r = new THREE.Mesh(wg, MAT); r.position.set(x, .4, z); r.rotation.order = 'YXZ'; g.add(r); g.roues.push(r) }
    const o = new THREE.Mesh(new THREE.CircleGeometry(1.7, 14).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false })); o.scale.z = 1.25; o.position.y = .06; g.add(o); g.ombre = o;
    const f = new THREE.Mesh(new THREE.ConeGeometry(.42, 2, 8).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffb52e' })); f.position.set(0, .7, -2.5); f.visible = false; g.add(f); g.flamme = f;
    const b = new THREE.Mesh(new THREE.SphereGeometry(2.4, 14, 10), new THREE.MeshLambertMaterial({ color: '#9fe8ff', transparent: true, opacity: .35, depthWrite: false })); b.position.y = 1.3; b.visible = false; g.add(b); g.bulle = b;
    return g
  }

  /* ---------- circuits ---------- */
  const CIRCUITS = [
    { id: 'ville', n: 'La grande ville', bg: '#37a9e8', ciel: '#8fdcff', brume: 230, sol: '#6cc25a', route: '#5a6072', bord: '#f4efe4', l1: '#ffffff', l2: '#ff7a3d', half: 8, lum: 1,
      pts: [[0, 0], [0, 70], [10, 130], [60, 165], [115, 140], [125, 85], [175, 55], [215, 0], [200, -70], [140, -100], [90, -70], [50, -105], [10, -75]] },
    { id: 'magasin', n: 'Le supermarché', bg: '#f0533f', ciel: '#fff3d6', brume: 170, sol: '#f3ead7', route: '#cfe3f2', bord: '#ffffff', l1: '#ff5b4a', l2: '#ffffff', half: 7.5, lum: 1.05,
      pts: [[0, 0], [0, 95], [25, 125], [55, 95], [55, 30], [85, 5], [112, 35], [112, 105], [145, 130], [172, 100], [168, 10], [150, -50], [95, -62], [50, -48], [12, -45]] },
    { id: 'nuit', n: 'Le marché de nuit', bg: '#4a2f9e', ciel: '#231a56', brume: 200, sol: '#3a2d78', route: '#54497f', bord: '#ffcf5c', l1: '#ff6fae', l2: '#4fe0d2', half: 7.5, lum: .78,
      pts: [[0, 0], [0, 60], [-35, 100], [-30, 150], [30, 170], [85, 145], [80, 95], [115, 60], [165, 80], [205, 40], [185, -25], [120, -30], [85, -75], [30, -70]] }
  ];
  const N = 420;
  function trace(C) {
    const cur = new THREE.CatmullRomCurve3(C.pts.map(p => new V(p[0], 0, p[1])), true, 'centripetal'); cur.arcLengthDivisions = 1200;
    const s = []; for (let i = 0; i < N; i++) { const p = cur.getPointAt(i / N), t = cur.getTangentAt(i / N); s.push({ x: p.x, z: p.z, tx: t.x, tz: t.z, nx: t.z, nz: -t.x }) }
    return { s, n: N, len: cur.getLength(), pas: cur.getLength() / N }
  }
  function atlas(noms, cols) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), h = 512 / noms.length;
    noms.forEach((t, i) => { g.fillStyle = cols[i % cols.length]; g.fillRect(0, i * h, 512, h); g.fillStyle = '#fff'; let f = h * .72; g.textAlign = 'center'; g.textBaseline = 'middle'; do { g.font = `800 ${f}px 'Baloo 2','Trebuchet MS',sans-serif`; f -= 2 } while (g.measureText(t).width > 470); g.fillText(t, 256, i * h + h * .54) });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t
  }
  const NOMS = {
    ville: ['BOULANGERIE', 'PIZZA', 'JOUETS', 'GLACES', 'LIVRES', 'FLEURS', 'COIFFEUR', 'CRÊPES'],
    magasin: ['FRUITS', 'YAOURTS', 'CÉRÉALES', 'JOUETS', 'PAIN CHAUD', 'BONBONS', 'POISSONS', 'PROMO !'],
    nuit: ['BEIGNETS', 'THÉ', 'ÉPICES', 'TAPIS', 'LAMPES', 'BROCHETTES', 'DATTES', 'BALLONS']
  };
  function construire(i) {
    const C = CIRCUITS[i], T = trace(C), s = T.s, W = C.half, scene = new THREE.Scene(); seed = 11 + i * 97;
    scene.background = new THREE.Color(C.ciel); scene.fog = new THREE.Fog(C.ciel, C.brume * .4, C.brume);
    scene.add(new THREE.HemisphereLight('#ffffff', i === 2 ? '#7a5fd0' : '#b8a888', .72 * C.lum)); const so = new THREE.DirectionalLight(i === 2 ? '#ffdcae' : '#fff4da', .55 * C.lum); so.position.set(40, 90, 25); scene.add(so);
    const sol = new Pate(), dec = new Pate(), lum = new Pate();
    /* sol */
    const cx = 85, cz = 30, S = 420; sol.quad([cx - S, -.12, cz - S], [cx - S, -.12, cz + S], [cx + S, -.12, cz + S], [cx + S, -.12, cz - S], C.sol);
    if (i === 1) for (let a = -9; a < 24; a++) for (let b = -10; b < 17; b++) if ((a + b) & 1) sol.quad([a * 12, -.08, b * 12], [a * 12, -.08, b * 12 + 12], [a * 12 + 12, -.08, b * 12 + 12], [a * 12 + 12, -.08, b * 12], '#e6d8bd');
    const P = (k, d, y) => { const q = s[((k % N) + N) % N]; return [q.x + q.nx * d, y, q.z + q.nz * d] };
    const bande = (k, a, b, y, col) => sol.quad(P(k, a, y), P(k, b, y), P(k + 1, b, y), P(k + 1, a, y), col);
    const r2 = '#' + new THREE.Color(C.route).offsetHSL(0, 0, .025).getHexString();
    for (let k = 0; k < N; k++) {
      bande(k, -W - 3.4, W + 3.4, -.05, C.bord); bande(k, -W, W, 0, (k >> 2) & 1 ? C.route : r2);
      bande(k, -W, -W + .8, .03, (k >> 1) & 1 ? C.l1 : C.l2); bande(k, W - .8, W, .03, (k >> 1) & 1 ? C.l1 : C.l2);
      if (k % 6 < 3) bande(k, -.18, .18, .02, i === 1 ? '#ffffff' : '#ffe9a8');
    }
    for (let a = 0; a < 12; a++) for (let b = 0; b < 2; b++) { const w = W * 2 / 12, d = -W + a * w, q = s[0], f = (u, v) => [q.x + q.nx * u + q.tx * v, .05, q.z + q.nz * u + q.tz * v]; sol.quad(f(d, b * 1.4), f(d + w, b * 1.4), f(d + w, b * 1.4 + 1.4), f(d, b * 1.4 + 1.4), (a + b) & 1 ? '#fff' : '#1b2a5c') }
    /* bandes turbo et tremplins */
    const turbos = [.12, .36, .58, .82].map((u, j) => ({ k: Math.round(u * N), d: [-3, 3, 0, -2.5][j] })), sauts = [.27, .7].map(u => ({ k: Math.round(u * N) }));
    for (const t of turbos) for (let j = 0; j < 5; j++) { bande(t.k + j, t.d - 2.2, t.d + 2.2, .05, '#ff4f8b'); const a = P(t.k + j, t.d - 1.8, .08), b = P(t.k + j, t.d + 1.8, .08), c = P(t.k + j + .0, t.d, .08), n = P(t.k + j + 1, t.d, .08); sol.quad(a, c, n, a, '#fff27a'); sol.quad(c, b, n, c, '#fff27a') }
    for (const t of sauts) { const L = 3; for (let j = 0; j < L; j++) { const y0 = j / L * 1.5, y1 = (j + 1) / L * 1.5, cc = j & 1 ? '#ffd23f' : '#ff8a1f'; sol.quad(P(t.k + j, -4.5, y0 + .05), P(t.k + j, 4.5, y0 + .05), P(t.k + j + 1, 4.5, y1 + .05), P(t.k + j + 1, -4.5, y1 + .05), cc) } const q = s[t.k + L]; dec.at(q.x, 0, q.z, Math.atan2(q.tx, q.tz)).add('box', '#c9601a', 0, .72, 0, 9, 1.5, .15) }
    /* décor des deux côtés */
    const loin = (x, z, r) => { for (let k = 0; k < N; k += 2) if ((s[k].x - x) ** 2 + (s[k].z - z) ** 2 < (W + 3.4 + r) ** 2) return false; return true };
    const pris = [], libre = (x, z, r) => loin(x, z, r) && pris.every(o => (o[0] - x) ** 2 + (o[1] - z) ** 2 > (o[2] + r) ** 2);
    const pan = { p: [], u: [], x: [] }, nb = NOMS[C.id].length;
    function enseigne(m, x, y, z, w, h, n) { const v = (1 - (n + 1) / nb), v2 = 1 - n / nb; for (const [a, b, uu, vv] of [[-1, -1, 0, v], [1, -1, 1, v], [1, 1, 1, v2], [-1, -1, 0, v], [1, 1, 1, v2], [-1, 1, 0, v2]]) { const q = new V(x + a * w / 2, y + b * h / 2, z).applyMatrix4(m); pan.p.push(q.x, q.y, q.z); pan.u.push(uu, vv) } }
    const arbre = (x, z, h) => { dec.at(x, 0, z).add('cyl', '#8a5a36', 0, h * .25, 0, .7, h * .5, .7).add('ball', '#3f9e47', 0, h * .7, 0, h * .7, h * .7, h * .7).add('ball', '#56b856', h * .15, h * .9, h * .1, h * .45, h * .45, h * .45) };
    let ns = 0;
    for (let k = 0; k < N; k += 2) for (const c of [-1, 1]) {
      const q = s[k], r = i === 1 ? 5.5 : 7, D = W + 4.6 + r, x = q.x + q.nx * c * D, z = q.z + q.nz * c * D; if (!libre(x, z, r - .8)) continue; pris.push([x, z, r - .6]);
      const ry = Math.atan2(-c * q.nx, -c * q.nz); dec.at(x, 0, z, ry); lum.at(x, 0, z, ry); const m = dec.base, n = ns++ % nb;
      if (i === 0) {
        const h = 9 + rand() * 20, col = pick(['#ffb86b', '#ff8f7a', '#7ec8f2', '#f7d560', '#b99af0', '#8fdc9c', '#f5a6c8']), w = 11.5;
        dec.add('box', col, 0, h / 2, -1, w, h, 9.5).add('box', '#fff7e6', 0, 2, 3.8, w - 1.4, 3.4, .4); enseigne(m, 0, 4.9, 4.4, w - .6, 1.9, n); dec.add('box', '#1b2a5c', 0, 4.9, 4.05, w, 2.2, .5);
        for (let a = 0; a < 6; a++)dec.add('box', a & 1 ? '#ffffff' : '#ee3b3b', -w / 2 + .95 + a * 1.92, 3.55, 5, 1.92, .22, 2, 0, .35);
        for (let f = 8; f < h - 1.5; f += 3.4) for (let a = -1; a < 2; a++)dec.add('box', rand() < .3 ? '#fff0a8' : '#dff3ff', a * 3.4, f, 3.8, 1.8, 2, .2);
        if (rand() < .45) dec.add('roof', '#d9573f', 0, h + 1.8, -1, w + 1, 3.6, 10.5); else dec.add('box', '#ffffff', 0, h + .3, -1, w + .6, .7, 10)
      } else if (i === 1) {
        const cs = pick([['#ff5b4a', '#ffd23f'], ['#2f7bea', '#7de8e0'], ['#4cb944', '#fff27a'], ['#9a4fd6', '#ff9ecb'], ['#ff8a1f', '#fff']]);
        if (ns % 5 === 0) { dec.add('box', '#a9713f', 0, 1, 0, 8.5, 2, 7); const f = pick(['#ee3b3b', '#ff9b21', '#7ac943', '#ffe04a']); for (let a = 0; a < 4; a++)for (let b = 0; b < 3; b++)dec.add('ball', f, -2.9 + a * 1.95, 2.6, -1.9 + b * 1.95, 2.1, 2.1, 2.1); for (let a = 0; a < 3; a++)for (let b = 0; b < 2; b++)dec.add('ball', f, -1.95 + a * 1.95, 4, -.95 + b * 1.95, 2.1, 2.1, 2.1); dec.add('cyl', '#dfe3ee', 0, 6, -3.4, .3, 8, .3) }
        else { dec.add('box', '#e9edf4', 0, 4.6, -1.6, 9.6, 9.2, 1); for (let e = 0; e < 3; e++) { dec.add('box', '#b9c2d3', 0, .5 + e * 2.8, 0, 9.6, .3, 3.6); for (let a = 0; a < 5; a++) { const cc = cs[(a + e) & 1], X = -3.8 + a * 1.9; if (e === 1) dec.add('cyl', cc, X, 1.75 + e * 2.8, .5, 1.5, 2.1, 1.5).add('cyl', '#fff', X, 1.75 + e * 2.8, .5, 1.56, .7, 1.56); else dec.add('box', cc, X, 1.75 + e * 2.8, .4, 1.6, 2.1, 1.6).add('box', '#fff', X, 1.9 + e * 2.8, 1.22, .9, .8, .06) } } }
        dec.add('box', '#c42f22', 0, 10.4, -.2, 9.4, 2.4, .3); enseigne(m, 0, 10.4, .02, 9, 2.1, n)
      } else {
        const a1 = pick(['#ff6fae', '#4fe0d2', '#ffcf5c', '#ff7a3d', '#9fdc5c']); for (const [a, b] of [[-4.8, 3.4], [4.8, 3.4], [-4.8, -3.4], [4.8, -3.4]]) dec.add('cyl', '#8a5a36', a, 3, b, .35, 6, .35);
        dec.add('box', '#7c4a2c', 0, 1, 2.2, 9.6, 2, 2.2).add('box', '#4b2f6f', 0, 3, -3.2, 9.6, 6, .3); for (let a = 0; a < 6; a++)dec.add('box', a & 1 ? '#fff6e0' : a1, -4.4 + a * 1.76, 6.7, 0, 1.76, .25, 9, 0, .16); enseigne(m, 0, 5.1, 4.2, 8, 1.6, n);
        for (let a = 0; a < 5; a++)dec.add(rand() < .5 ? 'ball' : 'cone', pick(['#ffcf5c', '#ee3b3b', '#ff9b21', '#7ac943', '#c48cf0']), -3.6 + a * 1.8, 2.6, 2.2, 1.4, 1.4, 1.4); lum.add('ball', '#fff0a0', -3, 4, 1, .9, 1.1, .9).add('ball', '#ffd28a', 3, 4, 1, .9, 1.1, .9)
      }
    }
    dec.base = lum.base = null;
    for (let k = 5; k < N; k += i === 1 ? 26 : 13) { /* bord de route */
      const c = (k / 13 & 1) ? 1 : -1, q = s[k], x = q.x + q.nx * c * (W + 2.6), z = q.z + q.nz * c * (W + 2.6);
      if (i === 0) { if (k % 3) arbre(q.x + q.nx * c * (W + 4.3), q.z + q.nz * c * (W + 4.3), 4.3); else { dec.at(x, 0, z).add('cyl', '#3c4a78', 0, 3.4, 0, .3, 6.8, .3).add('ball', '#fff3b8', 0, 7, 0, 1.2, 1.2, 1.2) } }
      if (i === 1) dec.at(x, 0, z, rand() * 3).add('cone', '#ff8a1f', 0, .9, 0, 1.3, 1.9, 1.3).add('box', '#ff8a1f', 0, .1, 0, 1.6, .2, 1.6).add('cyl', '#fff', 0, .85, 0, .85, .35, .85);
      if (i === 2 && k > 12 && k < N - 14) { dec.at(x, 0, z).add('cyl', '#2b1f5c', 0, 3.6, 0, .28, 7.2, .28); for (let j = 1; j < 9; j++) { const t = j / 9, a = -c * t * (W * 2 + 5.2); lum.at(0, 0, 0).add('ball', ['#ff6fae', '#4fe0d2', '#ffcf5c', '#9fdc5c'][j & 3], x + q.nx * a, 7.2 - Math.sin(t * PI) * 1.4, z + q.nz * a, .65, .8, .65) } dec.at(x + q.nx * -c * (W * 2 + 5.2), 0, z + q.nz * -c * (W * 2 + 5.2)).add('cyl', '#2b1f5c', 0, 3.6, 0, .28, 7.2, .28) }
    }
    if (i === 0) for (let j = 0; j < 90; j++) { const x = -90 + rand() * 370, z = -170 + rand() * 390; if (libre(x, z, 3)) arbre(x, z, 5 + rand() * 4) }
    if (i === 0) { lum.base = null; for (let j = 0; j < 16; j++) { const a = j / 16 * 6.28, R = 175, x = 85 + Math.cos(a) * R, z = 30 + Math.sin(a) * R; for (let b = 0; b < 3; b++)lum.add('ball', '#ffffff', x + b * 9 - 9, 62 + (j * 7) % 22 + (b & 1) * 3, z, 15, 9, 12) } }
    if (i === 2) { lum.base = null; lum.add('round', '#fff3c4', 10, 92, 190, 26, 26, 26); for (let j = 0; j < 90; j++) { const a = rand() * 6.28, h = 35 + rand() * 95; lum.add('box', '#fff', 85 + Math.cos(a) * 190, h, 30 + Math.sin(a) * 190, .9, .9, .9) } }
    /* arche de départ */
    const q0 = s[0]; dec.at(q0.x, 0, q0.z, Math.atan2(q0.tx, q0.tz)); for (const c of [-1, 1]) for (let j = 0; j < 5; j++)dec.add('cyl', j & 1 ? '#fff' : '#ee3b3b', c * (W + 1.6), 1 + j * 2, 0, 1.5, 2, 1.5); dec.add('box', '#1b2a5c', 0, 10.6, 0, W * 2 + 5, 3, 1); for (let j = 0; j < 9; j++)dec.add('ball', ['#ffd23f', '#ff6fae', '#7de8e0'][j % 3], -W - 1 + j * (W * 2 + 2) / 8, 12.6, 0, 1.3, 1.5, 1.3);
    const nom = atlas(['ZIGO-BOLIDES'], ['#1b2a5c']); nom.repeat.set(1, .2); nom.offset.y = .37; const pn = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 + 3, 2.7), new THREE.MeshBasicMaterial({ map: nom })); pn.position.set(q0.x - q0.tx * .56, 10.6, q0.z - q0.tz * .56); pn.rotation.y = Math.atan2(-q0.tx, -q0.tz); scene.add(pn);

    /* décor coupé en carrés de 60 m : seuls ceux qu'on voit sont dessinés */
    const ms = sol.mesh(PLAT), zones = {}, morceaux = []; scene.add(ms);
    for (let a = 0; a < dec.p.length; a += 9) { const c = Math.floor(dec.p[a] / 60) + ',' + Math.floor(dec.p[a + 2] / 60), o = zones[c] = zones[c] || new Pate(); for (let b = 0; b < 9; b++) { o.p.push(dec.p[a + b]); o.n.push(dec.n[a + b]); o.c.push(dec.c[a + b]) } }
    for (const c in zones) { const m = zones[c].mesh(MAT); m.geometry.computeBoundingSphere(); m.matrixAutoUpdate = false; morceaux.push(m); scene.add(m) }
     if (lum.p.length) { const l = lum.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); l.frustumCulled = false; scene.add(l) }
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pan.p, 3)); eg.setAttribute('uv', new THREE.Float32BufferAttribute(pan.u, 2)); scene.add(new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ map: atlas(NOMS[C.id], ['#e8453c', '#2f7bea', '#2f9e5b', '#c2408f', '#7a4fd0', '#d9660f']) })));
    return { ...C, ...T, half: W, scene, turbos, sauts, morceaux }
  }

  /* ---------- objets sur la piste ---------- */
  const forme = f => { const p = new Pate(); f(p); return p.mesh(MAT) };
  const OBJ = {
    cagette: () => forme(p => { for (const y of [.35, 1, 1.65]) for (const s of [-1, 1]) p.add('box', '#d99a52', s * .95, y, 0, .14, .45, 2).add('box', '#c4833d', 0, y, s * .95, 2, .45, .14); for (const a of [-1, 1]) for (const b of [-1, 1]) p.add('box', '#8a5630', a * .95, 1, b * .95, .26, 2.1, .26); p.add('ball', '#ff4f8b', 0, 1.5, 0, 1.5, 1.5, 1.5).add('box', '#fff27a', 0, 1.5, 0, .3, 1.56, 1.56) }),
    fraise: () => forme(p => p.add('cone', '#f0303f', 0, .9, 0, 1.25, 1.5, 1.25, 0, PI).add('ball', '#f0303f', 0, 1.5, 0, 1.22, .7, 1.22).add('cone', '#3da845', 0, 1.95, 0, 1.1, .4, 1.1).add('ball', '#ffe58a', .3, 1.2, .38, .14, .18, .14).add('ball', '#ffe58a', -.32, 1.3, .38, .14, .18, .14).add('ball', '#ffe58a', 0, .8, .4, .14, .18, .14)),
    savon: () => forme(p => { p.add('cyl', '#8fe3ff', 0, .06, 0, 4, .1, 4).add('box', '#ff9ecb', 0, .4, 0, 1.3, .6, .9, .4); for (let i = 0; i < 7; i++)p.add('ball', '#fff', Math.cos(i * .9) * 1.4, .35, Math.sin(i * .9) * 1.4, .7, .7, .7) }),
    chariot: () => forme(p => { p.add('box', '#c3cbd9', 0, 1.7, 0, 2, .15, 2.8); for (const s of [-1, 1]) p.add('box', '#dfe5ef', s, 2.4, 0, .12, 1.3, 2.8).add('box', '#dfe5ef', 0, 2.4, s * 1.4, 2, 1.3, .12); p.add('box', '#ee3b3b', 0, 3.2, -1.7, 2.2, .22, .22); for (const a of [-1, 1]) for (const b of [-1, 1]) p.add('cyl', '#7d8798', a * .8, .9, b * 1.1, .14, 1.6, .14).add('ball', ROUE, a * .8, .25, b * 1.1, .5, .5, .5); p.add('ball', '#ffb03a', -.4, 2.6, .5, 1.1, 1.1, 1.1).add('ball', '#4cb944', .4, 2.6, -.3, 1.2, 1.2, 1.2).add('box', '#d99a52', .1, 3.1, .3, .4, 2, .4, .3, .5) }),
    ballon: () => forme(p => { p.add('round', '#ffffff', 0, 1.7, 0, 3.4, 3.4, 3.4).add('round', '#ff5b4a', 0, 1.7, 0, 3.5, 3.3, 1.2).add('round', '#2f7bea', 0, 1.7, 0, 1.2, 3.5, 3.3) }),
    tajine: () => forme(p => p.add('cyl', '#c9601a', 0, .7, 0, 3.4, 1, 3.4).add('cone', '#e07a2e', 0, 2.5, 0, 3, 2.9, 3).add('ball', '#ffcf5c', 0, 4, 0, .7, .7, .7).add('cyl', '#4fe0d2', 0, 1.25, 0, 3.45, .2, 3.45))
  };
  return { PILOTES, CIRCUITS, bolide, construire, trace, OBJ }
})();
