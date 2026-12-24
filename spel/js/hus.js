// Rinkens tio byggen. Varje nivå lägger till något man ser: fler bänkar, varmare stuga, högre läktare, större tavla.
import { T, Bygge, bygg, LYSER, slumpa } from './form.js';
import { IS } from './balans.js';

export const PLATSER = { bank: [-11.6, 0, 6], stuga: [-9.6, 0, -28.6], kiosk: [9.4, 0, -27.4], garage: [4.6, 0, -37], laktare: [-12.4, 0, -9], tavla: [0, 0, -25.6], ljus: [11.2, 0, 14], is: [0, 0, 3], sarg: [-6, 0, 22.4], tak: [8, 11, -9] };
const par = (f, l) => { const g = new T.Group(); g.add(bygg(f).modell()); if (l) g.add(bygg(l).modell(false, LYSER)); return g; };
// ett fönster: glaset läggs i den lysande delen, karmen i den vanliga
const fonster = (l, b, x, y, z, bb = 0.8, h = 0.9, ry = 0) => {
  if (l) l.vid(x, y, z, ry, (q) => q.lada(bb, h, 0.06, 'gula', 0, 0, 0, 0, 0, 0, 0.08));
  if (b) b.vid(x, y, z, ry, (q) => { q.lada(bb + 0.2, 0.12, 0.14, 'gradde', 0, h / 2, 0); q.lada(bb + 0.2, 0.12, 0.18, 'gradde', 0, -h / 2, 0); for (const s of [-1, 1]) q.lada(0.11, h, 0.14, 'gradde', s * (bb / 2 + 0.04), 0, 0); q.lada(0.06, h, 0.1, 'gradde', 0, 0, 0.01); });
};
const stock = (b, w, d, h, farg, x = 0, y = 0, z = 0) => { const n = Math.round(h / 0.36); for (let i = 0; i < n; i++) b.lada(w + (i % 2 ? 0.12 : 0), 0.33, d + (i % 2 ? 0 : 0.12), farg, x, y + 0.18 + i * h / n, z, 0, 0, 0, 0.07); };
const snotak = (b, w, h, d, y, farg = 'plank') => { b.tak(w, h, d, farg, 0, y, 0, 0, 0.06); for (const s of [-1, 1]) b.lada(Math.hypot(w / 2, h) + 0.35, 0.24, d + 0.5, 'snon', s * w / 4, y + 0.21 + h / 2, 0, 0, 0, -s * Math.atan2(h, w / 2), 0.03); };
const F3 = ['tegel', 'senap', 'gran'];

export const HUS = {
  bank(n) {
    const L = 3.6 + Math.min(n, 5) * 0.55;
    return par((b) => {
      for (const z of [-L / 2 + 0.4, L / 2 - 0.4]) b.lada(0.7, 0.5, 0.3, 'trad', 0, 0.25, z);
      b.lada(0.85, 0.16, L, 'plank', 0, 0.55, 0); if (n >= 2) b.lada(0.12, 0.75, L, 'plank', -0.45, 1, 0, 0, 0, 0.12);
      if (n >= 3) for (let i = 0; i < 3; i++) b.lada(0.8, 0.09, 0.9, F3[i], 0, 0.67, (i - 1) * 1.5);
      if (n >= 2) { b.ror(0.16, 0.13, 0.42, 7, 'himmel', 0.1, 0.85, L / 2 - 0.5); b.ror(0.16, 0.13, 0.42, 7, 'tegel', 0.1, 0.85, L / 2 - 0.95); }
      if (n >= 4) { for (const z of [-L / 2, L / 2]) for (const x of [-0.8, 0.7]) b.lada(0.16, 2.7, 0.16, 'trad', x, 1.35, z); b.lada(2.2, 0.14, L + 0.6, 'falu', -0.05, 2.75, 0, 0, 0, 0.12); b.lada(2.1, 0.2, L + 0.5, 'snon', -0.07, 2.91, 0, 0, 0, 0.12); }
      if (n >= 5) b.lada(0.1, 2, L, 'falu', -0.85, 1.2, 0);
      if (n >= 6) for (let i = 0; i < 5; i++) b.mellan([-0.7, 0.8, -L / 2 + 0.6 + i * 0.5], [-0.62, 2.3, -L / 2 + 0.6 + i * 0.5], 0.04, 'plank');
      if (n >= 7) { b.lada(0.7, 0.8, 0.7, 'kol', 0.1, 0.4, -L / 2 - 0.8); b.ror(0.1, 0.1, 2, 6, 'kol', 0.1, 1.7, -L / 2 - 0.8); }
    }, (l) => { if (n >= 7) l.lada(0.06, 0.34, 0.4, '#ff9a3c', 0.46, 0.42, -L / 2 - 0.8); if (n >= 8) for (let i = 0; i < 9; i++) l.kula(0.09, ['gula', 'tegel', 'gran'][i % 3], 1.05, 2.72, -3 + i * 0.75, 1, 1, 1, 0); });
  },
  stuga(n) {
    const w = 5 + Math.min(n, 4) * 0.35, h = n >= 4 ? 3.6 : 2.7, d = 5.4;
    const rutor = (l, b) => { if (n === 1) { fonster(l, b, 0.95, 1.35, 2.04, 0.8, 0.8); return; } fonster(l, b, 0.95, 1.5, d / 2 + 0.05, 1.1, 1); fonster(l, b, -w / 2 - 0.04, 1.5, 0, 1.2, 1, -Math.PI / 2); if (n >= 4) fonster(l, b, 0, h + 0.75, d / 2 + 0.4, 0.8, 0.8); };
    return par((b) => {
      if (n === 1) { stock(b, 4, 4, 2.3, 'tra'); snotak(b, 5, 1.7, 4.6, 2.3); b.lada(1, 1.8, 0.12, 'trad', -0.7, 0.95, 2.05); } else {
        stock(b, w, d, h, 'falu'); for (const s of [-1, 1]) for (const e of [-1, 1]) b.lada(0.28, h, 0.28, 'gradde', s * w / 2, h / 2, e * d / 2);
        snotak(b, w + 1, 2.2, d + 0.7, h, 'trad'); b.lada(1.1, 2.05, 0.14, 'gran', -0.9, 1.05, d / 2 + 0.05); b.lada(w * 0.8, 0.2, 1.7, 'plank', 0, 0.1, d / 2 + 0.9);
      }
      b.lada(0.7, 1.7, 0.7, '#8a8f98', w * 0.24, h + 1.5, -0.8); b.lada(0.86, 0.2, 0.86, 'snon', w * 0.24, h + 2.4, -0.8);
      if (n >= 3) { for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) b.lada(0.16, 2.3, 0.16, 'gradde', x, 1.2, d / 2 + 1.6); b.lada(w + 0.6, 0.16, 2.2, 'trad', 0, 2.45, d / 2 + 0.9, 0.16); b.lada(w + 0.5, 0.2, 2.1, 'snon', 0, 2.62, d / 2 + 0.9, 0.16); }
      if (n >= 5) { stock(b, 3, 3.6, 2.3, 'falu', w / 2 + 1.4, 0, 0); b.lada(3.6, 0.3, 4.2, 'snon', w / 2 + 1.4, 2.5, 0); }
      if (n >= 6) { b.lada(0.12, 5, 0.12, 'gradde', -w / 2 - 0.8, 2.5, d / 2); b.lada(1.6, 0.9, 0.06, 'tegel', -w / 2 - 1.65, 4.4, d / 2); b.lada(1.6, 0.25, 0.08, 'gradde', -w / 2 - 1.65, 4.4, d / 2); }
      for (let i = 0; i < 6; i++) b.ror(0.2, 0.2, 1, 6, 'plank', -w / 2 - 0.6, 0.2 + Math.floor(i / 3) * 0.36, -1 + (i % 3) * 0.4, 0, 0, Math.PI / 2);
      rutor(null, b);
    }, (l) => { rutor(l, null); if (n >= 6) for (let i = 0; i < 11; i++) l.kula(0.1, ['gula', 'tegel', 'himmel'][i % 3], -w / 2 + i * w / 10, 2.42, d / 2 + 2, 1, 1, 1, 0); });
  },
  kiosk(n) {
    const w = 2.6 + Math.min(4, n) * 0.35;
    return par((b) => {
      b.lada(w, 1.1, 2.2, 'turkos', 0, 0.55, 0); for (const s of [-1, 1]) b.lada(0.2, 2.6, 2.2, 'gradde', s * w / 2, 1.3, 0); b.lada(w, 2.6, 0.2, 'turkos', 0, 1.3, -1.05); b.lada(w + 0.5, 0.14, 0.8, 'plank', 0, 1.15, 1.2);
      for (let i = 0; i < 7; i++) b.lada((w + 0.8) / 7, 0.12, 1.7, i % 2 ? 'gradde' : 'tegel', -(w + 0.8) / 2 + (i + 0.5) * (w + 0.8) / 7, 2.75, 1.1, 0.28, 0, 0, 0.02);
      b.lada(w + 0.8, 0.16, 2.6, 'trad', 0, 2.92, -0.2); b.lada(w + 0.7, 0.24, 2.5, 'snon', 0, 3.1, -0.2); b.ror(0.3, 0.22, 0.6, 8, 'gradde', -w / 2 + 0.7, 1.5, 1.2); b.ror(0.24, 0.24, 0.05, 8, 'trad', -w / 2 + 0.7, 1.8, 1.2);
      if (n >= 2) for (let i = 0; i < 3; i++) b.lagg(new T.TorusGeometry(0.16, 0.07, 5, 8), 'plank', 0.2 + i * 0.36, 1.32, 1.3, Math.PI / 2 - 0.3);
      if (n >= 3) { b.ror(0.55, 0.4, 0.9, 9, 'gradde', 0, 3.8, -0.2); b.ror(0.47, 0.47, 0.06, 9, 'trad', 0, 4.23, -0.2); b.lagg(new T.TorusGeometry(0.26, 0.08, 5, 8), 'gradde', 0.62, 3.8, -0.2); }
      if (n >= 4) for (const [x, z] of [[-2.6, 2.6], [2.4, 3]]) { b.ror(0.7, 0.7, 0.1, 8, 'plank', x, 1, z); b.ror(0.09, 0.12, 1, 6, 'trad', x, 0.5, z); b.ror(0.1, 0.08, 0.22, 6, 'tegel', x + 0.2, 1.16, z); b.ror(0.1, 0.08, 0.22, 6, 'himmel', x - 0.25, 1.16, z + 0.1); }
      if (n >= 5) { b.lada(0.8, 1, 1.8, 'gradde', w / 2 + 0.9, 0.5, 0); b.lada(0.86, 0.12, 1.9, 'tegel', w / 2 + 0.9, 1.05, 0); }
      if (n >= 6) { b.ror(0.06, 0.06, 3, 6, 'plank', -2.6, 1.6, 2.6); b.kon(1.5, 0.8, 8, 'tegel', -2.6, 3.3, 2.6, 0, 0, 0, 0.16); }
    }, (l) => { l.lada(w - 0.3, 1.15, 0.05, 'gula', 0, 1.9, -0.9); if (n >= 5) for (let i = 0; i < 9; i++) l.kula(0.09, i % 2 ? 'gula' : 'rosa', -w / 2 - 0.3 + i * (w + 0.6) / 8, 2.5, 1.95, 1, 1, 1, 0); });
  },
  garage(n) {
    return par((b) => {
      stock(b, 4.6, 5.4, 3, n >= 3 ? 'falu' : 'tra'); b.lada(3.2, 2.5, 0.1, 'mork', 0, 1.25, 2.76);
      for (const s of [-1, 1]) b.vid(s * 1.75, 1.3, 2.9, s * 0.9, (q) => { q.lada(1.6, 2.5, 0.12, 'plank', s * 0.7, 0, 0.2); q.lada(1.9, 0.16, 0.16, 'trad', s * 0.7, 0, 0.28, 0, 0, 0.9); });
      snotak(b, 5.6, 1.9, 6, 3, 'trad'); if (n >= 2) { b.ror(0.45, 0.45, 1, 8, 'himmel', -2.9, 0.5, 1.6); b.ror(0.45, 0.45, 1, 8, 'tegel', -2.9, 0.5, 0.5); }
      if (n >= 4) { stock(b, 2.6, 4, 2.4, 'falu', 3.5, 0, -0.4); b.lada(3, 0.3, 4.4, 'snon', 3.5, 2.6, -0.4); } if (n >= 5) b.lagg(new T.TorusGeometry(0.62, 0.2, 6, 10), 'kol', 0, 3.75, 3.05);
      if (n >= 6) { b.lada(0.12, 5.6, 0.12, 'gradde', -2.7, 2.8, 2.7); b.lada(0.06, 0.9, 1.5, 'senap', -2.7, 5, 3.5); }
    }, (l) => { l.kula(0.17, 'gula', 0, 2.85, 2.95, 1, 1, 1, 0); if (n >= 4) l.lada(0.9, 0.8, 0.05, 'gula', 3.5, 1.5, 1.65); });
  },
  laktare(n) {
    return par((b) => {
      const L = 9 + n * 1.6, R = Math.min(6, 1 + n), y = 0.5 + R * 0.62;
      for (let r = 0; r < R; r++) { b.lada(1.1, 0.16, L, r % 2 ? 'plank' : 'tra', -r * 1.1, 0.5 + r * 0.62, 0); for (let i = 0; i < 5; i++) b.lada(0.16, 0.5 + r * 0.62, 0.16, 'trad', -r * 1.1 - 0.4, (0.5 + r * 0.62) / 2, -L / 2 + 0.3 + i * (L - 0.6) / 4); }
      if (n >= 3) b.lada(0.14, 1.3, L, 'falu', -R * 1.1 + 0.4, y + 0.3, 0);
      if (n >= 5) { for (let i = 0; i < 4; i++) b.lada(0.2, y + 3.4, 0.2, 'trad', -R * 1.1 + 0.3, (y + 3.4) / 2, -L / 2 + 0.3 + i * (L - 0.6) / 3); b.lada(R * 0.95, 0.18, L + 0.6, 'falu', -R * 0.72, y + 3.5, 0, 0, 0, 0.12); b.lada(R * 0.93, 0.26, L + 0.5, 'snon', -R * 0.72, y + 3.7, 0, 0, 0, 0.12); }
      if (n >= 2) for (const z of [-L / 2, L / 2]) { b.lada(0.12, y + 1.8, 0.12, 'gradde', -R * 1.1, (y + 1.8) / 2, z); b.lada(0.06, 0.8, 1.3, 'tegel', -R * 1.1, y + 1.4, z + 0.65); }
    });
  },
  tavla(n) {
    const w = 5 + n * 0.8, h = 2.2 + n * 0.25, y = 4.4 + n * 0.2;
    return par((b) => {
      for (const s of [-1, 1]) { b.lada(0.34, y + h / 2, 0.34, 'trad', s * w * 0.38, (y + h / 2) / 2, 0); b.lada(0.2, 2.2, 0.2, 'trad', s * w * 0.38, 1, 0.7, 0.55); }
      b.lada(w, h, 0.3, n >= 3 ? 'natt' : 'plank', 0, y, 0); for (const s of [-1, 1]) { b.lada(w + 0.4, 0.26, 0.44, 'trad', 0, y + s * h / 2, 0); b.lada(0.26, h, 0.44, 'trad', s * w / 2, y, 0); } b.lada(w + 0.3, 0.26, 0.6, 'snon', 0, y + h / 2 + 0.24, 0);
      if (n >= 2) { b.ror(0.62, 0.62, 0.22, 12, 'gradde', 0, y + h / 2 + 0.95, 0, Math.PI / 2); b.lada(0.08, 0.42, 0.06, 'natt', 0, y + h / 2 + 1.1, 0.14); b.lada(0.32, 0.08, 0.06, 'natt', 0.13, y + h / 2 + 0.95, 0.14); }
      if (n >= 4) for (const s of [-1, 1]) b.kon(0.4, 0.8, 7, 'senap', s * w * 0.42, y + h / 2 + 0.8, 0.2, -1.9);
    }, (l) => { const k = 5 + n * 2; if (n >= 3) for (let i = 0; i < k; i++) for (const s of [-1, 1]) l.kula(0.09, i % 2 ? 'gula' : 'tegel', -w / 2 + 0.3 + i * (w - 0.6) / (k - 1), y + s * (h / 2 - 0.02), 0.26, 1, 1, 1, 0); });
  },
  ljus(n) {
    const x = 11.1, zs = n >= 4 ? [-19, -9.5, 0, 9.5, 19] : n >= 2 ? [-18, 0, 18] : [-15, 15], F = n >= 5 ? ['gula', 'tegel', 'gran', 'himmel', 'rosa'] : n >= 3 ? ['gula', 'tegel'] : ['gula'];
    const g = par((b) => { for (const s of [-1, 1]) for (const z of zs) { b.ror(0.09, 0.14, 5.4, 6, 'trad', s * x, 2.7, z); b.mellan([s * x, 5, z], [s * (x - 1), 5.3, z], 0.05, 'trad'); b.kon(0.36, 0.3, 7, 'kol', s * (x - 1), 5.15, z); } }, (l) => {
      for (const s of [-1, 1]) { for (const z of zs) l.kula(0.2, 'gula', s * (x - 1), 4.95, z, 1, 1, 1, 0); for (let i = 0; i < zs.length - 1; i++) for (let j = 1; j < 9; j++) { const u = j / 9; l.kula(0.12, F[(i * 9 + j) % F.length], s * x, 5.3 - Math.sin(u * Math.PI) * 1.1, zs[i] + (zs[i + 1] - zs[i]) * u, 1, 1, 1, 0); } }
      if (n >= 2) for (let j = 0; j < 19; j++) { const u = j / 18; l.kula(0.13, F[j % F.length], -x + u * x * 2, 5.3 - Math.sin(u * Math.PI) * 1.5, zs[0], 1, 1, 1, 0); }
    });
    g.userData.lampor = zs.flatMap((z) => [[-x + 1, 4.95, z], [x - 1, 4.95, z]]); return g;
  },
  tak(n) {
    const g = new T.Group();
    [-22, -9, 4, 17].slice(0, n).forEach((z) => {
      const m = bygg((b) => {
        const p = []; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; p.push([u * 14.5, 3.6 + 9.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)), z]); }
        for (const s of [-1, 1]) b.lada(0.6, 5, 0.6, 'trad', s * 14.5, 2.5, z);
        for (let i = 0; i < 10; i++) { const l = [p[i][0], p[i][1] + 1.3, z], k = [p[i + 1][0], p[i + 1][1] + 1.3, z]; b.mellan(l, k, 0.24, 'tra', 5); }
        for (let i = 1; i < 10; i += 2) b.lada(0.9, 1.3, 0.05, i % 4 === 1 ? 'tegel' : 'senap', p[i][0], p[i][1] + 0.45, z, 0, 0, 0, 0.03);
      }).modell(false); m.userData.z = z; g.add(m);
    }); return g;
  },
};

// sargen: först bara snövallar, sedan plank, färg och till sist hela sargen med reklam från byn
export function sarg(n) {
  slumpa(31); const g = new T.Group(), { b: B, l: L, horn: H } = IS, p = [], seg = [], R = ['tegel', 'gran', 'senap', 'himmel', 'plommon'];
  for (const [sx, sz, a0] of [[1, -1, 0], [1, 1, 1], [-1, 1, 2], [-1, -1, 3]]) for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (a0 + i / 5) * Math.PI / 2; p.push([sx * (B - H) + Math.cos(a) * H, sz * (L - H) + Math.sin(a) * H]); }
  p.forEach((a, i) => { const c = p[(i + 1) % p.length], d = Math.hypot(c[0] - a[0], c[1] - a[1]); if (d < 0.05) return; const k = Math.max(1, Math.round(d / 2.4)), m = (u) => [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u]; for (let j = 0; j < k; j++) seg.push([...m(j / k), ...m((j + 1) / k)]); });
  g.add(bygg((b) => seg.forEach(([ax, az, cx, cz], i) => {
    const d = Math.hypot(cx - ax, cz - az), ry = Math.atan2(-(cz - az), cx - ax), h = n >= 4 ? 1.1 : 0.95;
    b.vid((ax + cx) / 2, 0, (az + cz) / 2, ry, (q) => {
      if (!n) { for (let j = 0; j < 2; j++) q.kula(0.75, 'snon', (j - 0.5) * d / 2, 0.02, -0.55, d / 2.3, 0.75 + ((i * 7 + j * 3) % 5) * 0.07, 0.95, 1, 0.05); return; }
      if (n === 1) { for (let j = 0; j < 3; j++) q.lada(d + 0.05, h / 3 - 0.04, 0.12, 'plank', 0, h / 6 + j * h / 3, -0.1, 0, 0, 0, 0.12); q.lada(0.14, h + 0.12, 0.2, 'trad', -d / 2, h / 2, -0.16); }
      else { q.lada(d + 0.05, h, 0.14, 'gradde', 0, h / 2, -0.1, 0, 0, 0, 0.03); q.lada(d + 0.05, 0.2, 0.17, n >= 3 ? 'senap' : 'tegel', 0, 0.1, -0.1, 0, 0, 0, 0.02); q.lada(d + 0.05, 0.1, 0.24, n >= 3 ? 'himmel' : 'tegel', 0, h, -0.1, 0, 0, 0, 0.02); }
      if (n >= 4 && i % 3 === 1 && d > 1.8) { q.lada(d * 0.72, 0.5, 0.04, R[i % 5], 0, 0.62, 0, 0, 0, 0, 0.02); q.lada(d * 0.4, 0.12, 0.05, 'gradde', 0, 0.66, 0); q.kula(0.1, 'gradde', -d * 0.27, 0.64, 0.01, 1, 1, 0.3, 0); }
      if (n >= 5) q.lada(0.08, 0.7, 0.08, 'stal', -d / 2, h + 0.35, -0.1); if (n >= 6) q.lada(d, 0.06, 0.08, 'stal', 0, h + 0.7, -0.1);
      q.kula(0.55, 'snob', 0, -0.12, -0.75, d / 1.3, 0.8, 0.9, 1, 0.04);
    });
  })).modell(false)); return g;
}
// målburen med nät av smala stänger
export function malbur() {
  return bygg((b) => {
    const s = IS.stolpe, h = 1.9, d = IS.djup;
    for (const e of [-1, 1]) { b.mellan([e * s, 0, 0], [e * s, h, 0], 0.08, 'tegel', 6); b.mellan([e * s, h, 0], [e * s * 0.9, 0.06, -d], 0.05, 'tegel', 5); b.mellan([e * s, 0.06, 0], [e * s * 0.9, 0.06, -d], 0.05, 'tegel', 5); }
    b.mellan([-s, h, 0], [s, h, 0], 0.08, 'tegel', 6); b.mellan([-s * 0.9, 0.06, -d], [s * 0.9, 0.06, -d], 0.05, 'tegel', 5);
    for (let i = 1; i < 12; i++) { const x = -s + i * s / 6; b.mellan([x, h, 0], [x * 0.9, 0.06, -d], 0.015, 'snoe', 3); }
    for (let i = 1; i < 7; i++) { const u = i / 7; b.mellan([-s + 0.02, h * (1 - u), -d * u], [s - 0.02, h * (1 - u), -d * u], 0.015, 'snoe', 3); for (const e of [-1, 1]) b.mellan([e * s, h * (1 - u), 0], [e * s * 0.97, h * (1 - u), -d * u], 0.013, 'snoe', 3); }
  }).modell();
}

// isens yta: trekantiga skärvor i blå toner. Högre nivå ger jämnare och klarare is och målade linjer
const YTOR = ['#93b9ca', '#9cc3d3', '#a6cddb', '#afd5e1', '#b7dbe6', '#bfe1ea', '#c7e6ee', '#cfebf1'];
export function isen(n) {
  slumpa(77 + n); const { b: B, l: L, horn: H } = IS, g = new T.Group(), nx = 7, nz = 15, P = [], v = []; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  const kant = (x, z) => { const hx = Math.abs(x) - (B - H), hz = Math.abs(z) - (L - H), d = Math.hypot(hx, hz); return hx > 0 && hz > 0 && d > H ? [Math.sign(x) * (B - H + hx / d * H), Math.sign(z) * (L - H + hz / d * H)] : [x, z]; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) P.push(kant(-B + (i + (i > 0 && i < nx ? r() * 0.6 : 0)) * 2 * B / nx, -L + (j + (j > 0 && j < nz ? r() * 0.6 : 0)) * 2 * L / nz));
  const tri = (...t) => t.forEach((q) => v.push(P[q][0], 0, P[q][1])); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + nx + 1; if ((i + j) % 2) { tri(a, c, a + 1); tri(a + 1, c, c + 1); } else { tri(a, c, c + 1); tri(a, c + 1, a + 1); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.add(new Bygge().lagg(G, YTOR[Math.min(7, n)], 0, 0, 0, 0, 0, 0, Math.max(0.018, 0.13 - n * 0.022)).modell(false));
  g.add(bygg((b) => {
    const plan = (w, d, f, x, z) => b.lagg(new T.PlaneGeometry(w, d), f, x, 0.012, z, -Math.PI / 2, 0, 0, 0.02), ring = (r0, r1, f, x, z, y = 0.014, a = 0, w = Math.PI * 2) => b.lagg(new T.RingGeometry(r0, r1, 28, 1, a, w), f, x, y, z, -Math.PI / 2, 0, 0, 0.02);
    for (const e of [-1, 1]) { const a = e > 0 ? 0 : Math.PI; plan(2 * B - (n < 2 ? 5 : 2.4), 0.12, '#d2614e', 0, e * IS.mal); ring(0, 2.7, '#7fb8d6', 0, e * IS.mal, 0.01, a, Math.PI); ring(2.62, 2.74, '#d2614e', 0, e * IS.mal, 0.013, a, Math.PI); }
    if (n >= 1) plan(2 * B - 0.3, 0.3, '#d2614e', 0, 0); if (n >= 2) for (const e of [-1, 1]) plan(2 * B - 0.3, 0.3, '#4f86c6', 0, e * 7); if (n >= 3) { ring(3.4, 3.55, '#4f86c6', 0, 0); ring(0, 0.28, '#4f86c6', 0, 0); }
    if (n >= 4) for (const x of [-1, 1]) for (const z of [-1, 1]) { ring(2.3, 2.42, '#d2614e', x * 5, z * 12.6); ring(0, 0.24, '#d2614e', x * 5, z * 12.6); }
    if (!n) for (let i = 0; i < 7; i++) b.mellan([-7 + i * 2.1, 0.01, -12 + (i * 11) % 23], [-5.6 + i * 1.9, 0.01, -10.5 + (i * 11) % 23], 0.03, '#e6f1f5', 3);
  }).modell(false)); return g;
}
export const stallning = () => bygg((b) => {
  for (const x of [-1.7, 1.7]) for (const z of [-1.7, 1.7]) b.lada(0.14, 3.6, 0.14, 'plank', x, 1.8, z); for (const y of [1.2, 2.4, 3.5]) { b.lada(3.8, 0.1, 1, 'tra', 0, y, -1.3); b.lada(3.8, 0.1, 0.1, 'plank', 0, y, 1.7); }
  for (let i = 0; i < 4; i++) b.lada(2.4 - i * 0.2, 0.16, 0.4, 'plank', 0, 0.1 + i * 0.17, 0.5, 0, i * 0.13); b.lada(0.12, 1.3, 0.12, 'trad', 2.4, 0.65, 1.2); b.kil(0.9, 0.6, 0.1, 1, 1, 'senap', 2.4, 1.4, 1.2); b.mellan([-1.7, 0.2, 1.7], [1.7, 2.4, 1.7], 0.06, 'plank');
}).modell();
// Berta, den senapsgula ismaskinen. Fronten är åt plus z
export function berta() {
  return bygg((b) => b.vid(0, 0, 0, Math.PI, () => {
    b.kil(2, 1, 3.3, 0.96, 0.96, 'senap', 0, 0.95, 0); b.kil(1.9, 0.9, 1.5, 0.92, 0.8, 'senap', 0, 1.85, -0.8); b.lada(2.06, 0.22, 3.36, 'gradde', 0, 0.75, 0); b.lada(0.8, 0.2, 0.7, 'skinn', 0, 1.55, 0.75); b.lada(0.8, 0.7, 0.16, 'skinn', 0, 1.85, 1.1);
    b.mellan([0, 1.5, 0.05], [0, 2, 0.3], 0.05, 'kol'); b.lagg(new T.TorusGeometry(0.26, 0.05, 5, 9), 'kol', 0, 2.05, 0.3, -1); for (const x of [-1, 1]) for (const z of [-1, 1]) { b.ror(0.45, 0.45, 0.36, 9, 'kol', x * 0.95, 0.45, z * 1.05, 0, 0, Math.PI / 2); b.ror(0.2, 0.2, 0.4, 7, 'gradde', x * 0.95, 0.45, z * 1.05, 0, 0, Math.PI / 2); }
    b.lada(2.5, 0.35, 0.7, 'tegel', 0, 0.3, 1.95); for (const s of [-1, 1]) { b.ror(0.2, 0.2, 0.12, 8, 'gula', s * 0.62, 1.5, -1.58, Math.PI / 2); b.lada(0.3, 0.12, 0.05, 'natt', s * 0.62, 1.78, -1.6, 0, 0, s * 0.2); } b.lada(0.8, 0.1, 0.06, 'natt', 0, 1.02, -1.62); b.ror(0.09, 0.09, 0.9, 6, 'kol', 0.7, 2.6, -0.8);
  })).modell();
}
