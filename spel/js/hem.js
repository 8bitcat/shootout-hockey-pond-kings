// Rinken sedd från backen: startskärmen med pungarna, seriefanan, lapparna i kanten, prislapparna på plats och matchbiljetten.
import { V, T, PLATSER, kamera, skugga, visaRinken, rinkval, harHemma, fyllPublik, studsa as studsaHus, paSkarm, konfetti, stro, traffarHus } from './varld.js';
import { slang } from './form.js';
import { akare, rorAkare, malvakt, rorMalvakt, UTSEENDE } from './figur.js';
import { berta } from './hus.js';
import { G, S, heter, lagmot, serienamn, troja } from './spel.js';
import { $, $$, dom, stapel, klocka, oppen, rakna, studsa, gor, skylt } from './ui.js';
import { ikon, marke } from './ikoner.js';
import { t, tal, tiden, SPR } from './ord.js';
import * as B from './balans.js';
import { musik, publiken, spela } from './ljud.js';

let folk = null, tid = 0, visat = { mynt: 0, puckar: 0 }, zoom = null, skrivet = '';
export function lagaRinken() { rinkval(S().rink); visaRinken(S().har, S().bygger); fyllPublik(S().publik, S().trojan.farg); }
// laget tränar på isen, och Brevis står i målet
function ut() {
  bort(); const g = new T.Group(), f = S().femman.map((k, i) => { const a = akare(UTSEENDE[k], troja()); a.userData.v = i * 2.1; g.add(a); return a; }), m = malvakt('brevis', troja()); m.position.set(0, 0, -B.IS.mal + 0.8); g.add(m); let b = null; if (S().har.garage && S().rink !== 'fjall') { b = berta(); g.add(b); } V.scen.add(g); folk = { g, f, m, b };
}
export function bort() { document.body.classList.remove('film'); if (folk) slang(folk.g); folk = null; }
export const vyn = (direkt) => { kamera(0, 47, 55, 0, 0, -2, { fart: 2.6, fov: 42, direkt }); skugga(0, -4, 34); };
export function hemma(direkt = true) { V.hemma = true; lagaRinken(); ut(); vyn(direkt); zoom = null; G.lage = 'hem'; $('#hem').classList.remove('dold'); musik('hem'); publiken(0.06); skrivet = ''; rita(true); }
// kameran åker till ett bygge och tillbaka
export function titta(k, ms = 2400) { const p = PLATSER[k]; if (!p || G.lage !== 'hem' || !harHemma(k)) return; zoom = { slut: performance.now() + ms }; const x = Math.max(-9, Math.min(9, p[0])); kamera(x * 0.6, 17 + p[1], p[2] + 25, x, 1.5 + p[1] * 0.4, p[2], { fart: 2.8, fov: 42 }); }
export function fardigt(k) { lagaRinken(); if (!harHemma(k)) return; studsaHus(k); titta(k); const p = PLATSER[k]; setTimeout(() => { konfetti(p[0], p[2] + 1, ['tegel', 'senap', 'gradde']); stro(p[0], 0.6, p[2] + 1, 24, { kraft: 5, upp: 3, s: 0.24 }); V.jubel = 1; spela('bygg'); publiken(0.8, 'jubel'); }, 420); }

// en film på rinken. Allt ovanpå göms så länge, och ett tryck hoppar över
function film(ms, klar) { zoom = { slut: performance.now() + ms, film: 1, klar, t: 0 }; document.body.classList.add('film'); }
function filmSlut() { const z = zoom; zoom = null; document.body.classList.remove('film'); if (V.tand) V.tand = 99; vyn(); z.klar?.(); }
// ny serie: kameran åker runt rinken medan lamporna tänds och konfettin faller
export function serierunda(namn, klar) { if (G.lage !== 'hem' || V.lugn) { klar(); return; } film(4200, klar); V.tand = 0.001; V.jubel = 1.5; zoom.runda = 1; spela('niva'); publiken(1, 'jubel'); setTimeout(() => zoom?.runda && skylt(namn, '', 2300), 700); }
// den nya spelaren åker in, bromsar så att isen sprutar och vinkar till publiken
export function nykomling(k) { const a = folk?.f[S().femman.indexOf(k)]; if (!a || V.lugn) return; a.userData.ny = 0; film(2900); kamera(0, 7.5, 21, 0, 1, 5, { fart: 6, fov: 42, direkt: true }); spela('skar'); }
function insteg(a, dt) {
  const u = a.userData, f = u.ny; u.ny += dt; const k = Math.min(1, u.ny / 1.05), w = 1 - (1 - k) ** 2, brom = u.ny > 0.8; a.position.x = -9 + w * 9; a.position.z = 1 + w * 5.5; a.rotation.order = 'YXZ'; a.rotation.y = brom ? a.rotation.y * (1 - Math.min(1, dt * 11)) : Math.atan2(9, 5.5);
  if (f <= 0.8 && brom) { stro(a.position.x + 0.5, 0.1, a.position.z + 0.2, 34, { kraft: 3.4, upp: 4.2, s: 0.15, vx: 3 }); spela('skar', 1); publiken(0.8, 'jubel'); V.jubel = 1; }
  rorAkare(a, dt, { fart: brom ? 0 : 8, svang: brom && u.ny < 1.15 ? 0.4 : 0, jubel: u.ny > 1.2, tid }); if (u.ny > 2.8 || !zoom) { u.ny = null; u.mjuk = 1; }
}
export function steg(dt) {
  tid += dt; if (zoom && performance.now() > zoom.slut) { if (zoom.film) filmSlut(); else { zoom = null; vyn(); } } if (!folk) return;
  if (zoom?.runda) { zoom.t += dt; const v = 0.35 + zoom.t * 1.35, R = 30 - zoom.t * 1.5, n = Math.floor(zoom.t / 0.55); kamera(Math.sin(v) * R, 15 - zoom.t, Math.cos(v) * R * 1.05, 0, 1.6, -1, { fart: 9, fov: 50, direkt: zoom.t < 0.05 }); if (n !== zoom.k) { zoom.k = n; konfetti((n % 3 - 1) * 5, -3 + n % 2 * 7, [S().trojan.farg, S().trojan.farg2, 'senap']); } }
  folk.f.forEach((a, i) => { if (a.userData.ny != null) { insteg(a, dt); return; } const u = tid * 0.42 + i * 2.1, R = 5.6 + Math.sin(tid * 0.3 + i) * 1.3, x = Math.cos(u) * R, z = Math.sin(u) * R * 2 - 1, dx = -Math.sin(u) * R, dz = Math.cos(u) * R * 2; const mj = a.userData.mjuk > 0 ? (a.userData.mjuk -= dt / 1.4, Math.min(1, dt * 3.5)) : 1; a.position.x += (x - a.position.x) * mj; a.position.z += (z - a.position.z) * mj; a.rotation.order = 'YXZ'; a.rotation.y = Math.atan2(dx, dz); rorAkare(a, dt, { fart: 4.4, svang: -0.25, tid }); }); rorMalvakt(folk.m, dt, { tid, fart: Math.cos(tid) * 0.6 }); folk.m.position.x = Math.sin(tid) * 0.7;
  if (folk.b) { const u = tid * 0.22 % 4, l = 12, x = u < 1 ? -8 : u < 2 ? -8 + (u - 1) * 16 : u < 3 ? 8 : 8 - (u - 3) * 16, z = u < 1 ? -l + u * 2 * l : u < 2 ? l : u < 3 ? l - (u - 2) * 2 * l : -l; folk.b.position.set(x, 0, z + 2); const r = [0, Math.PI / 2, Math.PI, -Math.PI / 2][Math.floor(u)]; let d = (r - folk.b.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; folk.b.rotation.y += d * Math.min(1, dt * 4); }
  if (!oppen) lappar(); }

// ---------- lapparna på byggplatserna ----------
let kantR = [];
function lappar() {
  const h = $('#prislappar'); h.classList.toggle('borta', !!zoom); if (zoom) return; const K = G.K, l = []; for (const b of S().bygger) if (harHemma(b.k)) l.push([b.k, `t${b.k}`, `<button class="platslapp bygg" data-k="bygget:${b.k}">${ikon('bygge', 20)}<b data-slut="${b.slut}">${klocka((b.slut - Date.now()) / 1000)}</b></button>`]);
  if (S().guide > 90) K.hyllan.filter((k) => (B.RINKEN[k] || B.FJALL[k]) && harHemma(k) && K.lage(k) === 'kop').slice(0, 3).forEach((k) => l.push([k, 'p' + k + K.niva(k), `<button class="platslapp" data-k="saken:${k}"><small>${heter(k)}</small><span>${ikon('mynt', 18)}<b>${tal(B.pris(k, K.niva(k) + 1))}</b></span></button>`]));
  const nyckel = SPR + l.map((q) => q[1]).join(); if (h.dataset.n !== nyckel) { h.dataset.n = nyckel; h.innerHTML = l.map((q) => q[2]).join(''); }
  l.forEach((q, i) => { const e = h.children[i], p = PLATSER[q[0]], s = paSkarm(p[0], p[1] + 2.6, p[2]), w = e.offsetWidth / 2 + 6, y = Math.max(170, Math.min(innerHeight - 330, s.y)), kant = Math.max(0, ...kantR.filter((r) => r.top < y + 4 && r.bottom > y - e.offsetHeight - 4).map((r) => r.right)); e.style.transform = `translate(${Math.min(innerWidth - w, Math.max(w + kant, s.x))}px,${y}px) translate(-50%,-100%)`; });
}
// skriver om allt ovanpå rinken
export function rita(tvinga) {
  if (G.lage !== 'hem') return; const K = G.K, s = S(), i = K.serie, nast = K.tillSerie(), mot = K.motstandare(), L = lagmot(mot.nr, mot.serie), n = K.nasta(), fest = K.festKlar(), gron = s.guide > 90;
  const del = s.niva >= B.SISTA ? Math.min(1, s.sp / K.sasongMal) : s.poang / B.poangVid(s.niva), kanter = gron ? [K.gavaKlar() && ['gava', 'gava', 1], K.oppet('uppdrag') && ['uppdrag', 'uppdrag', K.dagensUppdrag().some((u) => u.klar && !u.tagen)], K.oppet('dagens') && ['dagens', 'dagens', !K.dagensKlar()], K.spolaKlar() && ['spola', 'berta', 1], K.sjalvmalKlar() && ['sjalvmal', 'malis', 1], fest && ['festen', 'eld', 1], K.sasongKlar() && ['sasongen', 'cupen', 1], K.gastKvar() && ['gast', 0, 1], K.oppet('bana') && !K.banaKlar() && ['bana', 'skjut', 1]].filter(Boolean).sort((a, b) => !!b[2] - !!a[2]).slice(0, 6) : [];
  const html = `<header class="plank"><button class="pung" data-k="butik:mynt" id="kMynt">${ikon('mynt', 26)}<b>${tal(visat.mynt)}</b></button><button class="pung" data-k="butik:puckar" id="kPuck">${ikon('puck', 26)}<b>${tal(visat.puckar)}</b>${gron && s.antal > 1 ? '<i>+</i>' : ''}</button><button class="lapp" data-k="inst" aria-label="${t('inst')}">${ikon('kugge', 24)}<small>${t('inst')}</small></button></header>
    <button class="fana" data-k="cupen"><span class="mrk">${marke(s.trojan.marke, s.trojan.farg, s.trojan.farg2, 46)}<b>${s.niva}</b></span><span class="txt"><strong>${serienamn(i)}</strong>${stapel(del, s.niva >= B.SISTA ? `${Math.min(s.sp, K.sasongMal)}/${K.sasongMal}` : `${s.poang}/${B.poangVid(s.niva)}`)}<small>${nast ? t('tillSerien', nast.kvar, serienamn(i + 1)) : s.niva >= B.SISTA ? t('sasong', s.sasong + 1) : t('sistaSerien')}</small></span><span class="pub">${ikon('publik', 22)}<b>${tal(s.publik)}</b><small>${t('supportrar')}</small></span></button>
    <div class="kanten">${kanter.map(([k, ik, p]) => `<button class="tygmarke" data-k="${k}">${ik ? ikon(ik, 32) : marke(K.gasten(), s.trojan.farg, s.trojan.farg2, 32)}<small>${t('kant.' + k)}</small>${p ? '<i class="prick"></i>' : ''}</button>`).join('')}</div>
    <div class="golv">${n && gron ? `<button class="nasta" data-k="saken:${n.k}">${ikon(ikonFor(n.k), 26)}<span><small>${n.l === 'kop' ? t('rackerTill') : t('nasta')}</small><b>${heter(n.k)}</b></span>${stapel(Math.min(1, s.mynt / n.p), `${tal(Math.min(s.mynt, n.p))}/${tal(n.p)}`)}</button>` : ''}
    <section class="biljett ${fest ? 'fest' : ''}"><div class="info">${marke(L.marke, L.farg, L.farg2, 50)}<div><small>${fest ? t('festMatch', K.festen().n + 1) : t('motet')}</small><b>${L.namn}</b><span class="styrka">${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= styrkan(mot) ? 'pa' : ''}"></i>`).join('')}</span><em>${ikon('mynt', 18)}+${tal(K.vinst * (s.fullsatt ? 2 : 1))}${s.fullsatt ? ` <u>${t('fullsatt')}</u>` : ''}${mot.sno ? ikon('sno', 18) : ''}</em></div></div><button class="spelaknapp" data-k="spela">${ikon('spela', 34)}<b>${t('spela')}</b></button></section></div>
    <nav class="repet">${[['rinken', 'rinken', K.hyllan.some((k) => (B.RINKEN[k] || B.FJALL[k]) && K.lage(k) === 'kop')], ['laget', 'laget', K.oppet('laget') && Object.keys(B.SPELARE).some((k) => K.lage(k) === 'kop') || Object.keys(B.TRANING).some((k) => K.lage(k) === 'kop')], ['cupen', 'cupen', 0], ['vanner', 'vanner', G.vanprick], ['butik', 'butik', G.butikprick]].map(([k, ik, p]) => `<button class="vimpel v-${k}" data-k="${k}">${ikon(ik, 30)}<small>${t('flik.' + k)}</small>${p && gron ? '<i class="prick"></i>' : ''}</button>`).join('')}</nav>`;
  if (html !== skrivet || tvinga) { skrivet = html; $('#hemytan').innerHTML = html; kantR = $$('.tygmarke').map((e) => e.getBoundingClientRect()); } raknare();
}
const styrkan = (m) => Math.max(1, Math.min(5, Math.round((m.styrka / G.K.lagets().fart - 0.7) * 6)));
export const ikonFor = (k) => ({ bank: 'rinken', is: 'fart', stuga: 'rinken', sarg: 'bygge', kiosk: 'butik', ljus: 'eld', garage: 'berta', laktare: 'publik', tavla: 'uppdrag', tak: 'rinken', koja: 'rinken', kata: 'eld', bastu: 'eld', torn: 'stjarna', lift: 'rinken' }[k] || (B.TRANING[k] ? k : 'vanner'));
// räknarna går mot det riktiga värdet. Flygande mynt kan hålla dem kvar tills de landat
let halls = 0; export const hall = (ms) => { halls = performance.now() + ms; setTimeout(raknare, ms + 20); };
export function raknare() { if (performance.now() < halls) return; for (const [k, id] of [['mynt', '#kMynt'], ['puckar', '#kPuck']]) { const v = S()[k]; if (visat[k] === v) continue; const e = $(id); if (e) { rakna($('b', e), visat[k], v, 500); if (v > visat[k]) studsa(e); } visat[k] = v; skrivet = ''; } }
export function nollRakna() { visat = { mynt: S().mynt, puckar: S().puckar }; }
export function klockor() { $$('[data-slut]').forEach((e) => { const s = (+e.dataset.slut - Date.now()) / 1000; e.textContent = e.dataset.form === 'tid' ? tiden(s) : klocka(s); }); }
// tryck på isen eller husen
export function tryck(x, y) { if (zoom?.film) { filmSlut(); return; } const k = traffarHus(x, y); if (!k) return; const e = dom(`<button data-k="${S().bygger.some((b) => b.k === k) ? 'bygget' : 'saken'}:${k}" hidden></button>`); studsaHus(k); document.body.append(e); e.click(); e.remove(); }
void gor;
