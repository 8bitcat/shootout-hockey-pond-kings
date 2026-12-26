// Folket i Timber Bay: skridskoåkarna, målvakterna och byborna. Allt byggs av kantiga bitar, ungefär två meter högt.
import { T, bygg, tona, blanda, FARG, YTA } from './form.js';

// hud, hår, frisyr, mössa och det lilla extra som gör att man känner igen dem
export const UTSEENDE = {
  hugge: { hud: '#e8b48c', har: '#8a4a24', mossa: 'luva', skagg: 1, bred: 1.18 }, nick: { hud: '#f0c39c', har: '#d9a441', mossa: 'bak', lugg: 1, bred: 0.88 }, dolly: { hud: '#b87850', har: '#2c1e1a', mossa: 'band', flata: 2 },
  brevis: { hud: '#eab993', har: '#77706a', mossa: 'post', mustasch: 1 },
  pim: { hud: '#f3cba8', har: '#c8452f', mossa: 'toppluva', flata: 2, bred: 0.86 }, otto: { hud: '#dba077', har: '#4a3426', mossa: 'skinn', skagg: 1, bred: 1.2 }, saga: { hud: '#efc29d', har: '#e9d9a8', mossa: 'band', flata: 1 },
  bruno: { hud: '#8d5a3b', har: '#201816', mossa: 'luva', mustasch: 1, bred: 1.08 }, tuva: { hud: '#f0c5a2', har: '#6d3f24', mossa: 'bak', flata: 1 }, enzo: { hud: '#d59b6c', har: '#1f1a18', mossa: 'ingen', lugg: 1 },
  mabel: { hud: '#eec2a0', har: '#f2f0ea', mossa: 'toppluva', glas: 1 }, kasper: { hud: '#f1c8a6', har: '#b98a4a', mossa: 'skinn', bred: 0.94 }, ling: { hud: '#efc79a', har: '#1b1a20', mossa: 'band', flata: 2, bred: 0.9 },
  torvald: { hud: '#e3ab84', har: '#d8d2c6', mossa: 'horn', skagg: 1, bred: 1.22 }, nadia: { hud: '#c98d62', har: '#33221c', mossa: 'luva', flata: 1 }, felix: { hud: '#f0c39c', har: '#8a5a2e', mossa: 'post', glas: 1, bred: 0.92 },
  greta: { hud: '#f2cbab', har: '#dfdcd4', mossa: 'luva', flata: 1, glas: 1 }, amadou: { hud: '#5f3c28', har: '#171313', mossa: 'bak' }, iris: { hud: '#eabb94', har: '#a03e58', mossa: 'ingen', flata: 2 },
  bjarne: { hud: '#e6b088', har: '#c06a2c', mossa: 'toppluva', skagg: 1, bred: 1.12 }, yuna: { hud: '#f1cda6', har: '#22202a', mossa: 'luva', lugg: 1, bred: 0.88 }, pavel: { hud: '#e9b893', har: '#5a4a3c', mossa: 'skinn', mustasch: 1 },
  rosa: { hud: '#a56c47', har: '#241a18', mossa: 'band', flata: 1 }, sven: { hud: '#edbf9b', har: '#e2c987', mossa: 'horn', skagg: 1, bred: 1.15 }, zoe: { hud: '#7d4f34', har: '#1a1514', mossa: 'toppluva', flata: 2 },
  milo: { hud: '#f0c6a4', har: '#7a4a2a', mossa: 'post', bred: 0.9 }, freja: { hud: '#f3ceae', har: '#ecd9a0', mossa: 'horn', flata: 2 }, kung: { hud: '#dca37b', har: '#efe9dc', mossa: 'krona', skagg: 1, bred: 1.1 },
};
const HUDAR = ['#f0c39c', '#e3ab84', '#c98d62', '#8d5a3b', '#5f3c28', '#efc79a'], HAR = ['#2c1e1a', '#8a4a24', '#d9a441', '#6d3f24', '#c06a2c', '#dfdcd4'], MOSSOR = ['luva', 'toppluva', 'bak', 'band', 'skinn', 'post'];
export const nagon = (n) => ({ hud: HUDAR[(n * 5) % 6], har: HAR[(n * 7 + 1) % 6], mossa: MOSSOR[(n * 3 + 2) % 6], skagg: n % 4 === 1, flata: n % 3 === 2 ? 1 + n % 2 : 0, bred: 0.92 + (n * 37 % 10) / 45, nr: 10 + n * 17 % 88 });

// månadens gästlag: samma åkare med egna huvuden
const GASTHUD = { tomtar: { hud: '#f0c39c', har: '#f4f1ea', mossa: 'toppluva', skagg: 1 }, snogubbar: { hud: '#f6faff', har: '#e6eef6', mossa: 'post', extra: 'morot' }, pingviner: { hud: '#f6faff', har: '#232c40', mossa: 'ingen', extra: 'nabb' }, renar: { hud: '#b0896a', har: '#8a6a52', mossa: 'ingen', extra: 'ren' }, pension: { hud: '#f0c5a2', har: '#efece4', mossa: 'bak', glas: 1 }, troll: { hud: '#7f9f66', har: '#4a3426', mossa: 'ingen', lugg: 1, extra: 'troll' } };
export const gastfolk = (k, i) => ({ ...GASTHUD[k], bred: ({ troll: 1.3, renar: 0.95, pension: 0.98 }[k] || 1.06) + i * 0.03, nr: [7, 24, 12][i % 3], ...(k === 'pension' ? { mustasch: i === 0, flata: i === 1 ? 1 : 0, mossa: ['bak', 'luva', 'skinn'][i % 3] } : {}) });

// motståndarlagen: namn finns i ord.js under lag.<serie>.<nr>, färgerna här
export const LAGFARG = [
  ['gran', 'gradde'], ['himmel', 'snoe'], ['plommon', 'senap'], ['kol', 'turkos'], ['turkos', 'snoe'], ['rosa', 'natt'], ['natt', 'himmel'],
];

// siffrorna på ryggen, byggda av sju streck som på en resultattavla
const STRECK = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'], DEL = { a: [0, 1, 1], g: [0, 0, 1], d: [0, -1, 1], f: [-1, 0.5, 0], b: [1, 0.5, 0], e: [-1, -0.5, 0], c: [1, -0.5, 0] };
function siffra(b, n, x, y, z, s, farg) { for (const d of STRECK[n]) { const [dx, dy, l] = DEL[d]; b.lada(l ? s * 0.62 : s * 0.2, l ? s * 0.2 : s * 0.58, 0.025, farg, x + dx * s * 0.24, y + dy * s * 0.42, z, 0, 0, 0, 0); } }
export function nummer(b, n, y, z, s, farg) { const t = String(n); [...t].forEach((c, i) => siffra(b, +c, (i - (t.length - 1) / 2) * s * 0.86 - (t === '1' ? s * 0.24 : 0), y, z, s, farg)); }

// huvudet, med ansiktet åt plus z
function huvud(b, u, troja, y) {
  const m = u.mossa, F = troja.farg, F2 = troja.farg2, H = u.hud, h2 = tona(u.har, 0.06), hm = tona(u.har, -0.06), kind = blanda(H, '#d9604e', 0.42), pals = '#dcc7a2';
  b.rund(0.56, 0.52, 0.5, 0.075, H, 0, y + 0.25, 0, 0, 0, 0, 0.96, 0.96); b.rund(0.4, 0.12, 0.42, 0.05, H, 0, y - 0.02, 0.02); b.rund(0.12, 0.11, 0.13, 0.03, tona(H, -0.05), 0, y + 0.2, 0.28, -0.12, 0, 0, 0.7, 0.8);
  for (const s of [-1, 1]) {
    b.lada(0.088, 0.13, 0.02, 'mork', s * 0.13, y + 0.285, 0.246, 0, 0, 0, 0); b.lada(0.034, 0.042, 0.02, 'vit', s * 0.13 + 0.018, y + 0.318, 0.252, 0, 0, 0, 0);
    b.lada(0.145, 0.036, 0.03, u.skagg || u.mustasch ? hm : tona(u.har, -0.1), s * 0.135, y + 0.392, 0.246, 0, 0, s * 0.1, 0); b.lada(0.1, 0.055, 0.015, kind, s * 0.17, y + 0.175, 0.246, 0, 0, 0, 0);
    b.rund(0.08, 0.15, 0.13, 0.03, H, s * 0.295, y + 0.25, -0.01); b.lada(0.02, 0.07, 0.05, tona(H, -0.12), s * 0.332, y + 0.25, 0, 0, 0, 0, 0);
    if (u.flata || u.lugg) b.lada(0.03, 0.03, 0.02, 'mork', s * 0.185, y + 0.335, 0.247, 0, 0, s * 0.6, 0);
  }
  if (!u.skagg) { b.lada(0.14, 0.028, 0.02, '#8c3d38', 0, y + 0.095, 0.25, 0, 0, 0, 0); for (const s of [-1, 1]) b.lada(0.045, 0.028, 0.02, '#8c3d38', s * 0.083, y + 0.11, 0.249, 0, 0, s * 0.7, 0); }
  if (u.glas) { for (const s of [-1, 1]) { for (const e of [-1, 1]) { b.lada(0.2, 0.032, 0.035, 'natt', s * 0.135, y + 0.29 + e * 0.085, 0.268); b.lada(0.032, 0.17, 0.035, 'natt', s * 0.135 + e * 0.085, y + 0.29, 0.268); } b.lada(0.02, 0.03, 0.28, 'natt', s * 0.285, y + 0.33, 0.13); } b.lada(0.07, 0.03, 0.035, 'natt', 0, y + 0.31, 0.27); }
  if (u.skagg) {
    b.rund(0.6, 0.2, 0.36, 0.07, u.har, 0, y + 0.03, 0.1, 0, 0, 0, 1, 1, 0.07); b.rund(0.46, 0.26, 0.2, 0.07, h2, 0, y - 0.1, 0.21, 0.1, 0, 0, 1.18, 1.1); b.rund(0.24, 0.2, 0.16, 0.06, u.har, 0, y - 0.25, 0.235, 0.12, 0, 0, 1.5, 1.1);
    for (const s of [-1, 1]) { b.rund(0.19, 0.085, 0.09, 0.03, h2, s * 0.095, y + 0.13, 0.285, 0, 0, s * -0.2); b.lada(0.05, 0.2, 0.2, u.har, s * 0.285, y + 0.17, 0.1); } b.lada(0.11, 0.035, 0.02, '#8c3d38', 0, y + 0.075, 0.302, 0, 0, 0, 0);
    if (m === 'horn') for (const s of [-1, 1]) { b.rund(0.11, 0.24, 0.1, 0.035, h2, s * 0.12, y - 0.32, 0.26, 0.1, 0, s * -0.12, 1.2, 1.2); b.lada(0.12, 0.05, 0.11, 'senap', s * 0.125, y - 0.35, 0.262, 0.1, 0, s * -0.12); }
  }
  if (u.mustasch) for (const s of [-1, 1]) { b.rund(0.17, 0.085, 0.09, 0.03, u.har, s * 0.085, y + 0.128, 0.275, 0, 0, s * -0.22); b.rund(0.07, 0.07, 0.07, 0.025, u.har, s * 0.19, y + 0.135, 0.268, 0, 0, s * 0.5); }
  // håret: nacken, polisongerna och luggen
  b.rund(0.6, 0.36, 0.26, 0.08, u.har, 0, y + 0.27, -0.15, 0, 0, 0, 1, 1, 0.08); for (const s of [-1, 1]) b.lada(0.045, 0.16, 0.12, u.har, s * 0.286, y + 0.41, 0.06);
  if (m === 'krona') b.rund(0.5, 0.24, 0.46, 0.085, h2, 0, y + 0.53, -0.01, 0, 0, 0, 0.86, 0.86, 0.08);
  if (m === 'ingen' || m === 'band') { b.rund(0.62, 0.2, 0.56, 0.085, u.har, 0, y + 0.5, -0.01, 0, 0, 0, 0.9, 0.9, 0.08); b.rund(0.34, 0.12, 0.34, 0.05, h2, -0.06, y + 0.6, 0.02, 0, 0, 0.08); }
  if (u.lugg || m === 'ingen' || m === 'band') { const d = u.lugg ? 0.05 : 0; b.rund(0.24, 0.17, 0.12, 0.045, h2, -0.16, y + 0.46 - d, 0.24, 0.12, 0, 0.18); b.rund(0.22, 0.15, 0.12, 0.045, u.har, 0.05, y + 0.475 - d, 0.25, 0.12, 0, -0.1); b.rund(0.16, 0.13, 0.12, 0.04, h2, 0.21, y + 0.47 - d * 0.6, 0.23, 0.12, 0, -0.3); }
  if (u.lugg && m === 'ingen') for (const [x, z, r] of [[-0.14, 0.05, 0.3], [0.08, 0.1, -0.15], [0.02, -0.12, 0.1]]) b.kon(0.09, 0.2, 5, h2, x, y + 0.67, z, 0.3, 0, r);
  for (let i = 0; i < (u.flata || 0); i++) { const s = u.flata === 1 ? 0 : i ? 1 : -1, z = s ? 0.05 : -0.3; for (let k = 0; k < 4; k++) b.svarv([[0.05, -0.07], [0.105 - k * 0.012, 0], [0.05, 0.07]], 6, k % 2 ? h2 : u.har, s * (0.31 + k * 0.012), y + 0.1 - k * 0.115, z, 0, k, 0); b.svarv([[0.055, -0.03], [0.055, 0.03]], 6, F2, s * 0.355, y - 0.31, z); b.kon(0.06, 0.14, 5, u.har, s * 0.36, y - 0.39, z, Math.PI); }
  if (u.extra === 'morot') { b.kon(0.075, 0.36, 6, 'senap', 0, y + 0.21, 0.42, Math.PI / 2); }
  if (u.extra === 'nabb') { b.rund(0.6, 0.3, 0.2, 0.06, u.har, 0, y + 0.4, -0.05); for (const s of [-1, 1]) b.lada(0.06, 0.36, 0.42, u.har, s * 0.3, y + 0.22, 0.02); b.kon(0.13, 0.3, 4, 'senap', 0, y + 0.18, 0.37, Math.PI / 2, 0.785, 0, 0.03, 1.2, 0.7); }
  if (u.extra === 'ren') { b.rund(0.32, 0.24, 0.26, 0.08, '#e6d9c8', 0, y + 0.13, 0.32); b.kula(0.075, 'tegel', 0, y + 0.22, 0.46, 1.2, 0.9, 1, 1); for (const s of [-1, 1]) { b.rund(0.22, 0.09, 0.08, 0.03, u.hud, s * 0.38, y + 0.38, -0.02, 0, 0, s * 0.35); b.mellan([s * 0.14, y + 0.56, 0], [s * 0.34, y + 0.95, -0.05], 0.04, 'gradde', 5); b.mellan([s * 0.34, y + 0.95, -0.05], [s * 0.28, y + 1.22, 0.03], 0.034, 'gradde', 5, 0.012); b.mellan([s * 0.26, y + 0.78, -0.03], [s * 0.5, y + 0.92, 0.02], 0.028, 'gradde', 4, 0.012); } }
  if (u.extra === 'troll') { b.kula(0.13, tona(u.hud, 0.05), 0, y + 0.2, 0.33, 1, 0.95, 1.1, 1); for (const s of [-1, 1]) { b.kon(0.1, 0.32, 4, u.hud, s * 0.4, y + 0.32, -0.02, 0, 0, s * -1.25); b.kon(0.03, 0.09, 4, 'vit', s * 0.09, y + 0.1, 0.27); } for (let i = 0; i < 5; i++) b.kon(0.1, 0.3, 5, i % 2 ? u.har : h2, (i - 2) * 0.12, y + 0.7, -0.04, 0.1, 0, (2 - i) * 0.24); }
  // mössorna
  const mudd = (r = 0.335, hh = 0.17, yy = 0.46, a = F2, c = tona(F2, -0.07)) => b.svarv([[r - 0.02, yy - hh / 2], [r, yy - hh / 2 + 0.03], [r, yy + hh / 2 - 0.03], [r - 0.03, yy + hh / 2]], 12, (i, j) => (j % 2 ? a : c), 0, y, -0.01, 0, 0, 0, 0.98, 0.92, 0.02), boll = (x, yy, z, r = 0.12) => b.kula(r, F2, x, y + yy, z, 1, 1, 1, 1, 0.14);
  if (m === 'luva') { mudd(); b.svarv([[0.3, 0.52], [0.31, 0.6], [0.24, 0.72], [0.11, 0.79], [0, 0.8]], 10, (i) => (i === 1 ? tona(F, 0.05) : F), 0, y, -0.01, 0, 0, 0, 1, 0.94); b.svarv([[0.313, 0.585], [0.283, 0.65]], 10, F2, 0, y, -0.01, 0, 0, 0, 1.02, 0.96, 0.02); boll(0, 0.86, -0.01); }
  if (m === 'toppluva') { mudd(); b.svarv([[0.3, 0.52], [0.27, 0.68], [0.2, 0.84]], 10, F, 0, y, -0.01, 0, 0, 0, 1, 0.94); b.svarv([[0.274, 0.655], [0.24, 0.75]], 10, F2, 0, y, -0.01, 0, 0, 0, 1.03, 0.97, 0.02); b.svarv([[0.2, 0], [0.13, 0.17], [0.05, 0.3]], 8, F, 0, y + 0.82, -0.01, -0.35, 0, -0.5); boll(0.17, 1.1, -0.13, 0.1); }
  if (m === 'bak') { b.svarv([[0.31, 0.42], [0.315, 0.52], [0.27, 0.64], [0.14, 0.72], [0, 0.735]], 10, (i, j) => (j % 5 ? F : tona(F, 0.06)), 0, y, -0.01, 0, 0, 0, 1, 0.95); b.kula(0.04, F2, 0, y + 0.74, -0.01, 1, 0.7, 1, 0); b.rund(0.36, 0.05, 0.26, 0.02, F2, 0, y + 0.46, -0.4, -0.12); b.lada(0.2, 0.07, 0.03, F2, 0, y + 0.47, 0.285, 0.05); }
  if (m === 'band') { b.svarv([[0.35, 0.36], [0.365, 0.39], [0.365, 0.47], [0.35, 0.5]], 12, (i, j) => (j % 3 ? F2 : tona(F2, -0.08)), 0, y, -0.01, 0, 0, 0, 0.98, 0.92, 0.02); for (const s of [-1, 1]) b.rund(0.12, 0.08, 0.05, 0.02, F2, s * 0.08, y + 0.43, -0.36, 0, 0, s * 0.5); }
  if (m === 'post') { b.svarv([[0.305, 0.42], [0.305, 0.53]], 10, 'mork', 0, y, -0.01, 0, 0, 0, 1, 0.94); b.svarv([[0.3, 0.52], [0.36, 0.63], [0.33, 0.69], [0, 0.71]], 10, 'natt', 0, y, -0.01, 0, 0, 0, 1, 0.94); b.svarv([[0.31, 0.505], [0.31, 0.535]], 10, 'senap', 0, y, -0.01, 0, 0, 0, 1.01, 0.95, 0.02); b.rund(0.44, 0.045, 0.22, 0.02, 'mork', 0, y + 0.435, 0.33, 0.22); b.rund(0.14, 0.11, 0.05, 0.02, 'senap', 0, y + 0.585, 0.325, -0.3); }
  if (m === 'skinn') { b.svarv([[0.31, 0.44], [0.32, 0.55], [0.26, 0.68], [0.12, 0.75], [0, 0.76]], 10, 'lader', 0, y, -0.01, 0, 0, 0, 1, 0.95); b.rund(0.5, 0.18, 0.13, 0.05, pals, 0, y + 0.52, 0.28, -0.16, 0, 0, 0.92, 1, 0.09); for (const s of [-1, 1]) { b.rund(0.12, 0.38, 0.3, 0.045, pals, s * 0.325, y + 0.3, -0.03, 0, 0, s * 0.06, 0.85, 1, 0.09); b.mellan([s * 0.32, y + 0.12, 0.02], [s * 0.3, y - 0.06, 0.06], 0.018, 'laderm', 4); } b.rund(0.5, 0.26, 0.12, 0.045, pals, 0, y + 0.34, -0.29, 0, 0, 0, 1, 1, 0.09); }
  if (m === 'horn') { b.svarv([[0.325, 0.42], [0.32, 0.54], [0.25, 0.67], [0.1, 0.74], [0, 0.75]], 10, 'stal', 0, y, -0.01, 0, 0, 0, 1, 0.95, 0.09); b.svarv([[0.34, 0.41], [0.34, 0.49]], 10, 'senap', 0, y, -0.01, 0, 0, 0, 1, 0.95); b.rund(0.08, 0.3, 0.66, 0.03, 'senap', 0, y + 0.6, -0.01); b.rund(0.09, 0.16, 0.05, 0.02, 'senap', 0, y + 0.4, 0.29); for (const s of [-1, 1]) { b.svarv([[0.1, -0.05], [0.1, 0.05]], 7, 'senap', s * 0.34, y + 0.53, 0, 0, 0, s * -1.25); b.mellan([s * 0.33, y + 0.53, 0], [s * 0.5, y + 0.6, 0], 0.085, 'vit', 7, 0.07); b.mellan([s * 0.49, y + 0.59, 0], [s * 0.58, y + 0.74, 0], 0.07, 'gradde', 7, 0.045); b.mellan([s * 0.58, y + 0.73, 0], [s * 0.57, y + 0.89, 0], 0.045, 'plank', 6, 0.008); } }
  if (m === 'krona') { b.svarv([[0.352, 0.44], [0.358, 0.56]], 12, (i, j) => (j % 2 ? 'senap' : '#ffc95e'), 0, y, -0.01, 0, 0, 0, 1, 0.95, 0.02); b.svarv([[0.372, 0.43], [0.372, 0.465]], 12, '#ffd98a', 0, y, -0.01, 0, 0, 0, 1, 0.95, 0.02); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.sin(a) * 0.318, z = Math.cos(a) * 0.302 - 0.01; b.kon(0.085, 0.2, 4, 'senap', x, y + 0.64, z, 0, a + 0.785); b.kula(0.035, i % 2 ? 'vit' : 'tegel', x, y + 0.755, z, 1, 1, 1, 0); } for (const [x, f, z] of [[0, 'tegel', 0.335], [0.2, 'himmel', 0.27], [-0.2, 'himmel', 0.27]]) b.kula(0.05, f, x, y + 0.515, z, 1, 1.1, 0.6, 0); }
  if (m === 'katt') { mudd(0.33, 0.12, 0.44, F, tona(F, 0.05)); b.svarv([[0.31, 0.48], [0.29, 0.6], [0.18, 0.69], [0, 0.71]], 10, F, 0, y, -0.01, 0, 0, 0, 1, 0.95); for (const s of [-1, 1]) { b.kon(0.14, 0.3, 4, F, s * 0.2, y + 0.75, -0.01, 0, 0.785, s * -0.12); b.kon(0.08, 0.2, 4, 'rosa', s * 0.2, y + 0.72, 0.055, 0, 0.785, s * -0.12); for (const k of [-1, 1]) b.lada(0.16, 0.014, 0.014, 'mork', s * 0.27, y + 0.15 + k * 0.03, 0.25, 0, 0, s * k * 0.14, 0); } }
  if (m === 'bjorn') { b.svarv([[0.36, 0.36], [0.39, 0.5], [0.34, 0.68], [0.18, 0.79], [0, 0.81]], 10, 'vit', 0, y, -0.04, 0, 0, 0, 1, 0.95, 0.06); for (const s of [-1, 1]) { b.svarv([[0.14, -0.05], [0.14, 0.05]], 8, 'vit', s * 0.27, y + 0.78, -0.04, Math.PI / 2); b.svarv([[0.075, -0.05], [0.075, 0.065]], 7, 'rosa', s * 0.27, y + 0.78, -0.03, Math.PI / 2); b.rund(0.12, 0.34, 0.26, 0.04, 'vit', s * 0.33, y + 0.22, -0.04); b.lada(0.05, 0.07, 0.03, 'mork', s * 0.12, y + 0.62, 0.3, -0.35, 0, 0, 0); } b.rund(0.26, 0.17, 0.16, 0.05, 'vit', 0, y + 0.52, 0.34); b.rund(0.1, 0.07, 0.06, 0.02, 'mork', 0, y + 0.57, 0.42); }
}
// tröjan: kroppen med oket, mudden och mönstret, som ligger som egna band och rutor utanpå
function troja(b, t, w, y, h, d, nr) {
  const { farg: F, farg2: G, monster: m } = t, e = 0.11, smal = (yy) => 1 - 0.1 * ((yy - y) / h + 0.5), band = (yy, hh, f = G) => { const k = smal(yy) + 0.014; b.rund(w * k + 0.012, hh, d * k + 0.016, [e, 0], f, 0, yy, 0, 0, 0, 0, 1, 1, 0.02); };
  const wi = w - 2 * e + 0.05, ruta = (x, yy, bb, hh, f = G, rz = 0, dz = 0) => { for (const s of [1, -1]) if (!(s < 0 && nr != null && Math.abs(yy - y) < 0.2 && Math.abs(x) < 0.2)) b.lada(bb, hh, 0.03, f, x * s, yy, s * (d * smal(yy) * 0.5 + dz), 0, 0, rz * s, 0.03); };
  b.rund(w, h, d, [e, 0.05], F, 0, y, 0, 0, 0, 0, 0.9, 0.9); b.rund(w * 1.03, 0.11, d * 1.05, [e, 0.03], G, 0, y - h / 2 + 0.04, 0, 0, 0, 0, 1, 1, 0.02);
  if (m === 'rand') { band(y - 0.1, 0.09); band(y + 0.09, 0.09); }
  if (m === 'brost' || !m) { band(y + 0.03, 0.21); band(y + 0.03, 0.05, tona(F, -0.04)); }
  if (m === 'slat') band(y - 0.15, 0.05);
  if (m === 'ruta') for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) if ((i + k) % 2) ruta((i - 1.5) * wi / 4, y - 0.14 + k * 0.15, wi / 4, 0.15);
  if (m === 'ok') { band(y + h / 2 - 0.12, 0.2); band(y + h / 2 - 0.25, 0.035, tona(G, -0.12)); }
  if (m === 'stick') { band(y + 0.16, 0.03); band(y - 0.14, 0.03); for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) ruta((i - 2.5) * wi / 6, y - 0.06 + k * 0.14, 0.07, 0.07, G, 0.785); }
  if (m === 'pil') for (const k of [0, 1]) for (const s of [-1, 1]) for (const q of [1, -1]) if (!(q < 0 && nr != null)) b.lada(wi * 0.6, 0.075, 0.03, k ? tona(G, -0.12) : G, s * wi * 0.25, y + 0.1 - k * 0.14, q * d * smal(y) * 0.5, 0, 0, s * 0.5, 0);
  if (m === 'blixtrand') for (const q of [1, -1]) if (!(q < 0 && nr != null)) for (const [x, yy, rz] of [[-0.08, 0.13, 0.9], [0.04, 0.0, -0.5], [0.03, -0.13, 0.9]]) b.lada(0.3, 0.1, 0.03, G, x, y + yy, q * d * smal(y + yy) * 0.5, 0, 0, rz, 0);
  if (m === 'retro') { band(y - 0.15, 0.07, 'gradde'); band(y - 0.065, 0.07, 'senap'); band(y + 0.02, 0.07, 'gradde'); band(y + 0.105, 0.07, 'natt'); }
  if (m === 'zick') { band(y - 0.13, 0.03); for (let i = 0; i < 6; i++) ruta((i - 2.5) * wi / 6, y + 0.03, wi / 4.6, 0.07, G, i % 2 ? 0.75 : -0.75); }
  if (m === 'norrsken') ['turkos', '#6fd0b4', 'himmel', 'plommon'].forEach((f, i) => band(y - 0.16 + i * 0.085, 0.075, f));
  if (m === 'istapp') { band(y + h / 2 - 0.1, 0.13); for (const q of [1, -1]) if (!(q < 0 && nr != null)) for (let i = 0; i < 6; i++) { const hh = i % 2 ? 0.3 : 0.19, x = (i - 2.5) * wi / 6; b.lagg(new T.ConeGeometry(wi / 13, hh, 4), i % 3 ? G : 'istapp', x, y + h / 2 - 0.16 - hh / 2, q * d * smal(y) * 0.5, Math.PI, 0.785, 0, 0.03, 1, 1, 0.5); } }
  if (m === 'guld') { band(y - 0.14, 0.05, 'senap'); band(y + 0.17, 0.05, 'senap'); for (const q of [1, -1]) if (!(q < 0 && nr != null)) for (const [x, r] of [[0, 0.13], [-0.21, 0.075], [0.21, 0.075]]) { b.svarv([[r, 0], [r * 0.9, 0.03]], 5, '#ffc95e', x, y + 0.01, q * (d * smal(y) * 0.5 - 0.005), q * Math.PI / 2, 0, 0); } }
  if (m === 'natt') { for (let i = 0; i < 4; i++) band(y - 0.17 + i * 0.03 + i * 0.075, 0.085, ['#1d2b57', '#2b4580', '#3a78a8', '#5fe0b0'][i]); for (let i = 0; i < 7; i++) ruta((i % 4 - 1.5) * wi / 4 + (i > 3 ? 0.07 : 0), y - 0.12 + (i > 3 ? 0.1 : 0) + (i % 2) * 0.03, 0.035, 0.035, 'vit', 0.785); }
  if (m === 'fjall') { band(y - 0.16, 0.06); for (const s of [-1, 1, 0]) for (const q of [1, -1]) if (!(q < 0 && nr != null)) { const hh = s ? 0.2 : 0.3, z = q * (d * 0.45); b.lagg(new T.ConeGeometry(0.14, hh, 4), G, s * 0.16, y - 0.13 + hh / 2, z, 0, 0.785, 0, 0.05, 1, 1, 0.3); b.lagg(new T.ConeGeometry(0.055, hh * 0.38, 4), 'vit', s * 0.16, y - 0.12 + hh * 0.81, z + q * 0.006, 0, 0.785, 0, 0.03, 1, 1, 0.34); } }
  if (m === 'karo') { for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) ruta((i - 1) * wi / 3, y - 0.08 + k * 0.17, 0.12, 0.12, (i + k) % 2 ? G : 'gradde', 0.785); }
  if (m === 'snokorn') for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * wi / 3 + (Math.floor(i / 3) % 2) * 0.05, yy = y - 0.15 + Math.floor(i / 3) * 0.15; ruta(x, yy, 0.085, 0.022, 'vit'); ruta(x, yy, 0.022, 0.085, 'vit', 0, 0.002); }
  if (m === 'hav') for (let k = 0; k < 3; k++) { band(y - 0.17 + k * 0.13, 0.05, k % 2 ? 'vit' : 'himmel'); for (let i = 0; i < 4; i++) ruta((i - 1.5) * wi / 4, y - 0.14 + k * 0.13, 0.07, 0.07, k % 2 ? 'vit' : 'himmel', 0.785); }
  if (nr != null) b.vid(0, 0, 0, Math.PI, () => { const z = d * smal(y + 0.02) * 0.5, l = new T.Color(FARG[F] || F).getHSL({}).l - new T.Color(FARG[G] || G).getHSL({}).l; b.rund(Math.min(w * 0.78, 0.5), 0.34, 0.05, [0.02, 0.02], F, 0, y + 0.04, z, 0, 0, 0, 1, 1, 0); nummer(b, nr, y + 0.04, z + 0.035, 0.27, Math.abs(l) > 0.12 ? G : 'vit'); });
}
// axlarna, kragen och snörningen
function axlar(b, t, w, y, d) { b.rund(w * 1.17, 0.2, d, [0.1, 0.07], t.farg, 0, y, 0, 0, 0, 0, 0.78, 0.84); for (const s of [-1, 1]) b.rund(0.17, 0.05, d * 0.7, 0.02, t.farg2, s * w * 0.44, y + 0.075, 0, 0, 0, s * -0.42); b.svarv([[0.25, 0], [0.225, 0.1]], 8, t.farg2, 0, y + 0.07, 0.01, 0, 0, 0, 1, 0.9); for (const k of [0, 1]) for (const s of [-1, 1]) b.lada(0.11, 0.02, 0.02, 'vit', 0, y + 0.03 - k * 0.07, d * 0.475, 0, 0, s * 0.5, 0); }
// en arm med armbåge, ränder, krage och handske. a = axeln, c = handen
function arm(b, a, c, t, ut = 0.1, tum = 1) {
  const s = Math.sign(a[0]) || 1, m = [(a[0] + c[0]) / 2 + s * ut, (a[1] + c[1]) / 2 - ut * 0.7, (a[2] + c[2]) / 2 - ut * 0.6], u = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), H = t.handske || 'lader';
  b.kula(0.15, t.farg, a[0], a[1], a[2], 1, 1, 1, 1); b.mellan(a, m, 0.145, t.farg, 7, 0.13); b.mellan(u(a, m, 0.36), u(a, m, 0.56), 0.152, t.farg2, 7, 0.148); b.mellan(u(a, m, 0.64), u(a, m, 0.76), 0.146, t.farg2, 7, 0.143); b.kula(0.132, tona(t.farg, -0.03), m[0], m[1], m[2], 1, 1, 1, 1); b.mellan(m, c, 0.13, t.farg, 7, 0.115);
  b.langs(m, c, (q) => { q.svarv([[0.15, 0.08], [0.18, 0.25]], 8, t.farg2, 0, 0, 0, 0, 0, 0, 1, 1, 0.02); q.svarv([[0.186, 0.2], [0.19, 0.24]], 8, H, 0, 0, 0); q.rund(0.25, 0.26, 0.25, 0.07, H, 0, -0.02, 0, 0, 0, 0, 0.92, 0.92, 0.06); q.rund(0.1, 0.17, 0.11, 0.035, tona(H, -0.05), -s * 0.12 * tum, 0.01, 0.08, 0, 0, s * 0.3); for (const k of [-1, 0, 1]) q.lada(0.06, 0.13, 0.02, tona(H, 0.07), k * 0.075, -0.02, 0.125, 0, 0, 0, 0); });
}
// ett ben: byxan, strumpan med ränder och skridskon
function ben(b, t, skridsko) {
  b.rund(0.31, 0.36, 0.36, 0.075, 'natt', 0, -0.14, 0, 0, 0, 0, 1.06, 1.05); b.lada(0.02, 0.27, 0.1, t.farg2, b.sida * 0.162, -0.14, 0, 0, 0, b.sida * 0.03, 0);
  b.svarv([[0.105, -0.6], [0.145, -0.46], [0.135, -0.3], [0.12, -0.26]], 8, t.farg, 0, 0, 0, 0, 0, 0, 1, 1.12); b.svarv([[0.146, -0.485], [0.15, -0.44]], 8, t.farg2, 0, 0, 0, 0, 0, 0, 1.02, 1.14, 0.02); b.svarv([[0.149, -0.42], [0.145, -0.375]], 8, t.farg2, 0, 0, 0, 0, 0, 0, 1.02, 1.14, 0.02);
  b.rund(0.22, 0.18, 0.24, 0.05, 'mork', 0, -0.58, -0.05); b.rund(0.22, 0.11, 0.42, [0.05, 0.035], 'mork', 0, -0.645, 0.055); b.rund(0.2, 0.08, 0.12, 0.03, skridsko ? 'natt' : 'laderm', 0, -0.635, 0.22); b.rund(0.11, 0.14, 0.05, 0.02, 'natt', 0, -0.52, 0.09, 0.3); for (const k of [0, 1, 2]) b.lada(0.13, 0.018, 0.02, 'vit', 0, -0.535 - k * 0.032, 0.085 + k * 0.032, 0.7, 0, 0, 0);
  if (skridsko) { b.rund(0.09, 0.05, 0.13, 0.015, 'vit', 0, -0.715, 0.17); b.rund(0.09, 0.05, 0.13, 0.015, 'vit', 0, -0.715, -0.07); b.lada(0.035, 0.05, 0.42, 'stal', 0, -0.755, 0.05, 0, 0, 0, 0); b.lada(0.035, 0.04, 0.07, 'stal', 0, -0.74, 0.275, -0.6, 0, 0, 0); } else b.rund(0.24, 0.07, 0.44, 0.02, 'laderm', 0, -0.735, 0.05);
}
// klubban: skaftet med tejp i toppen och ett tejpat blad
function klubban(b, a, c, blad, rz = 0, ry = 0, rx = 0) { b.mellan(a, c, 0.036, 'plank', 6); const u = (k) => a.map((v, i) => v + (c[i] - v) * k); b.mellan(u(-0.02), u(0.12), 0.046, 'vit', 6); b.mellan(u(0.55), u(0.72), 0.04, 'tegel', 6); b.vid(...blad, ry, (q) => { q.rund(0.44, 0.13, 0.05, [0.015, 0.03], 'mork', 0, 0, 0); for (const k of [-1, 0, 1]) q.lada(0.03, 0.134, 0.056, 'kol', k * 0.11, 0, 0, 0, 0, 0.12, 0); q.rund(0.14, 0.13, 0.055, [0.01, 0.02], 'plank', -0.24, 0.02, 0, 0, 0, 0.25); }, 1, rx, rz); }

// en åkare. delar: kropp, ben och klubbarmar som rörs var för sig
const NUMMER = Object.fromEntries(Object.keys(UTSEENDE).map((k, i) => [k, k === 'kung' ? 1 : (i * 13 + 7) % 89 + 9])); for (const k in UTSEENDE) UTSEENDE[k].nr = NUMMER[k];
export function akare(u, t, { skridsko = true, klubba = true } = {}) {
  const g = new T.Group(), kropp = new T.Group(), w = 0.7 * (u.bred || 1), bn = []; g.add(kropp); kropp.position.y = 0.78;
  kropp.add(bygg((b) => { b.rund(w * 1.02, 0.34, 0.45, [0.1, 0.05], 'natt', 0, 0.03, 0); troja(b, t, w, 0.42, 0.58, 0.47, u.nr ?? 10); axlar(b, t, w, 0.71, 0.48); huvud(b, u, t, 0.88); }).modell());
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * w * 0.27, 0.8, 0); p.add(bygg((b) => { b.sida = s; ben(b, t, skridsko); }).modell()); g.add(p); bn.push(p); }
  const armar = new T.Group(), jubel = new T.Group(); armar.position.y = 0.66; jubel.position.y = 0.66; kropp.add(armar, jubel); const sx = w * 0.54;
  armar.add(bygg((b) => { if (klubba) { arm(b, [-sx, 0, 0.02], [-0.2, -0.05, 0.44], t, 0.13); arm(b, [sx, 0, 0.02], [0.13, -0.5, 0.58], t, 0.12); klubban(b, [-0.24, 0.0, 0.4], [0.6, -1.24, 0.88], [0.76, -1.32, 1.0], 0, -0.7); } else for (const s of [-1, 1]) arm(b, [s * sx, 0, 0], [s * (sx + 0.1), -0.52, 0.1], t, 0.05); }).modell());
  jubel.add(bygg((b) => { arm(b, [-sx, 0, 0.02], [-0.52, 0.62, 0.1], t, 0.12); arm(b, [sx, 0, 0.02], [0.54, 0.64, 0.1], t, 0.12); if (klubba) klubban(b, [0.4, 0.42, 0.1], [1.02, 1.5, 0.1], [1.2, 1.6, 0.1], 0.35); }).modell()); jubel.visible = false;
  g.userData = { kropp, ben: bn, armar, jubel, fas: Math.random() * 6, lut: 0, slag: 0 }; return g;
}
// rör en åkare: fart i meter per sekund, sväng, slag (0–1), ned (ligger), jublar
export function rorAkare(g, dt, { fart = 0, svang = 0, slag = 0, ned = 0, jubel = 0, tid = 0, dribbla = 0, dans = '' } = {}) {
  const u = g.userData, k = Math.min(1, dt * 12), f = Math.min(1, fart / 8.5); u.fas += dt * (2.2 + f * 6.5); const s = Math.sin(u.fas), c = Math.cos(u.fas); u.jub = (u.jub || 0) + ((jubel ? 1 : 0) - (u.jub || 0)) * k; u.armar.visible = u.jub < 0.5; u.jubel.visible = !u.armar.visible;
  u.lut += ((0.14 + f * 0.3) * (1 - u.jub) - u.lut) * k; u.sv = (u.sv || 0) + (Math.max(-0.42, Math.min(0.42, svang)) - (u.sv || 0)) * k; u.ned = (u.ned || 0) + ((ned ? 1 : 0) - (u.ned || 0)) * Math.min(1, dt * (ned ? 11 : 6));
  u.kropp.rotation.set(u.lut - Math.max(0, slag) * 0.2, s * 0.1 * f, -u.sv + s * 0.06 * f); u.kropp.position.y = 0.78 - f * 0.07 + Math.abs(c) * 0.04 * f + (f < 0.1 ? Math.sin(tid * 2.4 + u.fas * 0.01) * 0.015 : 0) + u.jub * Math.abs(Math.sin(tid * 9)) * 0.16;
  u.ben.forEach((b, i) => { const e = i ? 1 : -1, q = Math.max(0, s * e); b.rotation.set(-0.18 * f + q * 0.85 * f - (1 - q) * 0.12 * f, 0, e * (0.05 + q * 0.42 * f)); b.position.y = 0.8 - f * 0.05 + u.jub * Math.abs(Math.sin(tid * 9)) * 0.1; });
  u.armar.rotation.set(0, Math.sin(tid * 9) * 0.2 * dribbla + (slag > 0 ? Math.sin(slag * Math.PI) * 1.5 - 0.7 * slag : 0), slag > 0 ? -slag * 0.3 : 0); g.rotation.x = -u.ned * 1.35; g.position.y = u.ned * 0.18; if (dans && u.jub > 0.5) { if (dans === 'dans') u.kropp.rotation.y = Math.sin(tid * 8) * 0.8; if (dans === 'spela') u.kropp.rotation.z = Math.sin(tid * 6) * 0.3; if (dans === 'glid') { u.ben[0].rotation.x = 1.3; u.kropp.position.y -= 0.16; } if (dans === 'flyg') g.position.y += Math.abs(Math.sin(tid * 4)) * 0.7; }
}

// målvakterna. Brevis har postväskan på ryggen, de andra har varsitt kännetecken
export const VAKTER = {
  brevis: { u: UTSEENDE.brevis, vaska: 1 }, nybor: { u: { hud: '#f0c39c', har: '#8a5a2e', mossa: 'toppluva' }, farg: 'gran', farg2: 'gradde' }, muren: { u: { hud: '#c98d62', har: '#2c1e1a', mossa: 'luva', skagg: 1, bred: 1.45 }, farg: 'falu', farg2: 'gradde', monster: 'ruta' },
  katten: { u: { hud: '#efc79a', har: '#1b1a20', mossa: 'katt', bred: 0.9 }, farg: 'kol', farg2: 'rosa' }, stolpen: { u: { hud: '#e8b48c', har: '#c06a2c', mossa: 'band', bred: 0.8 }, farg: 'senap', farg2: 'natt', hog: 1.22, monster: 'rand' },
  farfar: { u: { hud: '#eec2a0', har: '#f2f0ea', mossa: 'skinn', skagg: 1, glas: 1 }, farg: 'plommon', farg2: 'gradde', monster: 'karo' }, tvillingen: { u: { hud: '#8d5a3b', har: '#201816', mossa: 'bak' }, farg: 'turkos', farg2: 'senap', monster: 'brost' },
  isbjorn: { u: { hud: '#f0c6a4', har: '#e9e4da', mossa: 'bjorn', bred: 1.25 }, farg: 'snoe', farg2: 'himmel' },
};
export function malvakt(namn, tr) {
  const V = VAKTER[namn] || VAKTER.nybor, t = tr || { farg: V.farg, farg2: V.farg2, monster: V.monster || 'slat' }, u = V.u, g = new T.Group(), kropp = new T.Group(), w = 0.84 * Math.min(1.3, u.bred || 1), ben = [], armar = [], skydd = blanda('gradde', t.farg2, 0.18); g.add(kropp); kropp.position.y = 0.72;
  kropp.add(bygg((b) => {
    b.rund(w * 1.06, 0.38, 0.54, [0.11, 0.06], 'natt', 0, 0.03, 0); troja(b, t, w, 0.44, 0.62, 0.56, V.vaska ? null : 30 + namn.length); axlar(b, t, w * 1.04, 0.75, 0.58); huvud(b, u, t, 0.92);
    if (V.vaska) {   // Brevis postväska
      b.rund(0.64, 0.5, 0.26, [0.05, 0.04], 'lader', 0, 0.36, -0.42, 0, 0, 0, 0.96, 0.9); b.rund(0.68, 0.26, 0.3, 0.045, '#a56f48', 0, 0.53, -0.43); for (const s of [-1, 1]) b.lada(0.06, 0.32, 0.03, 'laderm', s * 0.18, 0.44, -0.585); b.rund(0.15, 0.11, 0.05, 0.02, 'senap', 0, 0.42, -0.585); b.rund(0.32, 0.22, 0.03, 0.01, 'vit', 0.08, 0.72, -0.4, 0, 0, 0.16); b.lada(0.07, 0.07, 0.04, 'tegel', 0.17, 0.77, -0.4, 0, 0, 0.16); b.rund(0.26, 0.2, 0.03, 0.01, 'gradde', -0.14, 0.7, -0.44, 0, 0, -0.2);
      b.rund(0.1, 1.0, 0.03, 0.01, 'laderm', 0.02, 0.46, 0.285, 0, 0, 0.75); b.rund(0.13, 0.1, 0.05, 0.02, 'senap', 0.1, 0.38, 0.3, 0, 0, 0.75);
    }
  }).modell());
  // benskydden: tre valkar, ett knä och remmar
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 0.27, 0.74, 0.02); p.add(bygg((b) => {
    b.rund(0.4, 0.78, 0.2, [0.05, 0.05], skydd, 0, -0.36, 0.14, 0, 0, 0, 1.03, 1.1, 0.02); for (const k of [-1, 0, 1]) b.rund(0.105, 0.6, 0.06, [0.03, 0.03], k === s ? t.farg : 'vit', k * 0.125, -0.42, 0.255, 0, 0, 0, 1, 1, 0.02); b.rund(0.4, 0.15, 0.1, 0.04, t.farg, 0, -0.06, 0.25); b.rund(0.4, 0.1, 0.09, 0.035, t.farg, 0, -0.68, 0.25); b.lada(0.36, 0.035, 0.07, t.farg2, 0, -0.5, 0.262, 0, 0, 0, 0);
    b.rund(0.28, 0.5, 0.28, 0.06, 'natt', 0, -0.26, -0.05); for (const k of [0, 1]) b.lada(0.42, 0.035, 0.24, 'laderm', 0, -0.3 - k * 0.24, 0.08); b.rund(0.24, 0.16, 0.42, 0.045, 'mork', 0, -0.62, 0.0); b.lada(0.045, 0.06, 0.44, 'stal', 0, -0.715, 0.03, 0, 0, 0, 0);
  }).modell()); g.add(p); ben.push(p); }
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * w * 0.56, 0.7, 0); p.add(bygg((b) => {
    b.kula(0.17, t.farg, 0, 0, 0); b.mellan([0, 0, 0], [s * 0.19, -0.22, 0.06], 0.165, t.farg, 7, 0.15); b.mellan([s * 0.07, -0.08, 0.02], [s * 0.12, -0.14, 0.04], 0.172, t.farg2, 7); b.kula(0.15, t.farg, s * 0.19, -0.22, 0.06); b.mellan([s * 0.19, -0.22, 0.06], [s * 0.21, -0.38, 0.3], 0.145, t.farg, 7, 0.13);
    if (s > 0) {   // stöten och klubban
      b.rund(0.36, 0.48, 0.13, [0.04, 0.05], skydd, 0.22, -0.4, 0.39, 0, 0, 0, 1, 1, 0.02); b.rund(0.37, 0.12, 0.14, [0.04, 0.02], t.farg, 0.22, -0.3, 0.39); b.lada(0.37, 0.04, 0.142, t.farg2, 0.22, -0.41, 0.39, 0, 0, 0, 0); b.rund(0.2, 0.2, 0.16, 0.05, 'laderm', 0.2, -0.4, 0.27);
      b.mellan([0.24, -0.1, 0.42], [0.1, -0.86, 0.62], 0.038, 'plank', 6); b.mellan([0.245, -0.07, 0.415], [0.235, -0.15, 0.435], 0.05, 'vit', 6); b.vid(0.07, -1.02, 0.66, 0, (q) => q.rund(0.13, 0.44, 0.05, [0.02, 0.03], 'gradde', 0, 0, 0), 1, -0.24, -0.18); b.rund(0.6, 0.17, 0.055, [0.02, 0.04], 'gradde', -0.16, -1.29, 0.74); b.lada(0.2, 0.174, 0.06, t.farg, -0.3, -1.29, 0.74, 0, 0, 0, 0); b.lada(0.05, 0.174, 0.06, 'tegel', -0.12, -1.29, 0.74, 0, 0, 0, 0);
    } else {   // plockhandsken
      b.svarv([[0.13, 0.1], [0.19, 0.22]], 8, t.farg2, -0.2, -0.42, 0.18, 1.2); b.vid(-0.25, -0.42, 0.36, 0, (q) => { q.svarv([[0.17, -0.1], [0.3, 0.02], [0.31, 0.08]], 9, (i, j) => (j % 3 ? 'lader' : tona('lader', 0.05)), 0, 0, 0, Math.PI / 2); q.svarv([[0.23, 0], [0.23, 0.02]], 9, 'laderm', 0, 0, 0.075, Math.PI / 2); for (const k of [-1, 0, 1]) { q.lada(0.42, 0.022, 0.02, 'plank', 0, k * 0.12, 0.105, 0, 0, 0, 0); q.lada(0.022, 0.42, 0.02, 'plank', k * 0.12, 0, 0.105, 0, 0, 0, 0); } q.rund(0.14, 0.3, 0.16, 0.05, tona('lader', -0.04), 0.27, 0.02, 0.0, 0, 0, -0.3); });
    }
  }).modell()); kropp.add(p); armar.push(p); }
  if (V.hog) kropp.scale.y = V.hog; g.userData = { kropp, ben, armar, x: 0, fall: 0 }; return g;
}
// fall 0–1: räddningen, sida = åt vilket håll (i målvaktens egen vänsterled), hog = plockar högt
export function rorMalvakt(g, dt, { tid = 0, fart = 0, fall = 0, sida = 0, hog = false, jubel = false, ledsen = false, min = '' } = {}) {
  const u = g.userData, k = Math.min(1, dt * 14); if (MINER[min]) jubel = false; u.f = (u.f || 0) + (fall - (u.f || 0)) * k; u.sd = fall > 0.05 ? sida : (u.sd || 0) * (1 - k * 0.3); const f = u.f, s = Math.max(-1, Math.min(1, u.sd * 1.1)); u.j = (u.j || 0) + ((jubel ? 1 : 0) - (u.j || 0)) * k;
  u.kropp.position.y = 0.72 - f * (hog ? 0.02 : 0.3) - (ledsen ? 0.12 : 0) + Math.sin(tid * 5) * 0.02 + u.j * Math.abs(Math.sin(tid * 8)) * 0.15; u.kropp.rotation.set(0.24 + (ledsen ? 0.35 : 0) - u.j * 0.25, 0, -s * f * 0.75 + Math.max(-0.2, Math.min(0.2, -fart * 0.03))); u.kropp.position.x = s * f * 0.35;
  u.ben.forEach((b, i) => { const e = i ? 1 : -1; b.rotation.set(f * (hog ? 0 : 0.2), 0, e * (0.12 + f * (hog ? 0.1 : 1.05)) + Math.sin(tid * 14) * 0.08 * Math.min(1, Math.abs(fart) * 0.4)); b.position.y = 0.74 - f * (hog ? 0 : 0.34); });
  u.armar.forEach((a, i) => { const e = i ? 1 : -1, r = Math.max(0, s * e) * f; a.rotation.set(-0.15 - r * (hog ? 2.1 : 0.5) - u.j * 2.4, 0, e * (r * (hog ? 0.5 : 0.9) + 0.1)); });
  u.min = MINER[min] ? Math.min(1, (u.min || 0) + dt * 4) : Math.max(0, (u.min || 0) - dt * 5); if (min) u.mn = min; if (u.min) MINER[u.mn]?.(u, tid, u.min);
}
// målvakternas egna miner efter en räddning: farfar skakar på huvudet, katten slickar tassen och isbjörnen gäspar
const MINER = {
  farfar: (u, t, k) => { u.kropp.rotation.y = Math.sin(t * 9) * 0.42 * k; u.kropp.rotation.x += 0.12 * k; u.armar.forEach((a, i) => { a.rotation.z += (i ? 1 : -1) * 0.25 * k; }); },
  katten: (u, t, k) => { u.armar[0].rotation.set((-2.15 + Math.sin(t * 10) * 0.16) * k, 0, 0.62 * k); u.kropp.rotation.z -= 0.16 * k; u.kropp.rotation.x += (0.1 + Math.sin(t * 10) * 0.07) * k; },
  isbjorn: (u, t, k) => { u.kropp.rotation.x -= 0.55 * k; u.armar.forEach((a, i) => { a.rotation.set(-1.1 * k, 0, (i ? 1 : -1) * (1.5 + Math.sin(t * 3) * 0.12) * k); }); },
};

// ---------- publiken: fem sorter som ritas många gånger och hoppar i grafikkortet. Bara det som är 'tyg' får lagets färg ----------
export const SORTER = 5;
export function bybogeo(sort) {
  const hud = ['#eebf98', '#c98d62', '#f1cba9', '#8d5a3b', '#f0c39c'][sort], har = ['#6d3f24', '#2c1e1a', '#d9a441', '#201816', '#c8562f'][sort], S = ['gradde', 'gran', 'senap', 'himmel', 'tegel'][sort], M = ['tegel', 'gran', 'natt', 'plommon', 'senap'][sort], k = sort === 4 ? 0.74 : 1;
  return bygg((b) => b.fot(0.6, 0.3).vid(0, 0, 0, 0, () => {
    b.rund(0.52, 0.34, 0.36, 0.05, 'natt', 0, 0.15, 0); b.rund(0.66, 0.8, 0.48, [0.12, 0.06], 'tyg', 0, 0.66, 0, 0, 0, 0, 0.78, 0.84); b.rund(0.68, 0.1, 0.5, [0.12, 0.02], S, 0, 0.32, 0); for (const y of [0.55, 0.72]) b.lada(0.045, 0.045, 0.02, 'gradde', 0, y, 0.232, 0, 0, 0, 0);
    b.rund(0.44, 0.42, 0.42, 0.07, hud, 0, 1.28, 0); b.lada(0.08, 0.07, 0.07, tona(hud, -0.06), 0, 1.25, 0.225); for (const s of [-1, 1]) { b.lada(0.06, 0.09, 0.02, 'mork', s * 0.1, 1.33, 0.208, 0, 0, 0, 0); b.lada(0.07, 0.04, 0.02, blanda(hud, '#d9604e', 0.4), s * 0.13, 1.23, 0.207, 0, 0, 0, 0); } b.lada(0.1, 0.022, 0.02, '#8c3d38', 0, 1.16, 0.208, 0, 0, 0, 0); b.rund(0.47, 0.3, 0.2, 0.06, har, 0, 1.32, -0.13);
    b.svarv([[0.27, 1.0], [0.29, 1.06], [0.25, 1.13]], 8, (i, j) => (j % 2 ? S : tona(S, -0.08)), 0, 0, 0, 0, 0, 0, 1, 0.9); if (sort % 2 === 0) { b.rund(0.12, 0.36, 0.05, 0.02, S, 0.13, 0.86, 0.235, 0.06); b.lada(0.122, 0.05, 0.052, tona(S, -0.14), 0.13, 0.74, 0.242, 0.06); }
    if (sort === 0) { b.svarv([[0.27, 1.44], [0.27, 1.56]], 8, (i, j) => (j % 2 ? 'gradde' : 'snob')); b.svarv([[0.25, 1.55], [0.2, 1.72], [0.08, 1.8]], 8, M); b.kula(0.1, 'gradde', 0, 1.86, 0, 1, 1, 1, 0); }
    if (sort === 1) { b.svarv([[0.26, 1.42], [0.26, 1.56], [0.15, 1.66], [0, 1.67]], 8, M); b.rund(0.36, 0.05, 0.2, 0.02, M, 0, 1.47, 0.31, 0.1); }
    if (sort === 2) { b.svarv([[0.26, 1.45], [0.13, 1.74], [0.03, 1.95]], 8, (i) => (i ? tona(M, 0.08) : M)); b.svarv([[0.28, 1.42], [0.28, 1.53]], 8, 'senap'); b.kula(0.08, 'senap', 0, 1.97, 0, 1, 1, 1, 0); }
    if (sort === 3) { b.rund(0.5, 0.2, 0.48, 0.07, har, 0, 1.5, -0.01); b.svarv([[0.1, -0.08], [0.15, 0], [0.08, 0.1]], 7, har, 0, 1.66, -0.08); for (const s of [-1, 1]) b.svarv([[0.1, -0.03], [0.1, 0.03]], 7, 'plommon', s * 0.25, 1.3, 0, 0, 0, Math.PI / 2); b.svarv([[0.245, 1.44], [0.245, 1.48]], 8, 'plommon', 0, 0.02, 0); }
    if (sort === 4) { b.svarv([[0.27, 1.42], [0.27, 1.54]], 8, 'gradde'); b.svarv([[0.25, 1.53], [0.16, 1.7], [0, 1.74]], 8, M); for (const s of [-1, 1]) b.kon(0.09, 0.2, 4, M, s * 0.17, 1.74, 0, 0, 0.785); }
    const upp = sort === 1 || sort === 4;   // två sorter håller upp en vimpel eller en halsduk
    for (const s of [-1, 1]) if (upp) { b.mellan([s * 0.28, 0.92, 0], [s * 0.4, 1.28, 0.12], 0.105, 'tyg', 6, 0.085); b.kula(0.1, 'laderm', s * 0.4, 1.36, 0.13, 1, 1, 1, 0); } else { b.mellan([s * 0.29, 0.92, 0], [s * 0.4, 0.64, 0.08], 0.105, 'tyg', 6, 0.09); b.mellan([s * 0.4, 0.64, 0.08], [s * 0.2, 0.56, 0.3], 0.09, 'tyg', 6, 0.08); b.kula(0.095, S, s * 0.17, 0.56, 0.32, 1, 1, 1, 0); }
    if (sort === 1) b.rund(0.84, 0.16, 0.05, [0.01, 0.02], S, 0, 1.92, 0.13); if (sort === 1) { for (const s of [-1, 1]) { b.mellan([s * 0.4, 1.36, 0.13], [s * 0.4, 1.86, 0.13], 0.07, 'tyg', 5, 0.06); b.lada(0.1, 0.165, 0.055, 'gradde', s * 0.24, 1.92, 0.13, 0, 0, 0, 0); } }
    if (sort === 4) { b.mellan([0.4, 1.2, 0.15], [0.46, 2.1, 0.15], 0.022, 'plank', 4); b.lagg(new T.ConeGeometry(0.16, 0.5, 3), 'tyg', 0.72, 1.94, 0.15, 0, 0, -Math.PI / 2, 0.04, 1, 1, 0.12); }
  }, k)).geo();
}
const pub = { uTid: { value: 0 }, uJubel: { value: 0 }, uOj: { value: 0 }, uVag: { value: -99 } };
export const publikMat = (() => { const m = YTA.clone(); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, pub); s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uTid; uniform float uJubel; uniform float uOj; uniform float uVag; attribute float tyg;\nvoid main() {').replace('#include <color_vertex>', '#include <color_vertex>\n    if (tyg < 0.5) vColor = color;').replace('#include <begin_vertex>', `#include <begin_vertex>
    float fas = instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 5.3; float hopp = abs(sin(uTid * (5.0 + fract(fas) * 3.0) + fas)); float vd = instanceMatrix[3].z - uVag; float vag = exp(-vd * vd * 0.16); transformed.y += hopp * (0.03 + 0.55 * uJubel) * (1.0 - uOj) + vag * 0.85; transformed.y *= 1.0 + vag * 0.12 - uOj * 0.2; transformed.z += uOj * 0.26 * transformed.y; transformed.x += sin(uTid * 1.7 + fas) * 0.05 * transformed.y;`); }; return m; })();
// oj = de sjunker ihop och böjer sig fram, vag = var på läktaren vågen är just nu (z)
export const rorPublik = (tid, jubel, oj = 0, vag = -99) => { pub.uTid.value = tid; pub.uOj.value += (oj - pub.uOj.value) * 0.2; pub.uVag.value = vag; pub.uJubel.value += (jubel - pub.uJubel.value) * 0.12; };
