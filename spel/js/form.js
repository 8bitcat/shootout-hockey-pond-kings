// Low poly-verkstaden: bygger kantiga former av färgade ytor och slår ihop dem till en enda modell.
// Varje yta får sin egen ton, varm uppåt och sval nedåt, så att det ser ut som målat trä, ylle och snö i stället för plast.
import * as T from '../vendor/three.module.js';

export const FARG = {
  natt: '#24324a', is: '#6f9fb5', gradde: '#fdf0d9', tegel: '#c8452f', senap: '#f0b03f', gran: '#3f7a55', himmel: '#5b9fd0', plommon: '#7d4a78', rosa: '#e58aa0', turkos: '#3fa7a0', snoe: '#f2f4f0', kol: '#3a3d48',
  tra: '#a9754a', trad: '#7b5236', plank: '#c79a63', snon: '#eef3f6', snob: '#c9dbe6', falu: '#a83a2c', gula: '#ffd98a', mork: '#1c2638', stal: '#aebcc6', skinn: '#6d4a35',
  tyg: '#ffffff', vit: '#fffaf2', lader: '#94603c', laderm: '#5a3826', sten: '#8d929c', stenm: '#6c7280', istapp: '#d6eefa', glod: '#ff9a3c',
};
const col = new T.Color(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), Sk = new T.Vector3(), N = new T.Vector3(), AB = new T.Vector3(), AC = new T.Vector3(), PN = new T.Vector3(), UPP = new T.Vector3(0, 1, 0), VARM = new T.Color('#ffe9c4'), SVAL = new T.Color('#2c2a5c');
let fro = 7; const slump = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647; };
// samma färg, ljusare eller mörkare, och två färger blandade
export const tona = (f, d) => { const c = new T.Color(FARG[f] || f), h = {}; c.getHSL(h); return '#' + c.setHSL(h.h, h.s, Math.max(0.03, Math.min(0.97, h.l + d))).getHexString(); };
export const blanda = (a, b, u) => '#' + new T.Color(FARG[a] || a).lerp(new T.Color(FARG[b] || b), u).getHexString();

export class Bygge {
  // skarvor: varje trekant får sin egen ton även när ytan är plan (is och snö). Annars får en hel yta en enda ton
  constructor(skarvor = false) { this.p = []; this.c = []; this.n = []; this.tyg = []; this.skarvor = skarvor; this.stapel = [new T.Matrix4()]; }
  // markskuggan: allt under höjden h mörknar mjukt ned mot marken
  fot(h = 0.9, s = 0.24) { this.mh = h; this.ms = s; return this; }
  // allt som läggs till i f hamnar flyttat och vridet
  vid(x, y, z, ry = 0, f, s = 1, rx = 0, rz = 0) { const m = this.stapel.at(-1).clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s))); this.stapel.push(m); f(this); this.stapel.pop(); return this; }
  // ritar i ett eget rum med golvet i c, där nedåt pekar bort från a (händerna sitter i slutet av armen)
  langs(a, c, f) { const d = new T.Vector3(a[0] - c[0], a[1] - c[1], a[2] - c[2]).normalize(), m = this.stapel.at(-1).clone().multiply(new T.Matrix4().compose(new T.Vector3(...c), new T.Quaternion().setFromUnitVectors(UPP, d), new T.Vector3(1, 1, 1))); this.stapel.push(m); f(this); this.stapel.pop(); return this; }
  // tar en three-geometri, färgar varje yta och lägger den på plats. ton = hur olika ytorna får vara
  lagg(g, farg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, ton = 0.05, sx = 1, sy = 1, sz = 1) {
    const h = g.index ? g.toNonIndexed() : g, a = h.attributes.position; M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Sk.set(sx, sy, sz)).premultiply(this.stapel.at(-1)); const hsl = {}, q = [new T.Vector3(), new T.Vector3(), new T.Vector3()], tyg = farg === 'tyg' ? 1 : 0; let tn = 0; PN.set(0, 0, 0);
    col.set(FARG[farg] || farg).getHSL(hsl);
    for (let i = 0; i < a.count; i += 3) {
      for (let k = 0; k < 3; k++) q[k].fromBufferAttribute(a, i + k).applyMatrix4(M4); N.crossVectors(AB.subVectors(q[1], q[0]), AC.subVectors(q[2], q[0])); if (N.lengthSq() < 1e-10) continue; N.normalize();
      if (this.skarvor || N.dot(PN) < 0.9995) tn = (slump() - 0.5) * ton; PN.copy(N);
      col.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + tn))); if (!tyg && !this.skarvor) { if (N.y > 0.35) col.lerp(VARM, 0.05 * N.y); else if (N.y < -0.2) col.lerp(SVAL, -0.26 * N.y); }
      for (const v of q) { this.p.push(v.x, v.y, v.z); this.n.push(N.x, N.y, N.z); this.c.push(col.r, col.g, col.b); this.tyg.push(tyg); }
    }
    return this;
  }
  // månghörningar som vänds så att de pekar bort från mitten m
  ytor(lista, farg, x, y, z, rx, ry, rz, ton, m = [0, 0, 0]) {
    const v = [];
    for (const f of lista) {
      let nx = 0, ny = 0, nz = 0; const k = [0, 0, 0]; f.forEach((a, i) => { const b = f[(i + 1) % f.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); for (let j = 0; j < 3; j++) k[j] += (a[j] - m[j]) / f.length; });
      const g = nx * k[0] + ny * k[1] + nz * k[2] < 0 ? [...f].reverse() : f; for (let i = 1; i < g.length - 1; i++) v.push(...g[0], ...g[i], ...g[i + 1]);
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); return this.lagg(G, farg, x, y, z, rx, ry, rz, ton);
  }
  lada(b, h, d, farg, x, y, z, rx, ry, rz, ton) { return this.lagg(new T.BoxGeometry(b, h, d), farg, x, y, z, rx, ry, rz, ton); }
  // låda med avfasade kanter. f = fasens bredd, eller [i sidled, i höjdled]. t och td = övre bredden och djupet mot det undre
  rund(b, h, d, f, farg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, t = 1, td = 1, ton = 0.045) {
    const [e, g] = Array.isArray(f) ? f : [f, f], B = b / 2, H = h / 2, D = d / 2, S = [-1, 1], L = [];
    const P = (sx, sy, sz, k) => { const qx = sx * (k === 0 ? B : B - e), qy = sy * (k === 1 ? H : H - g), qz = sz * (k === 2 ? D : D - e), u = qy / h + 0.5; return [qx * (1 + (t - 1) * u), qy, qz * (1 + (td - 1) * u)]; };
    for (const s of S) {
      L.push([P(s, -1, -1, 0), P(s, 1, -1, 0), P(s, 1, 1, 0), P(s, -1, 1, 0)], [P(-1, s, -1, 1), P(1, s, -1, 1), P(1, s, 1, 1), P(-1, s, 1, 1)], [P(-1, -1, s, 2), P(1, -1, s, 2), P(1, 1, s, 2), P(-1, 1, s, 2)]);
      for (const u of S) { L.push([P(s, -1, u, 0), P(s, 1, u, 0), P(s, 1, u, 2), P(s, -1, u, 2)]); if (g > 0) { L.push([P(s, u, -1, 0), P(s, u, 1, 0), P(s, u, 1, 1), P(s, u, -1, 1)], [P(-1, s, u, 1), P(1, s, u, 1), P(1, s, u, 2), P(-1, s, u, 2)]); for (const w of S) L.push([P(s, u, w, 0), P(s, u, w, 1), P(s, u, w, 2)]); } }
    }
    // utan fas i höjdled blir locken åttkantiga
    if (!g) for (const s of S) L.push([P(-1, s, -1, 0), P(-1, s, -1, 2), P(1, s, -1, 2), P(1, s, -1, 0), P(1, s, 1, 0), P(1, s, 1, 2), P(-1, s, 1, 2), P(-1, s, 1, 0)]);
    return this.ytor(L, farg, x, y, z, rx, ry, rz, ton);
  }
  // svarvad form: prof = [[radie, höjd], …] nedifrån och upp, n sidor. farg kan vara en funktion (varv, sida)
  svarv(prof, n, farg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sz = 1, ton = 0.05) {
    const pk = (r, h, j) => { const a = (j + 0.5) / n * Math.PI * 2; return [Math.sin(a) * r * sx, h, Math.cos(a) * r * sz]; }, G = new Map(), F = typeof farg === 'function' ? farg : () => farg, sist = prof.length - 1;
    const ut = (f, q, m) => { const k = f + '|' + m; if (!G.has(k)) G.set(k, { f, m, l: [] }); G.get(k).l.push(q); }, lock = (r, h, i, m) => { if (r > 1e-3) ut(F(i, 0), Array.from({ length: n }, (_, j) => pk(r, h, j)), m); };
    for (let i = 0; i < sist; i++) {
      const [r0, h0] = prof[i], [r1, h1] = prof[i + 1], dh = h1 - h0, m = Math.abs(dh) < 1e-6 ? h0 + (r1 < r0 ? -9 : 9) : (h0 + h1) / 2 - (r0 - r1) * (r0 + r1) / 2 / dh;
      for (let j = 0; j < n; j++) ut(F(i, j), r0 < 1e-4 ? [pk(0, h0, 0), pk(r1, h1, j), pk(r1, h1, j + 1)] : r1 < 1e-4 ? [pk(r0, h0, j), pk(r0, h0, j + 1), pk(0, h1, 0)] : [pk(r0, h0, j), pk(r0, h0, j + 1), pk(r1, h1, j + 1), pk(r1, h1, j)], m);
    }
    lock(prof[0][0], prof[0][1], 0, prof[0][1] + 9); lock(prof[sist][0], prof[sist][1], sist - 1, prof[sist][1] - 9);
    for (const { f, m, l } of G.values()) this.ytor(l, f, x, y, z, rx, ry, rz, ton, [0, m, 0]); return this;
  }
  // låda som smalnar uppåt: t = övre bredden delat med den undre, td samma för djupet
  kil(b, h, d, t, td, farg, x, y, z, rx, ry, rz, ton) { const g = new T.BoxGeometry(b, h, d), a = g.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * t); a.setZ(i, a.getZ(i) * td); } return this.lagg(g, farg, x, y, z, rx, ry, rz, ton); }
  ror(r1, r2, h, n, farg, x, y, z, rx, ry, rz, ton) { return this.lagg(new T.CylinderGeometry(r1, r2, h, n), farg, x, y, z, rx, ry, rz, ton); }
  kon(r, h, n, farg, x, y, z, rx, ry, rz, ton) { return this.lagg(new T.ConeGeometry(r, h, n), farg, x, y, z, rx, ry, rz, ton); }
  kula(r, farg, x, y, z, sx = 1, sy = 1, sz = 1, d = 1, ton = 0.05) { return this.lagg(new T.IcosahedronGeometry(r, d), farg, x, y, z, 0, 0, 0, ton, sx, sy, sz); }
  // sadeltak: gavel mot z
  tak(b, h, d, farg, x, y, z, ry = 0, ton) { const s = new T.Shape(); s.moveTo(-b / 2, 0); s.lineTo(b / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.lagg(g, farg, x, y, z, 0, ry, 0, ton); }
  // en stång mellan två punkter, r2 = tjockleken i andra änden
  mellan(a, b, r, farg, n = 5, r2 = r) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(r2, r, L, n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UPP, d.normalize())); A.add(B).multiplyScalar(0.5); return this.lagg(g, farg, A.x, A.y, A.z); }
  geo() {
    if (this.mh) for (let i = 0; i < this.c.length; i += 3) { const y = this.p[i + 1]; if (y >= this.mh || this.tyg[i / 3]) continue; const k = this.ms * (1 - Math.max(0, y) / this.mh) ** 1.6; this.c[i] *= 1 - k; this.c[i + 1] *= 1 - k * 0.92; this.c[i + 2] *= 1 - k * 0.7; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); if (this.tyg.includes(1)) g.setAttribute('tyg', new T.Float32BufferAttribute(this.tyg, 1)); g.computeBoundingSphere(); return g;
  }
  modell(skugga = true, mat = YTA) { const m = new T.Mesh(this.geo(), mat); m.castShadow = skugga; m.receiveShadow = true; return m; }
}
export const YTA = new T.MeshLambertMaterial({ vertexColors: true });
export const LYSER = new T.MeshBasicMaterial({ vertexColors: true });
// isen är blank: skärvorna lutar en aning åt olika håll, så att motljuset blänker till när kameran rör sig
export const ISYTA = new T.MeshPhongMaterial({ vertexColors: true, specular: '#a8917c', shininess: 55 });
export const GLAS = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide });
export const bygg = (f) => { const b = new Bygge(); f(b); return b; };
export const slumpa = (n) => { fro = n; };
export { slump };

// en mjuk rund ljusfläck, för lampor och snöflingor
let glod = null;
export function glodbild() { if (glod) return glod; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); glod = new T.CanvasTexture(c); return glod; }
export function lampa(farg, s, styrka = 0.8) { const m = new T.Sprite(new T.SpriteMaterial({ map: glodbild(), color: farg, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: styrka })); m.scale.set(s, s, 1); return m; }
export function slang(o) { o.traverse((x) => { if (x.geometry && !x.isSprite) x.geometry.dispose(); }); o.removeFromParent(); }
export { T };
