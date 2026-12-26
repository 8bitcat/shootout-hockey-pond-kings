// Straffarna på skärmen. Två sätt: man ritar sin dekis från pucken in i målet, eller står själv i mål och styr målvakten.
// En serie är en lista med straffar som spelas i tur och ordning: {jag: true, malvakt} eller {jag: false, vag, malvakt}.
import { V, T, kamera, skugga, skaka, stro, konfetti, strale, paSkarm } from './varld.js';
import { slang, FARG } from './form.js';
import { akare, rorAkare, malvakt, rorMalvakt, UTSEENDE, nagon } from './figur.js';
import { Straff, jamna, vagAv, likhet, HOJD } from './straff.js';
import { STRAFF, IS, BANA } from './balans.js';
import { $, skylt, bubbla, dom } from './ui.js';
import { ikon } from './ikoner.js';
import { platt, puckmodell } from './matchvy.js';
import { burk } from './hus.js';
import { t } from './ord.js';
import { spela, publiken } from './ljud.js';
import { kann, mat } from './mobil.js';

const MAX = 90, PLAN = new T.Plane(), HIT = new T.Vector3(), UPP = new T.Vector3(0, 1, 0), FRAM = new T.Vector3(0, 0, 1);
export class StraffVy {
  // uppl: {serie, troja, motTroja, skyttar, motNr, styrka, rubrik, klar({mal, poang, utfall, vagar}), avgjord(vi, de), visaHand, guide}
  constructor(uppl) {
    this.U = uppl; this.g = new T.Group(); V.scen.add(this.g); this.nr = -1; this.tid = 0; this.vi = []; this.de = []; this.poang = 0; this.vagar = []; this.puck = puckmodell(); this.g.add(this.puck); V.hemma = false;
    this.band = this.nyttBand(); this.stig = this.nyttBand(); this.stig.material.color.set(FARG.himmel); this.sikte = platt(0.22, 0.34, 'senap', 18); this.sikte.rotation.x = 0; this.sikte.visible = false; this.prickar = Array.from({ length: 16 }, () => { const p = platt(0, 0.13, 'gradde', 8); this.g.add(p); p.visible = false; return p; }); this.g.add(this.sikte);
    this.h = $('#spelyta'); this.h.innerHTML = `<button class="lapp paus" data-k="paus" aria-label="${t('paus')}">${ikon('paus', 22)}<small>${t('paus')}</small></button><div class="straffrad" id="sRad"></div><p class="straffrad2" id="sTips"></p><div class="pekhand dold" id="sHand">${ikon('hand', 54)}</div>`; publiken(0.12); this.basta = null; this.flyger = []; const b = uppl.bana; if (b === 'smalt') V.malbur[1].scale.x = BANA.smal; if (b === 'burkar') { this.kvar = BANA.burkar.map(() => 1); this.burkar = BANA.burkar.map((x, i) => { const m = burk(i); m.position.set(x, HOJD, -IS.mal); this.g.add(m); return m; }); } this.nasta();
  }
  nyttBand() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(MAX * 6), 3)); const i = []; for (let k = 0; k < MAX - 1; k++) i.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); g.setIndex(i); g.setDrawRange(0, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: FARG.senap, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; this.g.add(m); return m; }
  // straffens egna mått till världen: vi skjuter mot bortre målet, de skjuter mot vårt
  w(x, z) { return this.jag ? [x, z - IS.mal] : [-x, IS.mal - z]; }
  tecken() {
    // när jag bara står i mål är en räddning det som är bra
    const far = (v) => (typeof v === 'function' ? v() : v), namn = far(this.U.namn), rubrik = far(this.U.rubrik), bra = (l, v) => (this.U.raddar && l === this.de ? !v : v), rad = (l, n) => Array.from({ length: Math.max(n, l.length) }, (_, i) => `<i class="${l[i] == null ? '' : bra(l, l[i]) ? 'ja' : 'nej'}">${l[i] == null ? '' : ikon(bra(l, l[i]) ? 'bock' : 'kryss', 16)}</i>`).join(''), S = this.U.serie, nv = S.filter((s) => s.jag).length, nd = S.length - nv;
    $('#sRad').innerHTML = (rubrik ? `<b>${rubrik}</b>` : '') + (nv ? `<span>${namn ? `<em>${namn[0]}</em>` : ''}${rad(this.vi, nv)}</span>` : '') + (nd ? `<span class="de">${namn ? `<em>${namn[1]}</em>` : ''}${rad(this.de, nd)}</span>` : '') + (this.U.poang ? `<strong id="sPoang">${this.poang}</strong>` : '');
  }
  // språket byttes mitt i
  hud() { const e = $('.paus small', this.h); if (e) e.textContent = t('paus'); this.tips(this.sistaTips); }
  tips(k) { this.sistaTips = k; const e = $('#sTips'); if (e) { e.textContent = k ? t(k) : ''; e.classList.toggle('pa', !!k); } }
  nasta() {
    this.nr++; const s = this.U.serie[this.nr]; this.S = null; if (!s || this.U.avgjord?.(this.vi, this.de)) { if (!s && this.U.fler && !this.U.avgjord(this.vi, this.de)) { this.U.serie.push(...this.U.fler()); this.nr--; this.nasta(); return; } this.klart(); return; }
    this.s = s; this.jag = s.jag; for (const f of [this.skytt, this.vakt, this.vakt2]) if (f) slang(f); const { troja: A, motTroja: B } = this.U, k = this.U.skyttar[this.vi.length % this.U.skyttar.length];
    this.skytt = akare(s.jag ? UTSEENDE[k] || UTSEENDE.nick : nagon((this.U.motNr || 1) * 5 + this.de.length + 1), s.jag ? A : B); this.vakt = malvakt(s.jag ? s.malvakt : 'brevis', s.jag ? s.egen ? null : B : A); this.vakt.rotation.y = s.jag ? 0 : Math.PI; this.g.add(this.skytt, this.vakt); this.vakt.visible = this.U.bana !== 'burkar'; this.vakt2 = this.U.bana === 'tva' ? malvakt(s.malvakt, null) : null; if (this.vakt2) this.g.add(this.vakt2);
    this.stig.geometry.setDrawRange(0, 0); this.band.geometry.setDrawRange(0, 0); this.sikte.visible = false; this.ritar = null; this.tecken(); this.stall(0, STRAFF.start, Math.PI); this.malv(0, 0.55); this.puck.position.set(...this.punkt(0, STRAFF.start - 0.95)); this.tips(s.jag ? (this.kvar ? 'ritaBurk' : 'ritaIn') : 'styrVakt');
    if (s.jag) { kamera(0, 8.6, 3.4, 0, 0.1, -14.4, { fart: 5, fov: 50, direkt: this.nr === 0 }); skugga(0, -10, 14); this.lage = 'rita'; } else { kamera(0, 4.1, 22.8, 0, 0.9, 12.5, { fart: 5, fov: 54, direkt: this.nr === 0 }); skugga(0, 10, 14); this.lage = 'vanta'; this.vt = this.de.length ? 1 : 1.6; this.gx = 0; } spela('skar', 0.4);
  }
  punkt(x, z, y = 0) { const [a, b] = this.w(x, z); return [a, y, b]; }
  // bladet är framme till höger på figuren: figuren ställs så att pucken ligger på bladet
  stall(x, z, r) { const [a, b] = this.w(x, z), v = r + (this.jag ? 0 : Math.PI); this.skytt.position.x = a - 0.7 * Math.cos(v); this.skytt.position.z = b + 0.7 * Math.sin(v); this.skytt.rotation.order = 'YXZ'; this.skytt.rotation.y = v; }
  malv(x, ut) { const [a, b] = this.w(x, ut); this.vakt.position.set(a, 0, b); }
  // den andra målvakten på banan med två
  andra(dt, x, uppl) { if (!this.vakt2) return; const [a, b] = this.w(x, 0.6); this.vakt2.position.set(a, 0, b); rorMalvakt(this.vakt2, dt, { tid: this.tid + 1, ...uppl }); }
  traffar(s) { return this.kvar ? this.kvar.some((v, i) => v && Math.abs(s.x - BANA.burkar[i]) < 0.34 && s.y > HOJD - 0.12 && s.y < HOJD + 0.62) : Math.abs(s.x) < IS.stolpe * (this.U.bana === 'smalt' ? BANA.smal : 1) && s.y < HOJD; }

  // ---------- att rita ----------
  traff(sx, sy) {
    const r = strale(sx, sy), mal = this.jag ? -IS.mal : IS.mal; PLAN.set(UPP, 0); const is = r.intersectPlane(PLAN, HIT); if (is) { const z = this.jag ? is.z + IS.mal : IS.mal - is.z, x = this.jag ? is.x : -is.x; if (z > 0.25 && z < 24) return { x, z }; }
    PLAN.set(FRAM, -mal); const p = r.intersectPlane(PLAN, HIT); return p ? { x: this.jag ? p.x : -p.x, y: Math.max(0.1, p.y), mal: true } : null;
  }
  ner(x, y, id) { if (this.lage === 'rita' && !this.ritar) { this.ritar = { id, p: [], sikt: null }; $('#sHand').classList.add('dold'); this.prickar.forEach((p) => { p.visible = false; }); this.tips(''); this.dra(x, y); } else if (!this.jag) this.gx = this.vaktx(x, y); }
  ror(x, y, id) { if (this.lage === 'rita' && this.ritar?.id === id) this.dra(x, y); else if (!this.jag) this.gx = this.vaktx(x, y); }
  vaktx(x, y) { const r = strale(x, y); PLAN.set(FRAM, -IS.mal); const p = r.intersectPlane(PLAN, HIT); return p ? Math.max(-1.7, Math.min(1.7, -p.x)) : this.gx; }
  dra(x, y) {
    const q = this.traff(x, y), R = this.ritar; if (!q) return; if (q.mal) { if (this.U.visaHand) { q.x = Math.max(-1.55, Math.min(1.55, q.x)); q.y = Math.min(1.6, q.y); } R.sikt = q; } else { R.sikt = null; const f = R.p.at(-1); if (f && Math.hypot(f[0] - q.x, f[1] - q.z) < 0.18) return; if (R.p.length < 400) { R.p.push([q.x, q.z]); if (R.p.length % 4 === 0) spela('krita', 0.35); } }
    this.visaBand(jamna(R.p, 0, 0).p, R.sikt); const s = R.sikt; this.sikte.visible = !!s; if (s) { const inne = this.traffar(s); this.sikte.position.set(...this.punkt(s.x, 0.12, Math.min(3, s.y))); this.sikte.material.color.set(inne ? FARG.senap : FARG.tegel); if (!R.inne && inne) kann('LIGHT'); R.inne = inne; }
  }
  upp(x, y, id) {
    const R = this.ritar; if (this.lage !== 'rita' || !R || R.id !== id) return; const sist = R.p.at(-1); if (!R.sikt && sist && sist[1] < 6.5) R.sikt = { x: Math.max(-1.6, Math.min(1.6, sist[0] * 0.6)), y: 0.5 };
    if (!R.sikt) { this.ritar = null; this.band.geometry.setDrawRange(0, 0); this.tips('helaVagen'); spela('nej'); return; } const v = jamna(R.p, R.sikt.x, R.sikt.y); if (R.p.length < 2) v.p = jamna([[R.sikt.x * 0.6, 2.4]], 0, 0).p; this.ak(v);
  }
  visaBand(p, sikt, B = this.band) {
    const a = B.geometry.attributes.position, n = Math.min(MAX, p.length); for (let i = 0; i < n; i++) { const f = p[Math.max(0, i - 1)], e = p[Math.min(n - 1, i + 1)], dx = e[0] - f[0], dz = e[1] - f[1], l = Math.hypot(dx, dz) || 1, w = 0.13; const [ax, az] = this.w(p[i][0] - dz / l * w, p[i][1] + dx / l * w), [bx, bz] = this.w(p[i][0] + dz / l * w, p[i][1] - dx / l * w); a.setXYZ(i * 2, ax, 0.05, az); a.setXYZ(i * 2 + 1, bx, 0.05, bz); }
    a.needsUpdate = true; B.geometry.setDrawRange(0, Math.max(0, (n - 1) * 6)); B.material.opacity = 0.95; void sikt;
  }
  // målvakten minns de tre senaste vägarna mot honom. Samma dekis en gång till, så är han där
  igen(vag) { const m = this.U.minne; if (!m || !this.jag || this.s.malvakt === 'nybor') return 0; const l = m[this.s.malvakt] || (m[this.s.malvakt] = []), v = { p: vag.p.filter((_, i) => i % 3 === 0).map((q) => [+q[0].toFixed(1), +q[1].toFixed(1)]), x: +vag.x.toFixed(2), y: +vag.y.toFixed(2) }, s = Math.max(0, ...l.map((q) => likhet(q, v))); l.push(v); while (l.length > 3) l.shift(); return s; }
  ak(vag) {
    this.S = new Straff(vag, this.s.malvakt, { bana: this.U.bana, burkar: this.kvar, last: this.igen(vag), styrka: this.s.styrka ?? 1, fart: this.s.fart ?? 1, hand: !this.jag }); if (this.jag) { this.vagar.push({ p: vag.p.filter((_, i) => i % 2 === 0).map((q) => q.map((v) => Math.round(v * 10) / 10)), x: Math.round(vag.x * 100) / 100, y: Math.round(vag.y * 100) / 100 }); this.U.guide?.('ritat'); } this.lage = 'ak'; this.band.material.opacity = 0.3; this.tips(''); this.sikte.visible = false; spela('skar'); publiken(0.35);
  }

  // ---------- varje bild ----------
  steg(dt) {
    this.tid += dt; this.handen(); for (const f of this.flyger) { f.m.position.addScaledVector(f.v, dt); f.v.y -= 9 * dt; f.m.rotation.x += dt * 9; f.m.rotation.z += dt * 6; if (f.m.position.y < 0.15) { f.m.position.y = 0.15; f.v.y *= -0.35; f.v.x *= 0.7; f.v.z *= 0.7; } } if (this.lage === 'vanta') { this.vt -= dt; this.vaktSteg(dt); rorAkare(this.skytt, dt, { tid: this.tid }); if (this.vt <= 0) this.ak(this.s.vag || vagAv(this.s.skick ?? 0.5)); return; }
    if (this.lage === 'rita' || !this.S) { if (this.skytt) rorAkare(this.skytt, dt, { tid: this.tid, dribbla: 0.5 }); if (this.vakt) { this.malv((this.vakt2 ? -0.95 : 0) + Math.sin(this.tid * 1.6) * 0.35, 0.55); this.andra(dt, 0.95 - Math.sin(this.tid * 1.6) * 0.35, { fart: -Math.cos(this.tid * 1.6) * 0.5 }); rorMalvakt(this.vakt, dt, { tid: this.tid, fart: Math.cos(this.tid * 1.6) * 0.5 }); } return; }
    const S = this.S, fz = S.lage === 'skott' && this.jag ? 0.55 : S.lage === 'skott' ? 0.62 : 1; if (!this.jag) S.styr(this.gx); let kvar = dt * fz; while (kvar > 1e-4) { const d = Math.min(1 / 60, kvar); S.steg(d); kvar -= d; }
    for (const h of S.haendelser()) if (h.typ === 'skar') { spela('skar', 0.7); const [a, b] = this.w(S.x, S.z); stro(a, 0.1, b, 9, { kraft: 2.4, upp: 2.4 }); } else if (h.typ === 'skott') { spela('skott'); kann('MEDIUM'); } else this.utfall(h);
    const klar = S.lage === 'klar', vann = klar && S.utfall === 'mal'; const undan = klar && this.jag && S.utfall === 'raddning' ? (S.x >= S.g ? 1 : -1) * Math.min(1, Math.max(0, S.efter - 0.15) * 1.7) * 1.9 : 0; this.stall(S.x + undan, S.z, S.r); rorAkare(this.skytt, dt, { fart: klar ? 1.5 : 8, svang: (S.sv || 0) * 0.06, slag: S.lage === 'skott' ? 1 - Math.min(1, S.st * 3) : 0, jubel: vann, tid: this.tid, dribbla: S.lage === 'ak' ? 1 : 0, dans: this.jag ? this.U.jubel : '' });
    this.malv(S.g, 0.55 + (S.lage === 'ak' ? 0.7 : 0.3)); const dyk = klar ? 1 : S.lage === 'skott' ? Math.max(0, S.st / S.tid - 0.35) : 0; rorMalvakt(this.vakt, dt, { tid: this.tid, fart: S.gv, fall: klar && S.efter > 1 ? 0.35 : dyk, sida: S.vag.x - S.g, hog: S.vag.y > 1.15, jubel: klar && S.efter > 0.5 && !vann, ledsen: vann && S.efter > 0.5, min: this.jag && klar && S.efter > 0.6 && S.utfall === 'raddning' ? this.s.malvakt : '' });
    this.andra(dt, S.g2, { fall: klar && S.efter > 1 ? 0.35 : Math.abs(S.vag.x - S.g2) < 1.2 ? dyk : 0, sida: S.vag.x - S.g2, hog: S.vag.y > 1.15, ledsen: vann && S.efter > 0.5 });
    const [a, b] = this.w(S.puck.x, S.puck.z); this.puck.position.set(a, S.puck.y, b); if (this.jag && S.lage !== 'ak' && !S.visat) kamera(a * 0.25, 5, -5.5, a * 0.35, 0.8, -IS.mal, { fart: 3, fov: 46 }); if (this.jag && klar && S.utfall === 'raddning') this.varfor(S); if (klar && S.efter > (this.jag ? (S.utfall === 'raddning' ? 2.5 : 1.5) : 1.25)) this.nasta();
  }
  // efter en räddning: målvaktens väg i blått bredvid min egen, sedd uppifrån, så att man ser var han hann i kapp
  varfor(S) { if (S.visat || S.efter < 0.75) return; S.visat = true; const p = S.stig.filter((_, i) => i % 5 === 0).slice(-MAX); this.visaBand(p.length > 1 ? p : S.stig, null, this.stig); this.band.material.opacity = 0.8; kamera(0, 8.6, 3.4, 0, 0.1, -14.4, { fart: 5, fov: 50 }); this.tips(S.last > 0.5 ? 'kandeIgen' : 'blaVag'); }
  vaktSteg(dt) { this.gn = this.gn ?? 0; const v = Math.max(-7.5 * dt, Math.min(7.5 * dt, (this.gx || 0) - this.gn)); this.gn += v; this.malv(this.gn, 1.1); rorMalvakt(this.vakt, dt, { tid: this.tid, fart: v / Math.max(dt, 0.001) }); }
  // handen som visar hur man ritar, tills man har gjort det själv
  handen() {
    const e = $('#sHand'); if (!this.U.visaHand || !this.jag || this.lage !== 'rita' || this.ritar) { e?.classList.add('dold'); return; } const u = Math.min(1, (this.tid % 2.6) / 1.9), v = (k) => { const z = STRAFF.start - 1 - k * (STRAFF.start - 1.1); return k < 0.92 ? this.punkt(Math.sin(k * 6.2) * 2.1 * (1 - k * 0.3), z) : this.punkt(-1.25 * (k - 0.92) / 0.08 + Math.sin(5.7) * 1.5 * (1 - (k - 0.92) / 0.08), 0.2, 1.4 * (k - 0.92) / 0.08); };
    this.prickar.forEach((p, i) => { const k = i / 15 * 0.95; p.visible = k <= u; const q = v(k); p.position.set(q[0], 0.06, q[2]); }); const q = paSkarm(...v(u)); e.classList.remove('dold'); e.style.transform = `translate(${q.x}px,${q.y}px)`;
  }
  utfall(h) {
    const S = this.S, mal = h.typ === 'mal'; mat(this.jag ? 'straff_skott' : 'straff_rad', { plats: `${this.s.malvakt}_${h.typ}`, n: Math.round(S.last * 10) }); const [a, b] = this.w(S.vag.x, 0.2); if (h.stolpe) { spela('stolpe'); skaka(0.4); if (!mal) V.oj = 1.4; }
    if (this.jag) {
      this.vi.push(mal); if (mal) { const p = S.poang(); this.poang += p; if (!this.basta || p > this.basta.p) this.basta = { p, vag: S.vag, malvakt: this.s.malvakt }; if (S.burk != null) this.flyger.push({ m: this.burkar[S.burk], v: new T.Vector3((S.vag.x - BANA.burkar[S.burk]) * -4 + 0.6, 4.5, -6) }); spela('mal'); publiken(1, 'jubel'); V.jubel = 1.4; konfetti(a * 0.5, b + 3, [this.U.troja.farg, this.U.troja.farg2, 'senap']); stro(a, S.vag.y, b, 16, { kraft: 3 }); skaka(0.45); kann('HEAVY'); skylt(t(this.kvar ? 'traff' : h.stolpe ? 'stolpeIn' : S.vag.y > 1.25 && Math.abs(S.vag.x) > 1.1 ? 'krysset' : 'mal'), '', 1300); if (this.U.poang) { const q = paSkarm(a, 1.6, b); bubbla({ x: q.x + (q.x < innerWidth / 2 ? 96 : -96), y: q.y }, '+' + p); }; this.U.guide?.('malstraff'); }
      else { spela(h.typ === 'raddning' ? 'raddning' : 'ajda'); publiken(0.5, 'oj'); skylt(t({ raddning: 'raddad', stolpe: 'stolpe', utanfor: 'utanfor' }[h.typ]), 'liten rod', 1200); if (h.typ === 'raddning') stro(a, S.vag.y, b, 10, { kraft: 3 }); }
    } else { this.de.push(mal); if (mal) { spela('ajda'); publiken(0.5, 'oj'); skylt(t('inslappt'), 'liten rod', 1100); } else { spela(h.typ === 'raddning' ? 'raddning' : 'stolpe'); publiken(0.9, 'jubel'); V.jubel = 1; kann('HEAVY'); skylt(t(h.typ === 'raddning' ? 'raddat' : h.typ === 'stolpe' ? 'stolpe' : 'utanfor'), h.typ === 'raddning' ? '' : 'liten', 1100); if (h.typ === 'raddning') { skaka(0.35); stro(a, S.vag.y, b, 14, { kraft: 3 }); } } }
    this.tecken();
  }
  klart() { if (this.slutat) return; this.slutat = true; this.lage = 'slut'; if (this.basta) this.basta.vag = { p: this.basta.vag.p.map((q) => [...q]), x: this.basta.vag.x, y: this.basta.vag.y }; const n = (l) => l.filter(Boolean).length; this.U.klar({ mal: n(this.vi), slappta: n(this.de), raddade: this.de.length - n(this.de), poang: this.poang, vi: this.vi, de: this.de, vagar: this.vagar, basta: this.basta }); }
  bort() { V.malbur[1].scale.x = 1; slang(this.g); this.h.innerHTML = ''; publiken(0); }
}
void dom;
