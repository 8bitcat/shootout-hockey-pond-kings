// Folket i Timber Bay: skridskoåkarna, målvakterna och byborna. Allt byggs av kantiga bitar, ungefär två meter högt.
import { T, bygg, FARG, YTA } from './form.js';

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
export const nagon = (n) => ({ hud: HUDAR[(n * 5) % 6], har: HAR[(n * 7 + 1) % 6], mossa: MOSSOR[(n * 3 + 2) % 6], skagg: n % 4 === 1, flata: n % 3 === 2 ? 1 + n % 2 : 0, bred: 0.92 + (n * 37 % 10) / 45 });

// motståndarlagen: namn finns i ord.js under lag.<serie>.<nr>, färgerna här
export const LAGFARG = [
  ['gran', 'gradde'], ['himmel', 'snoe'], ['plommon', 'senap'], ['kol', 'turkos'], ['turkos', 'snoe'], ['rosa', 'natt'], ['natt', 'himmel'],
];

const ljusare = (f, d) => { const c = new T.Color(FARG[f] || f), h = {}; c.getHSL(h); return '#' + c.setHSL(h.h, h.s, Math.max(0.03, Math.min(0.97, h.l + d))).getHexString(); };

// huvudet, med ansiktet åt plus z
function huvud(b, u, troja, y) {
  const m = u.mossa, F = troja.farg, F2 = troja.farg2;
  b.kil(0.5, 0.48, 0.46, 0.94, 0.94, u.hud, 0, y + 0.24, 0); b.lada(0.1, 0.09, 0.1, ljusare(u.hud, -0.04), 0, y + 0.2, 0.26);
  for (const s of [-1, 1]) { b.lada(0.07, 0.1, 0.03, 'mork', s * 0.12, y + 0.29, 0.232, 0, 0, 0, 0); b.lada(0.1, 0.05, 0.02, '#e58a76', s * 0.17, y + 0.17, 0.236, 0, 0, 0, 0); b.lada(0.07, 0.13, 0.12, u.hud, s * 0.27, y + 0.22, 0); }
  if (u.glas) for (const s of [-1, 1]) { b.lada(0.17, 0.03, 0.03, 'natt', s * 0.12, y + 0.36, 0.25); b.lada(0.17, 0.03, 0.03, 'natt', s * 0.12, y + 0.22, 0.25); b.lada(0.03, 0.15, 0.03, 'natt', s * 0.2, y + 0.29, 0.25); }
  if (u.skagg) { b.kil(0.5, 0.3, 0.2, 1, 1, u.har, 0, y + 0.02, 0.17, 0, 0, 0, 0.09); b.kil(0.34, 0.18, 0.18, 1.4, 1, u.har, 0, y - 0.16, 0.18, 0, 0, 0, 0.09); }
  if (u.mustasch) for (const s of [-1, 1]) b.lada(0.17, 0.08, 0.08, u.har, s * 0.08, y + 0.13, 0.26, 0, 0, s * -0.25);
  b.kil(0.53, 0.32, 0.2, 1, 1, u.har, 0, y + 0.25, -0.18, 0, 0, 0, 0.08); if (u.lugg || m === 'ingen' || m === 'band' || m === 'krona') b.kil(0.55, 0.14, 0.5, 0.8, 0.8, u.har, 0, y + 0.51, -0.01, 0, 0, 0, 0.08); if (u.lugg) b.lada(0.42, 0.1, 0.08, u.har, -0.04, y + 0.42, 0.24, 0.2);
  for (let i = 0; i < (u.flata || 0); i++) { const s = u.flata === 1 ? 0 : i ? 1 : -1; for (let k = 0; k < 3; k++) b.kula(0.1 - k * 0.012, u.har, s * 0.25, y + 0.06 - k * 0.15, s ? 0.02 : -0.29, 1, 1, 1, 0, 0.1); b.lada(0.09, 0.06, 0.09, F2, s * 0.25, y - 0.36, s ? 0.02 : -0.29); }
  if (m === 'luva' || m === 'toppluva') { b.ror(0.29, 0.3, 0.15, 8, F2, 0, y + 0.47, -0.01, 0, 0.39); b.ror(m === 'luva' ? 0.17 : 0.1, 0.28, m === 'luva' ? 0.24 : 0.36, 8, F, 0, y + (m === 'luva' ? 0.65 : 0.71), -0.01, m === 'luva' ? 0 : -0.15, 0.39); b.kula(0.11, F2, 0, y + (m === 'luva' ? 0.81 : 0.92), m === 'luva' ? -0.01 : -0.06, 1, 1, 1, 0, 0.12); }
  if (m === 'bak') { b.ror(0.24, 0.29, 0.2, 8, F, 0, y + 0.55, -0.01, 0, 0.39); b.lada(0.3, 0.05, 0.24, F2, 0, y + 0.48, -0.36); }
  if (m === 'band') b.ror(0.3, 0.3, 0.12, 8, F2, 0, y + 0.43, -0.01, 0, 0.39);
  if (m === 'post') { b.ror(0.3, 0.27, 0.17, 8, 'natt', 0, y + 0.55, -0.01, 0, 0.39); b.lada(0.4, 0.04, 0.2, 'mork', 0, y + 0.46, 0.3, 0.2); b.lada(0.12, 0.09, 0.03, 'senap', 0, y + 0.55, 0.28); }
  if (m === 'skinn') { b.ror(0.24, 0.31, 0.24, 8, 'skinn', 0, y + 0.56, -0.01, 0, 0.39); b.lada(0.46, 0.15, 0.1, '#d8c3a0', 0, y + 0.5, 0.27, -0.15); for (const s of [-1, 1]) b.kil(0.1, 0.34, 0.26, 1, 1, '#d8c3a0', s * 0.3, y + 0.28, -0.02); }
  if (m === 'horn') { b.ror(0.2, 0.31, 0.22, 8, 'stal', 0, y + 0.56, -0.01, 0, 0.39); b.lada(0.07, 0.24, 0.62, 'senap', 0, y + 0.55, -0.01); for (const s of [-1, 1]) { b.ror(0.05, 0.09, 0.2, 6, 'gradde', s * 0.36, y + 0.56, 0, 0, 0, s * -1.2); b.kon(0.05, 0.22, 6, 'gradde', s * 0.48, y + 0.7, 0, 0, 0, s * -0.2); } }
  if (m === 'krona') { b.ror(0.29, 0.28, 0.13, 8, 'senap', 0, y + 0.53, -0.01, 0, 0.39); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b.kon(0.07, 0.16, 4, 'senap', Math.sin(a) * 0.26, y + 0.66, Math.cos(a) * 0.26 - 0.01); } b.kula(0.05, 'tegel', 0, y + 0.54, 0.28, 1, 1, 1, 0); }
  if (m === 'katt') { b.ror(0.27, 0.31, 0.22, 8, F, 0, y + 0.54, -0.01, 0, 0.39); for (const s of [-1, 1]) { b.kon(0.13, 0.26, 4, F, s * 0.19, y + 0.74, -0.01); b.kon(0.07, 0.16, 4, 'rosa', s * 0.19, y + 0.72, 0.05); } }
  if (m === 'bjorn') { b.kula(0.37, 'snoe', 0, y + 0.42, -0.08, 1, 0.9, 1, 1); for (const s of [-1, 1]) b.kula(0.13, 'snoe', s * 0.27, y + 0.72, -0.06, 1, 1, 0.7, 1); b.lada(0.12, 0.09, 0.08, 'mork', 0, y + 0.62, 0.27); }
}
// tröjans mönster: ringar runt kroppen eller figurer på bröstet och ryggen
function troja(b, t, w, y, h, d) {
  const { farg: F, farg2: G, monster: m } = t, band = (yy, hh, f = G) => b.kil(w * 1.02, hh, d * 1.04, 1, 1, f, 0, yy, 0, 0, 0, 0, 0.03), ruta = (x, yy, bb, hh, f = G, rz = 0) => { for (const s of [1, -1]) b.lada(bb, hh, 0.03, f, x * s, yy, s * d * 0.51, 0, 0, rz * s, 0.03); };
  b.kil(w, h, d, 0.92, 0.94, F, 0, y, 0); b.kil(w * 1.04, 0.09, d * 1.08, 1, 1, G, 0, y - h / 2 + 0.03, 0);
  if (m === 'rand') { band(y - 0.1, 0.1); band(y + 0.1, 0.1); } if (m === 'brost') band(y + 0.03, 0.22); if (m === 'ruta') for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) if ((i + k) % 2) ruta((i - 1.5) * w / 4, y - 0.16 + k * 0.17, w / 4, 0.17);
  if (m === 'ok') b.kil(w * 1.03, 0.2, d * 1.06, 0.94, 0.96, G, 0, y + h / 2 - 0.1, 0); if (m === 'stick') for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) ruta((i - 2.5) * w / 6.5, y - 0.1 + k * 0.2, 0.07, 0.07, G, 0.78);
  if (m === 'pil' || m === 'blixtrand') for (const s of [-1, 1]) for (const e of [1, -1]) b.lada(w * 0.56, 0.1, 0.03, G, s * w * 0.21, y + 0.04, e * d * 0.52, 0, 0, s * (m === 'pil' ? 0.5 : 0.9)); if (m === 'retro') { band(y - 0.16, 0.09, 'gradde'); band(y - 0.04, 0.09, 'senap'); band(y + 0.08, 0.09, 'gradde'); }
  if (m === 'zick') for (let i = 0; i < 6; i++) ruta((i - 2.5) * w / 6, y + 0.02, w / 4.6, 0.07, G, i % 2 ? 0.7 : -0.7); if (m === 'norrsken') { band(y - 0.15, 0.1, 'turkos'); band(y - 0.03, 0.1, 'himmel'); band(y + 0.09, 0.1, 'plommon'); } if (m === 'fjall') for (const s of [-1, 0, 1]) for (const e of [1, -1]) b.lagg(new T.ConeGeometry(0.16, 0.24, 3), s ? G : 'snoe', s * 0.2, y - 0.06 + (s ? 0 : 0.05), e * d * 0.47, 0, e > 0 ? 0 : Math.PI, 0);
  if (m === 'karo') for (let i = 0; i < 4; i++) ruta((i - 1.5) * w / 4, y + 0.02, 0.13, 0.13, i % 2 ? G : 'gradde', 0.78); if (m === 'snokorn') for (let i = 0; i < 9; i++) ruta((i % 3 - 1) * w / 3.4 + (Math.floor(i / 3) % 2) * 0.06, y - 0.17 + Math.floor(i / 3) * 0.15, 0.05, 0.05, 'snoe', 0.78); if (m === 'hav') for (let k = 0; k < 3; k++) band(y - 0.16 + k * 0.13, 0.06, k % 2 ? 'snoe' : 'himmel');
}
const arm = (b, a, c, t) => { b.mellan(a, c, 0.135, t.farg, 6); const m = a.map((v, i) => v + (c[i] - v) * 0.78), n = a.map((v, i) => v + (c[i] - v) * 0.62); b.mellan(n, m, 0.15, t.farg2, 6); b.kula(0.185, t.handske || 'skinn', c[0], c[1], c[2], 1, 1, 1.1, 1, 0.08); };

// en åkare. delar: kropp, ben och klubbarmar som rörs var för sig
export function akare(u, t, { skridsko = true, klubba = true } = {}) {
  const g = new T.Group(), kropp = new T.Group(), w = 0.7 * (u.bred || 1), ben = []; g.add(kropp); kropp.position.y = 0.78;
  kropp.add(bygg((b) => { b.kil(w * 0.98, 0.34, 0.44, 1.02, 1, 'natt', 0, 0.02, 0); troja(b, t, w, 0.42, 0.56, 0.46); b.kil(w * 1.12, 0.17, 0.48, 0.74, 0.8, t.farg, 0, 0.72, 0); b.ror(0.2, 0.24, 0.1, 7, t.farg2, 0, 0.82, 0); huvud(b, u, t, 0.86); }).modell());
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * w * 0.27, 0.8, 0); p.add(bygg((b) => { b.kil(0.29, 0.34, 0.33, 1.08, 1.05, 'natt', 0, -0.14, 0); b.kil(0.24, 0.34, 0.27, 1.05, 1.05, t.farg, 0, -0.42, 0); b.lada(0.27, 0.09, 0.3, t.farg2, 0, -0.42, 0); b.kil(0.23, 0.17, 0.38, 0.9, 0.72, 'mork', 0, -0.62, 0.04); if (skridsko) { b.lada(0.05, 0.07, 0.44, 'stal', 0, -0.75, 0.05, 0, 0, 0, 0.12); } else b.lada(0.24, 0.08, 0.42, 'skinn', 0, -0.74, 0.05); }).modell()); g.add(p); ben.push(p); }
  const armar = new T.Group(), jubel = new T.Group(); armar.position.y = 0.62; jubel.position.y = 0.62; kropp.add(armar, jubel); const sx = w * 0.52;
  armar.add(bygg((b) => { if (klubba) { arm(b, [-sx, 0, 0.02], [-0.16, -0.12, 0.46], t); arm(b, [sx, 0, 0.02], [0.3, -0.46, 0.5], t); b.mellan([-0.24, 0.02, 0.4], [0.62, -1.2, 0.86], 0.035, 'plank', 5); b.lada(0.42, 0.13, 0.05, 'mork', 0.74, -1.28, 1.0, 0, -0.75, 0); } else for (const s of [-1, 1]) arm(b, [s * sx, 0, 0], [s * (sx + 0.12), -0.5, 0.08], t); }).modell());
  jubel.add(bygg((b) => { arm(b, [-sx, 0, 0.02], [-0.5, 0.62, 0.1], t); arm(b, [sx, 0, 0.02], [0.52, 0.64, 0.1], t); if (klubba) { b.mellan([0.3, 0.46, 0.1], [1.0, 1.5, 0.1], 0.035, 'plank', 5); b.lada(0.36, 0.13, 0.05, 'mork', 1.14, 1.54, 0.1, 0, 0, -0.35); } }).modell()); jubel.visible = false;
  g.userData = { kropp, ben, armar, jubel, fas: Math.random() * 6, lut: 0, slag: 0 }; return g;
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
  const V = VAKTER[namn] || VAKTER.nybor, t = tr || { farg: V.farg, farg2: V.farg2, monster: V.monster || 'slat' }, u = V.u, g = new T.Group(), kropp = new T.Group(), w = 0.84 * Math.min(1.3, u.bred || 1), ben = [], armar = []; g.add(kropp); kropp.position.y = 0.72;
  kropp.add(bygg((b) => { b.kil(w, 0.36, 0.5, 1.04, 1, 'natt', 0, 0.02, 0); troja(b, t, w, 0.44, 0.6, 0.52); b.kil(w * 1.16, 0.18, 0.54, 0.74, 0.8, t.farg, 0, 0.76, 0); b.ror(0.22, 0.26, 0.1, 7, t.farg2, 0, 0.86, 0); huvud(b, u, t, 0.9); if (V.vaska) { b.kil(0.62, 0.5, 0.24, 0.96, 0.9, 'skinn', 0, 0.36, -0.38); b.lada(0.66, 0.24, 0.27, '#83593f', 0, 0.52, -0.39); b.lada(0.13, 0.1, 0.04, 'senap', 0, 0.4, -0.53); b.lada(0.3, 0.2, 0.05, 'gradde', 0.08, 0.68, -0.36, 0, 0, 0.15); b.lada(0.09, 0.95, 0.03, '#83593f', 0.02, 0.46, 0.275, 0, 0, 0.75); } }).modell());
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 0.27, 0.74, 0.02); p.add(bygg((b) => { b.kil(0.38, 0.74, 0.2, 0.96, 1, 'gradde', 0, -0.36, 0.14); for (let i = 0; i < 4; i++) b.lada(0.39, 0.03, 0.21, 'plank', 0, -0.12 - i * 0.16, 0.145); b.lada(0.09, 0.7, 0.215, t.farg, s * 0.13, -0.36, 0.14); b.kil(0.26, 0.5, 0.26, 1, 1, 'natt', 0, -0.28, -0.04); b.lada(0.24, 0.14, 0.4, 'mork', 0, -0.64, 0.02); b.lada(0.05, 0.05, 0.44, 'stal', 0, -0.71, 0.03); }).modell()); g.add(p); ben.push(p); }
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * w * 0.56, 0.68, 0); p.add(bygg((b) => { b.mellan([0, 0, 0], [s * 0.18, -0.36, 0.24], 0.15, t.farg, 6); if (s > 0) { b.lada(0.34, 0.46, 0.14, 'gradde', 0.22, -0.4, 0.36); b.lada(0.36, 0.1, 0.15, t.farg, 0.22, -0.32, 0.36); b.mellan([0.2, -0.3, 0.44], [0.02, -1.26, 0.72], 0.04, 'plank', 5); b.lada(0.56, 0.17, 0.05, 'gradde', -0.16, -1.29, 0.74); } else { b.kula(0.27, 'skinn', -0.24, -0.42, 0.34, 1, 1.1, 0.7, 1, 0.09); b.kula(0.17, '#4d3324', -0.24, -0.42, 0.45, 1, 1, 0.5, 1); } }).modell()); kropp.add(p); armar.push(p); }
  if (V.hog) kropp.scale.y = V.hog; g.userData = { kropp, ben, armar, x: 0, fall: 0 }; return g;
}
// fall 0–1: räddningen, sida = åt vilket håll (i målvaktens egen vänsterled), hog = plockar högt
export function rorMalvakt(g, dt, { tid = 0, fart = 0, fall = 0, sida = 0, hog = false, jubel = false, ledsen = false } = {}) {
  const u = g.userData, k = Math.min(1, dt * 14); u.f = (u.f || 0) + (fall - (u.f || 0)) * k; u.sd = fall > 0.05 ? sida : (u.sd || 0) * (1 - k * 0.3); const f = u.f, s = Math.max(-1, Math.min(1, u.sd * 1.1)); u.j = (u.j || 0) + ((jubel ? 1 : 0) - (u.j || 0)) * k;
  u.kropp.position.y = 0.72 - f * (hog ? 0.02 : 0.3) - (ledsen ? 0.12 : 0) + Math.sin(tid * 5) * 0.02 + u.j * Math.abs(Math.sin(tid * 8)) * 0.15; u.kropp.rotation.set(0.24 + (ledsen ? 0.35 : 0) - u.j * 0.25, 0, -s * f * 0.75 + Math.max(-0.2, Math.min(0.2, -fart * 0.03))); u.kropp.position.x = s * f * 0.35;
  u.ben.forEach((b, i) => { const e = i ? 1 : -1; b.rotation.set(f * (hog ? 0 : 0.2), 0, e * (0.12 + f * (hog ? 0.1 : 1.05)) + Math.sin(tid * 14) * 0.08 * Math.min(1, Math.abs(fart) * 0.4)); b.position.y = 0.74 - f * (hog ? 0 : 0.34); });
  u.armar.forEach((a, i) => { const e = i ? 1 : -1, r = Math.max(0, s * e) * f; a.rotation.set(-0.15 - r * (hog ? 2.1 : 0.5) - u.j * 2.4, 0, e * (r * (hog ? 0.5 : 0.9) + 0.1)); });
}

// ---------- publiken: en enda modell per sort som ritas många gånger och hoppar i grafikkortet ----------
export function bybogeo(sort) {
  return bygg((b) => {
    const v = '#ffffff'; b.kil(0.62, 0.8, 0.46, 0.8, 0.85, v, 0, 0.62, 0, 0, 0, 0, 0.05); b.lada(0.5, 0.3, 0.36, 'natt', 0, 0.14, 0); b.kil(0.44, 0.42, 0.42, 0.94, 0.94, ['#eebf98', '#c98d62', '#f1cba9'][sort % 3], 0, 1.26, 0); for (const s of [-1, 1]) b.lada(0.06, 0.09, 0.02, 'mork', s * 0.1, 1.3, 0.215, 0, 0, 0, 0);
    b.kil(0.56, 0.15, 0.5, 0.9, 0.9, ['senap', 'gradde', 'tegel'][sort % 3], 0, 1.03, 0); if (sort === 1) b.lada(0.12, 0.34, 0.06, 'gradde', 0.14, 0.84, 0.24);
    if (sort === 0) { b.ror(0.16, 0.26, 0.26, 7, 'tegel', 0, 1.58, 0); b.ror(0.27, 0.27, 0.12, 7, 'gradde', 0, 1.46, 0); b.kula(0.1, 'gradde', 0, 1.74, 0, 1, 1, 1, 0); } else if (sort === 1) { b.ror(0.24, 0.28, 0.22, 7, 'gran', 0, 1.54, 0); b.lada(0.34, 0.04, 0.18, 'gran', 0, 1.46, 0.28); } else { b.ror(0.08, 0.27, 0.36, 7, 'senap', 0, 1.64, 0); b.ror(0.28, 0.28, 0.12, 7, 'natt', 0, 1.46, 0); }
    for (const s of [-1, 1]) b.mellan([s * 0.3, 0.88, 0], [s * 0.42, 0.52, 0.16], 0.1, v, 5);
  }).geo();
}
const pub = { uTid: { value: 0 }, uJubel: { value: 0 } };
export const publikMat = (() => { const m = YTA.clone(); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, pub); s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uTid; uniform float uJubel;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
    float fas = instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 5.3; float hopp = abs(sin(uTid * (5.0 + fract(fas) * 3.0) + fas)); transformed.y += hopp * (0.03 + 0.55 * uJubel) ; transformed.x += sin(uTid * 1.7 + fas) * 0.05 * transformed.y;`); }; return m; })();
export const rorPublik = (tid, jubel) => { pub.uTid.value = tid; pub.uJubel.value += (jubel - pub.uJubel.value) * 0.12; };
