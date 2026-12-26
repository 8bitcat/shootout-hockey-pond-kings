// Världen: ritaren, ljuset, byn runt dammen, kameran, publiken, snön och flisorna.
import { T, bygg, Bygge, tona, blanda, YTA, LYSER, ISYTA, lampa, slang, slumpa, slump, FARG, glodbild } from './form.js';
import { HUS, PLATSER, sarg, isen, malbur, stallning, fonster, snotak } from './hus.js';
import { fjallvarld } from './fjallet.js';
import { bybogeo, SORTER, publikMat, rorPublik } from './figur.js';
import { IS, FJALL } from './balans.js';

export const V = { r: null, scen: new T.Scene(), kam: new T.PerspectiveCamera(46, 0.5, 0.5, 260), sol: null, tid: 0, jubel: 0, oj: 0, vag: 0, tand: 0, skak: 0, hus: {}, lampor: [], delar: new T.Group() };
const ny = (x, y, z) => new T.Vector3(x, y, z);

export function starta(duk) {
  const r = V.r = new T.WebGLRenderer({ canvas: duk, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const S = V.scen; S.fog = new T.Fog('#e9b9a0', 85, 215); S.add(V.himljus = new T.HemisphereLight('#d8e6ff', '#8f8ab4', 1.7)); S.add(V.by = new T.Group());
  // motljuset från kvällshimlen: en rosa kant på figurerna och blänk i isen
  const kant = new T.DirectionalLight('#ffb49a', 0.75); kant.position.set(9, 12, -34); S.add(kant, kant.target); V.kant = kant;
  const sol = V.sol = new T.DirectionalLight('#ffd3a0', 2.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; Object.assign(sol.shadow.camera, { near: 1, far: 110 }); S.add(sol, sol.target); skugga(0, 0, 30);
  himlen(); byn(); snon(); flisorna(); S.add(V.delar); V.malbur = [1, -1].map((e) => { const m = malbur(); m.position.z = e * IS.mal; if (e > 0) m.rotation.y = Math.PI; S.add(m); return m; }); matta();
}
export function matta() { const b = innerWidth, h = innerHeight; V.r.setSize(b, h, false); V.kam.aspect = b / h; V.kam.updateProjectionMatrix(); }
export function skugga(x, z, s) { const c = V.sol.shadow.camera; V.sol.target.position.set(x, 0, z); V.sol.position.set(x - 24, 32, z + 20); if (V.sks !== s) { V.sks = s; c.left = c.bottom = -s; c.right = c.top = s; c.updateProjectionMatrix(); } }

// ---------- himlen, bergen, granarna och de röda stugorna ----------
function himlen() {
  slumpa(3); const q = new T.SphereGeometry(210, 18, 14).toNonIndexed(), a = q.attributes.position, c = [], TON = [[0, '#ffd3a0'], [0.1, '#f8b796'], [0.22, '#d993a0'], [0.4, '#8f7ba6'], [0.62, '#4b639a'], [1, '#2f4678']].map(([u, f]) => [u, new T.Color(f)]), k = new T.Color();
  for (let i = 0; i < a.count; i += 3) { const y = Math.max(0, Math.min(1, (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 630 + (slump() - 0.5) * 0.025)); let j = 0; while (j < TON.length - 2 && y > TON[j + 1][0]) j++; k.copy(TON[j][1]).lerp(TON[j + 1][1], (y - TON[j][0]) / (TON[j + 1][0] - TON[j][0])); for (let n = 0; n < 3; n++) c.push(k.r, k.g, k.b); }
  q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const M = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false }), m = new T.Mesh(q, M); m.position.y = -6; V.by.add(m);
  const p = []; for (let i = 0; i < 90; i++) { const u = slump() * 6.3, y = 0.42 + slump() * 0.5, h = Math.sqrt(1 - y * y); p.push(Math.cos(u) * h * 190, y * 190, Math.sin(u) * h * 190); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); V.by.add(new T.Points(sg, new T.PointsMaterial({ color: '#fff3dc', size: 1.7, map: glodbild(), transparent: true, depthWrite: false, fog: false })));
  // solen strax ovanför bergen och flata moln som lyser underifrån
  const sol = lampa('#ffdf9e', 95, 0.85); sol.material.fog = false; sol.position.set(46, 40, -176); V.by.add(sol);
  const moln = bygg((b) => { for (let i = 0; i < 9; i++) { const u = -2.75 + i * 0.29 + slump() * 0.12, R = 176, h = 52 + slump() * 30, s = 8 + slump() * 7; b.vid(Math.cos(u) * R, h, Math.sin(u) * R, -u - Math.PI / 2, (w) => { for (let j = 0; j < 4; j++) w.rund(s * (1.7 - j * 0.32), s * 0.24, s * 0.5, s * 0.1, j % 2 ? '#f6c3b4' : '#ffd9bf', (j % 2 ? 1 : -1) * j * s * 0.3, j * s * 0.13, 0); }); } }).modell(false, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); V.by.add(moln);
}
const hojd = (x, z) => { const d = Math.max(Math.abs(x) - 22, Math.abs(z + 2) - 33, 0); return d <= 0 ? 0 : Math.min(9, d * d * 0.012 + d * 0.05) * (0.75 + 0.35 * Math.sin(x * 0.13 + z * 0.09)); };
const STUGOR = [[-17, -38, 0.3], [-7, -44, 0.05], [6, -52, -0.1], [15, -45, -0.25], [24, -36, -0.5], [-27, -31, 0.7], [-14, -53, 0.2], [-4, -58, 0], [20, -57, -0.2], [32, -22, -1], [-33, -16, 1.1]], STUGFARG = ['falu', 'falu', 'senap', 'falu', 'gran', 'falu', 'himmel', 'falu', 'falu', 'falu', 'senap'];
// ett berg: spetsig kärna med åsar, blå skuggsidor och snö ned till en ojämn kant
function berg(b, x, z, r, h, v, f) {
  const n = 9, R = [], S = [], A = []; for (let i = 0; i < n; i++) { const a = v + i / n * 6.283, q = r * (i % 2 ? 0.86 : 1.12) * (0.92 + slump() * 0.16); R.push([x + Math.cos(a) * q, -6, z + Math.sin(a) * q]); const u = 0.52 + (i % 2 ? 0.14 : 0) + slump() * 0.08; S.push([x + Math.cos(a) * q * (1 - u), -6 + h * u, z + Math.sin(a) * q * (1 - u)]); }
  const T0 = [x, h - 6, z]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; A.push([S[i], S[j], T0]); b.ytor([[R[i], R[j], S[j], S[i]]], slump() < 0.5 ? f : tona(f, -0.035), 0, 0, 0, 0, 0, 0, 0.03, [x, -40, z]); } b.ytor(A, '#f3f6fa', 0, 0, 0, 0, 0, 0, 0.05, [x, -40, z]);
}
function byn() {
  slumpa(11); const S = V.scen, g = new T.PlaneGeometry(240, 240, 46, 46); g.rotateX(-Math.PI / 2); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { let x = a.getX(i), z = a.getZ(i); const ute = Math.abs(x) > 24 || Math.abs(z) > 34; if (ute) { x += (slump() - 0.5) * 3.2; z += (slump() - 0.5) * 3.2; } a.setXYZ(i, x, hojd(x, z) - 0.06 + (ute ? slump() * 0.35 : 0), z); } S.add(new Bygge(true).lagg(g, 'snon', 0, 0, 0, 0, 0, 0, 0.04).modell(false));
  // dammen runt rinken: en mörkare strandkant och ljusare is innanför
  const ring = (rx, rz, y, f, sr) => { slumpa(sr); const n = 26, pk = Array.from({ length: n }, (_, i) => { const u = i / n * 6.283, k = 0.94 + slump() * 0.1; return [Math.cos(u) * rx * k, y, Math.sin(u) * rz * k]; }), b = new Bygge(true); for (let i = 0; i < n; i++) { const p = pk[i], q = pk[(i + 1) % n], m = [p[0] * 0.6, y, p[2] * 0.6], o = [q[0] * 0.6, y, q[2] * 0.6]; b.ytor([[p, q, o], [p, o, m], [m, o, [0, y, 0]]], f, 0, 0, 0, 0, 0, 0, 0.05, [0, -9, 0]); } S.add(b.modell(false)); };
  ring(21, 32.2, -0.045, '#dbe8f0', 5); ring(20, 31, -0.03, '#8fbdd4', 6);
  slumpa(23); S.add(bygg((b) => { for (let i = 0; i < 15; i++) { const u = -Math.PI * (0.02 + i / 14 * 0.96), R = 120 + slump() * 34; berg(b, Math.cos(u) * R, Math.sin(u) * R, 25 + slump() * 14, 30 + slump() * 30, slump() * 3, i % 2 ? '#6f7fa8' : '#8089b0'); } }).modell(false));
  // granarna: två sorter med taggiga grenvarv och snö på varje varv
  const varv = (b, r, y, h, f, n, v) => { const P = [], B = []; for (let i = 0; i < n * 2; i++) { const u = v + i / n * Math.PI, k = i % 2 ? r * 0.72 : r; P.push([Math.cos(u) * k, y - (i % 2 ? 0 : h * 0.16), Math.sin(u) * k]); } P.forEach((p, i) => B.push([p, P[(i + 1) % P.length], [0, y + h, 0]])); b.ytor(B, f, 0, 0, 0, 0, 0, 0, 0.09, [0, y - 9, 0]); b.ytor([P], tona(f, -0.12), 0, 0, 0, 0, 0, 0, 0, [0, y + 9, 0]); const s = P.map((p) => [p[0] * 0.66, y + h * 0.3 - (p[1] < y - 0.01 ? 0.07 : -0.05), p[2] * 0.66]); b.ytor(s.map((p, i) => [p, s[(i + 1) % s.length], [0, y + h * 1.06, 0]]), 'snon', 0, 0, 0, 0, 0, 0, 0.04, [0, y - 9, 0]); };
  const GEO = [0, 1].map((k) => bygg((b) => { b.fot(2.4, 0.3); b.svarv([[0.34, 0], [0.2, 1.4]], 6, 'trad'); const m = k ? 5 : 4; for (let i = 0; i < m; i++) varv(b, (k ? 1.55 : 2.05) * (1 - i / (m + 0.7)), 1.05 + i * (k ? 1.12 : 1.05), k ? 1.75 : 1.8, i % 2 ? '#3f7d5c' : k ? '#2f6a50' : 'gran', 6, i * 0.7); b.kula(0.13, 'snon', 0, (k ? 1.05 + 4 * 1.12 : 1.05 + 3 * 1.05) + 1.85, 0, 1, 1.2, 1, 0); }).geo()), plats = [];
  for (let i = 0; i < 900 && plats.length < 190; i++) { const x = (slump() - 0.5) * 150, z = 34 - slump() * 125; if (Math.abs(x) < 25 && z > -36 || Math.abs(x) < 13 && z > -62) continue; if (z < -34 && z > -58 && Math.abs(x) < 24 && slump() < 0.86) continue; if (z > 0 && Math.abs(x) < 27) continue; if (STUGOR.some((s) => Math.hypot(s[0] - x, s[1] - z) < 5.5)) continue; plats.push([x, z]); }
  const M = new T.Matrix4(); GEO.forEach((geo, k) => { const l = plats.filter((_, i) => i % 5 < 3 === !k), im = new T.InstancedMesh(geo, YTA, l.length); l.forEach(([x, z], i) => { const s = 0.85 + slump() * 0.85; M.makeRotationY(slump() * 6).scale(ny(s, s * (0.92 + slump() * 0.3), s)).setPosition(x, hojd(x, z) - 0.2, z); im.setMatrixAt(i, M); }); im.frustumCulled = false; V.by.add(im); });
  const ljus = new Bygge();
  V.by.add(bygg((b) => {
    STUGOR.forEach(([x, z, r], i) => {
      const w = 5 + (i * 7 % 3) * 0.7, h = 3 + (i % 2) * 0.8, y = hojd(x, z) - 0.2, F = STUGFARG[i], L = tona(F, 0.035), lucka = F === 'gran' ? 'senap' : F === 'falu' ? 'gran' : 'falu', rutor = (l, q) => { for (const s of [-1, 1]) fonster(l, q, s * w * 0.29, 1.75, 2.54, 0.9, 1, 0, { lucka: i % 3 ? 0 : lucka, stjarna: i % 2 }); fonster(l, q, 0, h + 0.75, 2.6, 0.75, 0.75, 0, { stjarna: 1 }); fonster(l, q, -w / 2 - 0.03, 1.75, 0, 0.9, 1, -Math.PI / 2); };
      b.vid(x, y, z, r, (q) => {
        q.rund(w + 0.2, 0.7, 5.2, 0.06, 'sten', 0, 0.1, 0); q.lada(w, h, 5, F, 0, h / 2 + 0.2, 0, 0, 0, 0, 0.02); for (let k = 1; k < w * 1.6; k++) q.lada(0.08, h, 0.04, L, -w / 2 + k / 1.6, h / 2 + 0.2, 2.5, 0, 0, 0, 0.04); for (const s of [-1, 1]) for (const e of [-1, 1]) q.rund(0.28, h, 0.28, 0.04, 'gradde', s * w / 2, h / 2 + 0.2, e * 2.5);
        snotak(q, w + 1, 2.4, 5.7, h + 0.1, F, { tapp: i < 5 }); q.rund(0.75, 2, 0.75, 0.05, '#a5604a', w * 0.25, h + 1.9, -0.8); q.rund(0.92, 0.24, 0.92, 0.08, 'snon', w * 0.25, h + 2.95, -0.8); q.rund(1.2, 2.15, 0.1, 0.03, 'gradde', 0, 1.2, 2.52); q.rund(0.92, 1.95, 0.12, 0.03, lucka, 0, 1.12, 2.55); q.rund(1.5, 0.24, 0.9, 0.05, 'plank', 0, 0.12, 3.0); if (i % 2) q.lagg(new T.TorusGeometry(0.22, 0.08, 5, 8), 'gran', 0, 1.55, 2.64); rutor(null, q);
      }); ljus.vid(x, y, z, r, (q) => rutor(q, null));
    });
    // kyrkan
    b.vid(-3, hojd(-3, -66), -66, 0, (q) => { q.rund(6, 6, 10, 0.05, 'vit', 0, 3, -3); snotak(q, 6.8, 3.6, 10.4, 6, 'gradde', { tapp: 0 }); q.rund(4.2, 11, 4.2, 0.06, 'vit', 0, 5.5, 3); q.rund(4.6, 0.4, 4.6, 0.08, 'sten', 0, 10.9, 3); q.kon(3.3, 8.4, 4, '#56688c', 0, 15.2, 3, 0, Math.PI / 4, 0, 0.09); q.kon(1.5, 3.9, 4, 'snon', 0, 17.7, 3, 0, Math.PI / 4, 0, 0.04); q.rund(0.16, 1.5, 0.16, 0.02, 'senap', 0, 20, 3); q.rund(0.8, 0.16, 0.16, 0.02, 'senap', 0, 20.1, 3); q.svarv([[1.05, 0], [1.05, 0.12]], 12, 'natt', 0, 9, 5.08, Math.PI / 2); q.svarv([[0.88, 0], [0.88, 0.15]], 12, 'vit', 0, 9, 5.08, Math.PI / 2); q.lada(0.1, 0.65, 0.05, 'natt', 0, 9.25, 5.27); q.lada(0.45, 0.1, 0.05, 'natt', 0.18, 9, 5.27); q.rund(1.9, 3.1, 0.14, 0.04, 'trad', 0, 1.5, 5.1); });
    smatt(b);
  }).modell(false)); ljus.vid(-3, hojd(-3, -66), -66, 0, (q) => { q.lada(0.9, 2.4, 0.06, 'gula', 0, 5.4, 5.12); }); V.by.add(ljus.modell(false, LYSER));
  V.rok = STUGOR.slice(0, 6).map(([x, z], i) => { const s = lampa('#f6e4da', 3, 0.2); s.material.blending = T.NormalBlending; s.userData = { x: x + 1, z: z - 0.8, y: hojd(x, z) + 6.4, f: i * 0.37 }; V.by.add(s); return s; });
}
// det lilla runt dammen: snögubbar, staket, sparkar, paket, stenar och en upptrampad stig
function smatt(b) {
  const gubbe = (x, z, r, f) => b.vid(x, 0, z, r, (q) => { q.kula(0.85, 'snon', 0, 0.6, 0); q.kula(0.6, 'snon', 0, 1.6, 0); q.kula(0.42, 'snon', 0, 2.35, 0); q.kon(0.09, 0.5, 6, '#f08a3c', 0, 2.35, 0.55, Math.PI / 2); for (const s of [-1, 1]) { q.kula(0.06, 'mork', s * 0.15, 2.48, 0.36, 1, 1, 1, 0); q.mellan([s * 0.5, 1.7, 0], [s * 1.25, 2.2, 0.1], 0.045, 'trad', 5); q.mellan([s * 1.05, 2.06, 0.07], [s * 1.2, 1.9, 0.1], 0.03, 'trad', 4); } for (const y of [1.4, 1.65, 1.9]) q.kula(0.06, 'mork', 0, y, 0.6 - (y - 1.4) * 0.12, 1, 1, 1, 0); q.svarv([[0.4, 1.94], [0.44, 2.06], [0.36, 2.14]], 9, f); q.rund(0.16, 0.6, 0.08, 0.02, f, 0.2, 1.72, 0.55, 0.1); q.svarv([[0.5, 2.68], [0.5, 2.74]], 9, 'kol'); q.svarv([[0.31, 2.74], [0.34, 3.2]], 9, 'kol'); q.svarv([[0.33, 2.76], [0.33, 2.88]], 9, f); });
  gubbe(-17.5, 3, 0.9, 'tegel'); gubbe(16.8, -17.5, -0.5, 'gran');
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const x = s * 20.6 + Math.sin(i * 1.3) * 0.3, z = -24 + i * 3.4; if (s < 0 && i > 8) continue; b.rund(0.2, 1.15, 0.2, 0.04, 'trad', x, 0.5, z); b.rund(0.28, 0.14, 0.28, 0.05, 'snon', x, 1.13, z); if (i < 10) for (const y of [0.45, 0.85]) b.mellan([x, y, z], [s * 20.6 + Math.sin((i + 1) * 1.3) * 0.3, y, z + 3.4], 0.055, 'plank', 4); }
  const spark = (x, z, r, f) => b.vid(x, 0, z, r, (q) => { for (const s of [-1, 1]) { q.mellan([s * 0.3, 0.06, -1.2], [s * 0.3, 0.06, 1.1], 0.035, 'stal', 4); q.mellan([s * 0.3, 0.06, 0.1], [s * 0.3, 1.2, -0.15], 0.045, f, 5); } q.rund(0.72, 0.08, 0.5, 0.02, 'plank', 0, 0.55, 0.3); q.mellan([-0.42, 1.2, -0.15], [0.42, 1.2, -0.15], 0.05, f, 5); }); spark(14.6, -21.8, 0.7, 'tegel'); spark(15.8, -21.2, 0.5, 'himmel'); spark(-15.6, 13.5, -0.4, 'gran');
  for (const [x, z, s] of [[-19, -14, 1.1], [18.8, 9, 0.9], [-18.2, 20, 1.3], [18.6, 22.5, 1.2], [18.9, -6, 0.7], [-19.6, -5.4, 0.8]]) { b.kula(0.9 * s, 'sten', x, 0.2 * s, z, 1.2, 0.8, 1, 1, 0.1); b.kula(0.72 * s, 'snon', x, 0.55 * s, z, 1.15, 0.5, 1, 1, 0.03); }
  for (let i = 0; i < 26; i++) { const u = i / 25, x = -9 + Math.sin(u * 5) * 2.4, z = -33 - u * 24; b.vid(x, hojd(x, z) + 0.03, z, u * 3, (q) => q.svarv([[0.7 + (i % 3) * 0.15, 0], [0.6, 0.03]], 7, blanda('snob', '#9fb7cd', 0.45))); }
  for (const [x, z, h] of [[-13.5, -34, 4.6], [1.6, -40.5, 4.6], [13, -38.5, 4.6]]) { const y = hojd(x, z); b.svarv([[0.26, 0], [0.12, 0.4], [0.08, h]], 6, 'kol', x, y, z); b.svarv([[0.1, h], [0.32, h + 0.5]], 6, 'gula', x, y, z); b.svarv([[0.42, h + 0.5], [0.05, h + 0.85]], 6, 'snon', x, y, z); }
}

// ---------- två rinkar: dammen i byn och fjällsjön under norrskenet ----------
const LJUS = { damm: { dimma: '#e9b9a0', himmel: ['#d8e6ff', '#8f8ab4', 1.7], sol: ['#ffd3a0', 2.5], kant: ['#ffb49a', 0.75] }, fjall: { dimma: '#4a6496', himmel: ['#93aef0', '#4d5a8c', 1.45], sol: ['#c4d6ff', 1.35], kant: ['#6dffc0', 1.3] } };
export function rinkval(r) {
  if (V.rink === r) return; V.rink = r; if (r === 'fjall' && !V.fjall) V.scen.add(V.fjall = fjallvarld(hojd, berg)); V.by.visible = r !== 'fjall'; if (V.fjall) V.fjall.visible = r === 'fjall'; const L = LJUS[r]; V.scen.fog.color.set(L.dimma); V.himljus.color.set(L.himmel[0]); V.himljus.groundColor.set(L.himmel[1]); V.himljus.intensity = L.himmel[2]; V.sol.color.set(L.sol[0]); V.sol.intensity = L.sol[1]; V.kant.color.set(L.kant[0]); V.kant.intensity = L.kant[1];
}
// det som finns på båda rinkarna. Resten hör till dammen, och fjällsjön har sina egna hus
const BADA = new Set(['bank', 'laktare', 'tavla', 'ljus']);
const harHemma = (k) => (FJALL[k] ? V.rink === 'fjall' : V.rink !== 'fjall' || BADA.has(k)); export { harHemma };

// ---------- rinken byggs om när något blir klart ----------
const VRIDNA = { stuga: 0.2, kiosk: -0.25, garage: -0.15, koja: 0.2, bastu: -0.25, kata: 0.9, lift: -0.12 };
export function visaRinken(har, bygger = []) {
  for (const k in V.hus) slang(V.hus[k]); V.hus = {}; V.lampor.forEach((l) => l.removeFromParent()); V.lampor = [];
  const n = (k) => har[k] || 0, lagg = (k, g, p) => { g.position.set(...p); g.userData.k = k.replace('b_', ''); V.delar.add(g); V.hus[k] = g; }, ljusa = (f, s, o, x, y, z) => { const l = lampa(f, s, o); l.position.set(x, y, z); V.delar.add(l); V.lampor.push(l); };
  lagg('is', isen(n('is')), [0, 0, 0]); lagg('sarg', sarg(n('sarg')), [0, 0, 0]);
  for (const k in HUS) if (n(k) && harHemma(k)) { lagg(k, HUS[k](n(k)), k === 'ljus' || k === 'tak' ? [0, 0, 0] : PLATSER[k]); V.hus[k].rotation.y = VRIDNA[k] || 0; }
  for (const b of bygger) if (PLATSER[b.k] && harHemma(b.k)) lagg('b_' + b.k, stallning(), [PLATSER[b.k][0], 0, PLATSER[b.k][2]]);
  if (V.hus.ljus) for (const p of V.hus.ljus.userData.lampor) { ljusa('#ffcf80', 3.4, 0.75, ...p); ljusa('#ffb860', 8, 0.16, p[0] * 0.9, 0.4, p[2]); }
  if (n('koja') && V.rink === 'fjall') ljusa('#ffbf6a', 5, 0.45, PLATSER.koja[0] + 1, 1.5, PLATSER.koja[2] + 3); if (n('kata') && V.rink === 'fjall') ljusa('#ff9a4a', 6, 0.5, PLATSER.kata[0], 1, PLATSER.kata[2] + 2.6); if (n('stuga') && V.rink !== 'fjall') ljusa('#ffbf6a', 5, 0.4, PLATSER.stuga[0] + 0.8, 1.6, PLATSER.stuga[2] + 3.2); if (n('kiosk') && V.rink !== 'fjall') ljusa('#ffbf6a', 5, 0.4, PLATSER.kiosk[0], 2, PLATSER.kiosk[2] + 1);
  V.laktare = n('laktare'); vitna(V.vit || 0);
}
// resultatet på rinkens tavla, och hur snötäckt isen är (0–1)
export const tavlan = (vi, de) => V.hus.tavla?.userData.satt(vi, de);
export function vitna(u) { V.vit = u; const g = V.hus.is, m = g?.children[0]; if (!m) return; m.material = u ? (V.snois = V.snois || new T.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.22 })) : ISYTA; if (g.userData.strak) g.userData.strak.visible = !u; }
// en ny serie: lamporna släcks och tänds en i taget
function tandLjus(dt) { V.tand += dt; let klart = 0; V.lampor.forEach((l, i) => { const u = l.userData; u.o ??= l.material.opacity; const k = Math.max(0, Math.min(1, (V.tand - 0.5 - i * 0.09) * 6)); l.material.opacity = u.o * k * (1 + (1 - k) * 2); klart += k >= 1; }); if (klart === V.lampor.length) V.tand = 0; }
export const vagen = () => { if (V.vag <= 0) V.vag = 2.6; };
export function studsa(k) { const g = V.hus[k]; if (g) g.userData.stud = 1; }

// ---------- publiken ----------
const TROJA = ['tegel', 'gran', 'senap', 'himmel', 'plommon', 'turkos', 'rosa', 'natt'];
export function fyllPublik(publik, farg = 'tegel') {
  V.folk?.forEach((m) => { m.geometry.dispose(); m.removeFromParent(); }); slumpa(41); const sitt = [], sta = [], w = (s) => (slump() - 0.5) * s;
  if (V.laktare) { const L = 9 + V.laktare * 1.6, R = Math.min(6, 1 + V.laktare); for (let r = 0; r < R; r++) for (let z = -L / 2 + 0.7; z < L / 2 - 0.4; z += 1.02) sitt.push([PLATSER.laktare[0] - r * 1.1 - 0.1, 0.55 + r * 0.62, PLATSER.laktare[2] + z + w(0.25), Math.PI / 2]); }
  for (let r = 0; r < 4; r++) for (let z = -17; z < 18; z += 1.15) for (const s of [-1, 1]) { if (s < 0 && (V.laktare ? z < 10 : z > 2 && z < 10)) continue;  sta.push([s * (11.4 + r * 1.05) + w(0.4), 0, z + w(0.5), -s * Math.PI / 2, r]); }
  for (let x = -5; x < 6; x += 1.2) sta.push([x + w(0.4), 0, -23.4 - slump() * 0.8, 0, 1]);
  const bl = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(slump() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, n = Math.max(12, Math.min(230, Math.round(26 * Math.log2(publik / 55)))); bl(sta).sort((a, b) => a[4] - b[4]); bl(sitt);
  const ks = Math.min(sitt.length, Math.round(n * 0.6)), alla = [...sitt.slice(0, ks), ...sta.slice(0, n - ks)], M = new T.Matrix4(), c = new T.Color();
  V.folk = Array.from({ length: SORTER }, (_, s) => { const l = alla.filter((_, i) => i % SORTER === s), m = new T.InstancedMesh(bybogeo(s), publikMat, l.length); l.forEach(([x, y, z, r], i) => { const k = 0.86 + slump() * 0.22; M.makeRotationY(r + w(0.5)).scale(ny(k, k, k)).setPosition(x, y, z); m.setMatrixAt(i, M); m.setColorAt(i, c.set(FARG[slump() < 0.45 ? farg : TROJA[Math.floor(slump() * 8)]])); }); m.frustumCulled = false; m.castShadow = true; V.scen.add(m); return m; });
}

// ---------- snön som faller och flisorna (is från skären, konfetti) ----------
const FLINGOR = 900;
function snon() {
  const p = new Float32Array(FLINGOR * 3); for (let i = 0; i < FLINGOR; i++) p.set([(slump() - 0.5) * 46, slump() * 26, (slump() - 0.5) * 60], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  V.sno = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.34, map: glodbild(), transparent: true, depthWrite: false, opacity: 0.85 })); V.sno.frustumCulled = false; V.snomangd = 1; V.scen.add(V.sno);
}
const ANTAL = 220, fl = [], F4 = new T.Matrix4(), fq = new T.Quaternion(), fe = new T.Euler(), fp = ny(0, 0, 0), fs = ny(1, 1, 1), fc = new T.Color(); let nastaF = 0;
function flisorna() { V.fl = new T.InstancedMesh(new T.TetrahedronGeometry(1), new T.MeshLambertMaterial({ flatShading: true }), ANTAL); V.fl.frustumCulled = false; for (let i = 0; i < ANTAL; i++) { fl.push({ liv: 0 }); V.fl.setColorAt(i, fc.set('#ffffff')); F4.makeScale(0, 0, 0); V.fl.setMatrixAt(i, F4); } V.scen.add(V.fl); }
// strö ut n flisor. kraft = fart utåt, upp = fart uppåt
export function stro(x, y, z, n, { farger = ['snoe'], kraft = 3, upp = 3, s = 0.12, liv = 0.7, g = 11, vx = 0, vz = 0, bred = 0.2 } = {}) {
  const w = () => (Math.random() - 0.5) * bred;
  for (let i = 0; i < n; i++) { const j = nastaF = (nastaF + 1) % ANTAL, u = Math.random() * 6.3, k = Math.random() * kraft, f = farger[i % farger.length]; fl[j] = { x: x + w(), y, z: z + w(), vx: Math.cos(u) * k + vx, vy: upp * (0.5 + Math.random() * 0.7), vz: Math.sin(u) * k + vz, liv: liv * (0.6 + Math.random() * 0.6), s: s * (0.6 + Math.random() * 0.8), r: Math.random() * 6, g }; V.fl.setColorAt(j, fc.set(FARG[f] || f)); }
  V.fl.instanceColor.needsUpdate = true;
}
export const rensaFlisor = () => fl.forEach((f) => { f.liv = Math.min(f.liv, 0.01); });
export const konfetti = (x, z, farger) => stro(x, 2, z, 90, { farger, kraft: 6, upp: 10, s: 0.17, liv: 2.4, g: 7, bred: 4 });
function rorFlisor(dt) {
  for (let i = 0; i < ANTAL; i++) {
    const f = fl[i]; if (f.liv <= 0) continue; f.liv -= dt; f.vy -= f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.y < 0.05) { f.y = 0.05; f.vy *= -0.25; f.vx *= 0.8; f.vz *= 0.8; }
    const q = f.liv <= 0 ? 0 : f.s * Math.min(1, f.liv * 4); fq.setFromEuler(fe.set(f.r + V.tid * 6, f.r * 2, V.tid * 4)); V.fl.setMatrixAt(i, F4.compose(fp.set(f.x, f.y, f.z), fq, fs.set(q, q * 0.7, q)));
  } V.fl.instanceMatrix.needsUpdate = true;
}
function rorSno(dt) {
  const a = V.sno.geometry.attributes.position, m = V.snomangd, tat = m > 2, n = tat ? FLINGOR : 220, M = V.sno.material; V.sno.position.set(km.x, 0, km.z); M.opacity = tat ? 1 : 0.7; M.size = tat ? 0.5 : 0.32; V.sno.geometry.setDrawRange(0, n);
  for (let i = 0; i < n; i++) { let y = a.getY(i) - dt * (1.3 + (i % 5) * 0.3) * (tat ? 4.2 : 1); if (y < 0) y += 26; a.setY(i, y); let x = a.getX(i) + (Math.sin(V.tid * 0.8 + i) * 0.5 + (tat ? 3.4 + (i % 3) : 0.15)) * dt; if (x > 23) x -= 46; a.setX(i, x); } a.needsUpdate = true;
}

// ---------- kameran: sikta = vart den ska, fart = hur fort den hinner dit ----------
const kp = ny(0, 30, 44), km = ny(0, 0, -4), vp = ny(0, 30, 44), vm = ny(0, 0, -4); let kf = 4, kfov = 46;
export function kamera(px, py, pz, mx, my, mz, { fart = 4, fov = 46, direkt = false } = {}) { vp.set(px, py, pz); vm.set(mx, my, mz); kf = fart; kfov = fov; if (direkt) { kp.copy(vp); km.copy(vm); V.kam.fov = fov; V.kam.updateProjectionMatrix(); } }
export const skaka = (s) => { if (!V.lugn) V.skak = Math.max(V.skak, s); };
export function rita(dt) {
  V.tid += dt; const k = 1 - Math.exp(-dt * kf); kp.lerp(vp, k); km.lerp(vm, k); V.skak = Math.max(0, V.skak - dt * 1.8); const s = V.skak * V.skak * 0.9;
  V.kam.position.set(kp.x + Math.sin(V.tid * 71) * s, kp.y + Math.sin(V.tid * 53) * s, kp.z); V.kam.lookAt(km); if (Math.abs(V.kam.fov - kfov) > 0.05) { V.kam.fov += (kfov - V.kam.fov) * k; V.kam.updateProjectionMatrix(); }
  if (V.hus.tak) V.hus.tak.children.forEach((m) => { m.visible = V.hemma || m.userData.z < km.z - 7; });
  for (const n in V.hus) { const g = V.hus[n], u = g.userData; if (!(u.stud > 0)) continue; u.stud = Math.max(0, u.stud - dt * 1.4); const t = 1 - u.stud, e = 1 + Math.sin(t * 14) * 0.22 * u.stud; if (u.stud) g.scale.set(2 - e, Math.max(0.02, Math.min(1, t * 5)) * e, 2 - e); else g.scale.set(1, 1, 1); }
  V.jubel = Math.max(0, V.jubel - dt * 0.35); V.oj = Math.max(0, V.oj - dt); V.vag = Math.max(0, V.vag - dt); rorPublik(V.tid, Math.min(1, V.jubel), Math.min(1, V.oj * 2), V.vag > 0 ? 24 - V.vag / 2.6 * 52 : -99); if (V.tand) tandLjus(dt); rorSno(dt); rorFlisor(dt);
  if (V.fjall?.visible) V.fjall.userData.ror(V.tid); else for (const r of V.rok) { const d = r.userData, u = (V.tid * 0.12 + d.f) % 1; r.position.set(d.x + u * 2.5, d.y + u * 6, d.z); r.scale.setScalar(1.4 + u * 4); r.material.opacity = 0.34 * Math.sin(u * Math.PI); }
  V.r.render(V.scen, V.kam);
}
// skärmpunkt för en plats i världen, och strålen genom en skärmpunkt
const pr = ny(0, 0, 0), ray = new T.Raycaster(), nd = new T.Vector2();
export function paSkarm(x, y, z) { pr.set(x, y, z).project(V.kam); return { x: (pr.x + 1) / 2 * innerWidth, y: (1 - pr.y) / 2 * innerHeight, bak: pr.z > 1 }; }
export function strale(sx, sy) { nd.set(sx / innerWidth * 2 - 1, 1 - sy / innerHeight * 2); ray.setFromCamera(nd, V.kam); return ray.ray; }
export function traffarHus(sx, sy) { strale(sx, sy); const h = ray.intersectObjects(Object.values(V.hus), true)[0]; let o = h?.object; while (o && !o.userData.k) o = o.parent; return o?.userData.k; }
export { T, PLATSER };
