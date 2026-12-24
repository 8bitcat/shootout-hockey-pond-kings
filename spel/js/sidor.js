// Sidorna: rinken, laget, cupen, tröjverkstaden, gåvan, uppdragen, nivåerna och inställningarna.
import { G, S, heter, lagmot, serienamn, troja, OPPNAR, slag, kravs, byggtid } from './spel.js';
import * as B from './balans.js';
import * as Hem from './hem.js';
import { $, visaRuta, stang, byt, oppen, gor, knapp, stapel, klocka, lapp, skaka, flyg, vanta } from './ui.js';
import { ikon, marke } from './ikoner.js';
import { bild, trojtext } from './bilder.js';
import { motsvarar } from './kassa.js';
import { t, tal, tiden, SPR, SPRAKEN } from './ord.js';
import { reglage, stall, spela } from './ljud.js';
import { hamta, mat, mat8, oppnaLank, kann, setVibb } from './mobil.js';
import { VERSION, STATS_APP, BUNDLE, WEB } from './config.js';
import { skrivOmdome } from './smatt.js';
import { V } from './varld.js';
import * as N from './notiser.js';
import * as Vn from './vanner.js';

const K = () => G.K, foto = (k, n) => (slag(k) === 'rink' ? bild(`hus.${k}.${Math.max(1, n)}`) : slag(k) === 'spelare' ? bild(`folk.${k}.${trojtext(S().trojan)}`) : `<span class="foto ikonfoto">${ikon(k === 'skott' ? 'skjut' : k, 46)}</span>`);
const matcher = (saknas) => Math.max(1, Math.ceil(saknas / K().vinst));
// ---------- en rad på hyllan. Knappen säger alltid vad som fattas ----------
function kopknapp(k) {
  const l = K().lage(k), n = K().niva(k) + 1; if (l === 'klart') return `<span class="klart">${ikon('bock', 20)}${t('klart')}</span>`; if (l === 'last') return `<span class="last">${ikon('las', 20)}${t('klubbniva', kravs(k, n))}</span>`;
  if (l === 'bygger') { const b = K().byggs(k), p = K().hoppPris(b); return `<button class="knapp gron" data-k="${p ? 'bygget' : 'hoppa'}:${k}"><b data-slut="${b.slut}">${klocka((b.slut - Date.now()) / 1000)}</b><span>${p ? `${ikon('puck', 18)}${p}` : t('gratis')}</span></button>`; }
  const p = B.pris(k, n); return `<button class="knapp ${l === 'kop' ? 'gron' : 'av'}" data-k="kop:${k}" data-tyst="1"><span>${t(slag(k) === 'rink' ? (n === 1 ? 'bygg' : 'battre') : slag(k) === 'traning' ? 'trana' : 'varva')}</span><b>${ikon('mynt', 18)}${tal(p)}</b></button>`;
}
const vadGer = (k, n) => { const m = B.publikAv(k, n), p = `+${tal(Math.max(1, m))} ${t('supportrarOrd', Math.round(m))}`; if (k === 'stuga' || k === 'kiosk') return `${p} · ${t('ger.' + k)}`; if (slag(k) === 'traning') return `${p} · ${t('ger.' + k)}`; if (slag(k) === 'spelare') return `${t('egen.' + B.SPELARE[k].g)} · ${p}`; return p; };
function rad(k) { const n = K().niva(k), l = K().lage(k), tid = l === 'kop' || l === 'dyrt' || l === 'upptaget' ? byggtid(k, n + 1) : 0; return `<div class="rad ${l}" data-rad data-sak="${k}"><button class="bildknapp" data-k="saken:${k}" aria-label="${heter(k)}">${foto(k, l === 'last' && !n ? 1 : n || 1)}</button><div class="mitten"><b>${heter(k)}${slag(k) === 'spelare' ? '' : ` <i>${n}/${B.TOPP[k]}</i>`}</b><p>${l === 'klart' ? t('maxad') : vadGer(k, n + 1)}</p>${tid ? `<small>${ikon('klocka', 14)} ${tiden(tid)}</small>` : ''}</div>${kopknapp(k)}</div>`; }
const ordna = (l) => l.sort((a, b) => ({ bygger: 0, kop: 1, upptaget: 2, dyrt: 3, last: 4, klart: 5 }[K().lage(a)] - { bygger: 0, kop: 1, upptaget: 2, dyrt: 3, last: 4, klart: 5 }[K().lage(b)]) || B.kravs(a, K().niva(a) + 1) - B.kravs(b, K().niva(b) + 1));
const pungar = () => `<span>${ikon('mynt', 22)}<b id="rMynt">${tal(S().mynt)}</b></span><span>${ikon('puck', 22)}<b id="rPuck">${tal(S().puckar)}</b></span>`;

// ---------- rinken ----------
const rinkSida = () => { const takt = K().takt(); return `<p class="ingress">${ikon('publik', 22)} ${t('rinkInfo')}</p>${takt > 0 ? `<p class="ingress">${ikon('klocka', 20)} ${t('bortaTakt', Math.round(takt), B.BORTA.tak)}</p>` : ''}${K().oppet('meny') && K().niva('kiosk') ? menyn() : ''}${ordna(Object.keys(B.RINKEN)).map(rad).join('')}`; };
const RATTER = ['choklad', 'bulle', 'korv', 'vaffla'];
function menyn() { const s = S(), vill = K().onskan(); return `<div class="meny"><b>${t('menyRubrik')}</b><p>${t('menyVill', SPR === 'de' ? t('ratt.' + vill) : t('ratt.' + vill).toLocaleLowerCase(SPR))}</p><div class="val">${RATTER.map((r) => `<button class="${s.meny === r ? 'vald' : ''}" data-k="ratt:${r}">${t('ratt.' + r)}${s.meny === r ? ikon('bock', 16) : ''}</button>`).join('')}</div></div>`; }
export const oppnaRinken = () => visaRuta('rinken', 0, { rubrik: t('flik.rinken'), topp: pungar(), kropp: rinkSida() });

// ---------- laget: spelarna, träningen och omklädningsrummet ----------
let lagflik = 'traning', plats = 0;
const lagSida = () => {
  const s = S(), o = K().oppet('laget'), fl = `<div class="flikar">${['traning', 'lag', 'troja'].map((f) => `<button class="${f === lagflik ? 'vald' : ''}" data-k="lagflik:${f}">${t('lagflik.' + f)}</button>`).join('')}</div>`;
  if (lagflik === 'traning') return fl + `<p class="ingress">${t('tranInfo')}</p>` + ordna(Object.keys(B.TRANING)).map(rad).join('');
  if (lagflik === 'troja') return fl + trojsida();
  const kort = (k, i) => `<button class="hockeykort ${i === plats ? 'vald' : ''}" data-k="plats:${i}">${bild(`folk.${k}.${trojtext(s.trojan)}`)}<b>${heter(k)}</b><small>${t('egen.' + (B.START[k] || B.SPELARE[k].g))}</small></button>`;
  const alla = [...Object.keys(B.START), ...Object.keys(B.SPELARE).filter((k) => K().niva(k))].filter((k) => !s.femman.includes(k));
  return `${fl}<h3>${t('paIsen')}</h3><div class="tre">${s.femman.map(kort).join('')}</div>${alla.length ? `<p class="ingress">${t('bytInfo')}</p><div class="tre sma">${alla.map((k) => `<button class="hockeykort" data-k="sattin:${k}" data-rad>${bild(`folk.${k}.${trojtext(s.trojan)}`)}<b>${heter(k)}</b><small>${t('egen.' + (B.START[k] || B.SPELARE[k].g))}</small></button>`).join('')}</div>` : ''}
    ${K().oppet('uppstall') ? `<h3>${t('uppstallning')}</h3><div class="val">${Object.keys(B.UPPSTALL).map((u) => `<button class="${s.uppst === u ? 'vald' : ''}" data-k="uppst:${u}">${t('uppst.' + u)}</button>`).join('')}</div>` : ''}<h3>${t('varvaRubrik', Object.keys(B.SPELARE).filter((k) => K().niva(k)).length, 24)}</h3>${o ? '' : `<p class="ingress">${ikon('las', 20)} ${t('oppnarVid', OPPNAR.laget)}</p>`}${ordna(Object.keys(B.SPELARE).filter((k) => !K().niva(k))).slice(0, o ? 6 : 3).map(rad).join('')}`;
};
export const oppnaLaget = (f) => { if (f) lagflik = f; visaRuta('laget', 0, { rubrik: t('flik.laget'), topp: pungar(), kropp: lagSida() }); };

// ---------- tröjverkstaden ----------
let trojdel = 'farg', jublar = 0;
function trojsida() {
  if (!K().oppet('troja')) return `<div class="stor">${bild(`hel.hugge.${trojtext(S().trojan)}.0`, 'hel')}</div><p class="ingress">${ikon('las', 20)} ${t('oppnarVid', OPPNAR.troja)}</p>${stapel(S().niva / OPPNAR.troja, `${S().niva}/${OPPNAR.troja}`)}`;
  const T = S().trojan, pris = (k) => B.MARKEN[k] ?? B.MONSTER[k] ?? B.JUBEL[k], las = (k) => (K().agerUts(k) ? '' : pris(k) == null ? `<i>${ikon('las', 14)}</i>` : `<i>${ikon('puck', 14)}${pris(k)}</i>`), ruta = (typ, k, h) => `<button class="utseende ${(typ === 'jubel' ? S().jubel : T[typ]) === k ? 'vald' : ''}" data-k="klad:${typ}:${k}" aria-label="${k}">${h}${las(k)}</button>`;
  const D = { farg: () => ['farg', 'farg2'].map((d) => `<h3>${t(d)}</h3><div class="farger">${B.FARGER.map((f) => `<button class="${T[d] === f ? 'vald' : ''}" data-k="klad:${d}:${f}" style="--f:var(--${f})" aria-label="${f}"></button>`).join('')}</div>`).join(''), monster: () => `<div class="galler">${[...Object.keys(B.MONSTER), ...B.KOPMONSTER].map((m) => ruta('monster', m, bild(`hel.nick.${T.farg},${T.farg2},${m}.0`))).join('')}</div>`, marke: () => `<div class="galler">${Object.keys(B.MARKEN).map((m) => ruta('marke', m, marke(m, T.farg, T.farg2, 58))).join('')}</div>`, jubel: () => `<div class="galler tva">${Object.keys(B.JUBEL).map((j) => ruta('jubel', j, `<b>${t('jubel.' + j)}</b>`)).join('')}</div>` };
  return `<div class="stor">${bild(`hel.hugge.${trojtext(T)}.${jublar}`, 'hel')}${marke(T.marke, T.farg, T.farg2, 62)}</div><div class="flikar sma">${Object.keys(D).map((d) => `<button class="${d === trojdel ? 'vald' : ''}" data-k="trojdel:${d}">${t('trojdel.' + d)}</button>`).join('')}</div>${D[trojdel]()}${S().kop.tryck ? '' : knapp('vara:tryck:troja', t('trojfabriken'), { ik: 'tryck', klass: 'bred' })}`;
}

// ett mönster, ett märke eller ett jubel som kostar puckar: visa det först, med priset
function utseendet(typ, k, p) { const T = S().trojan, stor = typ === 'marke' ? marke(k, T.farg, T.farg2, 120) : typ === 'jubel' ? `<b class="stort">${t('jubel.' + k)}</b>` : bild(`hel.nick.${T.farg},${T.farg2},${k}.0`); visaRuta('utseende', 0, { typ: 'ruta', rubrik: t('trojdel.' + typ), topp: pungar(), kropp: `<div class="stor">${stor}</div><p class="mitt liten">${ikon('puck', 16)} ${p} ${motsvarar(p)}</p>`, fot: `<button class="knapp gron stor" data-k="klad:${typ}:${k}" data-ja="1"><span>${t('taPa')}</span><b>${ikon('puck', 20)}${p}</b></button>`, vidStang: () => oppnaLaget('troja') }); }

// ---------- cupen: serierna, tabellen och veckopokalen ----------
function cupSida() {
  const s = S(), i = K().serie, T = s.tabell, r = [{ jag: 1, p: T.jag, namn: t('vartLag') }, ...T.de.map((p, j) => ({ p, ...lagmot(j, i) }))].sort((a, b) => b.p - a.p || (a.jag ? -1 : 1)), n = K().tillSerie(), P = K().pokalen();
  return `<div class="stig">${B.SERIER.map((q, j) => `<div class="${j < i ? 'klar' : j === i ? 'nu' : ''}">${ikon(j <= i ? 'cupen' : 'las', 26)}<small>${serienamn(j)}</small></div>`).join('')}</div>${n ? `${stapel(1 - n.kvar / n.helt, t('tillSerien', n.kvar, serienamn(i + 1)))}` : `<p class="ingress">${t('sistaSerien')}</p>`}
    <h3>${serienamn(i)}</h3><div class="tabell">${r.map((l, j) => `<div class="${l.jag ? 'jag' : ''}"><i>${j + 1}</i>${l.jag ? marke(s.trojan.marke, s.trojan.farg, s.trojan.farg2, 26) : marke(l.marke, l.farg, l.farg2, 26)}<b>${l.namn}</b><em>${t('poangKort', l.p)}</em></div>`).join('')}</div>
    <h3>${t('veckopokalen')}</h3>${K().oppet('pokal') ? `<p class="ingress">${t('pokalInfo', B.POKAL.mal)}</p>${stapel(Math.min(1, G.pokalmal() / B.POKAL.mal), `${Math.min(G.pokalmal(), B.POKAL.mal)}/${B.POKAL.mal}`)}${P.tagen ? `<p class="ingress">${ikon('bock', 20)} ${t('pokalTagen')}</p>` : knapp('pokal', `${t('hamta')} ${B.POKAL.puckar}`, { ik: 'puck', klass: 'gron bred', av: G.pokalmal() < B.POKAL.mal })}` : `<p class="ingress">${ikon('las', 20)} ${t('oppnarVid', OPPNAR.pokal)}</p>`}
    <h3>${t('siffror')}</h3><div class="siffror"><span><b>${tal(s.matcher)}</b>${t('st.matcher')}</span><span><b>${tal(s.vinster)}</b>${t('st.vinster')}</span><span><b>${tal(s.mal)}</b>${t('st.mal')}</span><span><b>${tal(s.raddat)}</b>${t('st.raddat')}</span></div>`;
}
G.pokalmal = () => K().pokalen().mal + (G.vanmal || 0);

// ---------- en enda sak: vad den ger och vad som fattas ----------
function saken(k) {
  const n = K().niva(k), l = K().lage(k), N = Math.min(n + 1, B.TOPP[k]), p = l === 'klart' ? 0 : B.pris(k, N), s = S(), fattas = p - s.mynt; if (l === 'bygger') { bygget(k); return; } if (l === 'dyrt') { mat('pengar_racker_inte', { plats: k }); window.balans8?.valutaSlut(); }
  const hjalp = l === 'dyrt' ? `<p class="fattas">${ikon('mynt', 20)} ${t('fattas', fattas, matcher(fattas))}</p>` : l === 'last' ? `<p class="fattas">${ikon('las', 20)} ${t('oppnarVid', kravs(k, N))}</p>${stapel(s.niva / kravs(k, N), `${s.niva}/${kravs(k, N)}`)}` : l === 'upptaget' ? `<p class="fattas">${ikon('bygge', 20)} ${t('laget.upptaget')}</p>` : '';
  const fot = l === 'kop' ? `<button class="knapp gron stor" data-k="kop:${k}" data-tyst="1"><span>${t(slag(k) === 'rink' ? (N === 1 ? 'bygg' : 'battre') : slag(k) === 'traning' ? 'trana' : 'varva')}</span><b>${ikon('mynt', 22)}${tal(p)}</b></button>` : l === 'klart' ? '' : l === 'upptaget' ? knapp(`bygget:${s.bygger[0].k}`, t('visaBygget'), { ik: 'bygge', klass: 'gron stor' }) + (s.kop.crew || !G.farSalja() ? '' : knapp('vara:crew:bygge', t('vara.crew'), { ik: 'crew' })) : knapp('spela', t('spelaMatch'), { ik: 'spela', klass: 'gron stor' }) + (l === 'dyrt' && G.farSalja() && s.pass > 1 ? knapp('butik:brist', t('flik.butik'), { ik: 'butik' }) : '');
  visaRuta('saken', 0, { typ: 'ruta', rubrik: heter(k), kropp: `<div class="stor">${slag(k) === 'traning' ? foto(k, N).replace('46', '96').replace('46', '96') : foto(k, N)}</div><p class="mitt">${slag(k) === 'spelare' ? `<b>${t('egen.' + B.SPELARE[k].g)}</b><br>${t('egenD.' + B.SPELARE[k].g)}` : t('sakD.' + k)}</p>${l === 'klart' ? `<p class="mitt">${t('maxad')}</p>` : `<p class="ger">${ikon('publik', 22)} ${vadGer(k, N)}</p>${byggtid(k, N) ? `<p class="mitt liten">${ikon('klocka', 16)} ${tiden(byggtid(k, N))}</p>` : ''}`}${hjalp}`, fot });
}
function bygget(k) { const b = K().byggs(k); if (!b) return; const p = K().hoppPris(b), har = S().puckar >= p; visaRuta('bygget', 0, { typ: 'ruta', rubrik: heter(k), kropp: `<div class="stor">${foto(k, b.n)}</div><p class="mitt">${t('klartOm')} <b data-slut="${b.slut}" data-form="tid">${tiden((b.slut - Date.now()) / 1000)}</b></p><p class="mitt liten">${t('underTiden')}</p>${p ? `<p class="mitt liten">${ikon('puck', 16)} ${p} ${motsvarar(p)}</p>` : ''}`, fot: `<button class="knapp gron stor" data-k="hoppa:${k}"><span>${t('klartNu')}</span><b>${p ? `${ikon('puck', 20)}${p}` : t('gratis')}</b></button>${har ? '' : `<p class="mitt liten">${t('fattasPuck', p - S().puckar)}</p>`}` }); }
function ritaOm() { if (!oppen) return; const f = { rinken: rinkSida, laget: lagSida, cupen: cupSida }[oppen.id]; if (f) byt(f(), oppen.id === 'cupen' ? null : pungar()); }
G.ritaOm = ritaOm;

async function kop(k, knappen) {
  const l = K().lage(k); if (l !== 'kop') { skaka(knappen); if (l === 'dyrt' || l === 'upptaget') setTimeout(() => saken(k), 260); return; }
  const r = K().kopa(k); if (!r) return; G.spara(); spela('kop'); kann('MEDIUM'); mat('kopt', { plats: k, n: r.n }); const i = oppen?.id; G.guide?.('kopt', k);
  if (slag(k) === 'spelare') { stang(true); visaRuta('nyspelare', 0, { typ: 'ruta', rubrik: t('valkommen', heter(k)), klass: 'avtack', kropp: `<div class="stor">${bild(`hel.${k}.${trojtext(S().trojan)}.1`, 'hel')}</div><p class="mitt"><b>${t('egen.' + B.SPELARE[k].g)}</b><br>${t('egenD.' + B.SPELARE[k].g)}</p>`, fot: knapp(`tain:${k}`, t('sattIn'), { klass: 'gron stor', ik: 'laget' }), ljud: 'niva' }); return; }
  if (r.tid) { if (i === 'saken') stang(true); else ritaOm(); Hem.lagaRinken(); Hem.rita(true); if (!G.guidar()) lapp(t('byggetStartat', heter(k), tiden(r.tid)), 'bygge'); if (!oppen) Hem.titta(k, 1500); return; }
  if (slag(k) === 'traning') { lapp(`${heter(k)} ${r.n}`, k, 'gron'); if (i === 'saken') stang(true); else ritaOm(); Hem.rita(true); }
}
// något blev klart (av sig självt eller med en puck)
G.klart = (k, n) => { G.spara(); if (slag(k) !== 'rink') return; if (G.lage !== 'hem') { G.nyheter.push(k); return; } if (oppen && ['bygget', 'rinken', 'saken'].includes(oppen.id)) stang(true); if (!oppen) Hem.fardigt(k); else Hem.lagaRinken(); setTimeout(() => lapp(t('byggetKlart', heter(k), n), 'bock', 'gron'), 700); Hem.rita(true); };
function hoppa(k) { const b = K().byggs(k); if (!b) return; const p = K().hoppPris(b); if (K().hoppa(b)) { spela('puckin'); mat('hoppat', { plats: k, n: p }); G.spara(); G.guide?.('hoppat', k); } else { skaka(oppen?.el.querySelector(`[data-k="hoppa:${k}"]`)); mat('pengar_racker_inte', { plats: 'puck' }); if (G.farSalja()) setTimeout(() => G.vara('pase', 'hopp'), 300); else lapp(t('fattasPuck', p - S().puckar), 'puck'); } }

// ---------- gåvan och uppdragen ----------
function gavan() {
  const g = S().gava, i = g.nr % 7, kort = (q, j) => `<div class="gavkort ${j < i ? 'tagen' : j === i ? 'nu' : ''} ${j === 6 ? 'bred' : ''}"><small>${t('dag', j + 1)}</small>${ikon(q.p && !q.m ? 'puck' : j === 6 ? 'gava' : 'mynt', j === 6 ? 44 : 34)}<b>${[q.m && tal(q.m * K().vinst), q.p && `${q.p} ${ikon('puck', 14)}`].filter(Boolean).join(' + ')}</b>${j < i ? ikon('bock', 20) : ''}</div>`;
  visaRuta('gava', 0, { typ: 'ruta', rubrik: t('kant.gava'), kropp: `${g.svit ? `<p class="mitt">${ikon('eld', 22)} ${t('svit', g.svit)}</p>` : ''}<div class="gavor">${B.GAVOR.map(kort).join('')}</div><p class="mitt liten">${t('gavInfo')}</p>`, fot: K().gavaKlar() ? knapp('taGava', t('oppnaGavan'), { ik: 'gava', klass: 'gron stor' }) : `<p class="mitt">${t('gavImorgon')}</p>` });
}
async function taGava(_, e) { const kort = $('.gavkort.nu'); if (!K().gavaKlar()) return; kort?.classList.add('skakar'); spela('gava'); await vanta(420); Hem.hall(1600); const r = K().taGava(); if (!r) return; G.spara(); mat('gava', { n: r.nr }); flyg(kort || e, '#kMynt', r.mynt ? 'mynt' : 'puck', r.mynt ? 8 : 4); if (r.mynt && r.puckar) flyg(kort || e, '#kPuck', 'puck', 4); await vanta(500); stang(true); Hem.rita(true); }
const uppdragRad = (u, i) => `<div class="rad ${u.tagen ? 'klart' : ''}" data-rad>${ikon({ mal: 'dagens', pass: 'pass', raddning: 'malis', vinst: 'cupen', straff: 'straff', tackling: 'tackla', nolla: 'malis' }[u.k], 38)}<div class="mitten"><b>${t('uppdrag.' + u.k, u.mal)}</b>${stapel(u.n / u.mal, `${u.n}/${u.mal}`)}</div>${u.tagen ? `<span class="klart">${ikon('bock', 24)}</span>` : u.klar ? `<button class="knapp gron" data-k="taUppdrag:${i}"><span>${t('hamta')}</span><b>${ikon('mynt', 16)}${tal(K().vinst * B.UPPDRAGSLON)}</b></button>` : `<span class="last">${ikon('mynt', 16)}${tal(K().vinst * B.UPPDRAGSLON)}</span>`}</div>`;
const uppdragen = () => `<p class="ingress">${t('uppdragInfo', B.PUCKAR.trean)}</p>${K().dagensUppdrag().map(uppdragRad).join('')}`;

// ---------- nivåerna: allt nytt på en gång, med en knapp som använder det ----------
export function nyniva(nr) {
  const n = nr.at(-1), forsta = nr[0], nytt = Object.keys(OPPNAR).filter((k) => OPPNAR[k] >= forsta && OPPNAR[k] <= n), saker = [...new Set(nr.flatMap((q) => B.HYLLA[q]))].filter((k) => K().niva(k) === 0).slice(0, 4), ny = B.SERIER.findIndex((q) => q.n >= forsta && q.n <= n && q.n > 1), p = nr.length * B.PUCKAR.niva + (ny > 0 ? B.PUCKAR.serie : 0);
  const dit = { uppdrag: 'uppdrag', dagens: 'dagens', vanner: 'vanner', laget: 'lagflikar:lag', troja: 'lagflikar:troja', pokal: 'cupen', meny: 'rinken', uppstall: 'lagflikar:lag', duell: 'vanner', fest: 'festen', sjalvmal: 'sjalvmal', ...(K().spolaKlar() ? { spola: 'spola' } : {}) }, anvand = nytt.find((k) => dit[k]) || null;
  return { typ: 'ruta', klass: 'avtack', rubrik: ny > 0 ? serienamn(ny) : t('niva', n), ljud: 'niva', kropp: `<div class="nivamarke">${marke(S().trojan.marke, S().trojan.farg, S().trojan.farg2, 96)}<b>${n}</b></div>${ny > 0 ? `<p class="mitt stort">${t('nySerie')}</p>` : ''}<p class="ger">${ikon('puck', 22)} +${p}</p>${nytt.map((k) => `<div class="rad ny">${ikon({ uppdrag: 'uppdrag', dagens: 'dagens', vanner: 'vanner', laget: 'laget', tackling: 'tackla', duell: 'straff', pokal: 'cupen', meny: 'butik', troja: 'tryck', snofall: 'sno', sjalvmal: 'malis', uppstall: 'laget', utvisning: 'info', spola: 'berta', fest: 'eld' }[k], 38)}<div class="mitten"><b>${t('ny.' + k)}</b><p>${t('nyD.' + k)}</p></div></div>`).join('')}${saker.length ? `<h3>${t('paHyllan')}</h3><div class="tre sma">${saker.map((k) => `<div class="hockeykort">${foto(k, 1)}<b>${heter(k)}</b></div>`).join('')}</div>` : ''}`, fot: anvand ? knapp(dit[anvand], t('provaNu'), { klass: 'gron stor' }) + knapp('stang', t('senare'), { klass: 'lugn' }) : saker.length ? knapp(slag(saker[0]) === 'rink' ? 'rinken' : slag(saker[0]) === 'traning' ? 'lagflikar:traning' : 'lagflikar:lag', t('tillHyllan'), { klass: 'gron stor' }) + knapp('stang', t('senare'), { klass: 'lugn' }) : knapp('spela', t('spelaMatch'), { ik: 'spela', klass: 'gron stor' }) };
}

// ---------- inställningar, paus, språk, guide och fler spel ----------
const reglaget = (k, ik) => `<button class="reglage ${reglage[k] ? 'pa' : ''}" data-k="reglage:${k}">${ikon(ik, 30)}<b>${t('regl.' + k)}</b><i></i></button>`;
const instRader = (paus) => `<div class="tva">${reglaget('ljud', 'ljud')}${reglaget('musik', 'musik')}${reglaget('vibb', 'info')}${reglaget('lugn', 'sno')}</div>${paus ? '' : N.finns() ? `<button class="reglage ${N.pa() ? 'pa' : ''}" data-k="notiser">${ikon('notis', 30)}<b>${t('regl.notiser')}</b><i></i></button>` : ''}`;
const lank = (k, ik, text) => `<button class="rad lank" data-k="${k}" data-rad>${ikon(ik, 30)}<b>${text}</b>${ikon('pil', 16)}</button>`;
const installningar = () => `${instRader()}${lank('sprak', 'sprak', `${t('sprak')} · ${SPRAKEN[SPR]}`)}${lank('guiden', 'hjalp', t('visaGuiden'))}${lank('omdome', 'stjarna', t('omdome'))}${lank('fler', 'spelen', t('flerSpel'))}${lank('aterstall', 'aterstall', t('aterstall'))}${lank('sidan:support', 'mail', t('support'))}${lank('sidan:privacy', 'text', t('integritet'))}<p class="mitt liten">Shootout Hockey: Pond Kings ${VERSION}</p>`;
export function pausa() { if (!G.vy || G.paus || oppen) return; G.paus = true; G.spara(); visaRuta('paus', 0, { typ: 'ruta', rubrik: t('paus'), stang: false, kropp: instRader(true) + lank('sprak', 'sprak', SPRAKEN[SPR]) + (G.guidar() ? '' : lank('guiden', 'hjalp', t('visaGuiden'))), fot: knapp('vidare', t('fortsatt'), { ik: 'spela', klass: 'gron stor' }) + (G.guidar() ? '' : knapp('lamna', t('lamna'), { klass: 'lugn' })) }); }
async function flerspel() {
  mat('fler_spel_visad'); const F = window.flerspel8; let l = []; try { l = F ? await F.hamta({ app: STATS_APP, bundle: BUNDLE, reserv: [] }) : []; } catch { /* utan nät */ } l = l.slice(0, 14);
  visaRuta('fler', 0, { rubrik: t('flerSpel'), kropp: l.length ? l.map((a, i) => `<button class="rad lank" data-k="appen:${i}" data-rad><img class="app" src="${a.ikon || ''}" alt=""><b></b>${ikon('pil', 16)}</button>`).join('') : `<p class="mitt">${ikon('spelen', 70)}<br>${t('utanNat')}</p>`, efter: (r) => r.querySelectorAll('[data-k^="appen"] b').forEach((e, i) => { e.textContent = l[i].namn; }) }); gor({ appen: (i) => { mat8('flerSpel', l[+i].bundle); oppnaLank(l[+i].url); } });
}
const sprakval = () => visaRuta('sprak', 0, { rubrik: t('sprak'), kropp: `<div class="tva">${Object.entries(SPRAKEN).map(([k, n]) => `<button class="reglage sprak ${k === SPR ? 'vald' : ''}" data-k="bytSprak:${k}"><b>${n}</b>${k === SPR ? ikon('bock', 20) : ''}</button>`).join('')}</div>`, vidStang: () => { if (G.vy) { G.paus = false; pausa(); } } });

gor({
  rinken: oppnaRinken, laget: () => oppnaLaget(), cupen: () => visaRuta('cupen', 0, { rubrik: t('flik.cupen'), kropp: cupSida() }), saken, bygget, kop, hoppa, lagflikar: (f) => oppnaLaget(f), lagflik: (f) => { lagflik = f; byt(lagSida()); }, plats: (i) => { plats = +i; byt(lagSida()); },
  sattin: (k) => { K().valjSpelare(plats, k); G.spara(); spela('puck'); byt(lagSida()); }, tain: (k) => { K().valjSpelare(plats, k); plats = (plats + 1) % 3; G.spara(); stang(true); Hem.hemma(false); }, uppst: (u) => { S().uppst = u; G.spara(); byt(lagSida()); },
  ratt: (r) => { S().meny = r; G.spara(); ritaOm(); }, trojdel: (d) => { trojdel = d; byt(lagSida()); },
  klad: (v, e) => { const [typ, k] = v.split(':'), T = S().trojan; if (typ === 'farg' || typ === 'farg2') { const andra = typ === 'farg' ? 'farg2' : 'farg'; if (T[andra] === k) T[andra] = T[typ]; T[typ] = k; } else { if (!K().agerUts(k)) { const p = B.MARKEN[k] ?? B.MONSTER[k] ?? B.JUBEL[k]; if (p == null) { G.vara(k === 'retro' ? 'kit' : 'tryck', 'troja'); return; } if (!e.dataset.ja) { utseendet(typ, k, p); return; } if (!K().kopUtseende(k)) { skaka(e); mat('pengar_racker_inte', { plats: 'troja' }); lapp(t('fattasPuck', p - S().puckar), 'puck'); return; } spela('kop'); mat('utseende', { plats: k }); } if (typ === 'jubel') { S().jubel = k; jublar = 1; } else T[typ] = k; } G.spara(); if (oppen?.id === 'utseende') oppnaLaget('troja'); else byt(lagSida(), pungar()); },
  gava: gavan, taGava, uppdrag: () => visaRuta('uppdrag', 0, { typ: 'ruta', rubrik: t('kant.uppdrag'), topp: pungar(), kropp: uppdragen() }), taUppdrag: (i, e) => { const r = K().taUppdrag(+i); if (!r) return; G.spara(); mat('uppdrag', { n: +i }); const till = $('#rMynt') || '#kMynt'; flyg(e, till, 'mynt', 6); flyg(e, $('#rPuck') || '#kPuck', 'puck', 2); setTimeout(() => { if (oppen?.id === 'uppdrag') byt(uppdragen(), pungar()); }, 900); },
  pokal: (_, e) => { const n = K().taPokal(G.pokalmal()); if (!n) { skaka(e); return; } G.spara(); flyg(e, '#kPuck', 'puck', 5); setTimeout(ritaOm, 700); },
  inst: () => visaRuta('inst', 0, { rubrik: t('inst'), kropp: installningar() }), reglage: (k, e) => { const v = !reglage[k]; stall(k, v); e.classList.toggle('pa', v); if (k === 'vibb') setVibb(v); if (k === 'lugn') { V.lugn = v; document.body.classList.toggle('lugn', v); } }, notiser: async (_, e) => { await N.svara(!N.pa()); e.classList.toggle('pa', N.pa()); }, omdome: skrivOmdome, fler: flerspel, sprak: sprakval, bytSprak: (k) => G.bytSprak(k),
  guiden: () => G.guideIgen(), aterstall: async (_, e) => { e.classList.add('vantar'); const r = await G.aterstall(); e.classList.remove('vantar'); lapp(r === 'fel' || r === 'webben' ? t('utanNat') : r ? t('aterstallt', r) : t('ingetAtt'), 'aterstall'); }, sidan: (s) => oppnaLank(`${WEB}${s}.html${SPR === 'sv' ? '#sv' : ''}`), paus: pausa, vidare: () => { stang(true); G.paus = false; }, lamna: () => { stang(true); G.lamna(); },
});
void troja; void hamta; void Vn;
