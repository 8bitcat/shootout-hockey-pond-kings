// Straffen: man ritar dekisen från pucken in i målet. Ren simulering. Målet står i z = 0 och skytten kommer från plus z.
// En väg är { p: [[x, z], …], x, y }: strecket på isen och punkten i målet där skottet ska in.
import { IS, STRAFF as S, MALVAKTER, POANG_STRAFF } from './balans.js';
const { hypot, min, max, abs, sign, PI } = Math, kl = (v, a, b) => max(a, min(b, v));
export const HOJD = 1.9, BIT = 0.4;

// gör en ritad väg jämn: lika långt mellan punkterna, inte längre än bläcket och aldrig in i målvakten
export function jamna(p, x, y) {
  const alla = [[0, S.start], ...p], ut = [[0, S.start]]; let kvar = BIT, L = 0;
  for (let i = 1; i < alla.length && L < S.black; i++) {
    let [ax, az] = alla[i - 1]; const [bx, bz] = alla[i]; let d = hypot(bx - ax, bz - az);
    while (d >= kvar && L < S.black) { ax += (bx - ax) * kvar / d; az += (bz - az) * kvar / d; ut.push([kl(ax, -IS.b + 2, IS.b - 2), max(1.6, az)]); L += BIT; d -= kvar; kvar = BIT; }
    kvar -= d;
  }
  return { p: ut, x: kl(x, -3.2, 3.2), y: kl(y, 0.1, 2.6) };
}
export class Straff {
  // fart = hur snabb skytten är, styrka = hur bra målvakten är, hand = spelaren styr målvakten
  constructor(vag, malvakt = 'nybor', { styrka = 1, fart = 1, hand = false } = {}) {
    Object.assign(this, { vag, M: MALVAKTER[malvakt] || MALVAKTER.nybor, styrka, fart, hand, t: 0, lage: 'ak', s: 0, r: PI, dek: 0, gv: 0, minns: [], h: [], efter: 0 });
    [this.x, this.z] = vag.p[0]; this.puck = { x: this.x, y: 0, z: this.z - 0.9 }; this.g = hand ? 0 : this.M.lut * 0.3; this.gt = this.g;
  }
  haendelser() { const h = this.h; this.h = []; return h; }
  styr(x) { this.gt = kl(x, -IS.stolpe, IS.stolpe); }                    // spelarens egen målvakt: dit fingret pekar
  steg(dt) { this.t += dt; if (this.lage === 'ak') this.aker(dt); else if (this.lage === 'skott') this.flyger(dt); else this.efterat(dt); this.vakten(dt); }
  aker(dt) {
    const P = this.vag.p; this.s += S.fart * min(1, 0.45 + this.t * 1.4) * this.fart * dt / BIT; const i = min(P.length - 1, Math.floor(this.s)), a = P[i], n = P[min(P.length - 1, i + 1)], u = min(1, this.s - i);
    const x = a[0] + (n[0] - a[0]) * u, z = a[1] + (n[1] - a[1]) * u, vx = (x - this.x) / dt, vz = (z - this.z) / dt; this.x = x; this.z = z;
    if (hypot(vx, vz) > 0.5) { let d = (Math.atan2(vx, vz) - this.r) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; this.r += kl(d, -dt * 14, dt * 14); }
    if (abs(vx) > 1.5) { if (this.sv && sign(vx) !== sign(this.sv)) { this.dek++; this.h.push({ typ: 'skar' }); } this.sv = vx; }
    const k = min(1, dt * 20); this.puck.x += (x + Math.sin(this.r) * 0.95 + Math.sin(this.t * 9) * 0.22 - this.puck.x) * k; this.puck.z += (z + Math.cos(this.r) * 0.95 - this.puck.z) * k;
    if (z < S.slapp || i >= P.length - 1) { this.lage = 'skott'; this.st = 0; this.fr = [this.puck.x, this.puck.z]; this.tid = max(0.16, hypot(this.vag.x - this.fr[0], this.fr[1]) / S.skott / this.fart); this.h.push({ typ: 'skott' }); }
  }
  flyger(dt) {
    this.st += dt; const u = min(1, this.st / this.tid), q = this.puck; q.x = this.fr[0] + (this.vag.x - this.fr[0]) * u; q.z = this.fr[1] * (1 - u); q.y = this.vag.y * Math.sin(u * PI / 2); this.z = max(2.2, this.z - dt * 4 * (1 - u)); if (u >= 1) this.avgor();
  }
  efterat(dt) {
    this.efter += dt; this.z = max(2, this.z - dt * 2); const q = this.puck, k = max(0, 1 - this.efter);
    if (this.utfall === 'mal' || this.utfall === 'utanfor') { q.z = max(-1.1, q.z - dt * 6); q.y = max(0.05, q.y - dt * 3); } else { q.z += dt * 5 * k; q.x += this.rs * dt * k; q.y = max(0.05, q.y - dt * 4); }
  }
  // målvakten ser pucken en stund för sent och drar åt det håll den var på väg. Tvära svängar lurar honom
  vakten(dt) {
    const M = this.M, k = this.styrka; let f = M.fart * (0.75 + 0.25 * k); if (this.lage === 'klar') return;
    if (this.hand) f = 7.5; else if (this.lage === 'ak') {
      this.minns.push([this.t, this.puck.x, this.z]); const da = this.t - M.lagg / k; while (this.minns.length > 2 && this.minns[1][0] < da) this.minns.shift();
      const [a, b] = this.minns, v = b ? (b[1] - a[1]) / max(0.001, b[0] - a[0]) : 0; this.gt = kl((a[1] + v * 0.2) * min(1, 3.4 / max(2.4, a[2] - 1)) + M.lut * 0.35, -1.45, 1.45);
    } else { this.gt = this.st > M.lagg * 0.42 / k ? kl(this.vag.x, -1.75, 1.75) : this.g; f *= 1.7; }
    const g0 = this.g; this.g += kl(this.gt - this.g, -f * dt, f * dt); this.gv = (this.g - g0) / dt;
  }
  avgor() {
    const { x, y } = this.vag, a = abs(x), hog = y > 1.15 ? (this.hand ? 0.9 : this.M.hog) : 1, r = S.rack * (0.85 + 0.15 * this.styrka) * (this.hand ? 1.08 : 1) * hog; this.lage = 'klar'; this.sida = x - this.g; const forbi = abs(this.sida) > r;
    if (a > IS.stolpe + 0.14 || y > HOJD + 0.14) this.utfall = 'utanfor';
    else if (a > IS.stolpe - 0.09 || y > HOJD - 0.08) { this.stolpe = true; this.utfall = a < IS.stolpe && y < HOJD && forbi ? 'mal' : 'stolpe'; }
    else this.utfall = forbi ? 'mal' : 'raddning';
    this.rs = sign(this.sida || 1) * 4; this.h.push({ typ: this.utfall, stolpe: !!this.stolpe });
  }
  // 0–200: målet, hur nära stolpen skottet gick och hur mycket man svängde
  poang() { if (this.utfall !== 'mal') return 0; const horn = max(abs(this.vag.x) / IS.stolpe, this.vag.y / HOJD); return Math.round(POANG_STRAFF.mal + POANG_STRAFF.stil * (0.6 * kl((horn - 0.4) / 0.55, 0, 1) + 0.4 * min(1, this.dek / 3))); }
}
export function korKlart(s, dt = 1 / 60) { while (s.lage !== 'klar') s.steg(dt); return s; }
// en väg som datorn åker. skick 0–1: större svängar och bättre placering
export function vagAv(skick, rand = Math.random) {
  const svang = 1 + Math.floor(rand() * 3), knak = []; let s = rand() < 0.5 ? -1 : 1;
  for (let i = 0; i < svang; i++) { knak.push([s * (1.2 + skick * 2.2) * (0.6 + rand() * 0.6), S.start - (i + 1) * (S.start - 3.4) / (svang + 0.6)]); s = -s; }
  const x = s * (IS.stolpe * (0.5 + 0.42 * skick) + (rand() - 0.5) * (1.3 - skick) * 1.4), y = rand() < 0.4 + skick * 0.2 ? 1.2 + rand() * 0.55 + (rand() < 0.12 * (1.4 - skick) ? 0.6 : 0) : 0.2 + rand() * 0.6;
  knak.push([x * 0.8, 2]); const mjuk = []; let f = [0, S.start];
  for (const q of knak) { for (let i = 1; i <= 8; i++) { const u = i / 8, e = u * u * (3 - 2 * u); mjuk.push([f[0] + (q[0] - f[0]) * e, f[1] + (q[1] - f[1]) * u]); } f = q; }
  return jamna(mjuk, x, y);
}
// straffläggningen efter en oavgjord match: tre var, sedan en i taget. vi och de är listor med sant och falskt
export function avgjord(vi, de) {
  const a = vi.filter(Boolean).length, b = de.filter(Boolean).length;
  if (vi.length <= 3 && de.length <= 3) return a > b + 3 - de.length || b > a + 3 - vi.length;
  return vi.length === de.length && a !== b;
}
