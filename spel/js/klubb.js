// Klubben: mynt, supportrar, poäng, byggen, laget och det som händer varje dag. Ingen skärm och inget ljud här,
// så balansagenten kan köra allt i Node. sag(händelse, data) berättar för resten av spelet vad som hände.
import * as B from './balans.js';

export const dagNr = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const veckoNr = (t = Date.now()) => Math.floor((dagNr(t) + 3) / 7);
// samma tal för alla spelare samma dag
export const froslump = (n) => { let s = (n * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const manadNr = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth(); };

const TOM = () => ({
  v: 1, mynt: B.BORJA.mynt, puckar: B.BORJA.puckar, publik: B.PUBLIK, niva: 1, poang: 0, har: { ...B.BORJAR }, bygger: [], hoppat: 0,
  matcher: 0, vinster: 0, mal: 0, straffmal: 0, raddat: 0, pass: 0, senast: Date.now(), trojan: { farg: 'tegel', farg2: 'snoe', monster: 'slat', marke: 'tuss' }, jubel: 'mossa',
  ager: ['tuss', 'slat', 'mossa'], femman: ['hugge', 'nick', 'dolly'], uppst: 'jamn', gava: { dag: 0, nr: 0, svit: 0 }, dagens: { dag: 0, poang: 0, mal: 0 }, uppdrag: { dag: 0, l: [] },
  spolat: 0, sjalvmal: 0, fest: { v: 0, n: 0, vunna: 0 }, pokal: { v: 0, mal: 0, tagen: 0 }, fullsatt: 0, forsta: 0, tabell: null, meny: 'choklad', kop: {}, kvitton: [], guide: 0, sett: {}, sista: 0,
  sasong: 0, sp: 0, fp: 0, pokaler: [], rink: 'damm', gast: { m: 0, slagen: 0 }, bana: { v: 0, poang: 0 },
});

export class Klubb {
  constructor(sparat, sag = () => {}) {
    const t = TOM(); this.sag = sag; this.S = sparat && sparat.v ? { ...t, ...sparat } : t;
    for (const k of ['trojan', 'gava', 'dagens', 'uppdrag', 'fest', 'pokal', 'sett', 'kop', 'gast', 'bana']) this.S[k] = { ...t[k], ...this.S[k] };
    for (const k in B.BORJAR) this.S.har[k] = Math.max(this.S.har[k] || 0, 1);
    if (!this.S.tabell) this.nyTabell();
  }
  spara() { this.S.senast = Date.now(); return this.S; }

  // ---------- pengar in ----------
  farMynt(n, vad) { n = Math.max(0, Math.round(n)); this.S.mynt += n; if (n) this.sag('mynt', { n, vad }); return n; }
  farPuckar(n, vad) { this.S.puckar += n; if (n) this.sag('puckar', { n, vad }); return n; }
  get vinst() { return this.S.publik; }                                 // mynt för en vanlig vinst
  oppet(k) { return this.S.niva >= B.OPPNAR[k]; }
  get serie() { let i = 0; B.SERIER.forEach((s, j) => { if (this.S.niva >= s.n) i = j; }); return i; }
  // hur långt det är till nästa serie, i poäng
  tillSerie() { const m = B.SERIER[this.serie + 1]; if (!m) return null; let kvar = -this.S.poang, helt = 0; for (let n = B.SERIER[this.serie].n; n < m.n; n++) { helt += B.poangVid(n); if (n >= this.S.niva) kvar += B.poangVid(n); } return { kvar, helt, k: m.k }; }

  // ---------- hyllan ----------
  niva(k) { return this.S.har[k] || 0; }
  // allt som finns att köpa: fjällsjöns hus kommer med efter första säsongen
  get hyllan() { return this.S.sasong ? [...Object.keys(B.ALLT), ...Object.keys(B.FJALL)] : Object.keys(B.ALLT); }
  get fjallsteg() { return this.S.sasong ? Math.floor(this.S.fp / B.SASONG.steg) : -1; }
  steget(k) { return B.FJALL[k] ? this.fjallsteg : this.S.niva; }        // det som öppnar saken: säsongens steg eller klubbnivån
  synlig(k) { const n = this.niva(k) + 1; return n <= B.TOPP[k] && B.kravs(k, n) <= this.S.niva + 2; }
  byggs(k) { return this.S.bygger.find((b) => b.k === k); }
  get platser() { return 1 + (this.S.kop.crew ? 1 : 0); }
  // kop = går att köpa nu · dyrt · last (nivån) · upptaget (bygglaget) · bygger · klart
  lage(k) { const n = this.niva(k) + 1; if (this.byggs(k)) return 'bygger'; if (n > B.TOPP[k]) return 'klart'; if (B.kravs(k, n) > this.steget(k)) return 'last'; if (this.S.mynt < B.pris(k, n)) return 'dyrt'; return B.byggtid(k, n) && this.S.bygger.length >= this.platser ? 'upptaget' : 'kop'; }
  kopa(k) {
    if (this.lage(k) !== 'kop') return null; const n = this.niva(k) + 1, p = B.pris(k, n), tid = B.byggtid(k, n); this.S.mynt -= p; this.S.sista = Date.now();
    if (tid) this.S.bygger.push({ k, n, start: Date.now(), slut: Date.now() + tid * 1000 }); else this.fardigt(k, n);
    this.sag('kopt', { k, n, p, tid }); return { k, n, p, tid };
  }
  fardigt(k, n) { this.S.har[k] = n; if (k === 'garage' && n === 1 && !this.S.kop.berta && !this.S.lan) this.S.lan = 1; const f = B.publikAv(k, n); this.S.publik += f; this.sag('klart', { k, n, publik: f }); }
  hoppPris(b) { return this.S.hoppat ? B.hoppPris((b.slut - Date.now()) / 1000) : 0; }
  hoppa(b) { const p = this.hoppPris(b); if (this.S.puckar < p) return false; this.S.puckar -= p; this.S.hoppat++; b.slut = Date.now(); this.steg(); return true; }
  steg() { const nu = Date.now(); for (const b of [...this.S.bygger]) if (b.slut <= nu) { this.S.bygger.splice(this.S.bygger.indexOf(b), 1); this.fardigt(b.k, b.n); } }
  // det som är närmast att få råd med, för «Nästa»-raden
  nasta() { const l = this.hyllan.filter((k) => ['kop', 'dyrt', 'upptaget'].includes(this.lage(k))).map((k) => ({ k, n: this.niva(k) + 1, p: B.pris(k, this.niva(k) + 1), l: this.lage(k) })).sort((a, b) => a.p - b.p); return l.find((x) => x.l === 'dyrt') && !l.some((x) => x.l === 'kop') ? l.find((x) => x.l === 'dyrt') : l.find((x) => x.l === 'kop') || l[0] || null; }

  // ---------- matchen ----------
  tranat(k) { return 1 + B.TRANAT[k] * ((this.S.har[k] || 1) - 1) * 2.4; }
  lagets() { const s = (k) => 0.82 * this.tranat(k); return { fart: s('fart'), skott: s('skott'), pass: s('pass'), kropp: s('kropp'), malis: s('malis'), folk: this.S.femman.map((k) => ({ k, g: B.START[k] || B.SPELARE[k]?.g })), uppst: this.oppet('uppstall') ? this.S.uppst : 'jamn' }; }
  motstandare(i = this.S.matcher) {
    const r = froslump(i * 31 + 7), latt = B.LATT[this.S.matcher] ?? 1, s = B.styrkaMot(this.S.niva) * latt * (1 + Math.min(B.SASONG.tak, B.SASONG.starkare * this.S.sasong)) * (0.94 + r() * 0.12);
    return { nr: Math.floor(r() * 7), serie: this.serie, styrka: s, folk: [0, 1, 2].map(() => ({ g: B.EGENSKAPER[Math.floor(r() * 8)] })), sno: this.oppet('snofall') && r() < 0.35 };
  }
  // resultat: {vi, de, straffar, pass, raddat, tackling, straffmal}
  hemkomst(m) {
    const S = this.S, n0 = S.niva, v = m.vi > m.de, p = B.POANG[m.straffar ? (v ? 'straffvinst' : 'straffforlust') : v ? 'vinst' : 'forlust'], dubbelt = v && S.fullsatt;
    let mynt = S.publik * ((v ? B.BETALT.vinst : B.BETALT.forlust) + Math.min(B.BETALT.maxmal, m.vi) * B.BETALT.mal) * (this.gladje ? 1.05 : 1); if (dubbelt) { mynt *= B.FULLSATT.ganger; S.fullsatt = 0; }
    S.matcher++; if (v) S.vinster++; S.mal += m.vi; S.raddat += m.raddat || 0; S.pass += m.pass || 0; mynt = this.farMynt(mynt, 'match'); const f0 = S.publik; S.publik += B.publikAvMatch(Math.min(n0, B.SISTA), p) * (n0 >= B.SISTA ? 0.15 : 1);
    let puck = 0; if (v && S.forsta !== dagNr()) { S.forsta = dagNr(); puck = this.farPuckar(B.PUCKAR.forstaVinst, 'forsta'); }
    this.rakna({ mal: m.vi, pass: m.pass, raddning: m.raddat, vinst: v ? 1 : 0, tackling: m.tackling, straff: m.straffmal, nolla: v && !m.de ? 1 : 0 }); this.tillPokalen(m.vi);
    this.tabellen(p); const dag = this.dubbelKvar() > 0; S.dagm = { dag: dagNr(), n: (S.dagm?.dag === dagNr() ? S.dagm.n : 0) + 1 }; const nya = this.farPoang(p * (dag ? 2 : 1)); return { v, p, mynt, puck, publik: S.publik - f0, dubbelt, nya, dag };
  }
  // dagens två första matcher ger dubbla poäng, så att den som spelar lite också kommer framåt
  dubbelKvar() { return Math.max(0, B.DAGENS_DUBBEL - (this.S.dagm?.dag === dagNr() ? this.S.dagm.n : 0)); }
  get gladje() { return this.S.femman.some((k) => B.SPELARE[k]?.g === 'gladje'); }
  farPoang(p) {
    const S = this.S, nya = []; if (S.niva >= B.SISTA) { S.sp += p; if (S.sasong) S.fp += p; } S.poang += p;
    while (S.niva < B.SISTA && S.poang >= B.poangVid(S.niva)) { S.poang -= B.poangVid(S.niva); const s0 = this.serie; S.niva++; const ny = this.serie > s0; this.farPuckar(B.PUCKAR.niva + (ny ? B.PUCKAR.serie : 0), 'niva'); if (ny) this.nyTabell(); nya.push(S.niva); this.sag('niva', { n: S.niva, serie: ny ? this.serie : -1 }); }
    return nya;
  }
  // ---------- säsongen ----------
  get sasongMal() { return this.S.sasong ? B.SASONG.poang : B.SASONG.forsta; }
  sasongKlar() { return this.S.niva >= B.SISTA && this.S.sp >= this.sasongMal; }
  // pokalen i skåpet, puckarna, tröjan som bara går att vinna, och en ny tabell
  nySasong() {
    const S = this.S; if (!this.sasongKlar()) return null; const T = S.trojan, m = B.SASONGMONSTER[S.sasong]; S.pokaler.push({ n: S.sasong + 1, farg: T.farg, farg2: T.farg2, marke: T.marke }); S.sasong++; S.sp = 0; this.nyTabell(); if (m && !S.ager.includes(m)) S.ager.push(m);
    this.farPuckar(B.SASONG.puckar, 'sasong'); this.sag('sasong', { n: S.sasong }); return { n: S.sasong, monster: m, puckar: B.SASONG.puckar };
  }
  // ---------- månadens gästlag och veckans straffbana ----------
  gasten() { const m = manadNr(); if (this.S.gast.m !== m) this.S.gast = { m, slagen: 0 }; return B.GASTMANAD[m % 12]; }
  gastKvar() { return this.oppet('gast') && (this.gasten(), !this.S.gast.slagen); }
  gastSlagen() { const k = this.gasten(); if (this.S.gast.slagen) return null; this.S.gast.slagen = 1; if (!this.S.ager.includes(k)) this.S.ager.push(k); return { marke: k, puckar: this.farPuckar(B.GASTPUCKAR, 'gast') }; }
  banan(v = veckoNr()) { return B.BANOR[v % 3]; }
  banaKlar() { return this.S.bana.v === veckoNr(); }
  banat(poang, mal) { const f = this.banaKlar(); this.S.bana = { v: veckoNr(), poang: f ? Math.max(this.S.bana.poang, poang) : poang }; this.rakna({ straff: mal }); return f ? null : { mynt: this.farMynt(this.vinst * B.BANA.lon, 'bana'), puckar: this.farPuckar(B.BANA.puckar, 'bana') }; }
  // tabellen: sju andra lag spelar samtidigt som vi
  nyTabell() { this.S.tabell = { jag: 0, de: [0, 0, 0, 0, 0, 0, 0], n: 0 }; }
  tabellen(p) { const T = this.S.tabell; T.jag += p; T.n++; T.de = T.de.map((x, i) => x + (Math.random() < 0.66 - i * 0.07 ? 3 : Math.random() < 0.4 ? 1 : 0)); }

  // ---------- borta ----------
  takt(d) { return this.S.publik * (B.BORTA.stuga * this.niva('stuga') + B.BORTA.kiosk * this.niva('kiosk')) * (this.S.kop.berta ? B.KOPEN.berta.byggnader : 1) * (this.oppet('meny') && this.niva('kiosk') && this.S.meny === this.onskan(d) ? 1 + B.BORTA.menybonus : 1); }   // mynt i timmen
  // det byn är sugen på i dag
  onskan(d = dagNr()) { return ['choklad', 'bulle', 'korv', 'vaffla'][(d * 7 + Math.floor(d / 4)) % 4]; }
  bortaMynt(nu = Date.now()) { return Math.round(this.takt(dagNr(this.S.senast)) * Math.min(B.BORTA.tak, Math.max(0, (nu - this.S.senast) / 36e5))); }
  // Berta på prov: första gången man är borta efter att garaget är byggt ger hon 25 % mer
  borta() { let n = this.bortaMynt(); if (this.S.lan === 1 && !this.S.kop.berta && Date.now() - this.S.senast > 36e5) { this.S.lan = 2; this.S.lanMynt = Math.round(n * (B.KOPEN.berta.byggnader - 1)); n += this.S.lanMynt; } this.S.senast = Date.now(); this.steg(); return n ? this.farMynt(n, 'borta') : 0; }

  // ---------- varje dag ----------
  gavaKlar() { return this.S.gava.dag !== dagNr(); }
  taGava() {
    if (!this.gavaKlar()) return null; const G = this.S.gava, d = dagNr(); G.svit++; const g = B.GAVOR[G.nr % 7]; G.dag = d; G.nr++;
    const bonus = 1 + Math.min(B.SVIT.max, B.SVIT.per * (G.svit - 1)); return { mynt: g.m ? this.farMynt(g.m * this.vinst * bonus, 'gava') : 0, puckar: g.p ? this.farPuckar(g.p, 'gava') : 0, svit: G.svit, nr: G.nr };
  }
  dagensUppdrag() {
    const U = this.S.uppdrag, d = dagNr(); if (U.dag !== d) { const r = froslump(d * 13 + 5), ok = Object.keys(B.UPPDRAG).filter((k) => (k !== 'tackling' || this.oppet('tackling')) && (k !== 'straff' || this.oppet('dagens'))); U.dag = d; U.l = []; while (U.l.length < 3) { const k = ok.splice(Math.floor(r() * ok.length), 1)[0]; U.l.push({ k, n: 0, tagen: 0 }); } }
    return U.l.map((u) => ({ ...u, mal: B.UPPDRAG[u.k], klar: u.n >= B.UPPDRAG[u.k] }));
  }
  rakna(o) { if (!this.oppet('uppdrag')) return; this.dagensUppdrag(); for (const u of this.S.uppdrag.l) if (o[u.k]) { const f = u.n; u.n = Math.min(B.UPPDRAG[u.k], u.n + o[u.k]); if (f < B.UPPDRAG[u.k] && u.n >= B.UPPDRAG[u.k]) this.sag('uppdrag', { k: u.k }); } }
  taUppdrag(i) { const u = this.S.uppdrag.l[i]; if (!this.oppet('uppdrag') || !u || u.tagen || u.n < B.UPPDRAG[u.k]) return null; u.tagen = 1; const alla = this.S.uppdrag.l.every((x) => x.tagen); return { mynt: this.farMynt(this.vinst * B.UPPDRAGSLON, 'uppdrag'), puckar: this.farPuckar(B.PUCKAR.uppdrag + (alla ? B.PUCKAR.trean : 0), 'uppdrag') }; }
  dagensMalvakt(d = dagNr()) { return B.DAGENS_MALVAKT[(d * 5 + Math.floor(d / 6)) % 6]; }
  dagensKlar() { return this.S.dagens.dag === dagNr(); }
  dagensStraffar(mal, poang) { const D = this.S.dagens, forst = D.dag !== dagNr(); this.S.dagens = { dag: dagNr(), mal, poang }; this.S.straffmal += mal; this.rakna({ straff: mal }); this.tillPokalen(mal); return forst ? { mynt: this.farMynt(this.vinst * (B.DAGENSLON.bas + mal * B.DAGENSLON.mal), 'dagens'), puckar: this.farPuckar(B.PUCKAR.dagens, 'dagens') } : null; }
  spolaKlar() { return this.oppet('spola') && this.niva('garage') > 0 && this.S.spolat !== dagNr(); }
  spolat(del) { if (!this.spolaKlar()) return 0; this.S.spolat = dagNr(); return this.farMynt(this.vinst * B.SPOLA.lon * del, 'spola'); }
  sjalvmalKlar() { return this.oppet('sjalvmal') && this.S.sjalvmal !== dagNr(); }
  sjalvmal(n) { this.rakna({ raddning: n }); if (!this.sjalvmalKlar()) return 0; this.S.sjalvmal = dagNr(); return this.farMynt(this.vinst * B.SJALVMAL.lon * n, 'sjalvmal'); }
  festen() { const F = this.S.fest; if (F.v !== veckoNr()) this.S.fest = { v: veckoNr(), n: 0, vunna: 0 }; return this.S.fest; }
  festKlar() { return this.oppet('fest') && this.festen().n < B.FEST.matcher; }
  festMatch(v) { const F = this.festen(); F.n++; if (v) F.vunna++; if (F.n < B.FEST.matcher) return null; return { mynt: this.farMynt(this.vinst * B.FEST.lon * (0.4 + 0.2 * F.vunna), 'fest'), puckar: this.farPuckar(Math.round(B.FEST.puckar * (0.5 + F.vunna / 6)), 'fest') }; }
  pokalen() { if (this.S.pokal.v !== veckoNr()) this.S.pokal = { v: veckoNr(), mal: 0, tagen: 0 }; return this.S.pokal; }
  tillPokalen(n) { if (this.oppet('pokal')) this.pokalen().mal += n; }
  taPokal(totalt) { const P = this.pokalen(); if (P.tagen || totalt < B.POKAL.mal) return 0; P.tagen = 1; return this.farPuckar(B.POKAL.puckar, 'pokal'); }

  // ---------- puckarna och utseendet ----------
  fyllLaktaren() { if (this.S.fullsatt || this.S.puckar < B.FULLSATT.pris) return false; this.S.puckar -= B.FULLSATT.pris; this.S.fullsatt = 1; return true; }
  kopUtseende(k) { const p = B.MARKEN[k] ?? B.MONSTER[k] ?? B.JUBEL[k]; if (p == null || this.S.ager.includes(k) || this.S.puckar < p) return false; this.S.puckar -= p; this.S.ager.push(k); return true; }
  agerUts(k) { return this.S.ager.includes(k) || (!!this.S.kop.tryck && (k in B.MARKEN || k in B.JUBEL || B.KOPMONSTER.includes(k) || B.MONSTER[k] != null)); }
  valjSpelare(plats, k) { const F = this.S.femman, i = F.indexOf(k); if (!(k in B.START) && !this.niva(k)) return false; if (i >= 0) F[i] = F[plats]; F[plats] = k; return true; }

  // ---------- köpen. Allt sparas av den som ropar, i samma stund ----------
  levererat(sku) {
    const K = B.KOPEN[sku], S = this.S; if (!K) return; for (const k of [sku, ...(K.ger || [])]) if (!K.puckar || K.ger || K.monster) S.kop[k] = 1;
    if (K.puckar) this.farPuckar(K.puckar, 'kop'); if (K.mynt) this.farMynt(Math.max(K.mynt, this.vinst * 3), 'kop'); if (K.monster && !S.ager.includes(K.monster)) S.ager.push(K.monster); this.sag('levererat', { sku });
  }
  agerKop(sku) { return !!this.S.kop[sku]; }
}
