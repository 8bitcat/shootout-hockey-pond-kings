// Matchen: tre mot tre plus målvakter, med puck, sarg, tacklingar och utvisningar. Ren simulering utan skärm.
// Lag 0 är vi och anfaller mot minus z. Lag 1 är motståndarna. steg(dt) flyttar allt, och haendelser() töms av den som ritar.
import { IS, MATCH, AK, MALIS, UPPSTALL } from './balans.js';

const { hypot, min, max, abs, atan2, sign, PI } = Math, kl = (v, a, b) => max(a, min(b, v));
const till = (l) => (l ? 1 : -1);                                     // åt det håll laget anfaller
const vrid = (a, b, m) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + kl(d, -m, m); };
const G = {                                                             // vad egenskaperna gör på isen
  fart: (g) => (g === 'raket' ? 1.08 : g === 'bjornen' ? 0.97 : 1), gas: (g) => (g === 'tvarstopp' ? 1.35 : 1), skott: (g) => (g === 'langskott' ? 1.16 : 1),
  sikte: (g) => (g === 'ogat' ? 0.6 : g === 'hogt' ? 0.8 : 1), halla: (g) => (g === 'limmet' ? 0.55 : 1), kropp: (g) => (g === 'bjornen' ? 1.35 : 1),
};
export const PLATS = [[0, 3.4], [-4, 6.6], [4, 6.6]];               // platserna vid tekning: center och två backar

export class Match {
  // vi/de: {fart, skott, pass, kropp, malis, folk:[{k, g}], uppst}
  constructor({ vi, de, rand = Math.random, perioder = MATCH.perioder, sek = MATCH.sek, sarg = true, tackling = true, utvisning = false, sno = false, auto = false, lugn = false, dubbel = false, halt = false }) {
    Object.assign(this, { lag: [vi, de], rand, perioder, sek, sarg, tackling, utvisning, sno, auto, lugn, dubbel, halt });
    this.mal = [0, 0]; this.period = 1; this.kvar = sek; this.tid = 0; this.lage = 'tekning'; this.t = MATCH.tekning; this.h = [];
    this.stat = { pass: 0, raddat: 0, tackling: 0, skott: [0, 0], stolpe: 0 };
    this.folk = [];
    for (const l of [0, 1]) for (let i = 0; i < 3; i++) this.folk.push({ l, i, ...this.lag[l].folk[i], x: 0, z: 0, vx: 0, vz: 0, r: 0, ned: 0, vila: 0, dash: 0, ute: 0, mx: 0, mz: 0, tank: rand() * 0.3, fas: rand() * 6 });
    this.malis = [0, 1].map((l) => ({ l, x: 0, z: -till(l) * (IS.mal - 0.7), r: 0, fall: 0, haller: 0, hinner: 0 }));
    this.puck = { x: 0, z: 0, h: 0, vx: 0, vz: 0, vh: 0, agare: null, sist: null, fri: 0, mot: null, skott: 0 };
    this.jag = this.folk[0]; this.spak = { x: 0, z: 0 }; this.uppstall(true);
  }
  sag(typ, d = {}) { this.h.push({ typ, ...d }); }
  haendelser() { const h = this.h; this.h = []; return h; }
  uppstall(direkt) {
    for (const p of this.folk) {
      const [x, z] = PLATS[p.i], s = -till(p.l); p.hx = x * s; p.hz = z * s; p.ned = 0; p.dash = 0;
      if (direkt) { p.x = p.hx; p.z = p.hz; p.vx = p.vz = 0; p.r = atan2(0, till(p.l)); }
    }
    Object.assign(this.puck, { x: 0, z: 0, h: 0, vx: 0, vz: 0, vh: 0, agare: null, fri: 0, mot: null, skott: 0 });
    this.malis.forEach((m) => { m.haller = 0; });
  }
  iSpel(l) { return this.folk.filter((p) => p.l === l && p.ute <= 0); }

  // ---------- det spelaren gör ----------
  akt(x, z) { this.spak.x = x; this.spak.z = z; }
  passa() {
    const p = this.puck.agare; if (this.lage !== 'spel') return false;
    if (p && p === this.jag) { const m = this.bastPass(p, true); if (m) this.gorPass(p, m); return !!m; }
    return !p || p.l === 1 ? this.tackla(this.jag) : false;
  }
  // (dx, dz) = riktningen på snärten, kraft 0–1. Utan riktning siktar skottet dit målvakten inte står
  skjut(dx = 0, dz = 0, kraft = 1) {
    const p = this.puck.agare; if (this.lage !== 'spel' || !p || p !== this.jag) return false;
    let tx = this.lucka(1);
    if (dz < -0.25) { const x = p.x + dx / -dz * (p.z + IS.mal); tx = abs(x) < IS.stolpe + 2.5 ? x * 0.55 + tx * 0.45 * (sign(x) === sign(tx) ? 1 : 0.2) : x; }
    this.gorSkott(p, tx, 0.72 + 0.28 * kraft); return true;
  }
  tackla(p) {
    if (!this.tackling || p.vila > 0 || p.ned > 0 || p.ute > 0) return false;
    const q = this.puck, d = hypot(q.x - p.x, q.z - p.z) || 1; let ax = (q.x - p.x) / d, az = (q.z - p.z) / d;
    if (d > 7) { ax = Math.sin(p.r); az = Math.cos(p.r); }
    p.dash = AK.tackla.tid; p.vila = AK.tackla.vila; p.vx = ax * AK.tackla.fart; p.vz = az * AK.tackla.fart; p.r = atan2(ax, az); this.sag('satsar', { p }); return true;
  }

  // ---------- pass och skott ----------
  lucka(motLag) { const m = this.malis[motLag]; return m.x > 0 ? -IS.stolpe * 0.72 : IS.stolpe * 0.72; }
  // avståndet från närmaste motståndare till linjen mellan två punkter
  oppen(p, m) {
    let v = 9; const dx = m.x - p.x, dz = m.z - p.z, L = hypot(dx, dz) || 1, l = p.l ?? m.l;
    for (const q of this.iSpel(1 - l)) { const s = kl(((q.x - p.x) * dx + (q.z - p.z) * dz) / (L * L), 0, 1); v = min(v, hypot(q.x - p.x - dx * s, q.z - p.z - dz * s)); }
    return v;
  }
  bastPass(p, sjalv) {
    let b = null, bv = -99;
    for (const m of this.iSpel(p.l)) {
      if (m === p || m.ned > 0) continue; const fram = (m.z - p.z) * till(p.l), d = hypot(m.x - p.x, m.z - p.z) || 1;
      let v = min(3, this.oppen(p, m)) * 2 + fram * 0.25 - abs(d - 8) * 0.15;
      if (sjalv && hypot(this.spak.x, this.spak.z) > 0.2) v += ((m.x - p.x) * this.spak.x + (m.z - p.z) * this.spak.z) / d * 3;
      if (v > bv) { bv = v; b = m; }
    }
    this.passv = bv; return b;
  }
  gorPass(p, m) {
    const L = this.lag[p.l], f = AK.pass * (0.85 + 0.15 * L.pass), d = hypot(m.x - p.x, m.z - p.z), t = d / f, fel = (1.15 - min(1.1, L.pass)) * 1.4 * (this.rand() - 0.5) * d / 8;
    const x = m.x + m.vx * t * 0.8 + fel - this.puck.x, z = m.z + m.vz * t * 0.8 + fel - this.puck.z, l = hypot(x, z) || 1;
    this.slapp(p, x / l * f, z / l * f, 0); this.puck.mot = m; this.puck.passad = p.l ? 0 : 1; this.sag('pass', { p, m });
  }
  gorSkott(p, tx, kraft = 1) {
    const L = this.lag[p.l], z = till(p.l) * IS.mal, q = this.puck, d = hypot(tx - q.x, z - q.z);
    const fel = (this.rand() + this.rand() - 1) * (0.34 + d * 0.052) / max(0.6, L.skott) * G.sikte(p.g), f = AK.skott * kraft * (0.86 + 0.14 * L.skott) * G.skott(p.g);
    const x = tx + fel - q.x, l = hypot(x, z - q.z) || 1; this.slapp(p, x / l * f, (z - q.z) / l * f, 1.2 + this.rand() * 3.2 * (p.g === 'hogt' ? 1.4 : 1));
    q.skott = 1; q.fran = p; this.stat.skott[p.l]++; const m = this.malis[1 - p.l];
    m.hinner = MALIS.reaktion / this.lag[m.l].malis * (0.8 + this.rand() * 0.5) + (d < 5 ? 0.05 : 0); m.flax = (this.rand() - 0.5) * 0.5; this.sag('skott', { p, kraft });
  }
  slapp(p, vx, vz, vh) { Object.assign(this.puck, { agare: null, sist: p, vx, vz, vh, fri: 0.28, mot: null, skott: 0 }); p.slag = 0.35; p.tank = 0.3; }

  // ---------- ett steg ----------
  steg(dt) {
    this.tid += dt;
    if (this.lage === 'slut') { this.glid(dt); return; }
    if (this.lage !== 'spel') { this.t -= dt; this.glid(dt); if (this.t <= 0) this.nastaLage(); return; }
    this.kvar -= dt; for (const p of this.folk) this.ror(p, dt);
    this.krockar(); this.pucken(dt); this.malvakterna(dt); this.valjJag(dt);
    if (this.kvar <= 0 && this.lage === 'spel') { this.kvar = 0; this.sag('signal', { period: this.period }); this.lage = this.period >= this.perioder ? 'slut' : 'paus'; this.t = MATCH.periodpaus; }
  }
  nastaLage() {
    if (this.lage === 'tekning') { this.lage = 'spel'; const f = this.rand() < 0.5 ? 0 : 1; this.puck.vx = (this.rand() - 0.5) * 3; this.puck.vz = -till(f) * 3.4; this.sag('slapp'); return; }
    if (this.lage === 'paus') { this.period++; this.kvar = this.sek; }
    else if (this.kvar <= 0.05) { this.lage = this.period >= this.perioder ? 'slut' : 'paus'; this.t = MATCH.periodpaus; return; }
    this.uppstall(false); this.lage = 'tekning'; this.t = MATCH.tekning; this.sag('tekning');
  }
  // mellan spelsekvenserna åker alla lugnt till sin plats, eller firar
  glid(dt) {
    const firar = this.lage === 'mal';
    for (const p of this.folk) {
      p.slag = max(0, (p.slag || 0) - dt); p.ned = max(0, p.ned - dt); let x = p.hx, z = p.hz;
      if (firar && p.l === this.maletAv && p !== this.skytt) { const v = p.i * 2.1 + this.tid; x = this.skytt.x + Math.cos(v) * 1.6; z = this.skytt.z + Math.sin(v) * 1.6; }
      else if (firar || this.lage === 'slut') { x = p.x + p.vx * 0.3; z = p.z + p.vz * 0.3; }
      const dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), f = min(9, d * 3), k = min(1, dt * 5);
      p.vx += (dx / (d || 1) * f - p.vx) * k; p.vz += (dz / (d || 1) * f - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt;
      p.r = vrid(p.r, d > 0.6 ? atan2(p.vx, p.vz) : atan2(-p.x * 0.2, till(p.l)), dt * 7); this.kant(p);
    }
    const q = this.puck; if (firar) { q.x += q.vx * dt; q.z += q.vz * dt; q.vx *= 0.9; q.vz *= 0.9; q.h = max(0, q.h - dt * 3); }
  }

  // ---------- åkningen ----------
  ror(p, dt) {
    p.vila = max(0, p.vila - dt); p.slag = max(0, (p.slag || 0) - dt);
    if (p.ute > 0) { p.ute -= dt; if (p.ute <= 0) { p.x = -IS.b + 1; p.z = 0; p.vx = 4; this.sag('tillbaka', { p }); } return; }
    if (p.ned > 0) { p.ned -= dt; p.vx *= 1 - 3 * dt; p.vz *= 1 - 3 * dt; p.x += p.vx * dt; p.z += p.vz * dt; this.kant(p); return; }
    if (p.dash > 0) { p.dash -= dt; p.x += p.vx * dt; p.z += p.vz * dt; this.kant(p); this.traff(p); return; }
    if (p === this.jag && !this.auto) { p.mx = this.spak.x; p.mz = this.spak.z; } else this.tanker(p, dt);
    const har = this.puck.agare === p, L = this.lag[p.l], m = min(1, hypot(p.mx, p.mz)), gas = AK.gas * G.gas(p.g) * (this.halt ? 0.42 : 1);
    const topp = AK.fart * (0.8 + 0.2 * L.fart) * G.fart(p.g) * (har ? AK.puckfart : 1) * (this.sno ? AK.snofall : 1) * (p.l && this.lugn ? 0.8 : 1);
    const ox = p.mx * topp - p.vx, oz = p.mz * topp - p.vz, d = hypot(ox, oz), s = min(d, gas * dt * (m > 0.05 ? 1 : 0.35));
    if (d > 0.001) { p.vx += ox / d * s; p.vz += oz / d * s; }
    p.x += p.vx * dt; p.z += p.vz * dt; if (hypot(p.vx, p.vz) > 0.6) p.r = vrid(p.r, atan2(p.vx, p.vz), dt * 11); this.kant(p);
  }
  kant(p) {
    const b = IS.b - 0.7, l = IS.l - 0.7, h = IS.horn;
    if (abs(p.x) > b) { p.x = sign(p.x) * b; p.vx *= -0.1; } if (abs(p.z) > l) { p.z = sign(p.z) * l; p.vz *= -0.1; }
    const hx = abs(p.x) - (b - h), hz = abs(p.z) - (l - h);
    if (hx > 0 && hz > 0) { const d = hypot(hx, hz); if (d > h) { p.x = sign(p.x) * (b - h + hx / d * h); p.z = sign(p.z) * (l - h + hz / d * h); } }
    for (const m of this.malis) { const dx = p.x - m.x, dz = p.z - m.z, d = hypot(dx, dz) || 1; if (d < 1.5) { p.x = m.x + dx / d * 1.5; p.z = m.z + dz / d * 1.5; } }
    const mz = abs(p.z) - IS.mal; if (mz > -0.3 && mz < IS.djup + 0.4 && abs(p.x) < IS.stolpe + 0.6) { if (mz < 0.3) p.z = sign(p.z) * (IS.mal - 0.3); else p.x = sign(p.x || 1) * (IS.stolpe + 0.6); }
  }
  krockar() {
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
      const a = this.folk[i], b = this.folk[j]; if (a.ute > 0 || b.ute > 0 || a.ned > 0 || b.ned > 0) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz); if (d < 1.3 && d > 0.01) { const s = (1.3 - d) / 2 / d; a.x -= dx * s; a.z -= dz * s; b.x += dx * s; b.z += dz * s; }
    }
  }
  traff(p) {
    for (const o of this.folk) {
      if (o.l === p.l || o.ned > 0 || o.ute > 0 || hypot(o.x - p.x, o.z - p.z) > AK.tackla.rack) continue;
      const q = this.puck, har = q.agare === o, K = this.lag[p.l].kropp * G.kropp(p.g), M = this.lag[o.l].kropp * G.kropp(o.g); p.dash = 0;
      if (this.rand() > kl(0.62 * K / M, 0.3, 0.92)) { p.vx *= -0.3; p.vz *= -0.3; this.sag('studs', { p }); return; }
      o.ned = AK.tackla.ned; o.vx = p.vx * 0.55; o.vz = p.vz * 0.55;
      if (har) Object.assign(q, { agare: null, vx: p.vx * 0.5 + (this.rand() - 0.5) * 5, vz: p.vz * 0.5 + (this.rand() - 0.5) * 5, fri: 0.15, sist: o });
      this.sag('small', { p, o, har }); if (!p.l && har) this.stat.tackling++;
      if (!har && this.utvisning && this.rand() < AK.utvisning && this.iSpel(p.l).length === 3) { p.ute = AK.utvisad; p.vx = p.vz = 0; this.sag('utvisning', { p }); }
      return;
    }
  }

  // ---------- pucken ----------
  pucken(dt) {
    const q = this.puck; q.fri = max(0, q.fri - dt);
    if (q.agare) this.dribbla(q, q.agare, dt); else this.glidPuck(q, dt);
  }
  dribbla(q, p, dt) {
    if (p.ned > 0) { q.agare = null; return; }
    const s = Math.sin(p.r), c = Math.cos(p.r), v = 0.32 + Math.sin(this.tid * 9 + p.fas) * 0.16, k = min(1, dt * 22);
    q.x = kl(q.x + (p.x + s * 1.05 + c * v - q.x) * k, -IS.b + 0.2, IS.b - 0.2); q.z = kl(q.z + (p.z + c * 1.05 - s * v - q.z) * k, -IS.l + 0.2, IS.l - 0.2); q.h = 0; q.vx = p.vx; q.vz = p.vz;
    if (abs(q.x) < IS.stolpe + 0.3 && abs(q.z) > IS.mal - 0.5) q.z = sign(q.z) * (IS.mal - 0.5);
    for (const o of this.iSpel(1 - p.l)) {
      if (o.ned > 0 || hypot(o.x - q.x, o.z - q.z) > AK.peta) continue;
      const chans = AK.petar * 2 * G.halla(p.g) * this.lag[o.l].kropp / this.lag[p.l].kropp * (p === this.jag && !this.auto ? 0.8 : 1) * (this.lugn && o.l ? 0.3 : 1);
      if (this.rand() < chans * dt) { Object.assign(q, { agare: null, sist: p, fri: 0.1, vx: (q.x - p.x) * 3 + (this.rand() - 0.5) * 7, vz: (q.z - p.z) * 3 + (this.rand() - 0.5) * 7 }); this.sag('petad', { p, o }); return; }
    }
  }
  glidPuck(q, dt) {
    const fz = q.z, fx = q.x, br = 1 - AK.puckfriktion * dt * (this.sno ? 2 : 1); q.vx *= br; q.vz *= br; q.x += q.vx * dt; q.z += q.vz * dt;
    if (q.h > 0 || q.vh > 0) { q.vh -= 13 * dt; q.h += q.vh * dt; if (q.h <= 0) { q.h = 0; q.vh = 0; } }
    for (const m of this.malis) if (this.vidMalet(m, q, fx, fz)) return;
    this.sargen(q);
    let b = null, bd = 99; const fart = hypot(q.vx, q.vz);
    for (const p of this.folk) {
      if (p.ned > 0 || p.ute > 0 || q.h > 1 || (p === q.sist && q.fri > 0)) continue;
      const d = hypot(p.x - q.x, p.z - q.z), r = AK.tag * (q.mot === p ? 1.35 : fart > 13 ? 0.62 : 1); if (d < r && d < bd) { bd = d; b = p; }
    }
    if (b) { if (q.mot === b && !b.l && q.passad) this.stat.pass++; Object.assign(q, { agare: b, sist: b, mot: null, skott: 0, passad: 0 }); b.tank = 0.25 + this.rand() * 0.3; this.sag('tog', { p: b }); }
  }
  // målvakten, mållinjen, stolpen och nätet. Svarar sant om pucken är räddad eller i mål
  vidMalet(m, q, fx, fz) {
    const s = sign(m.z), mz = s * IS.mal, a0 = (fz - m.z) * s, a1 = (q.z - m.z) * s;
    if (a0 < 0 && a1 >= 0 && hypot(q.vx, q.vz) > 1.5) {
      const px = fx + (q.x - fx) * a0 / (a0 - a1), r = MALIS.rack * (0.75 + 0.25 * this.lag[m.l].malis) * (q.h > 1.15 ? 0.82 : 1) + (q.skott ? m.flax || 0 : 0) * 0.4;
      if (abs(px - m.x) < r) { this.raddning(m, px); return true; }
    }
    if ((fz - mz) * s < 0 && (q.z - mz) * s >= 0) {
      const x = fx + (q.x - fx) * (mz - fz) / (q.z - fz || 1), a = abs(x); if (a < IS.stolpe - 0.1 && q.h < 2.1) { this.gorMal(m); return true; }
      if (a < IS.stolpe + 0.16) { q.z = mz - s * 0.2; q.vz *= -0.55; q.vx = (q.vx + (this.rand() - 0.5) * 12) * 0.7; q.skott = 0; this.stat.stolpe++; this.sag('stolpe', { l: 1 - m.l }); }
    }
    if (q.z * s > IS.mal && q.z * s < IS.mal + IS.djup && abs(q.x) < IS.stolpe + 0.2) {
      if (abs(fx) > IS.stolpe) { q.x = sign(fx) * (IS.stolpe + 0.25); q.vx *= -0.4; } else if (abs(fz) >= IS.mal + IS.djup) { q.z = s * (IS.mal + IS.djup + 0.05); q.vz *= -0.4; }
    }
    return false;
  }
  sargen(q) {
    const st = this.sarg ? AK.studs.sarg : AK.studs.sno, b = IS.b - 0.25, l = IS.l - 0.25, h = IS.horn; let small = 0;
    if (abs(q.x) > b) { q.x = sign(q.x) * b; small = abs(q.vx); q.vx *= -st; } if (abs(q.z) > l) { q.z = sign(q.z) * l; small = max(small, abs(q.vz)); q.vz *= -st; }
    const hx = abs(q.x) - (b - h), hz = abs(q.z) - (l - h), d = hypot(hx, hz);
    if (hx > 0 && hz > 0 && d > h) { const nx = hx / d * sign(q.x), nz = hz / d * sign(q.z), v = q.vx * nx + q.vz * nz; q.x = sign(q.x) * (b - h) + nx * h; q.z = sign(q.z) * (l - h) + nz * h; if (v > 0) { small = max(small, v); q.vx -= (1 + st) * v * nx; q.vz -= (1 + st) * v * nz; } }
    if (small > 4) { q.skott = 0; this.sag(this.sarg ? 'sarg' : 'sno', { fart: small }); }
  }
  raddning(m, px) {
    const q = this.puck, sk = q.skott, s = sign(m.z), sida = px - m.x; m.fall = 0.55; m.sida = sida; m.x += sida * 0.5; if (m.l === 0 && sk) this.stat.raddat++;
    this.sag('raddning', { m, sida, hog: q.h > 1, sk, p: q.fran }); Object.assign(q, { skott: 0, h: 0, vh: 0, z: m.z - s * 0.6, sist: null });
    if (this.rand() < 0.42) { m.haller = 0.7; q.vx = q.vz = 0; q.fri = 0.7; } else { q.vz = -s * (4 + this.rand() * 5); q.vx = sign(sida || 1) * (3 + this.rand() * 6); }
  }
  gorMal(m) {
    const l = 1 - m.l, q = this.puck; this.mal[l] += this.dubbel ? 2 : 1; this.maletAv = l; this.skytt = q.fran?.l === l ? q.fran : q.sist?.l === l ? q.sist : this.iSpel(l)[0];
    this.lage = 'mal'; this.t = MATCH.malpaus; q.agare = null; q.skott = 0; q.vx *= 0.25; q.vz *= 0.25; this.sag('mal', { l, p: this.skytt });
  }

  // ---------- målvakterna ----------
  malvakterna(dt) {
    const q = this.puck;
    for (const m of this.malis) {
      m.fall = max(0, m.fall - dt); const S = this.lag[m.l].malis, s = sign(m.z); let tx, f = MALIS.fart * (0.7 + 0.3 * S);
      if (m.haller > 0) { this.haller(m, q, dt, s); continue; }
      if (q.skott && q.vz * s > 0) {
        if (m.hinner > 0) { m.hinner -= dt; tx = m.x; } else { tx = q.x + q.vx * (m.z - q.z) / (q.vz || 1); f *= 1.25; }
      } else { tx = q.x * (IS.mal - abs(m.z) + 0.35) / max(1.5, abs(s * IS.mal - q.z)) * 1.05; f *= 0.75; }
      tx = kl(tx, -IS.stolpe + 0.35, IS.stolpe - 0.35); m.x += kl(tx - m.x, -f * dt, f * dt);
      m.z = s * (IS.mal - 0.7 - (abs(q.z - s * IS.mal) < 14 ? MALIS.ut * 0.35 : 0)); m.r = atan2(q.x - m.x, q.z - m.z);
      if (!q.agare && !q.skott && hypot(q.x - m.x, q.z - m.z) < 1.1 && hypot(q.vx, q.vz) < 5) { m.haller = 0.6; q.fri = 0.6; q.mot = null; this.sag('tacker', { m }); }
    }
  }
  haller(m, q, dt, s) {
    m.haller -= dt; q.x = m.x; q.z = m.z - s * 0.8; q.vx = q.vz = 0; q.fri = max(q.fri, 0.02); if (m.haller > 0) return;
    const v = this.iSpel(m.l).sort((a, b) => this.oppen(q, b) - this.oppen(q, a))[0], d = hypot(v.x - q.x, v.z - q.z) || 1;
    q.vx = (v.x - q.x) / d * 13; q.vz = (v.z - q.z) / d * 13; q.mot = v; q.sist = null; this.sag('utkast', { m });
  }

  // ---------- den man styr ----------
  valjJag(dt) {
    const q = this.puck; let v = null; this.byt = max(0, (this.byt || 0) - dt);
    if (q.agare?.l === 0) v = q.agare; else if (q.mot?.l === 0) v = q.mot;
    else if (this.byt <= 0) {
      const o = q.agare || q, av = (p) => hypot(p.x - o.x, p.z - o.z - 1), l = this.iSpel(0).filter((p) => p.ned <= 0).sort((a, b) => av(a) - av(b)), j = this.jag;
      if (l[0] && l[0] !== j && (j.ned > 0 || j.ute > 0 || av(l[0]) < av(j) - 1.6)) v = l[0];
    }
    if (v && v !== this.jag) { this.jag = v; this.byt = 0.6; this.sag('byte', { p: v }); }
  }

  // ---------- datorns spelare ----------
  tanker(p, dt) {
    p.tank -= dt; const q = this.puck, ag = q.agare, a = till(p.l), ut = ag === p ? this.medPucken(p, a) : ag && ag.l === p.l ? this.stodjer(p, ag, a) : this.jagar(p, ag, a); if (!ut) return;
    const dx = ut[0] - p.x, dz = ut[1] - p.z, d = hypot(dx, dz) || 1, v = min(1, d / 1.6) * (ut[2] || 1); p.mx = dx / d * v; p.mz = dz / d * v;
  }
  medPucken(p, a) {
    const L = this.lag[p.l], mz = a * IS.mal, d = hypot(p.x, mz - p.z); let nd = 9, nq = null;
    for (const o of this.iSpel(1 - p.l)) { const e = hypot(o.x - p.x, o.z - p.z); if (e < nd && o.ned <= 0) { nd = e; nq = o; } }
    if (p.tank <= 0) {
      p.tank = 0.14 + this.rand() * 0.2; let sk = d < 6.5 ? 0.75 : d < 10.5 ? 0.42 : d < 15 ? (p.g === 'langskott' ? 0.25 : 0.08) : 0;
      if (this.oppen(p, { x: this.lucka(1 - p.l), z: mz }) < 0.8) sk *= 0.3; if (abs(p.z) > IS.mal - 1.2) sk = 0; if (this.lugn && p.l) sk *= 0.45;
      if (this.rand() < sk) { this.gorSkott(p, this.lucka(1 - p.l), 0.82 + this.rand() * 0.18); return null; }
      const b = this.bastPass(p); if (b && (nd < 2.4 ? this.rand() < 0.5 * L.pass : this.passv > 8 && this.rand() < 0.12) && this.oppen(p, b) > 1.1) { this.gorPass(p, b); return null; }
    }
    let x = kl(p.x * 0.55 + (p.i - 1) * 1.6, -5, 5), z = mz - a * 3.4; if (abs(p.z) > IS.mal - 0.6) { z = a * (IS.mal - 5); x = p.x * 0.8; }
    if (nq && nd < 4.2 && (nq.z - p.z) * a > -0.8) { const s = sign((p.x - nq.x) || 1); x = p.x + s * (5 - nd) * 1.7; if (abs(x) > IS.b - 2) x = p.x - s * 5; }
    return [x, z];
  }
  stodjer(p, ag, a) {
    const [fram, bredd] = UPPSTALL[this.lag[p.l].uppst || 'jamn'], o = this.iSpel(p.l).filter((e) => e !== ag).indexOf(p), s = o ? 1 : -1, sid = ag.x * s > 3 ? -s : s;
    let x = sid * (4.6 + bredd * 4) + ag.x * 0.12, z = ag.z + a * ((o ? 4.5 : -1.5) + fram * 7 + Math.sin(this.tid * 0.9 + p.i * 2) * 2); if (a * z > IS.mal - 2.6) { z = a * (IS.mal - 2.6 - o * 2.4); x *= 0.62; }
    return [x, z, 0.92];
  }
  jagar(p, ag, a) {
    const q = this.puck, L = this.lag[p.l], manniska = p.l === 0 && !this.auto, av = (e) => hypot(e.x - q.x, e.z - q.z);
    const n = this.iSpel(p.l).filter((e) => e.ned <= 0 && (e !== this.jag || !manniska)).sort((b, c) => av(b) - av(c)).indexOf(p) + (manniska && ag ? 1 : 0);
    if (n <= 0 || q.mot === p) {
      const t = min(0.5, av(p) / 14), x = q.x + q.vx * t; let z = q.z + q.vz * t;
      if (ag) { z -= a * 0.9; if (hypot(ag.x - p.x, ag.z - p.z) < 2.6 && p.vila <= 0 && this.tackling && p.tank <= 0) { p.tank = 0.5; if (this.rand() < 0.15 * L.kropp * (this.lugn && p.l ? 0.2 : 1) && this.tackla(p)) return null; } }
      return [x, z];
    }
    if (n === 1) return [q.x * 0.55, q.z + (-a * IS.mal - q.z) * 0.42];
    const m = this.iSpel(1 - p.l).filter((e) => e !== ag).sort((b, c) => (b.z - c.z) * a)[0], z = m ? m.z - a * 1.8 : -a * 8; return [m ? m.x * 0.75 : 0, kl(z, -IS.mal + 3, IS.mal - 3)];
  }
  // resultatet som klubben räknar med
  resultat(extra = {}) { return { vi: this.mal[0], de: this.mal[1], raddat: this.stat.raddat, pass: this.stat.pass, tackling: this.stat.tackling, ...extra }; }
}
// spelar klart utan skärm, för balansagenten och proven
export function spelaKlart(m, dt = 1 / 30) { m.auto = true; let n = 0; while (m.lage !== 'slut' && n++ < 2e4) { m.steg(dt); m.h.length = 0; } return m; }
