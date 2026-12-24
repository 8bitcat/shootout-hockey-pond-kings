// Guiden: straffen, första matchen, vimpeln Rinken, bänken och den gratis pucken. Spelaren gör, guiden pekar.
// Steget sparas i S.guide, så att den fortsätter där den var. 99 = klar.
import { G, S, heter } from './spel.js';
import * as B from './balans.js';
import * as Hem from './hem.js';
import { $, oppen, setSparr, stang, skaka, flyg, vanta, tona, lapp, visaRuta, knapp } from './ui.js';
import { ikon } from './ikoner.js';
import { StraffVy } from './straffvy.js';
import { spelaMatch, hem } from './flode.js';
import { spelMark } from './guidemark.js';
import { troja } from './spel.js';
import { t } from './ord.js';
import { mat } from './mobil.js';
import { musik, spela } from './ljud.js';

const KLAR = 99, STEG = { straff: 0, match: 1, vimpel: 2, bygg: 3, hoppa: 4 };
let igang = false, om = false, tid = 0, matt = 0, tips = null, avslutar = false;
G.guidar = () => igang;
const pa = (n) => igang && S().guide === n;
// målet för varje steg som pekar. null = steget spelas på isen
const MAL = { 2: () => (oppen ? null : $('.v-rinken')), 3: () => $('[data-sak="bank"] [data-k="kop:bank"]') || $('[data-ruta="saken"] [data-k="kop:bank"]'), 4: () => $('.filt [data-k="hoppa:bank"]') };
const TEXT = { 2: () => t('g.vimpel', t('flik.rinken')), 3: () => t('g.bygg', t('bygg')), 4: () => t('g.hoppa', t('gratis')) };

function satt(n) { S().guide = n; tid = 0; matt = 0; G.spara(); mat('guide_steg_' + (n > 90 ? 'klar' : n + 1)); }
export async function borja() {
  for (const k of S().sett.isen || []) gjort.add(k);
  if (S().guide >= KLAR) return false; igang = true; if (S().guide === 0 && S().straffmal === 0) { mat('guide_steg_1'); straffen(); return true; } if (S().guide < 2) { satt(1); spelaMatch('guide'); return true; } Hem.hemma(); fortsatt(); return true;
}
function straffen() { G.lage = 'straff'; Hem.lagaRinken(); $('#hem').classList.add('dold'); G.vy = new StraffVy({ serie: [{ jag: true, malvakt: 'nybor', egen: true, styrka: 0.35 }], fler: () => [{ jag: true, malvakt: 'nybor', egen: true, styrka: 0.15 }], avgjord: (vi) => vi.at(-1) === true, troja: troja(), motTroja: { farg: 'gran', farg2: 'gradde', monster: 'rand' }, skyttar: ['nick'], jubel: 'mossa', visaHand: true, klar: async () => { if (om) { avsluta(true); return; } S().straffmal++; G.K.farMynt(20, 'guide'); satt(1); spelaMatch('guide'); } }); musik('straffar'); }
// på isen: korta tips som försvinner när man har gjort saken
const ISEN = [['ak', () => t('g.ak')], ['pass', () => t('g.pass')], ['skott', () => t('g.skott')]]; const gjort = new Set(), gjorde = (k) => { if (gjort.has(k)) return; gjort.add(k); S().sett.isen = [...gjort]; };
function istips(dt) {
  const V = G.vy; if (!V?.m) return; if (V.m.jag && Math.hypot(V.m.spak.x, V.m.spak.z) > 0.3) { matt += dt; if (matt > 1.4) gjorde('ak'); } const har = V.m.puck.agare === V.m.jag, nu = V.m.lage === 'spel' ? ISEN.find(([k]) => !gjort.has(k) && (k === 'ak' || (gjort.has('ak') && har))) : null, k = nu?.[0] || ''; if (tips === k) return; if (tips && !k && gjort.has(tips) === false && V.m.lage !== 'spel') return; tips = k; const e = $('#istips'); e.innerHTML = k ? `${ikon({ ak: 'hand', pass: 'pass', skott: 'skjut' }[k], 34)}<span>${nu[1]()}</span>` : ''; e.classList.toggle('pa', !!k);
}
G.guide = async (h, d) => {
  if (h === 'pass' || h === 'skott') gjorde(h); if (!igang) return; const n = S().guide;
  if (h === 'matchen' && n === 1) { $('#istips').classList.remove('pa'); if (om) { avsluta(true); return; } const fattas = B.pris('bank', 1) - S().mynt; if (fattas > 0) G.K.farMynt(fattas, 'guide'); satt(2); mat('forsta_vinst'); await tona(() => { G.vy?.bort(); G.vy = null; Hem.hall(900); Hem.hemma(); }); flyg({ x: innerWidth / 2, y: innerHeight * 0.5 }, '#kMynt', 'mynt', 9); await vanta(700); fortsatt(); void d; }
  else if (h === 'kopt' && n === 3) satt(4); else if (h === 'hoppat' && n === 4) avsluta();
};
// hoppar över det som redan är gjort
function fortsatt() { if (!igang) return; const n = S().guide; if (G.K.niva('bank') > 0) { avsluta(); return; } if (n >= 2) { if (G.K.byggs('bank')) { if (n !== 4) satt(4); } else { if (n === 4) satt(3); if (S().mynt < B.pris('bank', 1)) G.K.farMynt(B.pris('bank', 1) - S().mynt, 'guide'); } } }
async function avsluta(tyst) {
  if (avslutar) return; avslutar = true; satt(KLAR); igang = false; spelMark(null); document.body.classList.remove('guidad'); $('#istips').classList.remove('pa'); mat('intro_klar'); if (oppen) stang(true);
  if (tyst || om) { om = false; await hem(); } else { await vanta(2700); G.K.farPuckar(5, 'guide'); G.spara(); spela('gava'); Hem.hall(900); flyg({ x: innerWidth / 2, y: innerHeight * 0.45 }, '#kPuck', 'puck', 5); lapp(t('g.klar', heter('fart')), 'bock', 'gron'); Hem.rita(true); } avslutar = false;
}
export async function hoppa() { mat('guide_hoppad', { n: S().guide }); if (!om && !G.K.niva('bank') && S().mynt < B.pris('bank', 1)) G.K.farMynt(B.pris('bank', 1) - S().mynt, 'guide'); om = true; avsluta(true); }
G.guideIgen = async () => { stang(true); if (igang) { G.paus = false; return; } visaRuta('guidestart', 0, { typ: 'ruta', stang: false, rubrik: t('visaGuiden'), kropp: `${G.vy ? `<p class="mitt"><b>${t('g.bryter')}</b></p>` : ''}<p class="mitt">${t('g.igen')}</p><p class="mitt liten">${t('g.igen2')}</p>`, fot: knapp('guidekor', t('visaGuiden'), { ik: 'hjalp', klass: 'gron stor' }) + knapp('vidare', t('intenu'), { klass: 'lugn' }) }); };
export const kor = async () => { stang(true); igang = true; om = true; gjort.clear(); S().sett.isen = []; tips = null; G.spara(); await tona(() => { G.vy?.bort(); G.vy = null; G.paus = false; Hem.bort(); straffen(); }); };

// ---------- varje bild: håller ljuset på målet, och släpper allt om målet saknas ----------
export function bild(dt) {
  if (!(igang && !avslutar)) { if (G.vy?.m && S().matcher < 8) istips(dt); else if (tips) { tips = null; $('#istips').classList.remove('pa'); } } $('#gHoppa').classList.toggle('pa', igang && !avslutar && !(oppen && ['paus', 'sprak', 'guidestart'].includes(oppen.id))); if (!igang || avslutar) { spelMark(null); return; } const n = S().guide; if (n === 1 || (om && G.vy?.m)) istips(dt); if (om || !MAL[n]) { spelMark(null); return; }
  if (n >= 3 && oppen?.id === 'bygget' && n === 3) satt(4); if (n >= 3 && !oppen) { const v = $('.v-rinken'); tid += dt; visa(v, TEXT[2](), dt); return; } visa(MAL[n]?.(), TEXT[n](), dt);
}
function visa(e, text, dt) {
  const r = e?.getBoundingClientRect(), syns = r && r.width >= 40 && r.height >= 40 && r.top >= 0 && r.bottom <= innerHeight + 2; if (e && !syns && r) e.scrollIntoView({ block: 'center' }); if (!syns) { spelMark(null); tid += dt; if (tid > 20) { mat('guide_fast_' + S().guide); tid = 0; fortsatt(); if (oppen && performance.now() - oppen.t > 4000 && !MAL[S().guide]?.()) stang(true); } return; }
  tid += dt; spelMark(e, text, tid > 8); if (tid > 24) { mat('guide_fast_' + S().guide); tid = 9; fortsatt(); }
}
const tillaten = (b) => { if (!igang || avslutar) return true; if (b.closest('#gHoppa') || b.closest('[data-ruta="paus"],[data-ruta="sprak"],[data-ruta="guidestart"]') || ['paus'].includes(b.dataset.k)) return true; if (om || !MAL[S().guide]) return true; const m = !oppen && S().guide >= 3 ? $('.v-rinken') : MAL[S().guide](); if (!m) return true; if (m === b || m.contains(b)) { if (S().guide === 2) satt(3); return true; } skaka(m); return false; };
setSparr(tillaten);
export const nyttSprak = () => { tips = null; };
export const sparradDuk = () => igang && !om && !!MAL[S().guide];
void STEG; void pa;
