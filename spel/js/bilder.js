// Små bilder av byggena, spelarna, målvakterna och tröjorna, fotograferade i 3D med samma ritare som isen.
// bild('hus.stuga.3') ger en img som fylls i så snart det finns en ledig bildruta.
import { V, T } from './varld.js';
import { HUS, isen, sarg, berta, burk } from './hus.js';
import { akare, rorAkare, malvakt, rorMalvakt, UTSEENDE, nagon } from './figur.js';
import { slang } from './form.js';

const klara = new Map(), vill = [], S = 128, scen = new T.Scene(), kam = new T.PerspectiveCamera(26, 1, 0.1, 400), L = new T.DirectionalLight('#ffe2b8', 2.6); L.position.set(-5, 9, 8); scen.add(new T.HemisphereLight('#e4edff', '#8f8aa6', 1.8), L);
// fotobakgrunden: en facetterad kvällshimmel, mörkare bakom det som är vitt och ljust
const fond = (a, b, d) => { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), y = (f, ...q) => { x.fillStyle = f; x.beginPath(); q.forEach(([u, v]) => x.lineTo(u, v)); x.fill(); }; x.fillStyle = b; x.fillRect(0, 0, 64, 64); y(a, [0, 0], [64, 0], [64, 22], [0, 40]); y(d, [0, 64], [0, 52], [64, 36], [64, 64]); y('#ffffff1f', [0, 0], [38, 0], [0, 26]); const m = new T.CanvasTexture(k); m.colorSpace = T.SRGBColorSpace; return m; };
let FOND = null; const MORK = { hus: ['is', 'sarg', 'ljus', 'tak'] };
const tr = (s) => { const [farg, farg2, monster] = s.split(','); return { farg, farg2, monster }; };
export const trojtext = (t) => `${t.farg},${t.farg2},${t.monster}`;
const GOR = {
  hus: (k, n) => { n = +n; if (k === 'is') { const g = isen(n); g.scale.setScalar(0.25); return [g, 0.5, 0.62]; } if (k === 'sarg') { const g = sarg(n); g.scale.setScalar(0.25); return [g, 0.4, 0.55]; } return [HUS[k](n), -0.45, k === 'tak' || k === 'ljus' ? 0.4 : 0.3]; },
  folk: (k, t) => { const f = akare(k.startsWith('mot') ? nagon(+k.slice(3)) : UTSEENDE[k], tr(t)); for (let i = 0; i < 9; i++) rorAkare(f, 0.1, { fart: 1.5, tid: 1 }); return [f, -0.35, 0.06, 'byst']; }, vakt: (k, t) => { const f = malvakt(k, t ? tr(t) : null); rorMalvakt(f, 1, {}); return [f, -0.3, 0.08, 'vakt']; },
  hel: (k, t, j) => { const f = akare(UTSEENDE[k], tr(t)); for (let i = 0; i < 9; i++) rorAkare(f, 0.1, { fart: 2, tid: 2, jubel: j === '1' }); return [f, -0.5, 0.1, 'hel']; }, berta: () => [berta(), -0.7, 0.3], burkar: () => { const g = new T.Group(); [[-0.42, 0], [0, 0], [0.42, 0], [-0.21, 0.52], [0.21, 0.52], [0, 1.04]].forEach(([x, y], i) => { const b = burk(i); b.position.set(x, y, 0); b.rotation.y = i; g.add(b); }); return [g, 0.35, 0.12]; },
};
export function bild(k, klass = '') { const u = klara.get(k); if (!u && !vill.includes(k)) vill.push(k); return `<img class="foto ${klass}" data-foto="${k}" alt="" ${u ? `src="${u}"` : ''}>`; }
export function ta() {
  const k = vill.shift(); if (!k || klara.has(k)) return; const [typ, ...a] = k.split('.'), [m, vrid, lut, snitt] = GOR[typ](...a); m.rotation.y = vrid; scen.add(m); m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; let d = r / Math.sin(kam.fov * Math.PI / 360) * 0.86; if (k.startsWith('hus.ljus')) { c.set(0, 3.7, 0).applyAxisAngle(new T.Vector3(0, 1, 0), 0).add(new T.Vector3(10.6, 0, 15).applyAxisAngle(new T.Vector3(0, 1, 0), vrid)); d = 12; }
  if (snitt === 'byst') { c.set(0, 1.62, 0); d = 3.7; } else if (snitt === 'vakt') { c.set(0, 1.25, 0); d = 5.2; } else if (snitt === 'hel') { c.y = 1.15; d = 6; } kam.position.set(c.x, c.y + Math.sin(lut) * d, c.z + Math.cos(lut) * d); kam.lookAt(c);
  const R = V.r, pr = R.getPixelRatio(), s = Math.min(S, innerWidth, innerHeight), px = Math.floor(s * pr); FOND = FOND || [fond('#8db3d6', '#7099c4', '#5a81ad'), fond('#4a679a', '#38517f', '#2b3f66')]; scen.background = FOND[MORK[typ]?.includes(a[0]) ? 1 : 0]; R.setViewport(0, 0, s, s); R.setScissor(0, 0, s, s); R.setScissorTest(true); R.render(scen, kam); const d2 = document.createElement('canvas'); d2.width = d2.height = px; d2.getContext('2d').drawImage(R.domElement, 0, R.domElement.height - px, px, px, 0, 0, px, px); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight); slang(m);
  const u = d2.toDataURL('image/png'); klara.set(k, u); document.querySelectorAll(`[data-foto="${k}"]`).forEach((e) => { e.src = u; });
}
// själva bilden, när den är klar (för delningsbilden)
export const fardigBild = (k) => { bild(k); while (!klara.has(k) && vill.length) ta(); return klara.get(k); };
export const kvar = () => vill.length;
