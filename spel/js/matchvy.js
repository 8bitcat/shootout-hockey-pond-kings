// Matchen på skärmen: figurerna, pucken, kameran, tavlan och fingret. Själva spelet räknas i match.js.
// Dra = åk, tryck = passa (eller tackla), snärta = skjut. Knappen nere till höger gör det som passar just då.
import { V, T, kamera, skugga, skaka, stro, konfetti, paSkarm, tavlan, vitna, vagen, rensaFlisor } from './varld.js';
import { bygg, slang, FARG } from './form.js';
import { akare, rorAkare, malvakt, rorMalvakt, UTSEENDE, nagon, gastfolk } from './figur.js';
import { Match } from './match.js';
import { MATCH, IS } from './balans.js';
import { dom, $, skylt, bubbla } from './ui.js';
import { ikon, marke } from './ikoner.js';
import { t } from './ord.js';
import { spela, publiken } from './ljud.js';
import { kann, spara, hamta } from './mobil.js';

const PASSTID = 190, SNARTFART = 1.05, SPAK = 46;
export const platt = (r0, r1, farg, n = 24) => { const m = new T.Mesh(new T.RingGeometry(r0, r1, n), new T.MeshBasicMaterial({ color: FARG[farg] || farg, transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; return m; };
export const puckmodell = () => bygg((b) => { b.svarv([[0.27, 0], [0.31, 0.035], [0.31, 0.155], [0.27, 0.19]], 14, (i, j) => (i === 1 ? (j % 2 ? '#1a2232' : '#26304a') : '#222c44')); b.svarv([[0.316, 0.075], [0.316, 0.115]], 14, 'gradde'); b.svarv([[0.2, 0.19], [0.2, 0.197]], 14, 'senap'); b.svarv([[0.14, 0.19], [0.14, 0.203]], 5, '#1a2232'); }).modell();

export class MatchVy {
  // uppl: {vi, de, troja, motTroja, lagnamn, motMalvakt, guide, klar(resultat), ...inställningar till Match}
  constructor(uppl) {
    this.U = uppl; this.m = new Match(uppl); this.g = new T.Group(); V.scen.add(this.g); this.tid = 0; this.slo = 1; this.slut = 0; this.fing = new Map(); this.zoom = null; this.sagt = {};
    this.fig = this.m.folk.map((p) => { const a = akare(p.l ? (uppl.gast ? gastfolk(uppl.gast, p.i) : nagon(uppl.motNr * 5 + p.i + 1)) : UTSEENDE[p.k] || UTSEENDE.hugge, p.l ? uppl.motTroja : uppl.troja); this.g.add(a); return a; });
    this.vakt = this.m.malis.map((k) => { const a = malvakt(k.l ? uppl.motMalvakt || 'nybor' : 'brevis', k.l ? uppl.motTroja : uppl.troja); this.g.add(a); return a; });
    this.ring = platt(0.95, 1.2, 'gradde'); this.mal = platt(0.7, 0.86, 'senap', 3); this.puck = puckmodell(); this.spar = []; for (let i = 0; i < 9; i++) { const s = platt(0, 0.26 - i * 0.02, '#eaf6fb', 8); s.material.opacity = 0.5 - i * 0.05; this.g.add(s); this.spar.push(s); }
    this.g.add(this.ring, this.mal, this.puck); V.hemma = false; V.snomangd = uppl.sno ? 5 : 1; V.scen.fog.near = uppl.sno ? 30 : 85; V.scen.fog.far = uppl.sno ? 105 : 215; vitna(uppl.sno ? 1 : 0); tavlan(0, 0); this.hud(); this.band = []; this.vt = uppl.fullsatt ? 6 : 1e9; if (!uppl.guidad && !V.lugn) this.slappIn(0); this.kameran(0, true); publiken(uppl.fullsatt ? 0.45 : 0.25);
  }
  hud() {
    const { troja: a, motTroja: b } = this.U, lagnamn = this.U.lagnamn(), mal = this.m.mal, h = this.h = $('#spelyta');
    h.innerHTML = `<button class="lapp paus" data-k="paus" aria-label="${t('paus')}">${ikon('paus', 22)}<small>${t('paus')}</small></button>
      <div class="rostavla"><span class="lag">${marke(a.marke, a.farg, a.farg2, 26)}<b>${lagnamn[0]}</b></span><i class="siffra" id="mVi">${mal[0]}</i><span class="ur"><b id="mTid">0:30</b><em id="mPer"></em></span><i class="siffra" id="mDe">${mal[1]}</i><span class="lag h"><b>${lagnamn[1]}</b>${marke(b.marke, b.farg, b.farg2, 26)}</span></div>
      <div class="spak" id="spak"><i></i></div><button class="hugg dold" id="hugg"><span></span><small></small><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/></svg></button>`;
    this.txt = this.hv = null; this.eTid = $('#mTid'); this.eSpak = $('#spak'); this.eHugg = $('#hugg'); this.period();
    const k = this.eHugg; k.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); this.huggNer(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) k.addEventListener(n, () => this.huggUpp());
  }
  // laget åker in från bänken före första nedsläppet. Ett tryck hoppar över
  slappIn(dt) {
    this.in = (this.in || 0) + dt; const m = this.m; let klar = 0;
    for (const p of m.folk) {
      if (p.l) continue; const u = Math.max(0, Math.min(1, (this.in - p.i * 0.14) / 1.1)), w = 1 - (1 - u) ** 2, x0 = -IS.b + 0.8, z0 = 1.5 + p.i * 1.6, x = x0 + (p.hx - x0) * w, z = z0 + (p.hz - z0) * w + Math.sin(u * Math.PI) * 2.4; klar += u >= 1;
      if (!dt) p.r = Math.PI / 2; else {
        p.vx = (x - p.x) / dt; p.vz = (z - p.z) / dt; if (u < 0.85) { if (u > 0) p.r = Math.atan2(p.vx, p.vz); } else { const d = Math.atan2(Math.sin(Math.PI - p.r), Math.cos(Math.PI - p.r)); p.r += d * Math.min(1, dt * 12); if (!p.brom) { p.brom = 1; stro(x, 0.1, z, 9, { kraft: 2.2, upp: 2.2, vz: -1.5 }); spela('skar', 0.5); } }
      } p.x = x; p.z = z;
    } if (klar === 3 && this.in > 1.55) this.inKlar();
  }
  inKlar() { for (const p of this.m.folk) { p.x = p.hx; p.z = p.hz; p.vx = p.vz = 0; p.r = p.l ? 0 : Math.PI; } this.in = null; }
  period() { $('#mPer').innerHTML = [1, 2, 3].slice(0, this.m.perioder).map((i) => `<u class="${i <= this.m.period ? 'pa' : ''}"></u>`).join(''); }

  // ---------- fingrarna ----------
  ner(x, y, id) { if (this.in != null) this.inKlar(); if (this.rep) { this.repSlut(); return; } this.fing.set(id, { x0: x, y0: y, x, y, t0: performance.now(), rort: 0, prov: [[performance.now(), x, y]] }); if (this.fing.size === 1) { this.styr = id; this.eSpak.style.transform = `translate(${x}px,${y}px)`; this.eSpak.classList.add('pa'); } }
  ror(x, y, id) {
    const f = this.fing.get(id); if (!f) return; f.x = x; f.y = y; const dx = x - f.x0, dy = y - f.y0, d = Math.hypot(dx, dy); f.rort = Math.max(f.rort, d); const nu = performance.now(); f.prov.push([nu, x, y]); while (f.prov.length > 2 && nu - f.prov[0][0] > 90) f.prov.shift();
    if (id !== this.styr) return; const k = Math.min(1, d / SPAK), v = d > 7 ? k : 0; this.m.akt(d ? dx / d * v : 0, d ? dy / d * v : 0); this.eSpak.firstElementChild.style.transform = `translate(${d ? dx / d * k * SPAK : 0}px,${d ? dy / d * k * SPAK : 0}px)`;
    if (d > SPAK * 1.7) { f.x0 = x - dx / d * SPAK * 1.7; f.y0 = y - dy / d * SPAK * 1.7; this.eSpak.style.transform = `translate(${f.x0}px,${f.y0}px)`; }
  }
  upp(x, y, id) {
    const f = this.fing.get(id); if (!f) return; this.fing.delete(id); const nu = performance.now(), a = f.prov[0], dt = Math.max(8, nu - a[0]), vx = (x - a[1]) / dt, vy = (y - a[2]) / dt;
    if (nu - f.t0 < PASSTID && f.rort < 14) this.passa(); else if (Math.hypot(vx, vy) > SNARTFART && this.harPuck()) this.skjut(vx, vy, Math.min(1, Math.hypot(vx, vy) / 2.4));
    if (id === this.styr) { this.styr = null; this.m.akt(0, 0); this.eSpak.classList.remove('pa'); this.eSpak.firstElementChild.style.transform = ''; }
  }
  harPuck() { return this.m.puck.agare === this.m.jag && this.m.lage === 'spel'; }
  passa() { const har = this.harPuck(); if (this.m.passa()) { this.U.guide?.(har ? 'pass' : 'tackla'); kann('LIGHT'); } }
  skjut(vx, vy, kraft) { const d = Math.hypot(vx, vy) || 1; if (this.m.skjut(vx / d, vy / d, kraft)) this.U.guide?.('skott'); }
  huggNer() { if (this.harPuck()) this.laddar = 0.001; else if (this.m.tackling) this.m.tackla(this.m.jag) && kann('MEDIUM'); }
  huggUpp() { if (!this.laddar) return; const k = Math.min(1, 0.35 + this.laddar / 0.55); this.laddar = 0; if (this.harPuck()) { const s = this.m.spak; this.skjut(s.x, s.z, k); } }

  // ---------- varje bild ----------
  steg(dt) {
    this.tid += dt; if (this.in != null) { this.slappIn(dt); this.ritaFigurer(dt); this.kameran(dt); return; } if (this.rep) { this.repris(dt); return; }
    if ((this.vt -= dt) < 0) { this.vt = 15; vagen(); } if (this.laddar) { this.laddar += dt; if (this.laddar > 1) this.huggUpp(); }
    this.slo += (1 - this.slo) * Math.min(1, dt * 1.6); let kvar = Math.min(0.05, dt * (this.frys > 0 ? 0.06 : this.slo)); this.frys = Math.max(0, (this.frys || 0) - dt); while (kvar > 1e-4) { const d = Math.min(1 / 60, kvar); this.m.steg(d); kvar -= d; }
    for (const h of this.m.haendelser()) this.hander(h); this.spelaIn(); this.ritaFigurer(dt); this.kameran(dt); this.tavlan();
    if (this.m.lage === 'slut' && !this.klar) { this.slut += dt; if (this.slut > 1.5) { this.klar = true; if (this.sista && !this.U.guidad && !V.lugn && this.m.mal[0] - this.m.mal[1] === 1) this.repStart(); else this.U.klar(this.m.resultat()); } }
  }
  // reprisen: det avgörande målet en gång till i halv fart, sett bakom målburen
  spelaIn() {
    const m = this.m; if (m.lage !== 'spel' && !this.fangar) return; const q = m.puck, b = this.band; b.push({ t: m.tid, f: m.folk.map((p) => [p.x, p.z, p.r, p.vx, p.vz, p.slag || 0, p.ned, p.ute]), k: m.malis.map((k) => [k.x, k.z, k.r, k.fall, k.sida || 0, !!k.hog]), p: [q.x, q.z, q.h, q.vx, q.vz], a: q.agare ? m.folk.indexOf(q.agare) : -1 }); while (b.length > 2 && m.tid - b[0].t > 2.2) b.shift();
    if (this.fangar && (m.tid - this.malT > 0.5 || m.lage !== 'mal')) { this.fangar = false; this.sista = { b: b.slice(), t: this.malT }; b.length = 0; }
  }
  repStart() { const b = this.sista.b; this.rep = { b, t: b[0].t, i: 0 }; this.zoom = null; rensaFlisor(); this.eHugg.classList.add('dold'); skylt(t('repris'), 'liten', (b.at(-1).t - b[0].t) * 2000 - 100); this.kamRep(true); }
  repSlut() { this.rep = null; $('#skyltar').innerHTML = ''; document.body.classList.remove('skyltar'); this.U.klar(this.m.resultat()); }
  repris(dt) {
    const R = this.rep, b = R.b, m = this.m; R.t += dt * 0.5; if (R.t >= b.at(-1).t) { this.repSlut(); return; } while (R.i < b.length - 2 && b[R.i + 1].t <= R.t) R.i++;
    const A = b[R.i], B = b[R.i + 1], u = Math.max(0, Math.min(1, (R.t - A.t) / Math.max(1e-3, B.t - A.t))), w = (p, q) => p + (q - p) * u;
    m.folk.forEach((p, i) => { const f = A.f[i], g = B.f[i]; Object.assign(p, { x: w(f[0], g[0]), z: w(f[1], g[1]), r: g[2], vx: g[3], vz: g[4], slag: w(f[5], g[5]), ned: g[6], ute: g[7] }); }); m.malis.forEach((k, i) => { const f = A.k[i], g = B.k[i]; Object.assign(k, { x: w(f[0], g[0]), z: w(f[1], g[1]), r: g[2], fall: w(f[3], g[3]), sida: g[4], hog: g[5] }); });
    const f = A.p, g = B.p; Object.assign(m.puck, { x: w(f[0], g[0]), z: w(f[1], g[1]), h: w(f[2], g[2]), vx: g[3], vz: g[4], agare: A.a < 0 ? null : m.folk[A.a] });
    if (!R.mal && R.t >= this.sista.t) { R.mal = 1; spela('mal', 0.7); V.jubel = 1; publiken(0.8, 'jubel'); } this.ritaFigurer(dt * 0.5); this.kamRep();
  }
  kamRep(direkt) { const q = this.m.puck; kamera(q.x * -0.25, 3.6, -IS.mal - 4.4, q.x * 0.6, 0.7, Math.min(-IS.mal + 9, q.z + 1), { fart: 4, fov: 58, direkt }); }
  tavlan() {
    const m = this.m, s = Math.ceil(m.kvar - 0.01), txt = `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`; if (txt !== this.txt) { this.txt = txt; this.eTid.textContent = txt; this.eTid.classList.toggle('snart', s <= 5 && m.lage === 'spel'); if (s <= 5 && s > 0 && m.lage === 'spel') spela('tick'); }
    const har = this.harPuck(), v = m.lage !== 'spel' ? '' : har ? 'skjut' : m.tackling && (!m.puck.agare || m.puck.agare.l) ? 'tackla' : ''; if (v !== this.hv) { this.hv = v; const k = this.eHugg; k.classList.toggle('dold', !v); if (v) { k.dataset.v = v; k.children[0].innerHTML = ikon(v, 40); k.children[1].textContent = t(v); } }
    this.eHugg.style.setProperty('--ladd', this.laddar ? Math.min(1, 0.35 + this.laddar / 0.55) : 0); this.eHugg.classList.toggle('vilar', v === 'tackla' && m.jag.vila > 0);
  }
  ritaFigurer(dt) {
    const m = this.m, q = m.puck, firar = this.rep ? (this.rep.mal ? 0 : -1) : m.lage === 'mal' ? m.maletAv : m.lage === 'slut' && m.mal[0] !== m.mal[1] ? (m.mal[0] > m.mal[1] ? 0 : 1) : -1;
    m.folk.forEach((p, i) => {
      const f = this.fig[i], v = Math.hypot(p.vx, p.vz); f.visible = p.ute <= 0; f.bar = (f.bar || 0) + ((q.agare === p ? 0.6 : 0) - (f.bar || 0)) * Math.min(1, dt * 9); f.position.x = p.x - f.bar * Math.cos(f.rotation.y); f.position.z = p.z + f.bar * Math.sin(f.rotation.y); f.rotation.order = 'YXZ'; let d = (p.r - f.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; f.rotation.y += d * Math.min(1, dt * 16);
      rorAkare(f, dt, { fart: v, svang: d * 1.6, slag: p.slag > 0 ? p.slag / 0.35 : 0, ned: p.ned > 0.1, jubel: firar === p.l, tid: this.tid + i, dribbla: q.agare === p ? 1 : 0, dans: p.l ? '' : this.U.jubel }); if (v > 6 && Math.abs(d) > 0.35 && Math.random() < dt * 26) stro(p.x, 0.1, p.z, 2, { kraft: 1.4, upp: 2, s: 0.09, vx: p.vx * 0.3, vz: p.vz * 0.3 });
    });
    m.malis.forEach((k, i) => { const f = this.vakt[i], x0 = f.position.x; f.position.set(k.x, 0, k.z); const bas = k.l ? 0 : Math.PI; f.rotation.y = bas + Math.max(-0.6, Math.min(0.6, k.l ? k.r : ((k.r - Math.PI + 9.4248) % 6.2832) - Math.PI)); rorMalvakt(f, dt, { tid: this.tid, fart: (k.x - x0) / Math.max(dt, 0.001) * (k.l ? 1 : -1), fall: k.fall > 0 ? Math.min(1, k.fall * 3) : 0, sida: (k.sida || 0) * (k.l ? 1 : -1) * 1.6, hog: k.hog, jubel: firar === k.l, ledsen: firar >= 0 && firar !== k.l, min: k.l && k.haller > 0 && firar < 0 ? this.U.motMalvakt : '' }); });
    this.puck.position.set(q.x, q.h, q.z); const fart = Math.hypot(q.vx, q.vz); this.spar.forEach((s, i) => { s.visible = !q.agare && fart > 8; if (s.visible) { const u = (i + 1) * 0.028; s.position.set(q.x - q.vx * u, 0.05 + q.h * 0.6, q.z - q.vz * u); } });
    const j = m.jag; this.ring.visible = m.lage === 'spel' || m.lage === 'tekning'; this.ring.position.set(j.x, 0.04, j.z); this.ring.scale.setScalar(1 + Math.sin(this.tid * 6) * 0.05); this.ring.material.color.set(this.harPuck() ? FARG.senap : FARG.gradde);
    const mot = this.harPuck() ? m.bastPass(j, true) : null; this.mal.visible = !!mot; if (mot) { this.mal.position.set(mot.x, 0.05, mot.z); this.mal.rotation.z = this.tid * 2; }
  }
  kameran(dt, direkt) {
    const q = this.m.puck; if (this.in != null) { kamera(1.5, 13, 17, -3.6, 0.6, 2.4, { fart: 3.2, fov: 56, direkt }); skugga(0, 0, 19); return; } if (this.zoom && (this.zoom.t -= dt) > 0) { const p = this.zoom.p; kamera(p.x * 0.85, 8.5, p.z + 11, p.x, 1.2, p.z - 0.5, { fart: 3.4, fov: 44 }); return; } this.zoom = null;
    const lz = Math.max(-13.2, Math.min(11, q.z - 3.6)), x = Math.max(-4.3, Math.min(4.3, q.x * 0.62)); kamera(x * 0.92, 25, lz + 16.6, x, 0, lz, { fart: 3.2, fov: 49, direkt }); skugga(Math.round(x), Math.round(lz), 19);
  }

  // ---------- det som händer på isen ----------
  hander(h) {
    const m = this.m, q = m.puck;
    if (h.typ === 'tekning') this.period(); else if (h.typ === 'slapp') { spela('puck'); if (m.period === 1 && !this.sagt.slapp) { this.sagt.slapp = 1; spela('visselpipa'); } this.U.guide?.('slapp'); }
    else if (h.typ === 'pass') spela('pass', h.p.l ? 0.45 : 0.9); else if (h.typ === 'skott') { spela('skott', h.p.l ? 0.6 : 1); stro(q.x, 0.15, q.z, 8, { kraft: 2.4, upp: 2.6 }); if (!h.p.l) kann('MEDIUM'); }
    else if (h.typ === 'sarg') spela(h.fart > 12 ? 'sarg' : 'sarglatt', Math.min(1, h.fart / 18)); else if (h.typ === 'sno') { spela('sno'); stro(q.x, 0.3, q.z, 14, { kraft: 2.4, upp: 3.4, s: 0.16 }); }
    else if (h.typ === 'stolpe') { spela('stolpe'); skaka(0.35); kann('HEAVY'); this.frys = 0.07; skylt(t('stolpe'), 'liten', 800); V.oj = 1.1; stro(q.x, 0.9, q.z, 12, { farger: ['senap', 'gradde'], kraft: 4 }); }
    else if (h.typ === 'raddning') { spela('raddning'); h.m.hog = h.hog; stro(q.x, 0.6, q.z, 10, { kraft: 3 }); if (!h.m.l && h.sk) { V.jubel = Math.max(V.jubel, 0.45); bubbla(paSkarm(h.m.x, 2.6, h.m.z), t('raddat')); } else if (h.sk) publiken(0.6, 'oj'); }
    else if (h.typ === 'satsar') spela('skar'); else if (h.typ === 'small') { spela('tackling'); skaka(h.p.l ? 0.3 : 0.5); this.frys = 0.09; if (!h.p.l) { kann('HEAVY'); V.jubel = Math.max(V.jubel, 0.4); } stro(h.o.x, 0.7, h.o.z, 18, { kraft: 5, upp: 4, s: 0.16 }); }
    else if (h.typ === 'studs') spela('sarglatt', 0.6); else if (h.typ === 'petad') spela('puck', 0.7); else if (h.typ === 'utvisning') { spela('visselpipa'); skylt(t(h.p.l ? 'overtag' : 'utvisad'), h.p.l ? 'liten' : 'liten rod', 1300); }
    else if (h.typ === 'signal') { spela('lur'); if (h.period < m.perioder) skylt(t('periodSlut', h.period), 'liten', 1100); else skylt(t(this.U.guidad && m.mal[0] <= m.mal[1] ? 'bra' : m.mal[0] > m.mal[1] ? 'vinst' : m.mal[0] < m.mal[1] ? 'slutsignal' : 'lika'), m.mal[0] > m.mal[1] || this.U.guidad ? '' : 'liten', 1400); if (h.period >= m.perioder && (this.U.guidad || m.mal[0] > m.mal[1])) this.fira(); }
    else if (h.typ === 'mal') this.gjordeMal(h);
  }
  fira() { V.jubel = 1.5; if (this.U.fullsatt) vagen(); publiken(1, 'jubel'); konfetti(0, this.m.jag.z - 4, [this.U.troja.farg, this.U.troja.farg2, 'senap']); }
  gjordeMal({ l, p }) {
    $('#mVi').textContent = this.m.mal[0]; $('#mDe').textContent = this.m.mal[1]; tavlan(...this.m.mal); const e = $(l ? '#mDe' : '#mVi'); e.classList.remove('hopp'); void e.offsetWidth; e.classList.add('hopp'); this.slo = 0.3; this.zoom = { p, t: MATCH.malpaus - 0.75 }; this.eHugg.classList.add('dold'); this.hv = '';
    if (l) { spela('ajda'); publiken(0.5, 'oj'); skylt(t('maldem'), 'liten rod', 1300); return; } this.antal = (this.antal || 0) + 1; this.malT = this.m.tid; this.fangar = true; spela('mal'); this.fira(); skaka(0.5); kann('HEAVY'); skylt(t(this.antal === 3 ? 'hattrick' : 'mal'), '', 1700); stro(0, 1, -IS.mal + 0.6, 20, { farger: ['snoe'], kraft: 3 }); this.U.guide?.('mal');
    if (this.antal === 3) stro(this.zoom.p.x, 9, this.zoom.p.z, 60, { farger: ['tegel', 'gran', 'senap', 'himmel'], kraft: 6, upp: 1, s: 0.34, liv: 2.6, bred: 9 });
  }
  bort() { slang(this.g); this.h.innerHTML = ''; V.snomangd = 1; vitna(0); tavlan(0, 0); V.scen.fog.near = 85; V.scen.fog.far = 215; publiken(0); }
}
void dom; void spara; void hamta;
