// Rinkens tio byggen. Varje nivå lägger till något man ser: fler bänkar, varmare stuga, högre läktare, större tavla.
import { T, Bygge, bygg, tona, LYSER, ISYTA, GLAS, slumpa, slump } from './form.js';
import { nummer } from './figur.js';
import { IS } from './balans.js';

export const PLATSER = { bank: [-11.6, 0, 6], stuga: [-9.6, 0, -28.6], kiosk: [9.4, 0, -27.4], garage: [4.6, 0, -37], laktare: [-12.4, 0, -9], tavla: [0, 0, -25.6], ljus: [11.2, 0, 14], is: [0, 0, 3], sarg: [-6, 0, 22.4], tak: [8, 11, -9] };
const PI = Math.PI, F3 = ['tegel', 'senap', 'gran'], LAMPOR = ['gula', '#ff8a5c', '#8fe0a0', '#8fd0ff', '#ffa8c0'];
export const par = (f, l, m = 1.1) => { const g = new T.Group(), b = new Bygge().fot(m, 0.26); f(b); g.add(b.modell()); if (l) g.add(bygg(l).modell(false, LYSER)); return g; };

// ---------- byggdelarna som alla hus delar ----------
// ett fönster: glaset läggs i den lysande delen, karmen, luckorna och snön på blecket i den vanliga
export const fonster = (l, b, x, y, z, bb = 0.8, h = 0.9, ry = 0, { lucka = 0, stjarna = 0 } = {}) => {
  if (l) l.vid(x, y, z, ry, (q) => { q.lada(bb, h, 0.05, '#ffd071', 0, 0, 0, 0, 0, 0, 0); q.lada(bb, h * 0.42, 0.056, '#ffe7a8', 0, -h * 0.29, 0, 0, 0, 0, 0); if (stjarna) q.svarv([[0.17, -0.03], [0.17, 0.03]], 5, '#fff6d8', 0, 0.06, 0.05, PI / 2); });
  if (b) b.vid(x, y, z, ry, (q) => { q.rund(bb + 0.26, 0.14, 0.17, 0.03, 'gradde', 0, h / 2 + 0.03, 0.02); q.rund(bb + 0.3, 0.1, 0.26, 0.03, 'gradde', 0, -h / 2 - 0.02, 0.05); q.rund(bb + 0.22, 0.09, 0.2, 0.035, 'snon', 0, -h / 2 + 0.06, 0.08); for (const s of [-1, 1]) q.rund(0.12, h, 0.14, 0.025, 'gradde', s * (bb / 2 + 0.05), 0, 0.01); q.lada(0.05, h, 0.09, 'gradde', 0, 0, 0.01); q.lada(bb, 0.05, 0.09, 'gradde', 0, h * 0.08, 0.01); if (lucka) for (const s of [-1, 1]) { q.rund(bb * 0.48, h + 0.08, 0.07, 0.02, lucka, s * (bb * 0.76 + 0.12), 0, 0.02); for (const k of [-1, 0, 1]) q.lada(bb * 0.34, 0.05, 0.02, tona(lucka, -0.07), s * (bb * 0.76 + 0.12), k * h * 0.26, 0.062, 0, 0, 0, 0); } });
};
// timmervägg: runda stockar som korsar varandra i hörnen, på en stenfot
export const stock = (b, w, d, h, farg, x = 0, y = 0, z = 0) => { const n = Math.round(h / 0.34), s = h / n; b.rund(w + 0.1, 0.22, d + 0.1, 0.05, 'sten', x, y + 0.08, z); b.lada(w - 0.1, h, d - 0.1, tona(farg, -0.09), x, y + h / 2, z); for (let i = 0; i < n; i++) { const yy = y + s * (i + 0.5); for (const e of [-1, 1]) { b.rund(w + 0.44, s * 0.94, 0.2, [0.03, 0.09], farg, x, yy, z + e * (d / 2 - 0.05), 0, 0, 0, 1, 1, 0.08); b.rund(0.2, s * 0.94, d + 0.44, [0.03, 0.09], farg, x + e * (w / 2 - 0.05), yy - s * 0.5 * (i ? 1 : 0), z, 0, 0, 0, 1, 1, 0.08); } } };
// panelvägg: målad låda med lockläkt, vita knutar och stenfot
const panel = (b, w, d, h, farg, x = 0, y = 0, z = 0) => {
  b.rund(w + 0.14, 0.26, d + 0.14, 0.05, 'sten', x, y + 0.1, z); b.lada(w, h, d, farg, x, y + h / 2, z, 0, 0, 0, 0.02); const L = tona(farg, 0.035);
  for (const e of [-1, 1]) { const nx = Math.max(2, Math.round(w / 0.5)), nz = Math.max(2, Math.round(d / 0.5)); for (let i = 1; i < nx; i++) b.lada(0.09, h, 0.05, L, x - w / 2 + i * w / nx, y + h / 2, z + e * d / 2, 0, 0, 0, 0.05); for (let i = 1; i < nz; i++) b.lada(0.05, h, 0.09, L, x + e * w / 2, y + h / 2, z - d / 2 + i * d / nz, 0, 0, 0, 0.05); for (const s of [-1, 1]) b.rund(0.24, h, 0.24, 0.03, 'gradde', x + s * w / 2, y + h / 2, z + e * d / 2); b.lada(w, 0.14, 0.09, 'gradde', x, y + h - 0.06, z + e * d / 2); }
};
export const tappar = (b, n, x0, x1, y, z, s = 1) => { for (let i = 0; i < n; i++) { const h = (0.16 + ((i * 7 + 3) % 5) * 0.075) * s; b.kon(0.045 * s, h, 5, 'istapp', x0 + (x1 - x0) * (i + 0.5) / n, y - h / 2, z, PI, i, 0, 0.03); } };
// sadeltak med gavel, vindskivor, tjock snö i två lager, nock och istappar
export const snotak = (b, w, h, d, y, gavel = 'falu', { tapp = 1 } = {}) => {
  const v = Math.atan2(h, w / 2), L = Math.hypot(w / 2, h) + 0.42; b.tak(w - 0.5, h - 0.12, d - 0.5, gavel, 0, y, 0, 0, 0.03); for (let i = 1; i < 6; i++) { const x = (i / 6 - 0.5) * (w - 0.6), hh = (1 - Math.abs(x) / (w / 2)) * (h - 0.2); for (const e of [-1, 1]) b.lada(0.08, hh, 0.05, tona(gavel, 0.035), x, y + hh / 2, e * (d / 2 - 0.24), 0, 0, 0, 0.04); }
  for (const s of [-1, 1]) {
    const lagg = (l, t, dd, f, ut, up, fas, ton) => b.rund(l, t, dd, fas, f, s * (Math.cos(v) * (L / 2 + ut - 0.02) - 0.0) - s * Math.sin(-v) * 0 , y + h - Math.sin(v) * (L / 2 + ut) + up, 0, 0, 0, -s * v, 1, 1, ton);
    lagg(L, 0.13, d + 0.24, 'trad', 0, 0.07, 0.03, 0.03); lagg(L - 0.02, 0.27, d + 0.36, 'snon', 0.02, 0.24, 0.09, 0.02); lagg(L * 0.62, 0.17, d * 0.86, '#f7fafc', -L * 0.12, 0.4, 0.07, 0.03);
    for (const e of [-1, 1]) b.rund(L, 0.2, 0.09, 0.025, 'gradde', s * Math.cos(v) * L / 2, y + h - Math.sin(v) * L / 2 + 0.03, e * (d / 2 + 0.08), 0, 0, -s * v);
    if (tapp) b.vid(s * (Math.cos(v) * L), y + h - Math.sin(v) * L + 0.05, 0, PI / 2, (q) => tappar(q, Math.round(d * 1.3), -d / 2, d / 2, 0, 0));
  }
  b.rund(0.42, 0.3, d + 0.3, 0.12, '#f7fafc', 0, y + h + 0.22, 0);
};
// snö på ett platt tak: en mjuk kudde med några drivor
const snokudde = (b, w, d, x, y, z, rx = 0) => b.vid(x, y, z, 0, (q) => { q.rund(w, 0.26, d, 0.1, 'snon', 0, 0.1, 0, 0, 0, 0, 0.98, 0.96); q.rund(w * 0.55, 0.18, d * 0.6, 0.08, '#f7fafc', -w * 0.12, 0.24, 0); q.rund(w * 0.3, 0.14, d * 0.45, 0.06, '#f7fafc', w * 0.27, 0.22, d * 0.06); }, 1, rx);
export const skorsten = (b, x, y, z) => { b.rund(0.62, 1.7, 0.62, 0.05, '#a5604a', x, y, z); for (let i = 0; i < 4; i++) b.lada(0.65, 0.035, 0.65, '#7f4536', x, y - 0.5 + i * 0.36, z, 0, 0, 0, 0); b.rund(0.8, 0.16, 0.8, 0.04, 'stenm', x, y + 0.86, z); b.rund(0.74, 0.18, 0.74, 0.07, 'snon', x, y + 1.0, z); };
export const dorr = (b, x, y, z, farg = 'gran', krans = 0) => { b.rund(1.32, 2.2, 0.12, 0.03, 'gradde', x, y + 1.08, z); b.rund(1.04, 2.0, 0.14, 0.03, farg, x, y + 1.0, z + 0.03); for (const k of [-1, 0, 1]) b.lada(0.03, 1.9, 0.02, tona(farg, -0.08), x + k * 0.26, y + 1.0, z + 0.105, 0, 0, 0, 0); b.kula(0.07, 'senap', x + 0.38, y + 1.0, z + 0.14, 1, 1, 1, 0); if (krans) { b.lagg(new T.TorusGeometry(0.25, 0.09, 5, 9), 'gran', x, y + 1.5, z + 0.14, 0, 0, 0, 0.14); for (const s of [-1, 1]) b.rund(0.16, 0.11, 0.06, 0.02, 'tegel', x + s * 0.08, y + 1.26, z + 0.22, 0, 0, s * 0.5); } };
export const vedtrave = (b, x, y, z, ry = 0) => b.vid(x, y, z, ry, (q) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) { q.svarv([[0.17, -0.45], [0.17, 0.45]], 7, 'trad', (i - (4 - r) / 2) * 0.35, 0.17 + r * 0.29, 0, PI / 2, 0, 0, 1, 1, 0.1); q.svarv([[0.135, 0], [0.135, 0.02]], 7, 'plank', (i - (4 - r) / 2) * 0.35, 0.17 + r * 0.29, 0.45, PI / 2); } q.rund(1.5, 0.12, 0.8, 0.05, 'snon', 0, 0.98, 0); });
const flagga = (b, x, z, h, f, f2, ry = 0) => { b.svarv([[0.09, 0], [0.06, h]], 7, 'vit', x, 0, z); b.kula(0.13, 'senap', x, h + 0.08, z, 1, 1, 1, 0); b.vid(x, h - 0.6, z, ry, (q) => { for (let i = 0; i < 3; i++) { q.lada(0.6, 0.95 - i * 0.1, 0.05, i % 2 ? tona(f, 0.04) : f, 0.32 + i * 0.55, -i * 0.05, i % 2 ? 0.07 : 0, 0, i % 2 ? 0.25 : -0.2); q.lada(0.6, 0.2, 0.056, f2, 0.32 + i * 0.55, -i * 0.05, i % 2 ? 0.07 : 0, 0, i % 2 ? 0.25 : -0.2); } }); };
export const kulor = (l, a, c, n, hang, r = 0.1, F = LAMPOR) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; l.kula(r, F[i % F.length], a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - Math.sin(u * PI) * hang, a[2] + (c[2] - a[2]) * u, 1, 1.15, 1, 0); } };
export const snava = (b, a, c, n, hang) => { let p = a; for (let i = 1; i <= n; i++) { const u = i / n, q = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - Math.sin(u * PI) * hang, a[2] + (c[2] - a[2]) * u]; b.mellan(p, q, 0.022, 'mork', 3); p = q; } };

export const HUS = {
  bank(n) {
    const L = 3.6 + Math.min(n, 5) * 0.55, e = L / 2;
    return par((b) => {
      for (const z of [-e + 0.4, e - 0.4]) { b.rund(0.78, 0.16, 0.34, 0.04, 'trad', 0, 0.08, z); b.rund(0.5, 0.4, 0.24, 0.04, 'trad', 0, 0.28, z); }
      for (const k of [-1, 0, 1]) b.rund(0.27, 0.13, L, 0.035, 'plank', k * 0.29, 0.53, 0, 0, 0, 0, 1, 1, 0.1); if (n === 1) { b.rund(0.7, 0.1, 0.8, 0.04, 'snon', 0, 0.63, -e + 0.55); b.svarv([[0.13, 0], [0.13, 0.35]], 7, 'himmel', 0.05, 0.6, e - 0.6); b.svarv([[0.06, 0], [0.05, 0.1]], 6, 'vit', 0.05, 0.95, e - 0.6); }
      if (n >= 2) { for (const k of [0, 1]) b.rund(0.1, 0.3, L, 0.03, 'plank', -0.47 - k * 0.04, 0.86 + k * 0.36, 0, 0, 0, 0.12, 1, 1, 0.1); for (const z of [-e + 0.4, e - 0.4]) b.rund(0.12, 1.0, 0.16, 0.03, 'trad', -0.55, 0.95, z, 0, 0, 0.12); for (const [z, f] of [[e - 0.4, 'himmel'], [e - 0.78, 'tegel']]) { b.svarv([[0.13, 0], [0.13, 0.32], [0.07, 0.4]], 7, f, 0.18, 0.6, z); b.svarv([[0.06, 0], [0.05, 0.1]], 6, 'vit', 0.18, 1.0, z); } }
      if (n >= 3) for (let i = 0; i < 3; i++) { b.rund(0.8, 0.13, 0.92, 0.05, F3[i], 0, 0.66, (i - 1) * 1.3); b.lada(0.82, 0.135, 0.12, 'gradde', 0, 0.66, (i - 1) * 1.3 + 0.24, 0, 0, 0, 0); }
      if (n >= 4) {
        for (const z of [-e, e]) for (const x of [-0.95, 0.75]) { b.rund(0.17, 2.8, 0.17, 0.03, 'trad', x, 1.4, z); b.mellan([x, 2.3, z], [x + (x < 0 ? 0.45 : -0.45), 2.72, z], 0.05, 'trad'); }
        b.vid(-0.08, 2.86, 0, 0, (q) => { q.rund(2.4, 0.15, L + 0.7, 0.03, 'falu', 0, 0, 0); q.rund(0.1, 0.24, L + 0.76, 0.02, 'gradde', 1.2, 0, 0); q.rund(2.3, 0.26, L + 0.6, 0.1, 'snon', -0.02, 0.19, 0); q.rund(1.3, 0.16, L * 0.6, 0.07, '#f7fafc', 0.1, 0.34, -0.3); q.vid(1.24, -0.1, 0, PI / 2, (r) => tappar(r, Math.round(L * 1.6), -e, e, 0, 0)); }, 1, 0, 0.12);
      }
      if (n >= 5) { b.lada(0.1, 2.0, L, 'falu', -0.95, 1.25, 0, 0, 0, 0, 0.02); for (let i = 1; i < L * 2; i++) b.lada(0.05, 2.0, 0.08, tona('falu', 0.035), -0.89, 1.25, -e + i * 0.5, 0, 0, 0, 0.05); b.rund(0.14, 0.12, L, 0.03, 'gradde', -0.92, 2.22, 0); }
      if (n >= 6) { b.rund(0.1, 0.12, 2.4, 0.03, 'gradde', -0.82, 1.95, -e + 1.6); for (let i = 0; i < 5; i++) { const z = -e + 0.65 + i * 0.47; b.mellan([-0.62, 0.72, z], [-0.78, 2.2, z], 0.035, 'plank'); b.rund(0.05, 0.12, 0.34, 0.02, 'mork', -0.56, 0.74, z + 0.1); } for (const [z, f] of [[0.5, 'senap'], [1.2, 'himmel']]) { b.rund(0.2, 0.62, 0.42, 0.06, f, -0.76, 1.55, z); b.rund(0.22, 0.1, 0.44, 0.03, 'gradde', -0.76, 1.32, z); } }
      if (n >= 7) { const z = -e - 0.8; b.rund(0.76, 0.76, 0.76, 0.06, 'kol', 0.1, 0.48, z); for (const s of [-1, 1]) b.rund(0.14, 0.14, 0.6, 0.02, 'mork', 0.1 + s * 0.28, 0.07, z); b.rund(0.9, 0.09, 0.9, 0.03, 'mork', 0.1, 0.89, z); b.svarv([[0.11, 0.9], [0.1, 2.9]], 7, 'kol', 0.1, 0, z); b.svarv([[0.2, 2.88], [0.05, 3.06]], 7, 'mork', 0.1, 0, z); b.svarv([[0.15, 0.94], [0.18, 1.05], [0.14, 1.2]], 7, 'tegel', 0.32, 0, z + 0.16); }
      if (n >= 8) snava(b, [1.12, 2.86, -e], [1.12, 2.86, e], 8, 0.2);
    }, (l) => { if (n >= 7) { l.lada(0.05, 0.32, 0.4, 'glod', 0.49, 0.46, -e - 0.8, 0, 0, 0, 0); l.lada(0.055, 0.16, 0.24, '#ffd97a', 0.49, 0.41, -e - 0.8, 0, 0, 0, 0); } if (n >= 8) kulor(l, [1.12, 2.8, -e], [1.12, 2.8, e], 11, 0.2); });
  },
  stuga(n) {
    const w = 5 + Math.min(n, 4) * 0.35, h = n >= 4 ? 3.7 : 2.7, d = 5.4, z1 = d / 2;
    const rutor = (l, b) => { if (n === 1) { fonster(l, b, 0.95, 1.4, 2.02, 0.85, 0.8, 0, { lucka: 'gran' }); return; } const o = { lucka: 'gran', stjarna: n >= 3 }; fonster(l, b, 1.05, 1.6, z1 + 0.05, 1.0, 1, 0, o); fonster(l, b, -w / 2 - 0.04, 1.6, 0, 1.2, 1, -PI / 2, o); fonster(l, b, w / 2 + 0.04, 1.6, -1.2, 1, 1, PI / 2); fonster(l, b, 0, h + 0.85, z1 + 0.24, 0.8, 0.75, 0, { stjarna: 1 }); if (n >= 4) for (const s of [-1, 1]) fonster(l, b, s * w * 0.3, 3.1, z1 + 0.05, 0.7, 0.6); if (n >= 5) fonster(l, b, w / 2 + 1.5, 1.3, 1.95, 0.9, 0.8); };
    return par((b) => {
      if (n === 1) { stock(b, 4, 4, 2.3, 'tra'); snotak(b, 5.2, 1.8, 4.8, 2.3, 'tra'); dorr(b, -0.75, 0.05, 2.06, 'trad'); b.rund(1.5, 0.18, 0.7, 0.05, 'sten', -0.75, 0.08, 2.5); }
      else {
        panel(b, w, d, h, 'falu'); snotak(b, w + 1.1, 2.3, d + 0.9, h, 'falu'); dorr(b, -0.95, 0.12, z1 + 0.05, 'gran', n >= 3);
        for (let i = 0; i < 4; i++) b.rund(w * 0.84, 0.16, 0.42, 0.03, 'plank', 0, 0.14, z1 + 0.24 + i * 0.43, 0, 0, 0, 1, 1, 0.09); b.rund(1.5, 0.14, 0.45, 0.04, 'sten', -0.95, 0.06, z1 + 2.0);
      }
      skorsten(b, w * 0.24, h + (n === 1 ? 1.5 : 1.95), -0.9);
      if (n >= 3) { for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) { b.rund(0.18, 2.4, 0.18, 0.03, 'gradde', x, 1.25, z1 + 1.65); b.mellan([x, 1.9, z1 + 1.65], [x + (x < 0 ? 0.5 : -0.5), 2.38, z1 + 1.65], 0.05, 'gradde'); if (x > 0) for (let i = 0; i < 4; i++) b.lada(0.07, 0.75, 0.07, 'gradde', x, 0.6, z1 + 0.25 + i * 0.4); } b.rund(0.1, 0.1, 1.7, 0.03, 'gradde', w / 2 - 0.1, 1.0, z1 + 0.85); b.rund(w + 0.7, 0.15, 2.3, 0.03, 'trad', 0, 2.55, z1 + 0.95, 0.16); snokudde(b, w + 0.7, 2.3, 0, 2.62, z1 + 0.95, 0.16); tappar(b, 13, -w / 2 - 0.2, w / 2 + 0.2, 2.34, z1 + 2.08); }
      if (n >= 5) { panel(b, 3, 3.6, 2.4, 'falu', w / 2 + 1.5, 0, 0.1); b.rund(3.5, 0.16, 4.2, 0.03, 'trad', w / 2 + 1.55, 2.5, 0.1); snokudde(b, 3.5, 4.2, w / 2 + 1.55, 2.56, 0.1); tappar(b, 7, w / 2 + 0.1, w / 2 + 3.1, 2.44, 2.2); }
      if (n >= 6) { flagga(b, -w / 2 - 1.0, z1 + 0.6, 5.6, 'tegel', 'gradde', PI * 0.96); snava(b, [-w / 2, 2.4, z1 + 2.1], [w / 2, 2.4, z1 + 2.1], 10, 0.14); }
      vedtrave(b, -w / 2 - 0.65, 0, -1.1, PI / 2); if (n >= 2) { b.vid(w * 0.36, 0.2, z1 + 0.28, 0.5, (q) => { q.mellan([0, 0, 0], [-0.1, 1.6, -0.12], 0.035, 'plank'); q.rund(0.5, 0.5, 0.06, [0.04, 0.04], 'himmel', 0.02, 0.18, 0.04); }); }
      rutor(null, b);
    }, (l) => { rutor(l, null); if (n >= 6) kulor(l, [-w / 2, 2.34, z1 + 2.1], [w / 2, 2.34, z1 + 2.1], 15, 0.14); }, 1.5);
  },
  kiosk(n) {
    const w = 2.6 + Math.min(4, n) * 0.35;
    return par((b) => {
      b.rund(w + 0.2, 0.2, 2.4, 0.05, 'sten', 0, 0.08, 0); b.lada(w, 1.0, 2.2, 'turkos', 0, 0.62, 0, 0, 0, 0, 0.02); for (let i = 0; i < Math.round(w / 0.42); i++) b.lada(0.3, 0.72, 0.05, tona('turkos', 0.05), -w / 2 + (i + 0.5) * w / Math.round(w / 0.42), 0.62, 1.11, 0, 0, 0, 0.05);
      for (const s of [-1, 1]) { b.lada(0.14, 2.6, 2.1, 'turkos', s * (w / 2 - 0.04), 1.3, 0, 0, 0, 0, 0.02); for (let i = 1; i < 5; i++) b.lada(0.05, 2.6, 0.08, tona('turkos', 0.05), s * w / 2, 1.3, -1.05 + i * 0.42); b.rund(0.22, 2.6, 0.22, 0.03, 'gradde', s * w / 2, 1.3, 1.02); } b.lada(w, 2.6, 0.16, 'turkos', 0, 1.3, -1.05); b.lada(w - 0.2, 0.06, 0.5, 'plank', 0, 1.95, -0.75); for (let i = 0; i < 5; i++) b.svarv([[0.1, 0], [0.12, 0.26], [0.08, 0.34]], 6, ['tegel', 'senap', 'gran', 'plommon', 'himmel'][i], (i - 2) * w / 6, 1.98, -0.72);
      b.rund(w + 0.6, 0.14, 0.86, 0.04, 'plank', 0, 1.18, 1.22); for (const s of [-1, 1]) b.mellan([s * w * 0.4, 0.7, 1.12], [s * w * 0.4, 1.12, 1.5], 0.05, 'gradde');
      const m = 9; for (let i = 0; i < m; i++) { const x = -(w + 0.8) / 2 + (i + 0.5) * (w + 0.8) / m, f = i % 2 ? 'vit' : 'tegel'; b.lada((w + 0.8) / m, 0.09, 1.55, f, x, 2.72, 1.16, 0.34, 0, 0, 0.02); b.rund((w + 0.8) / m, 0.26, 0.06, [0.05, 0.02], f, x, 2.33, 1.9); }
      b.rund(w + 0.9, 0.18, 2.6, 0.04, 'trad', 0, 2.98, -0.25); snokudde(b, w + 0.8, 2.5, 0, 3.06, -0.25); tappar(b, 6, -w / 2 - 0.3, w / 2 + 0.3, 2.2, 1.92, 0.7);
      b.svarv([[0.2, 0], [0.27, 0.5]], 8, 'vit', -w / 2 + 0.6, 1.25, 1.24); b.svarv([[0.275, 0], [0.275, 0.1]], 8, 'tegel', -w / 2 + 0.6, 1.5, 1.24); b.svarv([[0.23, 0], [0.23, 0.03]], 8, 'trad', -w / 2 + 0.6, 1.74, 1.24); b.kula(0.09, 'vit', -w / 2 + 0.55, 1.8, 1.28, 1, 0.6, 1, 0);
      if (n >= 2) { b.rund(1.2, 0.05, 0.46, 0.02, 'stal', 0.45, 1.28, 1.24); for (let i = 0; i < 3; i++) { b.lagg(new T.TorusGeometry(0.13, 0.065, 6, 9), ['plank', '#a86a3a', 'rosa'][i], 0.08 + i * 0.37, 1.36, 1.26, PI / 2 - 0.35, 0, 0, 0.05); } }
      if (n >= 3) { b.svarv([[0.38, 3.36], [0.56, 3.6], [0.58, 4.28]], 10, 'vit', 0, 0, -0.2); b.svarv([[0.59, 3.82], [0.59, 4.02]], 10, 'tegel', 0, 0, -0.2); b.svarv([[0.5, 4.27], [0.5, 4.32]], 10, 'trad', 0, 0, -0.2); for (const [x, z] of [[-0.18, 0], [0.12, 0.16], [0.1, -0.18]]) b.kula(0.18, 'vit', x, 4.4, z - 0.2, 1, 0.7, 1, 1); b.lagg(new T.TorusGeometry(0.26, 0.08, 6, 10), 'vit', 0.68, 3.9, -0.2); }
      if (n >= 4) for (const [x, z] of [[-2.7, 2.7], [2.5, 3.1]]) { b.svarv([[0.72, 0.98], [0.72, 1.08]], 10, 'plank', x, 0, z); b.svarv([[0.3, 0], [0.1, 0.12], [0.08, 0.98]], 7, 'trad', x, 0, z); for (const [dx, dz, f] of [[0.24, 0.05, 'tegel'], [-0.26, 0.12, 'himmel']]) { b.svarv([[0.08, 1.08], [0.11, 1.28]], 7, f, x + dx, 0, z + dz); b.svarv([[0.09, 1.27], [0.09, 1.29]], 7, 'trad', x + dx, 0, z + dz); } for (const s of [-1, 1]) { b.svarv([[0.27, 0.5], [0.27, 0.6]], 8, s < 0 ? 'tegel' : 'gran', x + s * 0.95, 0, z + 0.1); b.svarv([[0.2, 0], [0.08, 0.5]], 6, 'trad', x + s * 0.95, 0, z + 0.1); } }
      if (n >= 5) { b.rund(0.86, 1.05, 1.9, 0.05, 'gradde', w / 2 + 0.95, 0.55, 0); b.rund(0.92, 0.13, 2.0, 0.04, 'tegel', w / 2 + 0.95, 1.12, 0); for (const k of [-1, 0, 1]) b.rund(0.03, 0.5, 0.46, 0.01, F3[k + 1], w / 2 + 1.39, 0.6, k * 0.58); snava(b, [-w / 2 - 0.35, 2.58, 1.98], [w / 2 + 0.35, 2.58, 1.98], 8, 0.1); }
      if (n >= 6) { b.svarv([[0.06, 1], [0.05, 3.5]], 6, 'plank', -2.7, 0, 2.7); b.svarv([[1.6, 2.95], [0.9, 3.4], [0.08, 3.7]], 8, (i, j) => (j % 2 ? 'vit' : 'tegel'), -2.7, 0, 2.7); b.svarv([[0.85, 3.44], [0.1, 3.8]], 8, 'snon', -2.7, 0, 2.7); }
    }, (l) => { l.lada(w - 0.3, 1.2, 0.04, '#ffd98a', 0, 1.9, -0.95, 0, 0, 0, 0); l.svarv([[0.17, -0.12], [0.1, 0.1]], 7, '#fff0b8', 0, 2.42, 0.3); if (n >= 5) kulor(l, [-w / 2 - 0.35, 2.5, 1.99], [w / 2 + 0.35, 2.5, 1.99], 11, 0.1); });
  },
  garage(n) {
    return par((b) => {
      if (n >= 3) panel(b, 4.6, 5.4, 3, 'falu'); else stock(b, 4.6, 5.4, 3, 'tra'); b.lada(3.1, 2.5, 0.08, '#141b2c', 0, 1.27, 2.79, 0, 0, 0, 0); b.rund(3.5, 0.2, 0.2, 0.03, 'gradde', 0, 2.6, 2.82); for (const s of [-1, 1]) b.rund(0.2, 2.6, 0.2, 0.03, 'gradde', s * 1.65, 1.3, 2.82);
      // Bertas nos sticker fram i mörkret
      b.rund(1.7, 0.9, 0.3, 0.08, tona('senap', -0.16), 0, 0.95, 2.72); for (const s of [-1, 1]) b.svarv([[0.18, 0], [0.18, 0.06]], 8, 'gula', s * 0.55, 1.1, 2.86, PI / 2); b.lada(0.7, 0.07, 0.04, 'natt', 0, 0.78, 2.88, 0, 0, 0, 0);
      for (const s of [-1, 1]) b.vid(s * 1.75, 1.3, 2.9, s * 0.95, (q) => { for (let i = 0; i < 4; i++) q.rund(0.38, 2.5, 0.11, 0.025, n >= 3 ? 'gran' : 'plank', s * (0.2 + i * 0.39), 0, 0.2, 0, 0, 0, 1, 1, 0.08); for (const k of [-1, 1]) q.rund(1.55, 0.17, 0.07, 0.02, n >= 3 ? 'gradde' : 'trad', s * 0.78, k * 0.95, 0.28); q.rund(2.2, 0.16, 0.06, 0.02, n >= 3 ? 'gradde' : 'trad', s * 0.78, 0, 0.275, 0, 0, s * 0.95); });
      snotak(b, 5.7, 2, 6.1, 3, n >= 3 ? 'falu' : 'tra'); b.rund(1.7, 0.6, 0.1, 0.03, 'plank', 0, 3.55, 2.98); b.rund(1.5, 0.42, 0.12, 0.03, 'natt', 0, 3.55, 2.99); for (const [x, f] of [[-0.45, 'senap'], [0, 'gradde'], [0.45, 'senap']]) b.kula(0.1, f, x, 3.55, 3.06, 1, 1, 0.5, 0);
      if (n >= 2) for (const [z, f] of [[1.6, 'himmel'], [0.55, 'tegel']]) { b.svarv([[0.44, 0], [0.47, 0.25], [0.47, 0.8], [0.44, 1.05]], 10, f, -2.95, 0, z); for (const y of [0.3, 0.72]) b.svarv([[0.485, y], [0.485, y + 0.07]], 10, tona(f, -0.1), -2.95, 0, z); b.svarv([[0.4, 1.05], [0.3, 1.18]], 10, 'snon', -2.95, 0, z); }
      if (n >= 4) { panel(b, 2.6, 4, 2.4, 'falu', 3.55, 0, -0.4); b.rund(3.1, 0.16, 4.5, 0.03, 'trad', 3.6, 2.5, -0.4); snokudde(b, 3.1, 4.5, 3.6, 2.56, -0.4); tappar(b, 6, 2.3, 4.9, 2.44, 1.88); fonster(null, b, 3.6, 1.45, 1.62, 1, 0.9, 0, { lucka: 'gran' }); }
      if (n >= 5) { b.lagg(new T.TorusGeometry(0.62, 0.2, 7, 12), 'kol', 0, 4.35, 3.05); b.svarv([[0.3, -0.03], [0.3, 0.03]], 8, 'stal', 0, 4.35, 3.05, PI / 2); b.vid(-2.75, 0, 3.1, 0.3, (q) => { for (let i = 0; i < 3; i++) q.lagg(new T.TorusGeometry(0.42, 0.17, 6, 10), 'kol', 0, 0.17 + i * 0.32, 0, PI / 2); }); }
      if (n >= 6) flagga(b, 3.1, 3.2, 5.6, 'senap', 'natt', 0.1);
    }, (l) => { l.svarv([[0.2, -0.14], [0.12, 0.12]], 8, '#fff0b8', 0, 2.92, 3.02); if (n >= 4) fonster(l, null, 3.6, 1.45, 1.62, 1, 0.9); });
  },
  laktare(n) {
    const g = par((b) => {
      const L = 9 + n * 1.6, R = Math.min(6, 1 + n), y = 0.5 + R * 0.62, k = Math.round(L / 2.4);
      for (let r = 0; r < R; r++) {
        const h = 0.5 + r * 0.62, x = -r * 1.1; for (const q of [-1, 0, 1]) b.rund(0.3, 0.13, L, 0.03, r % 2 ? 'plank' : 'tra', x + q * 0.34, h, 0, 0, 0, 0, 1, 1, 0.09); b.lada(0.08, 0.36, L - 0.1, tona('falu', r % 2 ? 0.02 : -0.04), x + 0.5, h - 0.24, 0, 0, 0, 0, 0.03);
        for (let i = 0; i <= k; i++) b.rund(0.17, h, 0.17, 0.02, 'trad', x - 0.4, h / 2, -L / 2 + 0.2 + i * (L - 0.4) / k); if (n >= 4 && r) for (let i = 0; i < k * 2; i++) if ((i * 5 + r * 3) % 4 === 0) b.rund(0.6, 0.09, 0.62, 0.03, F3[(i + r) % 3], x, h + 0.1, -L / 2 + 0.7 + i * 1.18);
        if (n < 5) b.rund(0.32, 0.12, 0.9, 0.05, 'snon', x - 0.36, h + 0.1, L * (r % 2 ? 0.36 : -0.4));
      }
      for (const s of [-1, 1]) { b.mellan([0.35, 0.35, s * (L / 2 - 0.05)], [-R * 1.1 + 0.2, y - 0.5, s * (L / 2 - 0.05)], 0.09, 'trad', 5); if (n >= 2) b.mellan([0.45, 1.25, s * L / 2], [-R * 1.1 + 0.4, y + 0.55, s * L / 2], 0.05, 'gradde', 5); if (n >= 2) for (let i = 0; i <= R; i += 2) b.lada(0.08, 1, 0.08, 'gradde', 0.4 - i * 1.1, 0.8 + i * 0.6, s * L / 2); }
      if (n >= 3) { b.lada(0.12, 1.35, L, 'falu', -R * 1.1 + 0.4, y + 0.3, 0, 0, 0, 0, 0.02); for (let i = 1; i < L * 2; i++) b.lada(0.05, 1.35, 0.08, tona('falu', 0.035), -R * 1.1 + 0.48, y + 0.3, -L / 2 + i * 0.5, 0, 0, 0, 0.05); b.rund(0.2, 0.13, L + 0.1, 0.03, 'gradde', -R * 1.1 + 0.4, y + 1.0, 0); for (let i = 0; i < k; i++) { const z = -L / 2 + (i + 0.5) * L / k; b.lagg(new T.ConeGeometry(0.34, 0.75, 3), [...F3, 'himmel'][i % 4], -R * 1.1 + 0.54, y + 0.55, z, PI, PI / 2, 0, 0.03, 1, 1, 0.1); } }
      if (n >= 5) { const X = -R * 0.72; for (let i = 0; i < 4; i++) { const z = -L / 2 + 0.3 + i * (L - 0.6) / 3; b.rund(0.22, y + 3.5, 0.22, 0.03, 'trad', -R * 1.1 + 0.25, (y + 3.5) / 2, z); b.mellan([-R * 1.1 + 0.25, y + 2.2, z], [-R * 0.5, y + 3.5, z], 0.08, 'trad'); } b.vid(X, y + 3.55, 0, 0, (q) => { q.rund(R * 0.98, 0.18, L + 0.8, 0.04, 'falu', 0, 0, 0); q.rund(0.12, 0.34, L + 0.86, 0.03, 'gradde', R * 0.49, -0.02, 0); q.rund(R * 0.94, 0.34, L + 0.6, 0.12, 'snon', -0.04, 0.24, 0); q.rund(R * 0.55, 0.2, L * 0.5, 0.08, '#f7fafc', 0.1, 0.44, -L * 0.1); q.vid(R * 0.5, -0.16, 0, PI / 2, (r) => tappar(r, Math.round(L * 1.2), -L / 2, L / 2, 0, 0, 1.2)); }, 1, 0, 0.12); }
      if (n >= 2) for (const s of [-1, 1]) flagga(b, -R * 1.1 - 0.2, s * (L / 2 + 0.25), y + 2.2, s < 0 ? 'tegel' : 'senap', 'gradde', 0.2);
    }, n >= 6 ? (l) => { const L = 9 + n * 1.6, y = 0.5 + 6 * 0.62; kulor(l, [-1.3, y + 3.5, -L / 2], [-1.3, y + 3.5, L / 2], 19, 0.12, 0.12); } : null); return g;
  },
  tavla(n) {
    const w = 5 + n * 0.8, h = 2.2 + n * 0.25, y = 4.4 + n * 0.2, yta = n >= 3 ? 'natt' : 'plank', x0 = w * 0.38;
    // siffrorna är en egen modell, så att tavlan alltid visar matchens ställning
    const klar = (g) => { let tal = null; g.userData.satt = (vi, de) => { tal?.geometry.dispose(); tal?.removeFromParent(); tal = bygg((b) => { for (const s of [-1, 1]) b.vid(s * w * 0.29, y - h * 0.08, 0.22, 0, (q) => nummer(q, s < 0 ? vi : de, 0, 0, h * ((s < 0 ? vi : de) > 9 ? 0.27 : 0.42), n < 3 ? 'natt' : '#ffcf5e')); }).modell(false, LYSER); g.add(tal); }; g.userData.satt(0, 0); return g; };
    return klar(par((b) => {
      for (const s of [-1, 1]) { b.rund(0.36, y + h / 2, 0.36, 0.05, 'trad', s * x0, (y + h / 2) / 2, -0.12); b.mellan([s * x0, 1.5, -0.1], [s * x0, 0, 1.0], 0.11, 'trad', 5); b.kula(0.6, 'snon', s * x0, 0, 0, 1.2, 0.5, 1); } b.rund(w * 0.76, 0.2, 0.2, 0.04, 'trad', 0, y - h / 2 - 0.55, -0.1);
      if (n >= 3) b.rund(w, h, 0.32, 0.05, yta, 0, y, 0); else for (let i = 0; i < 5; i++) b.rund(w, h / 5 - 0.03, 0.26, 0.03, yta, 0, y - h / 2 + (i + 0.5) * h / 5, 0, 0, 0, 0, 1, 1, 0.09);
      for (const s of [-1, 1]) { b.rund(w + 0.5, 0.28, 0.46, 0.06, n >= 4 ? 'senap' : 'trad', 0, y + s * h / 2, 0); b.rund(0.28, h + 0.1, 0.46, 0.06, n >= 4 ? 'senap' : 'trad', s * w / 2, y, 0); }
      b.rund(w + 0.5, 0.3, 0.66, 0.11, 'snon', 0, y + h / 2 + 0.26, 0); b.rund(w * 0.5, 0.2, 0.5, 0.08, '#f7fafc', -w * 0.1, y + h / 2 + 0.42, 0); tappar(b, Math.round(w * 1.4), -w / 2, w / 2, y - h / 2 - 0.12, 0.2);
      // målade skyltar för hemma och borta: en röd och en blå vimpel, och siffrorna på varsin platta
      for (const s of [-1, 1]) { b.rund(w * 0.23, h * 0.52, 0.08, 0.04, n >= 3 ? '#131b2c' : 'gradde', s * w * 0.29, y - h * 0.08, 0.17); b.rund(w * 0.23, h * 0.16, 0.08, 0.03, s < 0 ? 'tegel' : 'himmel', s * w * 0.29, y + h * 0.33, 0.17); }
      if (n >= 2) { b.svarv([[0.78, -0.13], [0.78, 0.13]], 14, 'senap', 0, y + h / 2 + 1.05, 0, PI / 2); b.svarv([[0.64, 0], [0.64, 0.05]], 14, 'vit', 0, y + h / 2 + 1.05, 0.12, PI / 2); for (let i = 0; i < 12; i += 3) b.lada(0.07, 0.07, 0.02, 'natt', Math.sin(i * PI / 6) * 0.52, y + h / 2 + 1.05 + Math.cos(i * PI / 6) * 0.52, 0.18, 0, 0, 0, 0); b.lada(0.09, 0.42, 0.04, 'natt', 0, y + h / 2 + 1.22, 0.19); b.lada(0.32, 0.09, 0.04, 'tegel', 0.13, y + h / 2 + 1.05, 0.2); b.svarv([[0.85, 0], [0.5, 0.18]], 8, 'snon', 0, y + h / 2 + 1.72, 0, 0, 0, 0, 0.62, 0.3); }
      if (n >= 4) for (const s of [-1, 1]) { b.svarv([[0.12, 0], [0.18, 0.3], [0.46, 0.8]], 9, 'senap', s * w * 0.42, y + h / 2 + 0.8, -0.2, 1.25, s * 0.3); b.svarv([[0.38, 0.78], [0.38, 0.8]], 9, 'trad', s * w * 0.42, y + h / 2 + 0.8, -0.18, 1.25, s * 0.3); }
      if (n >= 5) for (const s of [-1, 1]) flagga(b, s * (w / 2 + 0.5), 0, y + h / 2 + 1.7, s < 0 ? 'tegel' : 'himmel', 'gradde', s < 0 ? PI : 0);
    }, (l) => { if (n < 3) return; const k = 5 + n * 2; for (let i = 0; i < k; i++) for (const s of [-1, 1]) l.kula(0.1, i % 2 ? 'gula' : '#ff7a55', -w / 2 + 0.3 + i * (w - 0.6) / (k - 1), y + s * h / 2, 0.27, 1, 1, 1, 0); for (const k2 of [-1, 1]) l.lada(0.16, 0.16, 0.05, '#ff7a55', 0, y - h * 0.08 + k2 * 0.24, 0.19, 0, 0, 0.785, 0); }));
  },
  ljus(n) {
    const x = 11.1, zs = n >= 4 ? [-19, -9.5, 0, 9.5, 19] : n >= 2 ? [-18, 0, 18] : [-15, 15], F = n >= 5 ? LAMPOR : n >= 3 ? ['gula', '#ff8a5c'] : ['gula'], hang = (u) => Math.sin(u * PI) * 1.1;
    const g = par((b) => {
      for (const s of [-1, 1]) {
        for (const z of zs) { b.svarv([[0.3, 0], [0.24, 0.35], [0.11, 0.5], [0.085, 5.4]], 7, (i) => (i < 2 ? 'stenm' : 'trad'), s * x, 0, z); b.kula(0.5, 'snon', s * x, 0, z, 1.2, 0.5, 1.2); b.svarv([[0.16, 5.38], [0.05, 5.62]], 7, 'snon', s * x, 0, z); b.mellan([s * x, 4.7, z], [s * (x - 0.7), 5.3, z], 0.045, 'kol'); b.mellan([s * x, 5.2, z], [s * (x - 1.05), 5.36, z], 0.055, 'kol'); b.svarv([[0.42, 5.1], [0.3, 5.28], [0.1, 5.42]], 8, 'kol', s * (x - 1), 0, z); b.svarv([[0.34, 5.27], [0.1, 5.47]], 8, 'snon', s * (x - 1), 0, z); if (n >= 6) { b.lagg(new T.TorusGeometry(0.3, 0.1, 5, 9), 'gran', s * (x - 0.16), 3.6, z, 0, PI / 2, 0, 0.12); b.rund(0.08, 0.13, 0.26, 0.02, 'tegel', s * (x - 0.28), 3.3, z); } }
        for (let i = 0; i < zs.length - 1; i++) snava(b, [s * x, 5.36, zs[i]], [s * x, 5.36, zs[i + 1]], 8, 1.1);
      } if (n >= 2) snava(b, [-x, 5.36, zs[0]], [x, 5.36, zs[0]], 14, 1.5);
    }, (l) => {
      for (const s of [-1, 1]) { for (const z of zs) l.svarv([[0.12, -0.24], [0.24, -0.1], [0.28, 0.06]], 8, '#fff0b8', s * (x - 1), 5.05, z); for (let i = 0; i < zs.length - 1; i++) for (let j = 1; j < 11; j++) { const u = j / 11; l.kula(0.125, F[(i * 11 + j) % F.length], s * x, 5.24 - hang(u), zs[i] + (zs[i + 1] - zs[i]) * u, 1, 1.2, 1, 0); } }
      if (n >= 2) for (let j = 0; j < 21; j++) { const u = j / 20; l.kula(0.13, F[j % F.length], -x + u * x * 2, 5.24 - Math.sin(u * PI) * 1.5, zs[0], 1, 1.2, 1, 0); }
    });
    g.userData.lampor = zs.flatMap((z) => [[-x + 1, 4.95, z], [x - 1, 4.95, z]]); return g;
  },
  tak(n) {
    const g = new T.Group();
    [-22, -9, 4, 17].slice(0, n).forEach((z, nr) => {
      const m = bygg((b) => {
        const p = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; p.push([u * 14.5, 3.6 + 9.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)), z]); }
        for (const s of [-1, 1]) { b.rund(0.9, 0.7, 1.1, 0.1, 'sten', s * 14.5, 0.3, z); b.rund(0.6, 4.6, 0.62, 0.08, 'tra', s * 14.5, 2.7, z); b.rund(0.74, 0.3, 0.76, 0.05, 'senap', s * 14.5, 4.6, z); }
        for (let i = 0; i < 12; i++) { const l = [p[i][0], p[i][1] + 1.3, z], k = [p[i + 1][0], p[i + 1][1] + 1.3, z]; for (const e of [-1, 1]) b.mellan([l[0], l[1], z + e * 0.2], [k[0], k[1], z + e * 0.2], 0.17, 'tra', 6); b.mellan([l[0], l[1] + 0.17, z], [k[0], k[1] + 0.17, z], 0.15, 'plank', 5); if (i > 2 && i < 9) b.mellan([l[0], l[1] + 0.3, z], [k[0], k[1] + 0.3, z], 0.19, 'snon', 6); b.kula(0.22, 'stenm', l[0], l[1], z, 1, 1, 1.4, 0); }
        // mästarfanorna i takbågarna
        for (let i = 2; i < 11; i += 2) { const f = ['tegel', 'senap', 'gran', 'himmel', 'plommon'][(i / 2 + nr) % 5], x = p[i][0], y = p[i][1]; b.lada(1.05, 0.07, 0.07, 'trad', x, y + 1.0, z); b.rund(0.92, 1.1, 0.05, 0.01, f, x, y + 0.42, z); b.lada(0.93, 0.09, 0.056, 'gradde', x, y + 0.8, z, 0, 0, 0, 0); for (const s of [-1, 1]) b.lagg(new T.ConeGeometry(0.23, 0.34, 4), f, x + s * 0.23, y - 0.28, z, PI, 0.785, 0, 0.02, 1, 1, 0.12); b.lagg(new T.ConeGeometry(0.18, 0.3, 4), 'gradde', x, y + 0.48, z, 0, 0, 0, 0.02, 1, 1, 0.22); }
      }).modell(false); m.userData.z = z; g.add(m);
    }); return g;
  },
};

// sargen: först bara snövallar, sedan plank, färg och till sist hela sargen med reklam från byn och glas
export function sarg(n) {
  slumpa(31); const g = new T.Group(), { b: B, l: L, horn: H } = IS, p = [], seg = [], R = ['tegel', 'gran', 'senap', 'himmel', 'plommon'], h = n >= 4 ? 1.1 : 0.95;
  for (const [sx, sz, a0] of [[1, -1, 0], [1, 1, 1], [-1, 1, 2], [-1, -1, 3]]) for (let i = 0; i <= 5; i++) { const a = -PI / 2 + (a0 + i / 5) * PI / 2; p.push([sx * (B - H) + Math.cos(a) * H, sz * (L - H) + Math.sin(a) * H]); }
  p.forEach((a, i) => { const c = p[(i + 1) % p.length], d = Math.hypot(c[0] - a[0], c[1] - a[1]); if (d < 0.05) return; const k = Math.max(1, Math.round(d / 2.4)), m = (u) => [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u]; for (let j = 0; j < k; j++) seg.push([...m(j / k), ...m((j + 1) / k)]); });
  const varje = (b, f) => seg.forEach(([ax, az, cx, cz], i) => { const d = Math.hypot(cx - ax, cz - az); b.vid((ax + cx) / 2, 0, (az + cz) / 2, Math.atan2(-(cz - az), cx - ax), (q) => f(q, d, i)); });
  g.add(bygg((b) => varje(b.fot(0.5, 0.2), (q, d, i) => {
    // snövallen är tre lager: en sval botten, stora bollar och små klumpar ovanpå
    if (!n) { q.kula(0.8, 'snob', 0, -0.1, -0.6, d / 1.45, 0.75, 1.15, 1, 0.04); for (let j = 0; j < 3; j++) q.kula(0.5 + ((i * 5 + j * 3) % 4) * 0.06, 'snon', (j - 1) * d / 3, 0.22 + ((i + j * 2) % 3) * 0.07, -0.55 + ((i * 3 + j) % 3) * 0.08, 1.05, 0.95, 1, 1, 0.05); q.kula(0.22, '#f8fbfd', d * 0.2, 0.72, -0.5, 1, 0.8, 1, 0); q.kula(0.15, 'snon', -d * 0.3, 0.07, 0.05, 1.2, 0.7, 1, 0); return; }
    if (n === 1) { for (let j = 0; j < 3; j++) q.rund(d + 0.02, h / 3 - 0.03, 0.13, 0.025, 'plank', 0, h / 6 + j * h / 3, -0.1, 0, 0, (i * 7 + j) % 3 * 0.008 - 0.008, 1, 1, 0.12); q.rund(0.17, h + 0.2, 0.22, 0.04, 'trad', -d / 2, h / 2 + 0.03, -0.18); for (let j = 0; j < 3; j++) q.lada(0.04, 0.04, 0.02, 'stal', -d / 2 + 0.2, h / 6 + j * h / 3, -0.03, 0, 0, 0, 0); q.rund(d * 0.7, 0.1, 0.2, 0.04, 'snon', 0, h + 0.02, -0.12); }
    else { q.lada(d + 0.03, h, 0.14, 'vit', 0, h / 2, -0.1, 0, 0, 0, 0.015); q.lada(0.03, h, 0.15, 'snob', -d / 2, h / 2, -0.1, 0, 0, 0, 0); q.rund(d + 0.05, 0.22, 0.19, [0.01, 0.03], n >= 3 ? 'senap' : 'tegel', 0, 0.11, -0.1, 0, 0, 0, 1, 1, 0.02); q.rund(d + 0.05, 0.13, 0.28, [0.02, 0.04], n >= 3 ? 'himmel' : 'tegel', 0, h, -0.1, 0, 0, 0, 1, 1, 0.02); if (n >= 3) q.lada(d + 0.03, 0.045, 0.15, 'himmel', 0, 0.27, -0.098, 0, 0, 0, 0); }
    if (n >= 4 && i % 2 === 1 && d > 1.8) reklam(q, d, R[(i >> 1) % 5], (i >> 1) % 6);
    if (n >= 5) { q.rund(0.09, 0.95, 0.09, 0.02, 'stal', -d / 2, h + 0.5, -0.1); q.svarv([[0.07, 0], [0.02, 0.08]], 5, 'senap', -d / 2, h + 0.97, -0.1); } if (n >= 6) q.rund(d, 0.07, 0.09, 0.02, 'stal', 0, h + 0.93, -0.1);
    q.kula(0.6, 'snob', 0, -0.12, -0.8, d / 1.3, 0.8, 0.95, 1, 0.04); q.kula(0.34, 'snon', d * 0.24 - (i % 3) * 0.3, 0.32, -0.72, 1.3, 0.8, 1, 1, 0.05);
  })).modell(false));
  if (n >= 5) g.add(bygg((b) => varje(b, (q, d) => { q.lagg(new T.PlaneGeometry(d - 0.08, 0.86), '#cfeaf8', 0, h + 0.48, -0.1, 0, 0, 0, 0); q.ytor([[[-d * 0.3, h + 0.06, -0.09], [-d * 0.12, h + 0.06, -0.09], [d * 0.06, h + 0.9, -0.09], [-d * 0.12, h + 0.9, -0.09]], [[-d * 0.04, h + 0.06, -0.09], [d * 0.02, h + 0.06, -0.09], [d * 0.2, h + 0.9, -0.09], [d * 0.14, h + 0.9, -0.09]]], '#ffffff', 0, 0, 0, 0, 0, 0, 0, [0, h, -9]); })).modell(false, GLAS));
  return g;
}
// byns reklamskyltar, bara med bilder så att de fungerar på alla språk
function reklam(q, d, f, sort) {
  const z = -0.012, y = 0.63, w = d * 0.8, P = (c, x, yy, b, h, rz = 0) => q.lada(b, h, 0.03, c, x, y + yy, z + 0.02, 0, 0, rz, 0); q.rund(w, 0.54, 0.05, [0.01, 0.01], f, 0, y, z - 0.01, 0, 0, 0, 1, 1, 0.01); const v = f === 'senap' ? 'natt' : 'gradde';
  if (sort === 0) { P(v, -0.25, 0, 0.24, 0.28); P(v, -0.08, 0.02, 0.1, 0.05); P(v, -0.08, -0.07, 0.1, 0.05); P(v, -0.02, -0.02, 0.05, 0.14); P(v, 0.38, 0.06, 0.5, 0.07); P(v, 0.32, -0.08, 0.38, 0.07); }   // muggen
  if (sort === 1) { for (const r of [0, 1.047, 2.094]) P(v, -0.3, 0, 0.42, 0.06, r); P(v, 0.36, 0, 0.6, 0.1); }   // flingan
  if (sort === 2) { P(v, 0, 0, w * 0.62, 0.05, 0.12); P(v, 0, 0, w * 0.62, 0.05, -0.12); P(v, 0, 0, 0.2, 0.2, 0.785); }   // korslagda klubbor
  if (sort === 3) { q.lagg(new T.ConeGeometry(0.2, 0.2, 4), v, -0.32, y + 0.1, z + 0.02, 0, 0, 0, 0, 1, 1, 0.1); q.lagg(new T.ConeGeometry(0.26, 0.24, 4), v, -0.32, y - 0.06, z + 0.02, 0, 0, 0, 0, 1, 1, 0.1); P(v, 0.32, 0.08, 0.56, 0.08); P(v, 0.32, -0.08, 0.56, 0.08); }   // granen
  if (sort === 4) { P(v, -0.3, -0.06, 0.26, 0.2); P(v, -0.37, 0.1, 0.24, 0.07, 0.6); P(v, -0.22, 0.1, 0.24, 0.07, -0.6); P(v, 0.36, 0, 0.6, 0.12); }   // huset
  if (sort === 5) for (let i = 0; i < 7; i++) P(i % 2 ? v : tona(f, -0.09), -w * 0.43 + i * w / 7, 0, w / 7.4, 0.42);   // ränderna
}
// målburen: tjocka stolpar, vit skyddskudde i botten och ett nät som buktar
export function malbur() {
  return bygg((b) => {
    const s = IS.stolpe, h = 1.9, d = IS.djup, bak = (u) => [h * (1 - u), -d * u - Math.sin(u * PI) * 0.12];
    for (const e of [-1, 1]) { b.svarv([[0.1, 0], [0.095, h]], 8, 'tegel', e * s, 0, 0); b.svarv([[0.135, 0], [0.135, 0.12]], 8, 'natt', e * s, 0, 0); b.mellan([e * s, h, 0], [e * s * 0.94, h * 0.93, -d * 0.35], 0.055, 'tegel', 6); b.mellan([e * s * 0.94, h * 0.93, -d * 0.35], [e * s * 0.9, 0.06, -d], 0.055, 'tegel', 6); b.mellan([e * s, 0.07, 0], [e * s * 0.9, 0.07, -d], 0.07, 'vit', 6); b.kula(0.115, 'tegel', e * s, h, 0, 1, 1, 1, 1); }
    b.mellan([-s, h, 0], [s, h, 0], 0.098, 'tegel', 8); b.mellan([-s * 0.94, h * 0.93, -d * 0.35], [s * 0.94, h * 0.93, -d * 0.35], 0.045, 'tegel', 5); b.rund(s * 1.8, 0.2, 0.16, 0.05, 'vit', 0, 0.1, -d);
    const nat = '#e9eef2'; for (let i = 0; i <= 14; i++) { const x = -s + 0.02 + i * (2 * s - 0.04) / 14; for (let k = 0; k < 3; k++) { const a = bak(k / 3), c = bak((k + 1) / 3); b.mellan([x * (1 - k / 30), a[0], a[1]], [x * (1 - (k + 1) / 30), c[0], c[1]], 0.014, nat, 3); } }
    for (let i = 1; i < 9; i++) { const u = i / 9, [y, z] = bak(u), k = 1 - u * 0.1; b.mellan([-s * k, y, z], [s * k, y, z], 0.014, nat, 3); for (const e of [-1, 1]) { b.mellan([e * s, y, 0], [e * s * k, y, z], 0.013, nat, 3); if (i % 2) b.mellan([e * s * k, 0.08, z], [e * s * k, y, z], 0.013, nat, 3); } }
  }).modell();
}

// isens yta: trekantiga skärvor i blå toner som blir jämnare och blankare för varje nivå. Ovanpå: ljusstråk, skär och målade linjer
const YTOR = ['#86b4cb', '#8fbfd5', '#99c9df', '#a2d2e6', '#abd9eb', '#b3dff0', '#bae4f3', '#c1e8f6'];
export function isen(n) {
  slumpa(77 + n); const { b: B, l: L, horn: H } = IS, g = new T.Group(), nx = 7, nz = 15, P = [], v = [], niv = Math.min(7, n), rod = '#d8503c', bla = '#3f7cc8'; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  const kant = (x, z) => { const hx = Math.abs(x) - (B - H), hz = Math.abs(z) - (L - H), d = Math.hypot(hx, hz); return hx > 0 && hz > 0 && d > H ? [Math.sign(x) * (B - H + hx / d * H), Math.sign(z) * (L - H + hz / d * H)] : [x, z]; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) P.push(kant(-B + (i + (i > 0 && i < nx ? r() * 0.6 : 0)) * 2 * B / nx, -L + (j + (j > 0 && j < nz ? r() * 0.6 : 0)) * 2 * L / nz));
  const tri = (...t) => t.forEach((q) => v.push(P[q][0], 0, P[q][1])); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + nx + 1; if ((i + j) % 2) { tri(a, c, a + 1); tri(a + 1, c, c + 1); } else { tri(a, c, c + 1); tri(a, c + 1, a + 1); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const yb = new Bygge(true).lagg(G, YTOR[niv], 0, 0, 0, 0, 0, 0, Math.max(0.03, 0.14 - n * 0.02));
  // mörkare och blåare mot sargen, ljusast i mitten, och skärvorna lutar lite så att de blänker
  for (let i = 0; i < yb.p.length; i += 3) { const x = yb.p[i] / B, z = yb.p[i + 2] / L, k = Math.min(1, Math.max(Math.abs(x), Math.abs(z)) ** 5) * 0.16; yb.c[i] *= 1 - k * 1.25; yb.c[i + 1] *= 1 - k * 0.7; yb.c[i + 2] *= 1 - k * 0.2; }
  for (let i = 0; i < yb.n.length; i += 9) { const a = r() * 0.16, c = r() * 0.16; for (let k = 0; k < 9; k += 3) { yb.n[i + k] = a; yb.n[i + k + 1] = 1; yb.n[i + k + 2] = c; } }
  g.add(yb.modell(false, ISYTA));
  // breda ljusstråk som speglar himlen. De göms när isen är täckt av snö
  if (n >= 1) g.add(g.userData.strak = bygg((b) => {
    for (const [x, z, w, d] of [[-3, -9, 1.5, 9], [-1.2, -8, 0.4, 7], [4.6, 3, 1.8, 10], [6.3, 4.4, 0.4, 7], [-5.2, 12, 1.2, 7], [1.6, 14.6, 0.5, 6]]) b.ytor([[[x - w / 2, 0.005, z + d / 2], [x + w / 2, 0.005, z + d / 2], [x + w / 2 + d * 0.32, 0.005, z - d / 2], [x - w / 2 + d * 0.32, 0.005, z - d / 2]]], tona(YTOR[niv], 0.045), 0, 0, 0, 0, 0, 0, 0, [0, -9, 0]);
  }).modell(false, ISYTA));
  g.add(bygg((b) => {
    const plan = (w, d, f, x, z, ry = 0, y = 0.012) => b.vid(x, y, z, ry, (q) => q.lagg(new T.PlaneGeometry(w, d), f, 0, 0, 0, -PI / 2, 0, 0, 0)), ring = (r0, r1, f, x, z, y = 0.014, a = 0, w = PI * 2) => b.lagg(new T.RingGeometry(r0, r1, 36, 1, a, w), f, x, y, z, -PI / 2, 0, 0, 0);
    // tunna bågar efter skridskorna
    for (let i = 0; i < 26 - n * 2; i++) { const R = 1.6 + (r() + 0.5) * 4, x = r() * 13, z = r() * 34, a = (r() + 0.5) * 6; ring(R, R + 0.035, tona(YTOR[niv], 0.09), x, z, 0.007, a, 0.5 + (r() + 0.5) * 0.5); }
    for (const e of [-1, 1]) {
      const a = e > 0 ? 0 : PI, z = e * IS.mal; ring(0, 2.7, '#6fb7e2', 0, z, 0.01, a, PI); ring(2.6, 2.74, rod, 0, z, 0.0135, a, PI); plan(2 * B - (n < 2 ? 5 : 2.4), 0.13, rod, 0, z);
      if (n >= 3) for (const sx of [-1, 1]) { plan(0.1, 0.34, rod, sx * 1.95, z - e * 1.75, 0, 0.0145); plan(0.1, 1.5, rod, sx * 4.4, z + e * 1.1, 0, 0.0145); }
    }
    if (n >= 1) { plan(2 * B - 0.3, 0.32, rod, 0, 0); if (n >= 4) for (let i = 0; i < 12; i++) if (Math.abs(i - 5.5) > 1) plan(0.42, 0.16, '#f4d9d2', -B + 0.95 + i * 1.61, 0, 0, 0.0135); }
    if (n >= 2) for (const e of [-1, 1]) plan(2 * B - 0.3, 0.32, bla, 0, e * 7); if (n >= 3) { ring(3.4, 3.56, bla, 0, 0); ring(0, 0.3, bla, 0, 0, 0.0155); }
    // tekningscirklarna med hashmärken och de små vinklarna runt punkten
    if (n >= 4) for (const x of [-1, 1]) for (const z of [-1, 1]) { const X = x * 5, Z = z * 12.6; ring(2.3, 2.43, rod, X, Z); ring(0, 0.27, rod, X, Z); for (const e of [-1, 1]) { for (const q of [-1, 1]) { plan(0.5, 0.09, rod, X + e * 2.62, Z + q * 0.28); plan(0.09, 0.42, rod, X + e * 0.42, Z + q * 0.6); plan(0.34, 0.09, rod, X + e * 0.56, Z + q * 0.42); } } }
    if (n >= 3) for (const e of [-1, 1]) for (const x of [-5, 5]) ring(0, 0.2, rod, x, e * 5.6);
    // mittmärket: byns krona
    if (n >= 5) { const K = (f, y, l) => b.ytor([l.map(([x, z]) => [x, y, z])], f, 0, 0, 0, 0, 0, 0, 0, [0, -9, 0]), ring2 = n >= 6; if (ring2) ring(2.35, 2.5, '#e9b754', 0, 0, 0.0145); K('#e9b754', 0.0165, [[-1.45, 1.05], [1.45, 1.05], [1.3, 0.35], [-1.3, 0.35]]); for (const x of [-1, 0, 1]) K('#e9b754', 0.0165, [[x * 1.0 - 0.42, 0.4], [x * 1.0 + 0.42, 0.4], [x * 1.22, x ? -0.95 : -1.3]]); for (const x of [-1, 0, 1]) ring(0, 0.17, rod, x * 1.22, x ? -1.05 : -1.42, 0.0175); K(rod, 0.0175, [[-1.3, 0.85], [1.3, 0.85], [1.27, 0.65], [-1.27, 0.65]]); }
    if (!n) for (let i = 0; i < 9; i++) { b.mellan([-7 + i * 1.7, 0.01, -12 + (i * 11) % 23], [-5.6 + i * 1.6, 0.01, -10.5 + (i * 11) % 23], 0.03, '#e6f1f5', 3); b.mellan([-5.6 + i * 1.6, 0.01, -10.5 + (i * 11) % 23], [-4.9 + i * 1.6, 0.01, -10.3 + (i * 7) % 23 * 0.2 - 0.2 + (i * 11) % 23], 0.02, '#d9ebf2', 3); }
  }).modell(false)); return g;
}
export const stallning = () => { const b = new Bygge().fot(1, 0.24);
  for (const x of [-1.7, 1.7]) for (const z of [-1.7, 1.7]) { b.rund(0.15, 3.7, 0.15, 0.03, 'plank', x, 1.85, z); b.rund(0.34, 0.08, 0.34, 0.02, 'stenm', x, 0.04, z); } for (const y of [1.2, 2.4, 3.5]) { for (const k of [-1, 0, 1]) b.rund(3.9, 0.09, 0.3, 0.02, 'tra', 0, y, -1.3 + k * 0.33, 0, 0, 0, 1, 1, 0.1); b.rund(3.9, 0.11, 0.11, 0.02, 'plank', 0, y, 1.7); for (const s of [-1, 1]) b.rund(0.11, 0.11, 3.5, 0.02, 'plank', s * 1.7, y, 0); }
  for (let i = 0; i < 5; i++) b.rund(2.5 - i * 0.2, 0.15, 0.4, 0.03, 'plank', 0, 0.1 + i * 0.16, 0.5, 0, i * 0.13, 0, 1, 1, 0.1); b.rund(0.14, 1.4, 0.14, 0.03, 'trad', 2.4, 0.7, 1.2); b.lagg(new T.ConeGeometry(0.62, 0.95, 3), 'senap', 2.4, 1.55, 1.28, 0, 0, 0, 0, 1, 1, 0.12); b.lada(0.1, 0.32, 0.05, 'natt', 2.4, 1.55, 1.35); b.lada(0.1, 0.09, 0.05, 'natt', 2.4, 1.32, 1.35); b.mellan([-1.7, 0.2, 1.7], [1.7, 2.4, 1.7], 0.06, 'plank'); b.mellan([1.7, 1.3, -1.75], [-1.7, 3.4, -1.75], 0.06, 'plank');
  b.vid(-0.9, 0, 2.5, 0.4, (q) => { q.rund(0.9, 0.36, 0.5, 0.05, 'tegel', 0, 0.2, 0); q.mellan([-0.3, 0.38, 0], [0.3, 0.38, 0], 0.04, 'kol'); }); b.mellan([1.0, 0, 2.1], [0.75, 3.55, 1.76], 0.05, 'gradde'); b.mellan([1.5, 0, 2.1], [1.25, 3.55, 1.76], 0.05, 'gradde'); for (let i = 1; i < 9; i++) b.mellan([1.0 - i * 0.028, i * 0.4, 2.1 - i * 0.038], [1.5 - i * 0.028, i * 0.4, 2.1 - i * 0.038], 0.03, 'gradde', 4); return b.modell(); };
// Berta, den senapsgula ismaskinen. Fronten är åt plus z
export function berta() {
  return new Bygge().fot(0.7, 0.3).vid(0, 0, 0, PI, function (b) {
    const M = tona('senap', -0.09); b.rund(2.05, 0.95, 3.4, 0.12, 'senap', 0, 0.98, 0, 0, 0, 0, 0.98, 0.98); b.rund(1.98, 0.95, 1.55, 0.13, 'senap', 0, 1.9, -0.85, 0, 0, 0, 0.94, 0.84); b.rund(2.12, 0.24, 3.46, [0.1, 0.05], 'gradde', 0, 0.78, 0); b.rund(2.13, 0.07, 3.48, [0.1, 0.02], 'tegel', 0, 0.94, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.lada(0.03, 0.06, 0.6, M, s * 0.965, 1.72 + i * 0.13, -0.85, 0, 0, 0, 0);
    b.rund(1.5, 0.12, 0.95, 0.04, 'natt', 0, 1.47, 0.75); b.rund(0.82, 0.22, 0.72, 0.07, 'lader', 0, 1.6, 0.75); b.rund(0.84, 0.78, 0.2, 0.07, 'lader', 0, 1.95, 1.12, 0.1); b.rund(1.6, 0.5, 0.12, 0.04, M, 0, 1.6, 1.6); b.mellan([0, 1.5, -0.02], [0, 2.0, 0.26], 0.05, 'kol'); b.lagg(new T.TorusGeometry(0.27, 0.05, 6, 10), 'kol', 0, 2.05, 0.28, -1); b.lada(0.46, 0.05, 0.05, 'stal', 0, 2.05, 0.28, 0, 0, 0.4);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { b.svarv([[0.42, -0.2], [0.48, -0.12], [0.48, 0.12], [0.42, 0.2]], 12, (i, j) => (j % 2 ? 'kol' : 'mork'), x * 0.98, 0.47, z * 1.08, 0, 0, PI / 2); b.svarv([[0.25, -0.22], [0.25, 0.22]], 8, 'gradde', x * 0.98, 0.47, z * 1.08, 0, 0, PI / 2); b.svarv([[0.1, -0.25], [0.1, 0.25]], 6, 'tegel', x * 0.98, 0.47, z * 1.08, 0, 0, PI / 2); b.rund(0.42, 0.12, 1.1, 0.04, M, x * 0.98, 1.0, z * 1.08); }
    b.rund(2.6, 0.38, 0.8, 0.07, 'tegel', 0, 0.32, 1.98); b.rund(2.62, 0.08, 0.82, 0.02, 'gradde', 0, 0.42, 1.98); for (const s of [-1, 1]) b.mellan([s * 0.8, 1.0, 1.6], [s * 0.8, 0.5, 2.0], 0.06, 'stal');
    // ansiktet: strålkastarna är ögon, och kofångaren ler
    for (const s of [-1, 1]) { b.svarv([[0.27, 0], [0.25, 0.1]], 10, 'natt', s * 0.55, 1.55, -1.58, -PI / 2); b.svarv([[0.21, 0], [0.2, 0.05]], 10, 'gula', s * 0.55, 1.55, -1.67, -PI / 2); b.svarv([[0.085, 0], [0.08, 0.03]], 7, 'mork', s * 0.52, 1.53, -1.72, -PI / 2); b.lada(0.05, 0.05, 0.02, 'vit', s * 0.52 - 0.05, 1.59, -1.76, 0, 0, 0, 0); b.rund(0.42, 0.09, 0.09, 0.03, 'natt', s * 0.56, 1.88, -1.6, 0, 0, s * 0.18); b.rund(0.16, 0.09, 0.05, 0.02, 'natt', s * 0.44, 1.16, -1.71, 0, 0, s * -0.5); b.kula(0.12, 'rosa', s * 0.8, 1.26, -1.67, 1, 0.8, 0.3, 0); } b.rund(0.82, 0.1, 0.05, 0.02, 'natt', 0, 1.1, -1.72); b.rund(2.0, 0.2, 0.16, 0.05, 'gradde', 0, 0.62, -1.76);
    b.svarv([[0.09, 0], [0.09, 0.8], [0.13, 0.82], [0.13, 0.95]], 8, 'kol', 0.68, 2.3, -0.9); b.svarv([[0.16, 0], [0.12, 0.14]], 8, 'glod', -0.55, 2.36, -0.9);
  }).modell();
}
// en konservburk för veckans straffbana
export const burk = (i) => bygg((b) => { const F = ['tegel', 'senap', 'gran', 'himmel', 'plommon'][i % 5]; b.svarv([[0.17, 0], [0.18, 0.03], [0.17, 0.06], [0.17, 0.46], [0.18, 0.49], [0.17, 0.52], [0.13, 0.5], [0, 0.5]], 10, (j) => (j === 3 ? F : j > 5 ? '#dfe6ec' : 'stal')); b.svarv([[0.174, 0.18], [0.174, 0.34]], 10, 'gradde'); for (const s of [-1, 1]) b.lada(0.1, 0.1, 0.02, F, 0, 0.26, s * 0.172, 0, 0, 0.785, 0); }).modell();
