// Flödet: från Spela till resultatet och hem igen. Matcher, straffar, dagens målvakt, målvaktsträning, Berta och Vinterfesten.
import { G, S, lagmot, troja, serienamn, heter } from './spel.js';
import * as B from './balans.js';
import * as Hem from './hem.js';
import { V, fyllPublik } from './varld.js';
import { MatchVy } from './matchvy.js';
import { StraffVy } from './straffvy.js';
import { SpolaVy } from './spola.js';
import { avgjord } from './straff.js';
import { visaRuta, stang, gor, knapp, stapel, tona, flyg, rakna, $, vanta, lapp } from './ui.js';
import { ikon, marke } from './ikoner.js';
import { bild, trojtext } from './bilder.js';
import { t, tal } from './ord.js';
import { musik, spela } from './ljud.js';
import { mat } from './mobil.js';
import { nyniva } from './sidor.js';
import * as Vn from './vanner.js';

const K = () => G.K;
// byter från hemmet till en vy på isen
async function till(lage, gorVy, lat) { stang(true); await tona(() => { G.vy?.bort(); Hem.bort(); $('#hem').classList.add('dold'); G.lage = lage; G.paus = false; if (lage !== 'spola') fyllPublik(S().publik, S().trojan.farg); G.vy = gorVy(); musik(lat); }); }
export async function hem(innan) { stang(true); await tona(() => { G.vy?.bort(); G.vy = null; G.paus = false; innan?.(); Hem.hemma(); }); G.hemkommen(); }

// ---------- matchen ----------
let nu = null;
export function spelaMatch(typ = 'serie', van = null) {
  const k = K(), mot = van ? { styrka: k.lagets().fart, folk: [0, 1, 2].map(() => ({ g: '' })), nr: 0, serie: 0, sno: false } : k.motstandare(), L = van ? { ...van.lag, namn: van.namn, motNr: 3 } : lagmot(mot.nr, mot.serie), s = mot.styrka, guidad = typ === 'guide', lika = { fart: 1, skott: 1, pass: 1, kropp: 1, malis: 1 };
  nu = { typ, mot, L, van }; mat('match_start', { plats: typ, n: S().niva }); const vi = van ? { ...k.lagets(), ...lika } : k.lagets(), de = van ? { ...lika } : { fart: s, skott: s, pass: s, kropp: s, malis: s };
  till('match', () => new MatchVy({ vi, de: { ...de, folk: mot.folk }, sarg: k.niva('sarg') > 0, tackling: k.oppet('tackling'), utvisning: k.oppet('utvisning'), sno: mot.sno, lugn: S().matcher < 2, ...(guidad ? { perioder: 1, sek: 45 } : {}), troja: troja(), motTroja: L, motNr: L.motNr, motMalvakt: guidad ? 'nybor' : ['nybor', 'stolpen', 'farfar', 'tvillingen', 'muren', 'katten', 'isbjorn'][(L.motNr || 0) % 7], guidad, lagnamn: () => [t('vartLag'), (L.namn = van ? van.namn : lagmot(mot.nr, mot.serie).namn)], jubel: S().jubel, guide: (h) => G.guide?.(h), klar: (r) => matchKlar(r) }), 'match');
}
function matchKlar(r) {
  if (nu.typ === 'guide' && r.vi <= r.de) r.vi = r.de + (r.vi === r.de ? 1 : 0); if (r.vi !== r.de || nu.typ === 'guide') { resultatet(r); return; }
  const styrka = nu.van ? 1 : nu.mot.styrka / K().tranat('straff'), par = () => [{ jag: true, malvakt: 'nybor', styrka }, { jag: false, malvakt: 'nybor', skick: Math.min(0.85, 0.25 + S().niva * 0.012), fart: 0.92 }];
  till('straff', () => new StraffVy({ serie: [...par(), ...par(), ...par()], fler: par, avgjord, rubrik: () => t('straffar'), namn: () => [t('vartLag'), nu.van ? nu.van.namn : lagmot(nu.mot.nr, nu.mot.serie).namn], troja: troja(), motTroja: nu.L, motNr: nu.L.motNr, skyttar: S().femman, jubel: S().jubel, klar: (q) => { if (q.mal > q.slappta) r.vi++; else r.de++; resultatet({ ...r, straffar: 1, straffmal: q.mal, raddat: r.raddat + q.raddade }); } }), 'straffar');
}
function resultatet(m) {
  const s = S(), v = m.vi > m.de, fore = { niva: s.niva, poang: s.poang, publik: s.publik }, vantjock = nu.van; if (nu.typ === 'guide') { K().hemkomst(m); G.spara(); G.guide('matchen', m); return; }
  const r = vantjock ? { mynt: K().farMynt(K().vinst * (v ? 0.5 : 0.25), 'van'), p: 0, publik: 0 } : K().hemkomst(m), fest = nu.typ === 'fest' ? K().festMatch(v) : null; G.spara(); mat('match_klar', { plats: v ? 'vinst' : 'forlust', n: s.niva }); if (v && s.vinster === 1) mat('forsta_vinst'); if (K().oppet('pokal')) G.beratta();
  const n = K().nasta(), nasta = K().tillSerie(), rk = Math.min(1, fore.poang / B.poangVid(fore.niva)), tipset = v ? '' : t('tips.' + (m.raddat < 3 && s.niva >= B.TRANING.malis.r ? 'forsvar' : m.pass < 6 ? 'pass' : 'traning')); G.sistaVinst = v && 'match'; G.pluppar = r.nya || [];
  visaRuta('resultat', 0, { typ: 'ruta', stang: false, klass: 'resultat ' + (v ? 'vann' : 'forlorade'), ljud: v ? 'niva' : 'stang', rubrik: t(v ? 'vinst' : 'forlust'), kropp: `<div class="stallning">${marke(s.trojan.marke, s.trojan.farg, s.trojan.farg2, 62)}<b>${m.vi}<i>–</i>${m.de}</b>${marke(nu.L.marke, nu.L.farg, nu.L.farg2, 62)}</div>${m.straffar ? `<p class="mitt liten">${t('efterStraffar')}</p>` : ''}
    <div class="lon"><span>${ikon('mynt', 34)}<b id="rLon">0</b></span>${r.publik >= 1 ? `<span>${ikon('publik', 30)}<b>+${tal(r.publik)}</b></span>` : ''}${r.puck || fest ? `<span>${ikon('puck', 30)}<b>+${(r.puck || 0) + (fest?.puckar || 0)}</b></span>` : ''}</div>${r.dubbelt ? `<p class="mitt liten">${t('dubbelt')}</p>` : ''}${fest ? `<p class="mitt"><b>${t('festKlar', fest.mynt)}</b></p>` : ''}
    ${vantjock ? '' : `<div class="framat"><small>${t('klubbniva', s.niva)}${nasta ? ` · ${t('tillSerien', nasta.kvar, serienamn(K().serie + 1))}` : ''}</small><div class="stapel" id="rNiva"><u style="width:${rk * 100}%"></u><span>${s.niva >= B.SISTA ? t('toppen') : `${s.poang}/${B.poangVid(s.niva)}`}</span></div></div>`}${tipset ? `<p class="ingress">${ikon('info', 20)} ${tipset}</p>` : ''}${n ? `<button class="nasta" data-k="hemtill:${n.k}">${ikon(Hem.ikonFor(n.k), 26)}<span><small>${n.l === 'kop' ? t('rackerTill') : t('nasta')}</small><b>${heter(n.k)}</b></span>${stapel(Math.min(1, s.mynt / n.p), `${tal(Math.min(s.mynt, n.p))}/${tal(n.p)}`)}</button>` : ''}`, fot: (vantjock ? '' : knapp('igen', r.nya?.length ? t('fortsatt') : v ? t('nastaMatch') : t('forsokIgen'), { ik: 'spela', klass: 'gron stor' })) + knapp('hem', t('tillRinken'), { ik: 'rinken', klass: vantjock ? 'gron stor' : '' }) });
  setTimeout(() => { rakna($('#rLon'), 0, r.mynt, 800, '+'); spela('mynt'); const u = $('#rNiva u'); if (u) u.style.width = (r.nya?.length ? 100 : s.poang / B.poangVid(s.niva) * 100) + '%'; }, 350);
}

// ---------- straffar för sig själv ----------
function straffa(typ, uppl, lat = 'straffar') { mat(typ + '_start'); return till('straff', () => new StraffVy({ troja: troja(), motTroja: lagmot(S().matcher % 7, K().serie), skyttar: S().femman, jubel: S().jubel, ...uppl }), lat); }
export const dagensPoang = (n, tranat) => Math.min(1000, Math.round(n)) + 0 * tranat;
function dagens() {
  const g = K().dagensMalvakt(), D = S().dagens, spelat = K().dagensKlar(); if (!K().oppet('dagens')) return;
  visaRuta('dagens', 0, { typ: 'ruta', rubrik: t('kant.dagens'), kropp: `<div class="stor">${bild(`vakt.${g}.`, 'hel')}</div><p class="mitt"><b class="stort">${t('vakt.' + g)}</b><br>${t('vaktD.' + g)}</p>${spelat ? `<p class="mitt">${t('dagensDitt', D.mal, D.poang)}</p>` : `<p class="ger">${ikon('mynt', 22)} ${t('dagensLon', Math.round(K().vinst * (B.DAGENSLON.bas + 5 * B.DAGENSLON.mal)))} · ${ikon('puck', 20)} ${B.PUCKAR.dagens}</p>`}<p class="mitt liten">${t('dagensInfo')}</p>`, fot: knapp('dagensGo', t(spelat ? 'forsokIgen' : 'skjutStraffar'), { ik: 'straff', klass: 'gron stor' }) + (K().oppet('vanner') ? knapp('vanner', t('jamfor'), { ik: 'vanner', klass: 'lugn' }) : '') });
}
function dagensGo() {
  const g = K().dagensMalvakt(); straffa('dagens', { serie: Array.from({ length: B.STRAFF.antal }, () => ({ jag: true, malvakt: g, egen: true, styrka: 1 })), poang: true, rubrik: () => t('vakt.' + g), klar: (q) => { const D = S().dagens, fore = K().dagensKlar() ? D.poang : 0, p = Math.max(fore, q.poang), r = K().dagensStraffar(p > fore ? q.mal : D.mal, p); G.spara(); mat('dagens_klar', { n: q.mal }); G.beratta(); slut('dagens', { rubrik: t(q.mal >= 4 ? 'lysande' : q.mal >= 2 ? 'bra' : 'nastaGang'), stort: `${q.mal}/${q.vi.length}`, under: t('poangLang', q.poang), r, glad: q.mal >= 3, igen: 'dagensGo', rad: S().bastDagens && p > S().bastDagens ? t('rekord') : '' }); S().bastDagens = Math.max(S().bastDagens || 0, p); } });
}
// en gemensam ruta efter allt som inte är en match
function slut(id, { rubrik, stort, under = '', r = null, igen = '', rad = '', glad = true }) {
  G.sistaVinst = glad && 'annat'; if (r && (r.mynt || r.puckar)) Hem.hall(6000); visaRuta('slut', 0, { typ: 'ruta', stang: false, klass: 'resultat ' + (glad ? 'vann' : ''), rubrik, ljud: glad ? 'niva' : 'oppna', kropp: `<p class="mitt jatte">${stort}</p>${under ? `<p class="mitt stort">${under}</p>` : ''}${rad ? `<p class="mitt"><b>${rad}</b></p>` : ''}${r ? `<div class="lon">${r.mynt ? `<span>${ikon('mynt', 34)}<b id="rLon">0</b></span>` : ''}${r.puckar ? `<span>${ikon('puck', 30)}<b>+${r.puckar}</b></span>` : ''}</div>` : ''}`, fot: knapp('hem', t(r ? 'hamta' : 'tillRinken'), { ik: r ? 'mynt' : 'rinken', klass: 'gron stor' }) + (igen ? knapp(igen, t('forsokIgen'), { klass: 'lugn' }) : '') }); if (r?.mynt) setTimeout(() => rakna($('#rLon'), 0, r.mynt, 700, '+'), 300); flygHem = r; void id;
}
let flygHem = null;
function sjalvmal() { if (!K().oppet('sjalvmal')) return; const klar = K().sjalvmalKlar(); straffa('sjalvmal', { serie: Array.from({ length: B.SJALVMAL.skott }, (_, i) => ({ jag: false, malvakt: 'nybor', skick: 0.25 + i * 0.07, fart: 0.85 + i * 0.035 })), rubrik: () => t('kant.sjalvmal'), raddar: true, klar: (q) => { const m = K().sjalvmal(q.raddade); G.spara(); mat('sjalvmal_klar', { n: q.raddade }); slut('sjalvmal', { rubrik: t(q.raddade >= 5 ? 'lysande' : q.raddade >= 2 ? 'bra' : 'nastaGang'), stort: `${q.raddade}/${q.de.length}`, under: t('st.raddat'), r: m ? { mynt: m } : null, glad: q.raddade >= 5, igen: 'sjalvmal' }); } }); void klar; }
function spola() { if (!K().spolaKlar()) return; mat('spola_start'); till('spola', () => new SpolaVy({ klar: (del) => { const m = K().spolat(del); G.spara(); mat('spola_klar', { n: Math.round(del * 100) }); slut('spola', { rubrik: t(del > 0.85 ? 'lysande' : del > 0.5 ? 'bra' : 'nastaGang'), stort: Math.round(del * 100) + ' %', under: t('spolatKlart'), glad: del > 0.7, r: { mynt: m } }); } }), 'hem'); }
function festen() { const F = K().festen(); if (!K().festKlar()) return; visaRuta('festen', 0, { typ: 'ruta', rubrik: t('kant.festen'), kropp: `<div class="stor">${ikon('eld', 110)}</div><p class="mitt">${t('festInfo', B.FEST.matcher)}</p><div class="straffrad inne">${[0, 1, 2].map((i) => `<i class="${i < F.n ? 'ja' : ''}">${i < F.n ? ikon('bock', 18) : ''}</i>`).join('')}</div>`, fot: knapp('spela', t('spelaMatch'), { ik: 'spela', klass: 'gron stor' }) }); }

// ---------- vännerna på isen ----------
export const vanmatch = (van) => spelaMatch('van', van);
// duellen: först räddar man vännens tre straffar (om de finns) och sedan ritar man sina egna
export function duell({ namn, lag, deras, mina, klar }) {
  const serie = [...(deras || []).map((v) => ({ jag: false, malvakt: 'nybor', vag: { p: v.p, x: v.x, y: v.y } })), ...Array.from({ length: mina ? 3 : 0 }, () => ({ jag: true, malvakt: 'nybor', styrka: 1 }))];
  straffa('duell', { serie, rubrik: () => t('duell'), namn: () => [t('vartLag'), namn], motTroja: lag, dolj: true, klar: (q) => klar(q) });
}
export const duellSlut = (o) => slut('duell', o);

// ---------- hem igen ----------
G.hemkommen = () => {
  const r = flygHem; flygHem = null; if (r) { Hem.hall(900); if (r.mynt) flyg({ x: innerWidth / 2, y: innerHeight * 0.55 }, '#kMynt', 'mynt', 9); if (r.puckar) flyg({ x: innerWidth / 2, y: innerHeight * 0.55 }, '#kPuck', 'puck', 4); }
  const p = G.pluppar || []; G.pluppar = []; if (p.length) visaRuta('niva', 1, () => nyniva(p)); for (const k of G.nyheter.splice(0, 1)) setTimeout(() => G.lage === 'hem' && Hem.fardigt(k), 500); G.efterHem?.(G.sistaVinst); G.sistaVinst = null;
};
G.lamna = async () => { mat('lamnade', { plats: G.lage }); G.pluppar = []; await hem(); };
gor({ spela: () => spelaMatch(K().festKlar() ? 'fest' : 'serie'), igen: async () => { const p = G.pluppar || []; if (p.length) { Hem.hall(300); await hem(); return; } spelaMatch(K().festKlar() ? 'fest' : 'serie'); }, hem: () => { if (G.guidar()) return; if (oppenMynt()) Hem.hall(1200); hem(() => {}); }, hemtill: async (k) => { await hem(); await vanta(150); if (!G.pluppar?.length) document.dispatchEvent(new CustomEvent('saken', { detail: k })); }, dagens, dagensGo, sjalvmal, spola, festen });
const oppenMynt = () => { const e = $('#rLon'); if (!e || flygHem) return false; flygHem = { mynt: 1 }; return true; };
void V; void vanta; void lapp; void trojtext; void Vn;
