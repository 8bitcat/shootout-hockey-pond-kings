// Sidan Vänner: koden, dagens straffar mot varandra, straffdueller, vännens lag som motståndare och veckans gemensamma mål.
import { G, S, OPPNAR } from './spel.js';
import * as Vn from './vanner.js';
import * as Hem from './hem.js';
import { duell, duellSlut, vanmatch } from './flode.js';
import { $, visaRuta, stang, oppen, byt, gor, knapp, lapp, skaka, stapel } from './ui.js';
import { ikon, marke } from './ikoner.js';
import { t, tal } from './ord.js';
import { mat, mat8 } from './mobil.js';
import { APP_STORE_ID } from './config.js';
import { dagNr, veckoNr } from './klubb.js';
import { POKAL } from './balans.js';

let l = [], dueller = [], utan = false; const heter = (k) => Vn.namn(k) || t('vanNr', k.slice(-3)), LAG = { farg: 'gran', farg2: 'gradde', monster: 'rand', marke: 'gran' };
const laget = (v) => ({ ...LAG, ...(v?.lag || {}) }), minPoang = () => (S().dagens.dag === dagNr() ? S().dagens.poang : null);
// lägena i en duell: jag väntar, min tur att svara, min tur att ta deras straffar, eller klar
const rad = (d) => {
  const jag = d.jag, h = heter(d.van); if (d.steg === 1) return jag === 'a' ? `<div class="rad"><div class="mitten"><b>${h}</b><p>${t('duellVantar')}</p></div>${ikon('klocka', 26)}</div>` : `<div class="rad kop"><div class="mitten"><b>${h}</b><p>${t('duellUtmanar')}</p></div>${knapp(`duellSvar:${d.nr}`, t('motta'), { klass: 'gron', ik: 'straff' })}</div>`;
  if (d.steg === 2) return jag === 'b' ? `<div class="rad"><div class="mitten"><b>${h}</b><p>${t('duellVantar')}</p></div>${ikon('klocka', 26)}</div>` : `<div class="rad kop"><div class="mitten"><b>${h}</b><p>${t('duellAvgor')}</p></div>${knapp(`duellSlut:${d.nr}`, t('radda'), { klass: 'gron', ik: 'malis' })}</div>`;
  const [vi, de] = jag === 'a' ? [d.malA, d.malB] : [d.malB, d.malA]; return `<div class="rad"><div class="mitten"><b>${h}</b><p>${t(vi > de ? 'vinst' : vi < de ? 'forlust' : 'lika')} ${vi}–${de}</p></div>${knapp(`duellSett:${d.nr}`, t('okej'), {})}</div>`;
};
function kropp() {
  if (!G.K.oppet('vanner')) return `<div class="stor">${ikon('vanner', 110)}</div><p class="mitt">${ikon('las', 20)} ${t('oppnarVid', OPPNAR.vanner)}</p>${stapel(S().niva / OPPNAR.vanner, `${S().niva}/${OPPNAR.vanner}`)}<p class="mitt">${t('nyD.vanner')}</p>${knapp('spela', t('spelaMatch'), { ik: 'spela', klass: 'gron stor' })}`;
  const kod = Vn.kod(), T = S().trojan, alla = [...l, { jag: 1, idag: minPoang(), pokal: G.K.pokalen().mal, lag: T }].sort((a, b) => (b.idag ?? -1) - (a.idag ?? -1)), kanDuell = G.K.oppet('duell'), upptagen = (k) => dueller.some((d) => d.van === k && d.steg < 3);
  return `<div class="kod"><small>${t('minKod')}</small><b>${kod ? `${kod.slice(0, 3)} ${kod.slice(3)}` : '··· ···'}</b>${knapp('bjud', t('bjudIn'), { ik: 'dela', klass: 'gron' })}</div><div class="kodin"><input id="kodfalt" inputmode="numeric" maxlength="7" autocomplete="off" placeholder="${t('vansKod')}" aria-label="${t('vansKod')}">${knapp('laggtill', t('laggTill'))}</div>${dueller.length ? `<h3>${t('dueller')}</h3>${dueller.map(rad).join('')}` : ''}
    <h3>${t('kant.dagens')}</h3>${alla.map((v, i) => `<div class="rad van ${v.jag ? 'jag' : ''}" data-rad><i class="plats">${v.idag == null ? '–' : i + 1}</i>${marke(laget(v).marke, laget(v).farg, laget(v).farg2, 34)}<div class="mitten"><b>${v.jag ? t('du') : heter(v.kod)}${v.inne ? '<u class="inne"></u>' : ''}</b><p>${v.idag == null ? t('inteSpelat') : t('poangLang', v.idag)}</p></div>${v.jag ? '' : `<button class="lapp" data-k="van:${v.kod}">${ikon('pil', 20)}<small>${t('mer')}</small></button>`}</div>`).join('')}${l.length ? '' : `<p class="mitt">${t('ingaVanner')}</p>`}${utan ? `<p class="mitt liten">${t('utanNat')}</p>` : ''}${kanDuell || !l.length ? '' : `<p class="mitt liten">${ikon('las', 16)} ${t('duell')}: ${t('oppnarVid', OPPNAR.duell)}</p>`}
    <h3>${t('veckopokalen')}</h3><p class="ingress">${t('pokalInfo', POKAL.mal)}</p>${stapel(Math.min(1, G.pokalmal() / POKAL.mal), `${tal(G.pokalmal())}/${POKAL.mal}`)}<p class="mitt liten">${t('vanInfo')}</p>${kod ? knapp('glomMig', t('glomMig'), { klass: 'lugn' }) : ''}`; void upptagen;
}
const om = () => { if (oppen?.id === 'vanner') byt(kropp()); };
export async function hamtaVanner() { if (!G.K.oppet('vanner')) return; const r = await Vn.lista(veckoNr()); l = r.vanner; dueller = r.dueller; utan = !!r.utanNat; G.vanmal = l.reduce((s, v) => s + (v.pokal || 0), 0); G.vanprick = dueller.some((d) => (d.steg === 1 && d.jag === 'b') || (d.steg === 2 && d.jag === 'a') || d.steg === 3); om(); if (G.lage === 'hem') Hem.rita(); }
G.beratta = () => { if (!G.K.oppet('vanner')) return; Vn.beratta({ poang: minPoang() ?? 0, svit: S().gava.svit, niva: S().niva, vecka: veckoNr(), pokal: G.K.pokalen().mal }); };
const fel = (j) => lapp(t({ kod: 'felKod', egen: 'felEgen', full: 'felFull' }[j.fel] || 'utanNat'), 'info');
function vanruta(k) {
  const v = l.find((x) => x.kod === k); if (!v) return; const igang = dueller.some((d) => d.van === k && d.steg < 3), d = G.K.oppet('duell');
  visaRuta('van', 0, { typ: 'ruta', rubrik: heter(k), kropp: `<div class="stor">${marke(laget(v).marke, laget(v).farg, laget(v).farg2, 104)}</div><p class="mitt">${t('klubbniva', v.niva || 1)}</p><div class="kodin"><input id="namnfalt" maxlength="16" autocomplete="off" placeholder="${t('smeknamn')}" aria-label="${t('smeknamn')}">${knapp(`dop:${k}`, t('spara'))}</div><p class="mitt liten">${t('smekInfo')}</p>`, fot: `${d ? knapp(`utmana:${k}`, igang ? t('duellPagar') : t('utmana'), { ik: 'straff', klass: 'gron stor', av: igang }) : `<p class="mitt">${ikon('las', 18)} ${t('duell')}: ${t('oppnarVid', OPPNAR.duell)}</p>`}${knapp(`vanmatch:${k}`, t('motLaget'), { ik: 'spela' })}${knapp(`tabortvan:${k}`, t('taBort'), { klass: 'lugn' })}`, efter: (r) => { $('#namnfalt', r).value = Vn.namn(k); }, vidStang: () => sida() });
}
export function sida() { visaRuta('vanner', 0, { rubrik: t('flik.vanner'), kropp: kropp() }); if (G.K.oppet('vanner')) { mat('vanner'); (Vn.kod() ? Promise.resolve() : Vn.anmal({ niva: S().niva, lag: S().trojan })).then(hamtaVanner); } }
const hitta = (nr) => dueller.find((d) => String(d.nr) === nr), tackar = (o) => { duellSlut(o); hamtaVanner(); };
gor({
  vanner: sida, van: vanruta, bjud: async () => { const k = Vn.kod(); if (!k) { lapp(t('utanNat'), 'info'); hamtaVanner(); return; } mat8('dela', 'vankod'); const r = await window.flerspel8?.dela({ id: APP_STORE_ID, text: t('bjudText', k ? `${k.slice(0, 3)} ${k.slice(3)}` : ''), titel: 'Pond Kings' }); if (r === 'kopierad') lapp(t('kopierat'), 'bock', 'gron'); },
  laggtill: async (_, e) => { const f = $('#kodfalt'); if (!f.value.replace(/\D/g, '')) { skaka(f); f.focus(); return; } e.classList.add('vantar'); const j = await Vn.laggTill(f.value); e.classList.remove('vantar'); if (!j.ok) { skaka(f); fel(j); return; } f.blur(); mat('van_ny'); lapp(t('vanTillagd'), 'vanner', 'gron'); hamtaVanner(); },
  dop: (k) => { Vn.doep(k, $('#namnfalt').value.replace(/[<>&"]/g, '')); stang(true); sida(); }, tabortvan: async (k) => { const j = await Vn.taBort(k); if (!j.ok) { fel(j); return; } l = l.filter((v) => v.kod !== k); stang(true); sida(); }, vanmatch: (k) => { const v = l.find((x) => x.kod === k); if (v) { mat('vanmatch'); vanmatch({ namn: heter(k), lag: laget(v) }); } },
  utmana: (k, e) => { const v = l.find((x) => x.kod === k); if (!v || dueller.some((d) => d.van === k && d.steg < 3)) { skaka(e); return; } mat('duell_utmana'); duell({ namn: heter(k), lag: laget(v), mina: true, klar: async (q) => { const j = await Vn.utmana(k, q.vagar.slice(0, 3)); tackar({ rubrik: t(j.ok ? 'skickat' : 'utanNat'), stort: ikon('straff', 90), under: j.ok ? t('duellSkickad', heter(k)) : '', glad: j.ok }); } }); },
  duellSvar: (nr) => { const d = hitta(nr); if (d) duell({ namn: heter(d.van), lag: laget(l.find((v) => v.kod === d.van)), deras: d.vagar, mina: true, klar: async (q) => { const j = await Vn.svara(d.nr, q.slappta, q.vagar.slice(0, 3)); tackar({ rubrik: t(j.ok ? 'skickat' : 'utanNat'), stort: `${q.raddade}/3`, under: j.ok ? t('duellSkickad', heter(d.van)) : '', glad: j.ok }); } }); },
  duellSlut: (nr) => { const d = hitta(nr); if (d) duell({ namn: heter(d.van), lag: laget(l.find((v) => v.kod === d.van)), deras: d.vagar, mina: false, klar: async (q) => { const j = await Vn.avsluta(d.nr, q.slappta), vi = d.malA; if (!j.ok) { tackar({ rubrik: t('utanNat'), stort: `${q.raddade}/3`, glad: false }); return; } mat('duell_klar'); tackar({ rubrik: t(vi > q.slappta ? 'vinst' : vi < q.slappta ? 'forlust' : 'lika'), stort: `${vi}–${q.slappta}`, under: heter(d.van), glad: vi >= q.slappta }); } }); },
  duellSett: async (nr) => { dueller = dueller.filter((d) => String(d.nr) !== nr); om(); await Vn.sett(+nr); hamtaVanner(); }, glomMig: () => visaRuta('glom', 0, { typ: 'ruta', rubrik: t('glomMig'), kropp: `<p class="mitt">${t('glomInfo')}</p>`, fot: knapp('glomJa', t('taBort'), { klass: 'tegel stor' }) + knapp('vanner', t('intenu'), { klass: 'lugn' }) }), glomJa: async () => { const ok = await Vn.raderaAllt(); if (ok) { l = []; dueller = []; G.vanmal = 0; } stang(true); lapp(t(ok ? 'glomd' : 'utanNat'), ok ? 'bock' : 'info'); },
});
