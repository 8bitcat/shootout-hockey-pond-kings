// Fjällsjön, den andra rinken: fem egna hus och fjället under norrskenet. Öppnar efter första säsongen.
import { T, bygg, tona, LYSER, lampa, slumpa, slump, glodbild } from './form.js';
import { HUS, PLATSER, par, stock, snotak, skorsten, dorr, fonster, vedtrave, kulor, snava } from './hus.js';

const PI = Math.PI;
Object.assign(PLATSER, { koja: [-9.4, 0, -28.6], kata: [-14.4, 0, 16.5], bastu: [9.6, 0, -27.8], torn: [6.6, 0, -38], lift: [17.4, 0, -13] });

// ett renhorn: en böjd stam med taggar
const horn = (b, x, y, z, s, k = 1) => { const f = 'gradde'; b.mellan([x, y, z], [x + s * 0.22 * k, y + 0.42 * k, z - 0.12 * k], 0.035 * k, f, 4); b.mellan([x + s * 0.22 * k, y + 0.42 * k, z - 0.12 * k], [x + s * 0.16 * k, y + 0.85 * k, z + 0.08 * k], 0.03 * k, f, 4, 0.012 * k); b.mellan([x + s * 0.12 * k, y + 0.24 * k, z - 0.07 * k], [x + s * 0.12 * k, y + 0.44 * k, z + 0.16 * k], 0.024 * k, f, 4, 0.01 * k); b.mellan([x + s * 0.21 * k, y + 0.58 * k, z - 0.05 * k], [x + s * 0.4 * k, y + 0.78 * k, z - 0.05 * k], 0.024 * k, f, 4, 0.01 * k); };
export const ren = (b, x, z, r, y = 0, s = 1) => b.vid(x, y, z, r, (q) => {
  const P = '#a88a74', L = '#e6d9c8'; q.rund(0.62, 0.66, 1.25, 0.14, P, 0, 1.12, 0); q.rund(0.56, 0.5, 0.4, 0.12, L, 0, 1.08, -0.52); q.rund(0.66, 0.2, 1.1, 0.08, L, 0, 0.82, 0);
  for (const e of [-1, 1]) for (const k of [-1, 1]) { q.mellan([e * 0.2, 0.9, k * 0.44], [e * 0.2, 0.42, k * 0.46], 0.09, P, 5, 0.065); q.mellan([e * 0.2, 0.42, k * 0.46], [e * 0.2, 0.06, k * 0.44], 0.062, '#6d5546', 5); q.rund(0.15, 0.1, 0.17, 0.03, 'mork', e * 0.2, 0.05, k * 0.45); }
  q.mellan([0, 1.25, 0.5], [0, 1.66, 0.86], 0.21, L, 6, 0.16); q.rund(0.3, 0.32, 0.36, 0.08, P, 0, 1.82, 0.92); q.rund(0.22, 0.2, 0.26, 0.06, L, 0, 1.74, 1.18); q.rund(0.13, 0.1, 0.06, 0.02, 'mork', 0, 1.79, 1.32);
  for (const e of [-1, 1]) { q.kula(0.035, 'mork', e * 0.155, 1.88, 1.02, 1, 1, 1, 0); q.rund(0.2, 0.09, 0.05, 0.02, P, e * 0.24, 1.94, 0.84, 0, 0, e * 0.4); horn(q, e * 0.09, 1.96, 0.86, e); } q.kula(0.1, 'vit', 0, 1.28, -0.7, 1, 1, 1, 0);
}, s);
const laven = (b, x, y, z, r, h) => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.mellan([x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x - Math.cos(a) * 0.12, y + h, z - Math.sin(a) * 0.12], 0.055, 'trad', 5, 0.04); } };

Object.assign(HUS, {
  // fjällstugan: tjärat timmer, röda foder och renhorn över dörren
  koja(n) {
    const w = 4.6 + Math.min(n, 4) * 0.35, d = 3.9, h = n >= 4 ? 3.1 : 2.5, F = '#6b4a3a';
    return par((b) => {
      stock(b, w, d, h, F); snotak(b, w + 1.1, n >= 4 ? 2.3 : 1.9, d + 1, h, '#5a3e31'); dorr(b, -w * 0.18, 0, d / 2 + 0.12, 'tegel', n >= 3); b.rund(1.7, 0.22, 0.9, 0.04, 'plank', -w * 0.18, 0.1, d / 2 + 0.6); fonster(null, b, w * 0.24, 1.45, d / 2 + 0.16, 0.9, 0.9, 0, { lucka: n >= 2 ? 'tegel' : 0 }); horn(b, -w * 0.18 - 0.06, 2.35, d / 2 + 0.3, -1, 0.8); horn(b, -w * 0.18 + 0.06, 2.35, d / 2 + 0.3, 1, 0.8);
      if (n >= 2) { skorsten(b, w * 0.26, h + 1.8, -0.6); vedtrave(b, w / 2 + 0.8, 0, 0.4, PI / 2); } if (n >= 3) { for (const s of [0, 1]) b.vid(-w / 2 - 0.35 - s * 0.22, 0, d / 2 - 0.2, 0, (q) => { q.rund(0.11, 2.5, 0.05, 0.02, s ? 'senap' : 'himmel', 0, 1.25, 0); q.rund(0.11, 0.3, 0.05, 0.02, s ? 'senap' : 'himmel', 0, 2.6, 0.08, 0.5); }, 1, -0.12); b.rund(2.1, 0.1, 0.1, 0.03, 'plank', w * 0.24, 0.62, d / 2 + 0.6); b.rund(2.1, 0.08, 0.5, 0.03, 'plank', w * 0.24, 0.5, d / 2 + 0.72); }
      if (n >= 4) { fonster(null, b, 0, h + 0.75, d / 2 + 0.36, 0.8, 0.75, 0, {}); b.vid(w / 2 + 1.7, 0, -0.2, 0, (q) => { stock(q, 2.1, 2.6, 1.9, F); snotak(q, 2.9, 1.1, 3.3, 1.9, '#5a3e31', { tapp: 0 }); }); }
      if (n >= 5) { b.svarv([[0.09, 0], [0.06, 5.4]], 7, 'vit', -w / 2 - 1.5, 0, 1); b.kula(0.14, 'senap', -w / 2 - 1.5, 5.5, 1, 1, 1, 1, 0); for (let i = 0; i < 4; i++) b.lada(0.5, 0.8 - i * 0.14, 0.05, i % 2 ? 'senap' : 'himmel', -w / 2 - 1.2 + i * 0.46, 4.8, 1 - i * 0.04, 0, i % 2 ? 0.2 : -0.2); snava(b, [-w / 2 - 0.4, h + 0.1, d / 2 + 0.7], [w / 2 + 0.4, h + 0.1, d / 2 + 0.7], 10, 0.3); }
    }, (l) => { fonster(l, null, w * 0.24, 1.45, d / 2 + 0.16, 0.9, 0.9, 0, { stjarna: 1 }); if (n >= 4) fonster(l, null, 0, h + 0.75, d / 2 + 0.36, 0.8, 0.75); if (n >= 5) kulor(l, [-w / 2 - 0.4, h + 0.02, d / 2 + 0.7], [w / 2 + 0.4, h + 0.02, d / 2 + 0.7], 12, 0.3); });
  },
  // kåtan: stänger, vit duk med vävda band och en eld som lyser inifrån
  kata(n) {
    const R = 1.9 + Math.min(n, 4) * 0.2, H = 4 + Math.min(n, 4) * 0.35, B = n >= 2 ? 'tegel' : 'plank';
    const duk = (b, r, h, x = 0, z = 0) => { b.svarv([[r, 0.02], [r * 0.93, 0.28]], 11, (i, j) => (j % 2 ? B : tona(B, 0.04)), x, 0, z); b.svarv([[r * 0.93, 0.28], [r * 0.4, h * 0.6], [r * 0.16, h * 0.82]], 11, (i, j) => (j % 3 ? 'gradde' : '#e4d3b4'), x, 0, z); if (n >= 2) { b.svarv([[r * 0.715, h * 0.32], [r * 0.655, h * 0.38]], 11, (i, j) => (j % 2 ? 'himmel' : 'senap'), x, 0, z, 0, 0, 0, 1.02, 1.02); } laven(b, x, h * 0.72, z, r * 0.22, h * 0.36); b.svarv([[r * 1.12, 0], [r * 1.05, 0.2], [r * 0.95, 0.26]], 11, 'snon', x, 0, z); b.ytor([[[x - 0.46, 0.05, z + r * 1.0], [x + 0.46, 0.05, z + r * 1.0], [x, h * 0.44, z + r * 0.62]]], 'mork', 0, 0, 0, 0, 0, 0, 0, [0, 0, -9]); };
    return par((b) => {
      duk(b, R, H); b.mellan([0.1, 0.06, R * 1.02], [0.62, 1.5, R * 0.86], 0.05, 'trad'); if (n >= 3) { for (const [x, z] of [[-R - 1, 1.5], [-R - 0.4, 2.7], [R + 0.4, 2.7]]) { b.svarv([[0.3, 0], [0.3, 0.42]], 8, 'trad', x, 0, z); b.svarv([[0.34, 0.42], [0.3, 0.52]], 8, '#c9b9a4', x, 0, z); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.kula(0.2, 'sten', Math.cos(a) * 0.62, 0.1, R + 2.4 + Math.sin(a) * 0.62, 1, 0.8, 1, 0); } for (let i = 0; i < 4; i++) b.mellan([Math.cos(i * 1.57) * 0.5, 0.08, R + 2.4 + Math.sin(i * 1.57) * 0.5], [0, 0.52, R + 2.4], 0.08, 'trad'); }
      if (n >= 4) duk(b, R * 0.66, H * 0.7, -R - 1.9, -1.2); if (n >= 5) { ren(b, R + 1.7, 0.6, 2.4); b.vid(R + 1.9, 0, -1.4, 0.4, (q) => { for (const s of [-1, 1]) { q.mellan([s * 0.36, 0.1, -1.1], [s * 0.36, 0.1, 1.2], 0.06, 'plank'); q.mellan([s * 0.36, 0.1, 1.2], [s * 0.2, 0.62, 1.55], 0.05, 'plank'); } q.rund(0.86, 0.14, 1.9, 0.04, 'tra', 0, 0.36, 0); q.rund(0.7, 0.2, 1.2, 0.07, 'tegel', 0, 0.52, -0.2); }); }
    }, (l) => { l.ytor([[[-0.3, 0.12, R * 1.012], [0.3, 0.12, R * 1.012], [0, H * 0.32, R * 0.75]]], '#ffb347', 0, 0, 0, 0, 0, 0, 0.1, [0, 0, -9]); if (n >= 3) { l.kon(0.34, 0.95, 5, '#ff9a3c', 0, 0.7, R + 2.4, 0, 0, 0, 0.1); l.kon(0.18, 0.62, 5, '#ffe08a', 0.05, 0.62, R + 2.55, 0, 1, 0, 0.05); } });
  },
  // bastun: rund tunna med rök, och en vak med stege från nivå 3
  bastu(n) {
    const L = 3 + Math.min(n, 4) * 0.4, R = 1.35;
    return par((b) => {
      for (const z of [-L / 2 + 0.5, L / 2 - 0.5]) b.rund(2.3, 0.5, 0.4, 0.06, 'trad', 0, 0.25, z); b.svarv([[R, -L / 2], [R, L / 2]], 14, (i, j) => (j % 2 ? 'tra' : tona('tra', -0.05)), 0, 0.42 + R, 0, PI / 2, 0, 0, 1, 1, 0.02); for (const z of [-L / 2 + 0.35, 0, L / 2 - 0.35]) b.svarv([[R + 0.05, z - 0.07], [R + 0.05, z + 0.07]], 14, 'kol', 0, 0.42 + R, 0, PI / 2);
      b.svarv([[R - 0.12, 0], [R - 0.12, 0.05]], 14, 'plank', 0, 0.42 + R, L / 2 - 0.08, PI / 2); b.rund(0.95, 1.75, 0.1, 0.03, n >= 2 ? 'gran' : 'trad', -0.3, 1.45, L / 2 + 0.03); b.kula(0.07, 'senap', 0.02, 1.4, L / 2 + 0.12, 1, 1, 1, 0); b.rund(1.9, 0.2, 0.8, 0.04, 'plank', 0, 0.25, L / 2 + 0.5); b.rund(1.9, 0.24, L + 0.1, [0.5, 0.1], 'snon', 0, 0.42 + R * 1.94, 0, 0, 0, 0, 0.7, 1);
      b.svarv([[0.13, 0], [0.12, 1.3]], 7, 'kol', 0.55, 0.5 + R * 1.8, -L * 0.2); b.svarv([[0.24, 1.28], [0.04, 1.46]], 7, 'mork', 0.55, 0.5 + R * 1.8, -L * 0.2); if (n >= 2) { vedtrave(b, 2.3, 0, -0.3, PI / 2); b.svarv([[0.24, 0], [0.3, 0.5]], 8, 'plank', 1.2, 0, L / 2 + 0.7); b.mellan([1.2, 0.45, L / 2 + 0.7], [1.5, 1.1, L / 2 + 0.75], 0.035, 'tra'); }
      if (n >= 3) { const z = L / 2 + 2.9; b.svarv([[1.25, 0.02], [1.0, 0.16]], 10, 'istapp', 0.3, 0, z); b.svarv([[1.0, 0.16], [0.95, 0.1]], 10, '#2d6d9b', 0.3, 0, z); b.svarv([[0.95, 0.1], [0, 0.1]], 10, '#3b86b8', 0.3, 0, z); for (const s of [-1, 1]) b.mellan([0.3 + s * 0.26, 0.1, z - 0.6], [0.3 + s * 0.26, 1.1, z - 1.05], 0.045, 'plank'); for (const y of [0.4, 0.75]) b.mellan([0.04, y, z - 0.74 - y * 0.2], [0.56, y, z - 0.74 - y * 0.2], 0.035, 'plank'); }
      if (n >= 4) { for (const [z, f] of [[-0.7, 'tegel'], [0, 'gradde'], [0.7, 'himmel']]) b.rund(0.06, 1.1, 0.55, 0.02, f, -R - 0.95, 1.25, z); b.mellan([-R - 0.95, 1.8, -1.2], [-R - 0.95, 1.8, 1.2], 0.045, 'trad'); for (const z of [-1.2, 1.2]) b.mellan([-R - 0.95, 0, z], [-R - 0.95, 1.95, z], 0.06, 'trad'); } if (n >= 5) { snava(b, [-1.5, 3.1, L / 2 + 0.3], [1.5, 3.1, L / 2 + 0.3], 8, 0.22); }
    }, (l) => { fonster(l, null, 0.62, 1.95, L / 2 + 0.02, 0.5, 0.5); if (n >= 5) kulor(l, [-1.5, 3.02, L / 2 + 0.3], [1.5, 3.02, L / 2 + 0.3], 9, 0.22); });
  },
  // norrskenstornet: man går upp och tittar på himlen
  torn(n) {
    const H = 3.2 + n * 0.85, w = 2.1;
    return par((b) => {
      for (const x of [-1, 1]) for (const z of [-1, 1]) { b.mellan([x * (w / 2 + 0.75), 0, z * (w / 2 + 0.75)], [x * w / 2, H, z * w / 2], 0.13, 'trad', 6, 0.11); b.kula(0.34, 'snon', x * (w / 2 + 0.75), 0.1, z * (w / 2 + 0.75), 1, 0.6, 1, 0); }
      for (let k = 0; k < Math.floor(H / 1.5); k++) { const y = 0.5 + k * 1.5, e = (u) => w / 2 + 0.75 * (1 - u / H), a = e(y), c = e(y + 1.3); for (const s of [-1, 1]) { b.mellan([-a, y, s * a], [c, y + 1.3, s * c], 0.06, 'plank'); b.mellan([s * a, y, a], [s * c, y + 1.3, -c], 0.06, 'plank'); } }
      b.rund(w + 1.1, 0.2, w + 1.1, 0.04, 'plank', 0, H, 0); for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) b.mellan([x * (w / 2 + 0.42), H, z * (w / 2 + 0.42)], [x * (w / 2 + 0.42), H + 0.95, z * (w / 2 + 0.42)], 0.05, 'gradde'); for (const s of [-1, 1]) { b.rund(w + 0.95, 0.1, 0.1, 0.03, 'gradde', 0, H + 0.95, s * (w / 2 + 0.42)); b.rund(0.1, 0.1, w + 0.95, 0.03, 'gradde', s * (w / 2 + 0.42), H + 0.95, 0); }
      for (const s of [-1, 1]) b.mellan([1.8 + s * 0.24, 0, 2.6], [0.9 + s * 0.24, H, w / 2 + 0.4], 0.05, 'trad'); for (let i = 1; i < H * 2.2; i++) { const u = i / (H * 2.2); b.mellan([1.56 - 0.9 * u, H * u, 2.6 - (2.2 - w / 2) * u], [2.04 - 0.9 * u, H * u, 2.6 - (2.2 - w / 2) * u], 0.035, 'plank', 4); }
      if (n >= 2) { b.lada(w * 0.86, 1.7, w * 0.86, 'falu', 0, H + 0.95, 0, 0, 0, 0, 0.03); for (const x of [-1, 1]) for (const z of [-1, 1]) b.rund(0.14, 1.75, 0.14, 0.03, 'gradde', x * w * 0.43, H + 0.97, z * w * 0.43); b.kon(w * 0.98, 1.5, 4, 'trad', 0, H + 2.5, 0, 0, PI / 4); b.kon(w * 0.92, 1.35, 4, 'snon', 0, H + 2.68, 0, 0, PI / 4, 0, 0.03); } if (n >= 3) { b.mellan([0.55, H + 0.1, 1.35], [0.55, H + 1.0, 1.35], 0.05, 'kol'); b.vid(0.55, H + 1.15, 1.35, 0.5, (q) => { q.svarv([[0.14, -0.55], [0.17, 0.5]], 9, 'natt', 0, 0, 0, PI / 2); q.svarv([[0.19, 0.4], [0.19, 0.55]], 9, 'senap', 0, 0, 0, PI / 2); }, 1, -0.6); }
      if (n >= 4) { b.svarv([[0.06, 0], [0.04, 1.6]], 6, 'vit', 0, H + 3.2, 0); b.vid(0.05, H + 4.3, 0, 0, (q) => { for (let i = 0; i < 3; i++) q.lada(0.5, 0.6 - i * 0.12, 0.05, i % 2 ? 'gradde' : 'turkos', 0.28 + i * 0.46, 0, 0, 0, i % 2 ? 0.25 : -0.2); }); }
    }, (l) => { if (n >= 2) { fonster(l, null, 0, H + 1.05, w * 0.44, 0.8, 0.7); fonster(l, null, -w * 0.44, H + 1.05, 0, 0.8, 0.7, -PI / 2); } if (n >= 5) kulor(l, [-w / 2 - 0.4, H + 0.84, w / 2 + 0.5], [w / 2 + 0.4, H + 0.84, w / 2 + 0.5], 9, 0.1); });
  },
  // skidliften: stolpar upp mot fjället med stolar i linan
  lift(n) {
    const S = 2 + Math.min(n, 4), D = 4.6;
    return par((b) => {
      stock(b, 2.6, 2.4, 2, '#6b4a3a', 0, 0, 1.2); snotak(b, 3.5, 1.2, 3.2, 2, '#5a3e31', { tapp: 1 }); b.rund(1.1, 0.9, 0.12, 0.03, 'mork', 0, 1.25, 2.46); b.svarv([[0.9, -0.1], [0.9, 0.1]], 12, 'tegel', 0, 3.7, 1.2); b.svarv([[0.6, -0.13], [0.6, 0.13]], 12, 'gradde', 0, 3.7, 1.2); let p = null;
      for (let i = 0; i < S; i++) { const z = -0.9 - i * D, y = 4 + i * 0.7, bas = Math.max(0, i * 0.55 - 0.4); b.svarv([[0.19, bas - 0.6], [0.13, y]], 7, 'senap', 0, 0, z); b.rund(1.9, 0.16, 0.2, 0.04, 'kol', 0, y, z); for (const s of [-1, 1]) { b.svarv([[0.16, -0.05], [0.16, 0.05]], 8, 'mork', s * 0.85, y + 0.1, z, 0, 0, PI / 2); const q = [s * 0.85, y + 0.22, z]; if (p) b.mellan([s * 0.85, p[0], p[1]], q, 0.028, 'mork', 3); else b.mellan([s * 0.85, 3.7, 1.2], q, 0.028, 'mork', 3); } b.kula(0.4, 'snon', 0, bas, z, 1.3, 0.6, 1.3, 0); p = [y + 0.22, z]; }
      for (let i = 0; i < n + 1; i++) { const u = (i + 0.5) / (n + 1), z = -0.9 - u * (S - 1) * D, y = 4.2 + u * (S - 1) * 0.7, s = i % 2 ? 1 : -1; b.vid(s * 0.85, y - 1.45, z, 0, (q) => { q.mellan([0, 0.25, -0.1], [0, 1.45, 0], 0.03, 'kol'); q.rund(0.95, 0.09, 0.42, 0.03, 'tegel', 0, 0, 0); q.rund(0.95, 0.5, 0.08, 0.03, 'tegel', 0, 0.26, -0.22); if (n >= 3 && i % 2 === 0) { q.rund(0.34, 0.46, 0.3, 0.07, ['himmel', 'gran', 'senap'][i % 3], 0, 0.3, 0.02); q.kula(0.16, '#eebf98', 0, 0.68, 0.02); q.svarv([[0.17, 0.7], [0.12, 0.86], [0, 0.9]], 7, 'natt', 0, 0, 0.02); for (const e of [-1, 1]) q.mellan([e * 0.1, 0.05, 0.15], [e * 0.1, -0.4, 0.28], 0.05, 'natt'); q.rund(0.09, 0.04, 1.1, 0.02, 'gradde', 0.1, -0.44, 0.35); q.rund(0.09, 0.04, 1.1, 0.02, 'gradde', -0.1, -0.44, 0.35); } }); }
      if (n >= 5) for (const [x, f] of [[-1.9, 'tegel'], [1.9, 'himmel']]) { b.svarv([[0.07, 0], [0.05, 3.4]], 6, 'vit', x, 0, 3); b.lada(0.7, 0.9, 0.05, f, x + 0.38, 2.8, 3); b.lada(0.7, 0.2, 0.06, 'gradde', x + 0.38, 2.8, 3); }
    }, (l) => { fonster(l, null, 0, 1.25, 2.5, 0.9, 0.7); if (n >= 4) for (let i = 0; i < S; i++) l.kula(0.13, 'gula', 0, 4.25 + i * 0.7, -0.9 - i * D, 1, 1, 1, 0); });
  },
});

// ---------- fjället: natthimlen, norrskenet, höga toppar, björkarna och renarna ----------
export function fjallvarld(hojd, berg) {
  const g = new T.Group(); slumpa(17);
  const q = new T.SphereGeometry(205, 18, 14).toNonIndexed(), a = q.attributes.position, c = [], TON = [[0, '#5f86b8'], [0.1, '#4a6da6'], [0.25, '#33508a'], [0.5, '#22366a'], [1, '#141f45']].map(([u, f]) => [u, new T.Color(f)]), k = new T.Color();
  for (let i = 0; i < a.count; i += 3) { const y = Math.max(0, Math.min(1, (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 615 + (slump() - 0.5) * 0.03)); let j = 0; while (j < TON.length - 2 && y > TON[j + 1][0]) j++; k.copy(TON[j][1]).lerp(TON[j + 1][1], (y - TON[j][0]) / (TON[j + 1][0] - TON[j][0])); for (let n = 0; n < 3; n++) c.push(k.r, k.g, k.b); }
  q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const him = new T.Mesh(q, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })); him.position.y = -6; g.add(him);
  const p = []; for (let i = 0; i < 240; i++) { const u = slump() * 6.3, y = 0.22 + slump() * 0.72, h = Math.sqrt(1 - y * y); p.push(Math.cos(u) * h * 188, y * 188, Math.sin(u) * h * 188); } const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.add(new T.Points(sg, new T.PointsMaterial({ color: '#e8f0ff', size: 2, map: glodbild(), transparent: true, depthWrite: false, fog: false })));
  // norrskenet: tre böljande ridåer som tonar ut uppåt
  const N = 44, sken = []; for (const [R, h0, h1, f0, f1, u0, u1] of [[172, 40, 84, '#4dffb0', '#3a8cff', -2.75, -0.55], [178, 62, 112, '#7dffca', '#a24dff', -2.2, 0.15], [166, 34, 62, '#4de0ff', '#5a6bff', -3.3, -1.7]]) {
    const P = new Float32Array((N + 1) * 12), F = new Float32Array((N + 1) * 12), I = [], A = new T.Color(f0), B = new T.Color(f1); for (let i = 0; i <= N; i++) { const e = Math.sin(i / N * PI) ** 0.7; for (const [j, col, s] of [[0, A, 0], [1, A, 0.26], [2, B, 0.07], [3, B, 0]]) F.set([col.r * s * e, col.g * s * e, col.b * s * e], (i * 4 + j) * 3); if (i < N) for (const j of [0, 1, 2]) { const v = i * 4 + j; I.push(v, v + 4, v + 1, v + 1, v + 4, v + 5); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('color', new T.BufferAttribute(F, 3)); G.setIndex(I); const m = new T.Mesh(G, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false, fog: false })); m.frustumCulled = false; m.userData = { R, h0, h1, u0, u1 }; g.add(m); sken.push(m);
  }
  g.userData.ror = (t) => sken.forEach((m, s) => { const { R, h0, h1, u0, u1 } = m.userData, P = m.geometry.attributes.position; for (let i = 0; i <= N; i++) { const u = i / N, v = u0 + (u1 - u0) * u + Math.sin(u * 9 + t * 0.35 + s) * 0.035, r = R + Math.sin(u * 14 - t * 0.5) * 7, y = Math.sin(u * 7 + t * 0.3 + s * 2) * 6, x = Math.cos(v) * r, z = Math.sin(v) * r, topp = h1 + Math.sin(u * 23 + t * 0.9) * 9; P.setXYZ(i * 4, x, h0 + y, z); P.setXYZ(i * 4 + 1, x, h0 + y + (topp - h0) * 0.16, z); P.setXYZ(i * 4 + 2, x, h0 + y + (topp - h0) * 0.5, z); P.setXYZ(i * 4 + 3, x * 0.99, topp + y, z * 0.99); } P.needsUpdate = true; });
  g.userData.ror(0); const man = lampa('#dfe9ff', 60, 0.6); man.material.fog = false; man.position.set(-66, 92, -150); g.add(man);
  g.add(bygg((b) => { for (let i = 0; i < 11; i++) { const u = -PI * (0.04 + i / 10 * 0.92), R = 88 + slump() * 22; berg(b, Math.cos(u) * R, Math.sin(u) * R, 22 + slump() * 12, 26 + slump() * 26, slump() * 3, i % 2 ? '#51648f' : '#5c6f9a'); } }).modell(false));
  g.add(bygg((b) => {
    // fjällbjörkarna: låga och krokiga, med snö i grenarna
    for (let i = 0, n = 0; i < 400 && n < 46; i++) { const x = (slump() - 0.5) * 92, z = 26 - slump() * 92; if ((Math.abs(x) < 23 && z > -48) || (Math.abs(x) < 9 && z > -58) || (Math.abs(x - 17) < 5 && z < -8 && z > -42)) continue; n++; b.vid(x, hojd(x, z) - 0.1, z, slump() * 6, (q) => { const h = 1.6 + slump() * 1.3; let a0 = [0, 0, 0]; for (let j = 0; j < 3; j++) { const e = [a0[0] + (slump() - 0.4) * 0.5, a0[1] + h / 3, (slump() - 0.5) * 0.4]; q.mellan(a0, e, 0.12 - j * 0.03, j % 2 ? 'vit' : '#d9dbe2', 5, 0.09 - j * 0.025); if (j) for (const s of [-1, 1]) q.mellan(e, [e[0] + s * (0.6 + slump() * 0.5), e[1] + 0.5, e[2] + (slump() - 0.5)], 0.04, '#6d5a55', 4, 0.012); a0 = e; } q.kula(0.42, 'snon', a0[0], a0[1] + 0.25, a0[2], 1.5, 0.6, 1.2, 0); q.kula(0.3, '#eef4fb', a0[0] + 0.6, a0[1] - 0.15, a0[2], 1.3, 0.6, 1, 0); }); }
    // stenrösen som visar leden, snölyktor runt sjön och renarna
    for (const [x, z, s] of [[-20, -26, 1], [21, -30, 1.2], [-22, 6, 0.9], [20.5, 14, 1.1], [-7, -45, 1]]) b.vid(x, hojd(x, z) - 0.05, z, s, (q) => { for (let i = 0; i < 5; i++) q.kula(0.62 - i * 0.1, i % 2 ? 'sten' : 'stenm', Math.sin(i * 2) * 0.08, 0.3 + i * 0.44, 0, 1.2, 0.62, 1, 0, 0.09); q.kula(0.3, 'snon', 0, 2.42, 0, 1.2, 0.5, 1, 0); }, s);
    for (const [x, z] of LYKTOR) { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const u = i / (6 - r) * 6.283 + r * 0.5, e = 0.44 - r * 0.1; b.kula(0.17, 'snon', x + Math.cos(u) * e, 0.13 + r * 0.24, z + Math.sin(u) * e, 1, 1, 1, 0); } b.kula(0.16, 'snon', x, 1.12, z, 1, 1, 1, 0); }
    ren(b, -19.5, -20, 1.1, hojd(-19.5, -20)); ren(b, -22, -17.4, 2.1, hojd(-22, -17.4), 0.86); ren(b, 20.4, 4.5, -1.9, 0, 0.95); ren(b, 21.6, 7.4, -1.2, 0, 0.75);
  }).modell(false)); g.add(bygg((l) => { for (const [x, z] of LYKTOR) l.kula(0.2, '#ffc766', x, 0.36, z, 1, 1.2, 1, 0); }).modell(false, LYSER));
  for (const [x, z] of LYKTOR) { const l = lampa('#ffb85c', 3, 0.5); l.position.set(x, 0.5, z); g.add(l); } return g;
}
const LYKTOR = [[-15.6, -24], [15.4, -24.6], [-16.4, -2], [16.2, 9.5], [-15.8, 8.5], [16.6, 20], [-5.4, -30.6], [5.6, -31.4]];
