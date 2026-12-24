// Världen: ritaren, ljuset, byn runt dammen, kameran, publiken, snön och flisorna.
import { T, bygg, Bygge, YTA, LYSER, lampa, slang, slumpa, slump, FARG, glodbild } from './form.js';
import { HUS, PLATSER, sarg, isen, malbur, stallning } from './hus.js';
import { bybogeo, publikMat, rorPublik } from './figur.js';
import { IS } from './balans.js';

export const V = { r: null, scen: new T.Scene(), kam: new T.PerspectiveCamera(46, 0.5, 0.5, 260), sol: null, tid: 0, jubel: 0, skak: 0, hus: {}, lampor: [], delar: new T.Group() };
const ny = (x, y, z) => new T.Vector3(x, y, z);

export function starta(duk) {
  const r = V.r = new T.WebGLRenderer({ canvas: duk, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const S = V.scen; S.fog = new T.Fog('#e6b79c', 80, 210); S.add(new T.HemisphereLight('#dbe6ff', '#8a86a8', 1.75));
  const sol = V.sol = new T.DirectionalLight('#ffd3a0', 2.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; Object.assign(sol.shadow.camera, { near: 1, far: 110 }); S.add(sol, sol.target); skugga(0, 0, 30);
  himlen(); byn(); snon(); flisorna(); S.add(V.delar); V.malbur = [1, -1].map((e) => { const m = malbur(); m.position.z = e * IS.mal; if (e > 0) m.rotation.y = Math.PI; S.add(m); return m; }); matta();
}
export function matta() { const b = innerWidth, h = innerHeight; V.r.setSize(b, h, false); V.kam.aspect = b / h; V.kam.updateProjectionMatrix(); }
export function skugga(x, z, s) { const c = V.sol.shadow.camera; V.sol.target.position.set(x, 0, z); V.sol.position.set(x - 24, 34, z + 22); if (V.sks !== s) { V.sks = s; c.left = c.bottom = -s; c.right = c.top = s; c.updateProjectionMatrix(); } }

// ---------- himlen, bergen, granarna och de röda stugorna ----------
function himlen() {
  slumpa(3); const q = new T.SphereGeometry(210, 14, 10).toNonIndexed(), a = q.attributes.position, c = [], ner = new T.Color('#f7c79b'), mitt = new T.Color('#c996a0'), upp = new T.Color('#3c5580'), k = new T.Color();
  for (let i = 0; i < a.count; i += 3) { const y = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 630 + (slump() - 0.5) * 0.02; if (y < 0.2) k.copy(ner).lerp(mitt, Math.max(0, y) / 0.2); else k.copy(mitt).lerp(upp, Math.min(1, (y - 0.2) / 0.4)); for (let j = 0; j < 3; j++) c.push(k.r, k.g, k.b); }
  q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(q, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })); m.position.y = -6; V.scen.add(m);
  const p = []; for (let i = 0; i < 70; i++) { const u = slump() * 6.3, y = 0.42 + slump() * 0.5, h = Math.sqrt(1 - y * y); p.push(Math.cos(u) * h * 190, y * 190, Math.sin(u) * h * 190); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); V.scen.add(new T.Points(sg, new T.PointsMaterial({ color: '#fff3dc', size: 1.5, map: glodbild(), transparent: true, depthWrite: false, fog: false })));
}
const hojd = (x, z) => { const d = Math.max(Math.abs(x) - 22, Math.abs(z + 2) - 33, 0); return d <= 0 ? 0 : Math.min(9, d * d * 0.012 + d * 0.05) * (0.75 + 0.35 * Math.sin(x * 0.13 + z * 0.09)); };
const STUGOR = [[-17, -38, 0.3], [-7, -44, 0.05], [6, -52, -0.1], [15, -45, -0.25], [24, -36, -0.5], [-27, -31, 0.7], [-14, -53, 0.2], [-4, -58, 0], [20, -57, -0.2], [32, -22, -1], [-33, -16, 1.1]], STUGFARG = ['falu', 'falu', 'senap', 'falu', 'gran', 'falu', 'himmel', 'falu', 'falu', 'falu', 'senap'];
function byn() {
  slumpa(11); const S = V.scen, g = new T.PlaneGeometry(240, 240, 38, 38); g.rotateX(-Math.PI / 2); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { let x = a.getX(i), z = a.getZ(i); if (Math.abs(x) > 26 || Math.abs(z) > 36) { x += (slump() - 0.5) * 3.6; z += (slump() - 0.5) * 3.6; } a.setXYZ(i, x, hojd(x, z) - 0.06, z); } S.add(new Bygge().lagg(g, 'snon', 0, 0, 0, 0, 0, 0, 0.045).modell(false));
  // dammen runt rinken
  const d = new T.CircleGeometry(1, 22), da = d.attributes.position; for (let i = 1; i < da.count; i++) { const k = 0.93 + slump() * 0.12; da.setXYZ(i, da.getX(i) * k, da.getY(i) * k, 0); } da.setXY(da.count - 1, da.getX(1), da.getY(1)); S.add(new Bygge().lagg(d, '#a9cbd9', 0, -0.03, 0, -Math.PI / 2, 0, 0, 0.05, 20, 31, 1).modell(false));
  S.add(bygg((b) => { for (let i = 0; i < 15; i++) { const u = -Math.PI * (0.02 + i / 14 * 0.96), R = 118 + slump() * 34, x = Math.cos(u) * R, z = Math.sin(u) * R, h = 26 + slump() * 30, r = 24 + slump() * 14, v = slump() * 3; b.kon(r, h, 6, i % 2 ? '#7886a8' : '#8b93b0', x, h / 2 - 5, z, 0, v, 0, 0.05); b.kon(r * 0.42, h * 0.42, 6, 'snon', x, h * 0.79 - 4.6, z, 0, v, 0, 0.05); } }).modell(false));
  // granarna: en modell som ritas många gånger
  const gran = bygg((b) => { b.ror(0.22, 0.3, 1.2, 5, 'trad', 0, 0.6, 0); for (let i = 0; i < 4; i++) { b.kon(1.9 - i * 0.4, 1.9, 7, i % 2 ? '#3a7354' : 'gran', 0, 1.9 + i * 1.15, 0, 0, i, 0, 0.07); b.kon(1.28 - i * 0.28, 1.08, 7, 'snon', 0, 2.36 + i * 1.16, 0, 0, i, 0, 0.04); } }).geo(), plats = [];
  for (let i = 0; i < 900 && plats.length < 190; i++) { const x = (slump() - 0.5) * 150, z = 34 - slump() * 125; if (Math.abs(x) < 25 && z > -36 || Math.abs(x) < 13 && z > -62) continue; if (z < -34 && z > -58 && Math.abs(x) < 24 && slump() < 0.86) continue; if (z > 0 && Math.abs(x) < 27) continue; if (STUGOR.some((s) => Math.hypot(s[0] - x, s[1] - z) < 5)) continue; plats.push([x, z]); }
  const M = new T.Matrix4(), im = new T.InstancedMesh(gran, YTA, plats.length); plats.forEach(([x, z], i) => { const s = 0.9 + slump() * 0.9; M.makeRotationY(slump() * 6).scale(ny(s, s * (0.9 + slump() * 0.35), s)).setPosition(x, hojd(x, z) - 0.2, z); im.setMatrixAt(i, M); }); im.frustumCulled = false; S.add(im);
  const ljus = new Bygge();
  S.add(bygg((b) => {
    STUGOR.forEach(([x, z, r], i) => {
      const w = 5 + (i * 7 % 3) * 0.7, h = 3 + (i % 2) * 0.8, y = hojd(x, z) - 0.3, F = STUGFARG[i];
      b.vid(x, y, z, r, (q) => { q.lada(w, h, 5, F, 0, h / 2, 0, 0, 0, 0, 0.04); q.tak(w, 2.3, 5, F, 0, h, 0); for (const s of [-1, 1]) { q.lada(0.25, h, 0.2, 'gradde', s * w / 2, h / 2, 2.5); q.lada(Math.hypot(w / 2, 2.3) + 0.8, 0.35, 5.9, 'snon', s * w / 4, h + 1.32, 0, 0, 0, -s * Math.atan2(2.3, w / 2), 0.03); } q.lada(0.7, 1.8, 0.7, '#8a8f98', w * 0.25, h + 2, -0.8); q.lada(1, 2, 0.1, 'gradde', 0, 1, 2.52); });
      ljus.vid(x, y, z, r, (q) => { for (const s of [-1, 1]) q.lada(0.95, 1, 0.06, 'gula', s * w * 0.3, 1.8, 2.54, 0, 0, 0, 0.1); q.lada(0.8, 0.8, 0.06, 'gula', 0, h + 0.8, 2.54); });
    });
    b.vid(-3, hojd(-3, -66), -66, 0, (q) => { q.lada(6, 6, 10, 'gradde', 0, 3, -3); q.tak(6.6, 3.4, 10, 'kol', 0, 6, -3); q.lada(4, 11, 4, 'gradde', 0, 5.5, 3); q.kon(3.2, 8, 4, '#5d6a86', 0, 15, 3, 0, Math.PI / 4); q.ror(0.9, 0.9, 0.1, 12, 'natt', 0, 9, 5.05, Math.PI / 2); });
  }).modell(false)); ljus.vid(-3, hojd(-3, -66), -66, 0, (q) => q.lada(0.9, 2.4, 0.06, 'gula', 0, 5, 5.05)); S.add(ljus.modell(false, LYSER));
  V.rok = STUGOR.slice(0, 6).map(([x, z], i) => { const s = lampa('#f3dfd6', 3, 0.2); s.material.blending = T.NormalBlending; s.userData = { x: x + 1, z: z - 0.8, y: hojd(x, z) + 6, f: i * 0.37 }; S.add(s); return s; });
}

// ---------- rinken byggs om när något blir klart ----------
const VRIDNA = { stuga: 0.2, kiosk: -0.25, garage: -0.15 };
export function visaRinken(har, bygger = []) {
  for (const k in V.hus) slang(V.hus[k]); V.hus = {}; V.lampor.forEach((l) => l.removeFromParent()); V.lampor = [];
  const n = (k) => har[k] || 0, lagg = (k, g, p) => { g.position.set(...p); g.userData.k = k.replace('b_', ''); V.delar.add(g); V.hus[k] = g; }, ljusa = (f, s, o, x, y, z) => { const l = lampa(f, s, o); l.position.set(x, y, z); V.delar.add(l); V.lampor.push(l); };
  lagg('is', isen(n('is')), [0, 0, 0]); lagg('sarg', sarg(n('sarg')), [0, 0, 0]);
  for (const k in HUS) if (n(k)) { lagg(k, HUS[k](n(k)), k === 'ljus' || k === 'tak' ? [0, 0, 0] : PLATSER[k]); V.hus[k].rotation.y = VRIDNA[k] || 0; }
  for (const b of bygger) if (PLATSER[b.k]) lagg('b_' + b.k, stallning(), [PLATSER[b.k][0], 0, PLATSER[b.k][2]]);
  if (V.hus.ljus) for (const p of V.hus.ljus.userData.lampor) { ljusa('#ffcf80', 3.4, 0.75, ...p); ljusa('#ffb860', 8, 0.16, p[0] * 0.9, 0.4, p[2]); }
  if (n('stuga')) ljusa('#ffbf6a', 5, 0.4, PLATSER.stuga[0] + 0.8, 1.6, PLATSER.stuga[2] + 3.2); if (n('kiosk')) ljusa('#ffbf6a', 5, 0.4, PLATSER.kiosk[0], 2, PLATSER.kiosk[2] + 1);
  V.laktare = n('laktare');
}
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
  V.folk = [0, 1, 2].map((s) => { const l = alla.filter((_, i) => i % 3 === s), m = new T.InstancedMesh(bybogeo(s), publikMat, l.length); l.forEach(([x, y, z, r], i) => { const k = 0.86 + slump() * 0.22; M.makeRotationY(r + w(0.5)).scale(ny(k, k, k)).setPosition(x, y, z); m.setMatrixAt(i, M); m.setColorAt(i, c.set(FARG[slump() < 0.45 ? farg : TROJA[Math.floor(slump() * 8)]])); }); m.frustumCulled = false; m.castShadow = true; V.scen.add(m); return m; });
}

// ---------- snön som faller och flisorna (is från skären, konfetti) ----------
function snon() {
  const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(slump() - 0.5) * 60, slump() * 26, (slump() - 0.5) * 70], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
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
export const konfetti = (x, z, farger) => stro(x, 2, z, 90, { farger, kraft: 6, upp: 10, s: 0.17, liv: 2.4, g: 7, bred: 4 });
function rorFlisor(dt) {
  for (let i = 0; i < ANTAL; i++) {
    const f = fl[i]; if (f.liv <= 0) continue; f.liv -= dt; f.vy -= f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.y < 0.05) { f.y = 0.05; f.vy *= -0.25; f.vx *= 0.8; f.vz *= 0.8; }
    const q = f.liv <= 0 ? 0 : f.s * Math.min(1, f.liv * 4); fq.setFromEuler(fe.set(f.r + V.tid * 6, f.r * 2, V.tid * 4)); V.fl.setMatrixAt(i, F4.compose(fp.set(f.x, f.y, f.z), fq, fs.set(q, q * 0.7, q)));
  } V.fl.instanceMatrix.needsUpdate = true;
}
function rorSno(dt) {
  const a = V.sno.geometry.attributes.position, m = V.snomangd; V.sno.position.set(km.x, 0, km.z); V.sno.material.opacity = Math.min(1, 0.5 + m * 0.2);
  for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1.3 + (i % 5) * 0.25) * m; if (y < 0) y = 26; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(V.tid * 0.8 + i) * dt * 0.5 * m); } a.needsUpdate = true;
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
  V.jubel = Math.max(0, V.jubel - dt * 0.35); rorPublik(V.tid, Math.min(1, V.jubel)); rorSno(dt); rorFlisor(dt);
  for (const r of V.rok) { const d = r.userData, u = (V.tid * 0.12 + d.f) % 1; r.position.set(d.x + u * 2.5, d.y + u * 6, d.z); r.scale.setScalar(1.4 + u * 4); r.material.opacity = 0.34 * Math.sin(u * Math.PI); }
  V.r.render(V.scen, V.kam);
}
// skärmpunkt för en plats i världen, och strålen genom en skärmpunkt
const pr = ny(0, 0, 0), ray = new T.Raycaster(), nd = new T.Vector2();
export function paSkarm(x, y, z) { pr.set(x, y, z).project(V.kam); return { x: (pr.x + 1) / 2 * innerWidth, y: (1 - pr.y) / 2 * innerHeight, bak: pr.z > 1 }; }
export function strale(sx, sy) { nd.set(sx / innerWidth * 2 - 1, 1 - sy / innerHeight * 2); ray.setFromCamera(nd, V.kam); return ray.ray; }
export function traffarHus(sx, sy) { strale(sx, sy); const h = ray.intersectObjects(Object.values(V.hus), true)[0]; let o = h?.object; while (o && !o.userData.k) o = o.parent; return o?.userData.k; }
export { T, PLATSER };
