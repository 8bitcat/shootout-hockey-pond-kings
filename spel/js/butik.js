// Butiken i byn: sju köp, erbjudandet och tacket. Ingenting säljs under första passet eller efter en förlust.
import { G, S } from './spel.js';
import * as Kassa from './kassa.js';
import * as B from './balans.js';
import * as Hem from './hem.js';
import { visaRuta, stang, oppen, byt, gor, knapp, lapp, flyg } from './ui.js';
import { ikon } from './ikoner.js';
import { bild } from './bilder.js';
import { t, tal } from './ord.js';
import { mat, mat8 } from './mobil.js';
import { spela } from './ljud.js';

const ager = (k) => G.K.agerKop(k), sett = () => S().sett;
G.farSalja = () => S().antal > 1 && !G.guidar();
const foto = { kit: () => bild('hel.nick.tegel,gradde,retro.0'), klubben: () => bild('hel.kung.senap,natt,norrsken.1'), berta: () => bild('berta'), crew: () => `<span class="foto ikonfoto">${ikon('bygge', 50)}</span>`, tryck: () => bild('hel.dolly.himmel,snoe,fjall.0'), pase: () => `<span class="foto ikonfoto">${ikon('pase', 54)}</span>`, lada: () => `<span class="foto ikonfoto">${ikon('lada', 58)}</span>` };
const vad = (k) => ({ kit: () => t('far.kit', B.KOPEN.kit.puckar, Math.max(B.KOPEN.kit.mynt, Math.round(G.K.vinst * 3))), berta: () => t('far.berta'), crew: () => t('far.crew'), tryck: () => t('far.tryck'), pase: () => t('far.puckar', 40), lada: () => t('far.puckar', 250), klubben: () => t('far.klubben', 200) }[k]());
const prisknapp = (k, plats) => (ager(k) && Kassa.VAROR[k].engang ? `<span class="klart">${ikon('bock', 20)}${t('dinNu')}</span>` : `<button class="knapp pris ${k === 'klubben' || k === 'kit' ? 'tegel' : 'gron'}" data-k="handla:${k}:${plats}"><b>${Kassa.pris(k)}</b></button>`);
const varan = (k, plats, klass = '') => `<div class="vara ${klass} ${ager(k) ? 'agd' : ''}" data-vara="${k}">${foto[k]()}<div class="mitten"><b>${t('vara.' + k)}</b><p>${vad(k)}</p>${k === 'lada' && Kassa.merILadan() > 4 ? `<em>${t('merVarde', Kassa.merILadan())}</em>` : k === 'klubben' && Kassa.klubbenSparar() > 4 ? `<em>${t('spar', Kassa.klubbenSparar())}</em>` : ''}</div>${prisknapp(k, plats)}</div>`;
let varifran = 'flik'; G.varurad = (k, plats) => varan(k, plats);
function sidan() {
  const s = S(); return `${ager('kit') ? '' : varan('kit', varifran, 'stor')}${varan('klubben', varifran, 'stor')}<div class="varor">${['berta', 'crew', 'tryck', ...(ager('kit') ? ['kit'] : [])].map((k) => varan(k, varifran)).join('')}</div><div class="tva">${['pase', 'lada'].map((k) => varan(k, varifran, 'liten')).join('')}</div>
    <div class="vara fullt" data-rad>${`<span class="foto ikonfoto">${ikon('dubbel', 42)}</span>`}<div class="mitten"><b>${t('fullsattRub')}</b><p>${s.fullsatt ? t('fullsattKlar') : t('fullsattInfo')}</p></div>${s.fullsatt ? `<span class="klart">${ikon('bock', 20)}</span>` : `<button class="knapp pris gron" data-k="fullsatt"><b>${ikon('puck', 18)}${B.FULLSATT.pris}</b><small>${Kassa.motsvarar(B.FULLSATT.pris)}</small></button>`}</div>${knapp('aterstall', t('aterstall'), { klass: 'lugn', ik: 'aterstall' })}<p class="mitt liten">${t('butikInfo')}</p>`;
}
const topp = () => `<span>${ikon('mynt', 22)}<b id="rMynt">${tal(S().mynt)}</b></span><span>${ikon('puck', 22)}<b id="rPuck">${tal(S().puckar)}</b></span>`;
export function oppna(plats = 'flik') { varifran = plats || 'flik'; if (!G.farSalja()) { visaRuta('butik', 0, { rubrik: t('flik.butik'), topp: topp(), kropp: `<div class="stor">${ikon('butik', 110)}</div><p class="mitt">${t('butikStangd')}</p>`, fot: knapp('stang', t('fortsatt'), { klass: 'gron stor' }) }); return; } mat8('butik', varifran); G.butikprick = false; visaRuta('butik', 0, { rubrik: t('flik.butik'), topp: topp(), kropp: sidan() }); }
// en enda vara, där den behövs
G.vara = (k, plats) => { if (!G.farSalja()) { oppna(plats); return; } if (ager(k) && Kassa.VAROR[k].engang) return; mat8('butik', plats); mat('erbjudande_visat', { plats: k }); visaRuta('vara', 0, { typ: 'ruta', rubrik: t('vara.' + k), kropp: `<div class="stor">${foto[k]()}</div><p class="mitt">${vad(k)}</p>`, fot: `<button class="knapp tegel stor" data-k="handla:${k}:${plats}"><b>${Kassa.pris(k)}</b></button>${knapp('butik:' + plats, t('merIButiken'), { ik: 'butik', klass: 'lugn' })}` }); };

async function handla(v) {
  const [k, plats] = v.split(':'), el = oppen?.el; el?.classList.add('vantar'); const r = await Kassa.kop(k, plats); el?.classList.remove('vantar');
  if (r === 'klart') tack(k); else if (r === 'vantar') lapp(t('kopVantar'), 'klocka'); else if (r === 'fel' || r === 'webben') lapp(t(r === 'webben' ? 'kopWebben' : 'kopFel'), 'info');
}
export function tack(k) {
  spela('niva'); const puck = B.KOPEN[k].puckar, n = k === 'berta' && !S().har.garage; visaRuta('tack', 0, { typ: 'ruta', klass: 'avtack', rubrik: t('tack'), kropp: `<div class="stor" id="tackBild">${foto[k]()}</div><p class="mitt"><b>${t('vara.' + k)}</b><br>${vad(k)}</p>${n ? `<p class="mitt liten">${t('bertaKor')}</p>` : ''}`, fot: k === 'tryck' || k === 'kit' ? knapp(G.K.oppet('troja') ? 'lagflikar:troja' : 'stang', t(G.K.oppet('troja') ? 'taPa' : 'fortsatt'), { klass: 'gron stor', ik: 'tryck' }) : knapp('stang', t('fortsatt'), { klass: 'gron stor' }) }); if (puck) setTimeout(() => flyg(document.querySelector('#tackBild'), '#kPuck', 'puck', 8), 450); Hem.rita(true);
}
// startväskan: en gång, från tredje passet, efter en vinst i Byserien
export function kanskeErbjud(vann) { if (!vann || !G.farSalja() || S().antal < B.ERBJUD.pass || G.K.serie < B.ERBJUD.serie || sett().kit || ager('kit') || !Kassa.harPris('kit')) return false; sett().kit = Date.now(); G.butikprick = true; G.spara(); return true; }
export const vaskan = () => { mat('erbjudande_visat', { plats: 'kit' }); return { typ: 'ruta', klass: 'avtack', rubrik: t('vara.kit'), kropp: `<div class="stor">${foto.kit()}</div><p class="mitt">${vad('kit')}</p>`, fot: `<button class="knapp tegel stor" data-k="handla:kit:vinst"><b>${Kassa.pris('kit')}</b></button>${knapp('stang', t('intenu'), { klass: 'lugn' })}` }; };
// morgonen efter: vad Berta tjänade på prov, och köpet en enda gång
export const lanet = (n) => { mat('erbjudande_visat', { plats: 'berta_lan' }); return { typ: 'ruta', klass: 'avtack', rubrik: t('vara.berta'), kropp: `<div class="stor">${foto.berta()}</div><p class="ger">${ikon('mynt', 22)} ${t('bertaTjanade', n)}</p><p class="mitt">${vad('berta')}</p>`, fot: `<button class="knapp tegel stor" data-k="handla:berta:lan"><b>${Kassa.pris('berta')}</b></button>${knapp('stang', t('intenu'), { klass: 'lugn' })}` }; };
gor({ butik: (p) => oppna(p), vara: (v) => { const [k, p] = v.split(':'); G.vara(k, p); }, handla, fullsatt: () => { if (S().fullsatt) { lapp(t('fullsattKlar'), 'publik'); return; } if (!G.K.fyllLaktaren()) { G.puckbrist(B.FULLSATT.pris - S().puckar, 'fullsatt'); return; } G.spara(); mat('fullsatt'); spela('jubel'); byt(sidan(), topp()); Hem.rita(true); } });
export function starta() {
  Kassa.kopplaBok({ levererad: (nr) => S().kvitton.includes(nr), skriv: (nr) => { S().kvitton.push(nr); }, dela: (k) => { if (Kassa.VAROR[k].engang && G.K.agerKop(k)) return; G.K.levererat(k); G.spara(); }, ager });
  Kassa.oppna((k) => { if (k) { if (G.lage === 'hem') tack(k); else lapp(t('vara.' + k), 'gava', 'gron'); } else if (oppen?.id === 'butik') byt(sidan(), topp()); Hem.rita(true); }); G.aterstall = async () => { const r = await Kassa.aterstall(); G.spara(); Hem.rita(true); return r; }; G.butikprick = false;
}
void stang;
