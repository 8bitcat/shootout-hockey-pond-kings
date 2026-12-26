// Här börjar Pond Kings: orden, sparfilen, isen, fingrarna och takten som driver allt.
import { G, S, heter } from './spel.js';
import { hamtaOrd, t, SPR, tal } from './ord.js';
import { ADRESS, hamta, spara, mat, mat8, tillagg, setVibb } from './mobil.js';
import { VERSION, STATS_APP } from './config.js';
import { Klubb, dagNr } from './klubb.js';
import * as B from './balans.js';
import * as Varld from './varld.js';
import * as Hem from './hem.js';
import { $, visaRuta, stang, oppen, gor, knapp, lapp, kon, narLedigt, tomKon } from './ui.js';
import { ikon } from './ikoner.js';
import { ta as taBild, bild } from './bilder.js';
import * as Sidor from './sidor.js';
import * as Flode from './flode.js';
import * as Butik from './butik.js';
import * as Vansida from './vansida.js';
import * as Guide from './guide.js';
import * as N from './notiser.js';
import * as Ljud from './ljud.js';
import { gladStund, hallUppdaterad } from './smatt.js';

await Promise.all([hamtaOrd(), ...['32px Rubrik', '500 16px Brod', '700 16px Brod'].map((f) => document.fonts.load(f, 'Aåżğ'))]);

// ---------- klubben och sparfilen ----------
G.K = new Klubb(hamta('klubben'), (h, d) => {
  if (h === 'niva') { window.balans8?.niva(d.n); mat('niva', { n: d.n }); if (d.n === 5) mat('niva5'); } if (h === 'klart') G.klart(d.k, d.n); if (h === 'uppdrag') lapp(t('uppdragKlart'), 'uppdrag', 'gron');
});
G.spara = () => spara('klubben', G.K.spara()); const s = S(); s.antal = (s.antal || 0) + 1; if (s.sett.dag !== dagNr()) { s.sett.dag = dagNr(); s.sett.dagar = (s.sett.dagar || 0) + 1; }
setVibb(Ljud.reglage.vibb); document.body.classList.toggle('lugn', Ljud.reglage.lugn); Varld.V.lugn = Ljud.reglage.lugn; Varld.starta($('#duk'));

// ---------- fingrarna på isen ----------
const duk = $('#duk'); let ned = null;
duk.addEventListener('pointerdown', (e) => { try { duk.setPointerCapture(e.pointerId); } catch { /* provmiljön */ } if (G.vy && !G.paus) G.vy.ner?.(e.clientX, e.clientY, e.pointerId); else if (!Guide.sparradDuk()) ned = { x: e.clientX, y: e.clientY }; });
duk.addEventListener('pointermove', (e) => { if (G.vy && !G.paus) G.vy.ror?.(e.clientX, e.clientY, e.pointerId); });
for (const n of ['pointerup', 'pointercancel']) duk.addEventListener(n, (e) => { if (G.vy) { G.vy.upp?.(e.clientX, e.clientY, e.pointerId); return; } const q = ned; ned = null; if (n === 'pointerup' && q && G.lage === 'hem' && !oppen && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 16 && s.guide > 90) Hem.tryck(e.clientX, e.clientY); });
document.addEventListener('pointerdown', Ljud.vack, { capture: true, passive: true }); for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, (e) => e.preventDefault()); document.addEventListener('saken', (e) => { if (G.lage === 'hem') $(`.nasta[data-k="saken:${e.detail}"]`)?.click(); });
let bredd = innerWidth, hojd = innerHeight; addEventListener('resize', () => { if (innerWidth === bredd && innerHeight === hojd) return; bredd = innerWidth; hojd = innerHeight; Varld.matta(); });

// ---------- det som öppnas av sig självt, ett i taget ----------
narLedigt(() => G.lage === 'hem' && !G.guidar());
let fragat = false;
G.efterHem = (vann) => {
  if (G.guidar()) return; if (Butik.kanskeErbjud(vann === 'match')) { visaRuta('vaskan', 2, Butik.vaskan); return; }
  if (vann && !fragat && N.skaFraga() && s.matcher >= 3) { fragat = true; visaRuta('notis', 2, () => ({ typ: 'ruta', rubrik: t('notisRub'), stang: false, kropp: `<div class="stor">${bild(`vakt.${G.K.dagensMalvakt()}.`, 'hel')}</div><p class="mitt">${t('notisText')}</p>`, fot: knapp('notisJa', t('paminn'), { ik: 'notis', klass: 'gron stor' }) + knapp('notisNej', t('intenu'), { klass: 'lugn' }) })); } else if (vann && s.matcher > 5 && !oppen) gladStund('vinst', s.sett.dagar);
};
gor({ notisJa: () => { stang(); N.svara(true); }, notisNej: () => { stang(); N.svara(false); }, guideHoppa: () => Guide.hoppa(), guidekor: () => Guide.kor() });
G.bytSprak = async (k) => { spara('sprak', k); await hamtaOrd(k); mat('sprak', { plats: k }); Guide.nyttSprak(); $('#gHoppa span').textContent = t('hoppaOver'); if (G.vy?.hud) G.vy.hud(); if (G.vy?.tecken) G.vy.tecken(); stang(); Hem.rita(true); N.halsa(true); };

// ---------- takten ----------
let forra = performance.now(), halv = 0, tio = 0;
function takt(nu) {
  requestAnimationFrame(takt); const dt = Math.min(0.05, Math.max(0, (nu - forra) / 1000)); forra = nu; if (document.hidden || window.__stopp) return; window.balans8?.tick(dt); halv += dt; tio += dt; if (halv > 0.5) { halv = 0; G.K.steg(); Hem.klockor(); if (G.lage === 'hem') { Hem.raknare(); if (!oppen) Hem.rita(); } kon(); } if (tio > 10) { tio = 0; G.spara(); }
  if (G.vy) { if (!G.paus && !(oppen && oppen.id !== 'paus')) G.vy.steg(dt); } else if (G.lage === 'hem') Hem.steg(dt); taBild(); Varld.rita(G.paus ? 0 : dt); Guide.bild(dt);
}

// ---------- start ----------
Butik.starta(); const borta = G.K.borta(); G.spara(); mat8('start', STATS_APP, { version: VERSION, befintlig: false }); $('#gHoppa span').textContent = t('hoppaOver'); Hem.nollRakna();
document.addEventListener('visibilitychange', () => { if (document.hidden) { G.spara(); if (G.vy) Sidor.pausa(); } else { forra = performance.now(); const n = G.K.borta(); if (n && G.lage === 'hem') Hem.rita(); } });
if (!await Guide.borja()) { Hem.hemma(); if (borta >= 10) { const f = borta; setTimeout(() => lapp(t('bortaFick', tal(f)), 'mynt', 'gron'), 700); } if (S().lan === 2 && G.farSalja()) { S().lan = 3; G.spara(); visaRuta('lanet', 1, () => Butik.lanet(S().lanMynt)); } if (G.K.gavaKlar()) visaRuta('gava', 2, () => { document.querySelector('[data-k="gava"]')?.click(); return null; }); }
$('#tona').classList.remove('pa'); requestAnimationFrame(takt);
N.starta(() => ({ byggen: S().bygger.map((b) => ({ slut: b.slut, namn: heter(b.k) })), malvakt: G.K.oppet('dagens') ? t('vakt.' + G.K.dagensMalvakt(dagNr() + 1)) : '', niva: S().niva, svit: S().gava.svit, lag: { farg: S().trojan.farg, farg2: S().trojan.farg2, monster: S().trojan.monster, marke: S().trojan.marke } })); if (hamta('kod')) Vansida.hamtaVanner();
hallUppdaterad(); try { tillagg('SplashScreen')?.hide(); } catch { /* webben */ }
if (ADRESS.has('prov')) Object.assign(window, { G, S, B, Hem, Sidor, Flode, Butik, Guide, Varld, N, Ljud, Vansida, visaRuta, stang, tomKon, oppnad: () => oppen?.id }); window.klar = 1; void SPR; void ikon;
