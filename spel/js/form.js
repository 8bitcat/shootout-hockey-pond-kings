// Low poly-verkstaden: bygger kantiga former av färgade ytor och slår ihop dem till en enda modell.
// Varje form får lite olika ton per yta, så att det ser ut som målat trä, ylle och snö i stället för plast.
import * as T from '../vendor/three.module.js';

export const FARG = {
  natt: '#24324a', is: '#6f9fb5', gradde: '#fdf0d9', tegel: '#c8452f', senap: '#f0b03f', gran: '#3f7a55', himmel: '#5b9fd0', plommon: '#7d4a78', rosa: '#e58aa0', turkos: '#3fa7a0', snoe: '#f2f4f0', kol: '#3a3d48',
  tra: '#a9754a', trad: '#7b5236', plank: '#c79a63', snon: '#eef3f6', snob: '#c9dbe6', falu: '#a83a2c', gula: '#ffd98a', mork: '#1c2638', stal: '#aebcc6', skinn: '#6d4a35',
};
const col = new T.Color(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), Sk = new T.Vector3(), N = new T.Vector3(), AB = new T.Vector3(), AC = new T.Vector3();
let fro = 7; const slump = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647; };

export class Bygge {
  constructor() { this.p = []; this.c = []; this.n = []; this.stapel = [new T.Matrix4()]; }
  // allt som läggs till i f hamnar flyttat och vridet
  vid(x, y, z, ry = 0, f, s = 1, rx = 0, rz = 0) { const m = this.stapel.at(-1).clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s))); this.stapel.push(m); f(this); this.stapel.pop(); return this; }
  // tar en three-geometri, färgar varje yta och lägger den på plats. ton = hur olika ytorna får vara
  lagg(g, farg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, ton = 0.05, sx = 1, sy = 1, sz = 1) {
    const h = g.index ? g.toNonIndexed() : g, a = h.attributes.position; M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Sk.set(sx, sy, sz)).premultiply(this.stapel.at(-1)); const hsl = {}; const q = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
    col.set(FARG[farg] || farg).getHSL(hsl);
    for (let i = 0; i < a.count; i += 3) {
      for (let k = 0; k < 3; k++) q[k].fromBufferAttribute(a, i + k).applyMatrix4(M4); N.crossVectors(AB.subVectors(q[1], q[0]), AC.subVectors(q[2], q[0])); if (N.lengthSq() < 1e-10) continue; N.normalize();
      col.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + (slump() - 0.5) * ton))); for (const v of q) { this.p.push(v.x, v.y, v.z); this.n.push(N.x, N.y, N.z); this.c.push(col.r, col.g, col.b); }
    }
    return this;
  }
  lada(b, h, d, farg, x, y, z, rx, ry, rz, ton) { return this.lagg(new T.BoxGeometry(b, h, d), farg, x, y, z, rx, ry, rz, ton); }
  // låda som smalnar uppåt: t = övre bredden delat med den undre, td samma för djupet
  kil(b, h, d, t, td, farg, x, y, z, rx, ry, rz, ton) { const g = new T.BoxGeometry(b, h, d), a = g.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * t); a.setZ(i, a.getZ(i) * td); } return this.lagg(g, farg, x, y, z, rx, ry, rz, ton); }
  ror(r1, r2, h, n, farg, x, y, z, rx, ry, rz, ton) { return this.lagg(new T.CylinderGeometry(r1, r2, h, n), farg, x, y, z, rx, ry, rz, ton); }
  kon(r, h, n, farg, x, y, z, rx, ry, rz, ton) { return this.lagg(new T.ConeGeometry(r, h, n), farg, x, y, z, rx, ry, rz, ton); }
  kula(r, farg, x, y, z, sx = 1, sy = 1, sz = 1, d = 1, ton = 0.05) { return this.lagg(new T.IcosahedronGeometry(r, d), farg, x, y, z, 0, 0, 0, ton, sx, sy, sz); }
  // sadeltak: gavel mot z
  tak(b, h, d, farg, x, y, z, ry = 0, ton) { const s = new T.Shape(); s.moveTo(-b / 2, 0); s.lineTo(b / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.lagg(g, farg, x, y, z, 0, ry, 0, ton); }
  // en stång mellan två punkter
  mellan(a, b, r, farg, n = 5) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(r, r, L, n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); A.add(B).multiplyScalar(0.5); return this.lagg(g, farg, A.x, A.y, A.z); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
  modell(skugga = true, mat = YTA) { const m = new T.Mesh(this.geo(), mat); m.castShadow = skugga; m.receiveShadow = true; return m; }
}
export const YTA = new T.MeshLambertMaterial({ vertexColors: true });
export const LYSER = new T.MeshBasicMaterial({ vertexColors: true });
export const bygg = (f) => { const b = new Bygge(); f(b); return b; };
export const slumpa = (n) => { fro = n; };
export { slump };

// en mjuk rund ljusfläck, för lampor och snöflingor
let glod = null;
export function glodbild() { if (glod) return glod; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); glod = new T.CanvasTexture(c); return glod; }
export function lampa(farg, s, styrka = 0.8) { const m = new T.Sprite(new T.SpriteMaterial({ map: glodbild(), color: farg, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: styrka })); m.scale.set(s, s, 1); return m; }
export function slang(o) { o.traverse((x) => { if (x.geometry && !x.isSprite) x.geometry.dispose(); }); o.removeFromParent(); }
export { T };
