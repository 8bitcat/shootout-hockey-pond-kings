// Allt som ligger ovanpå isen: filtarna (sidorna), skyltarna, flygande mynt, lapparna och kön som ser till att bara en ruta visas i taget.
import { ikon } from './ikoner.js';
import { t, tal } from './ord.js';
import { spela } from './ljud.js';
import { kann } from './mobil.js';

export const $ = (s, i = document) => i.querySelector(s), $$ = (s, i = document) => [...i.querySelectorAll(s)];
export const dom = (h) => { const m = document.createElement('template'); m.innerHTML = h.trim(); return m.content.firstElementChild; };
export const vanta = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- knapparna: data-k="namn:värde" ----------
const GOR = new Map(); export const gor = (o) => { for (const k in o) GOR.set(k, o[k]); };
let sparr = () => true, sista = 0; export const setSparr = (f) => { sparr = f; };
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-k]'); if (!b) return; const nu = performance.now(); if (!sparr(b)) return; if (nu - sista < 160) return; const ruta = b.closest('.filt'); if (ruta && nu - +ruta.dataset.t < 300) return; sista = nu;
  const [k, ...v] = b.dataset.k.split(':'), f = GOR.get(k); if (!b.dataset.tyst) spela('klick'); kann('LIGHT'); if (f) f(v.join(':'), b); else console.warn('okänd knapp', k);
});
export function skaka(e) { if (!e) return; e.classList.remove('nej'); void e.offsetWidth; e.classList.add('nej'); spela('nej'); kann('MEDIUM'); }

// ---------- filtarna: sidor och rutor. Allt öppnas av visaRuta ----------
// prio: 0 = spelaren tryckte själv (öppnas direkt), 1 = viktigt, 2 = kan vänta. Prio 1 och 2 ställs i kö och frågar guiden först
let ledig = () => true; export const narLedigt = (f) => { ledig = f; };
export let oppen = null; const ko = []; let sjalva = 0, sistaSjalv = -1e9;
export function visaRuta(id, prio, uppl) {
  if (prio > 0) { if (ko.some((q) => q.id === id)) return null; ko.push({ id, prio, uppl }); ko.sort((a, b) => a.prio - b.prio); return null; }
  stang(true); const u = typeof uppl === 'function' ? uppl() : uppl; if (!u) return null; const r = dom(`<div class="slojan ${u.typ === 'ruta' ? 'mitt' : 'ner'}" data-ruta="${id}"><section class="filt ${u.typ || 'sida'} ${u.klass || ''}" role="dialog" aria-label="${u.rubrik || ''}"><div class="rander"></div>${u.rubrik ? `<h2 class="skylten"><span>${u.rubrik}</span></h2>` : ''}${u.stang === false ? '' : `<button class="stang" data-k="stang" aria-label="${t('stang')}">${ikon('stang', 20)}</button>`}${u.topp ? `<div class="topp">${u.topp}</div>` : ''}<div class="kropp">${u.kropp || ''}</div>${u.fot ? `<div class="fot">${u.fot}</div>` : ''}</section></div>`);
  $('#rutor').append(r); $('.filt', r).dataset.t = performance.now(); oppen = { id, el: r, u, t: performance.now() }; requestAnimationFrame(() => r.classList.add('inne')); if (u.stang !== false) r.addEventListener('click', (e) => { if (e.target === r && performance.now() - oppen?.t > 300) stang(); }); spela(u.ljud || 'oppna'); u.efter?.(r); const sk = $('.skylten', r), kr = $('.kropp', r); if (sk && kr && !u.topp && sk.offsetHeight > 58) kr.style.paddingTop = sk.offsetHeight - 24 + 8 + 'px'; rullkant(r); document.body.classList.toggle('ruta', true); return r;
}
export function stang(tyst) { const o = oppen; if (!o) return; oppen = null; document.body.classList.remove('ruta'); o.el.classList.remove('inne'); o.el.classList.add('ut'); setTimeout(() => o.el.remove(), 210); if (!tyst) { spela('stang'); o.u.vidStang?.(); } }
export function byt(kropp, topp) { if (!oppen) return; const k = $('.kropp', oppen.el), y = k.scrollTop; k.innerHTML = kropp; k.scrollTop = y; if (topp != null) { const e = $('.topp', oppen.el); if (e) e.innerHTML = topp; } rullkant(oppen.el); }
// tonar ut nederkanten och visar hur många rader som är kvar
function rullkant(r) { const k = $('.kropp', r); if (!k) return; const f = () => { const kvar = k.scrollHeight - k.clientHeight - k.scrollTop, y = k.getBoundingClientRect().bottom, n = kvar > 12 ? $$('[data-rad]', k).filter((e) => e.getBoundingClientRect().bottom > y + 8).length : 0; k.classList.toggle('mer', kvar > 12); let m = $('.kvar', r); if (n > 0) { if (!m) { m = dom('<i class="kvar"></i>'); k.after(m); } m.textContent = '▼ ' + t('tillKvar', n); } else m?.remove(); }; k.onscroll = f; requestAnimationFrame(f); }
// nästa i kön. Högst en ruta öppnas av sig själv var femte sekund, och bara när inget annat är öppet
export function kon() { if (!ko.length || oppen || document.hidden || !ledig() || performance.now() - sistaSjalv < (sjalva ? 5000 : 500)) return; const q = ko.shift(); sjalva++; const o = visaRuta(q.id, 0, q.uppl); if (o) { const v = oppen.u.vidStang; oppen.u.vidStang = () => { v?.(); sistaSjalv = performance.now(); }; } sistaSjalv = performance.now(); }
export const koLangd = () => ko.length, tomKon = () => { ko.length = 0; };
gor({ stang: () => stang() });

// ---------- skyltar, lappar och flygande mynt ----------
export function skylt(text, klass = '', ms = 1200) { const h = $('#skyltar'); h.innerHTML = ''; const e = dom(`<div class="storskylt ${klass}"><span>${text}</span></div>`); h.append(e); const q = e.firstChild, st = parseFloat(getComputedStyle(q).fontSize), plats = innerWidth * 0.88; if (q.scrollWidth > plats) { const ny = st * plats / q.scrollWidth * 0.97; q.style.fontSize = Math.max(25, ny) + 'px'; if (ny < 25) e.classList.add('bryt'); } const B = document.body.classList; B.add('skyltar'); setTimeout(() => e.classList.add('ut'), ms); setTimeout(() => { e.remove(); if (!$('.storskylt')) B.remove('skyltar'); }, ms + 260); }
export function bubbla(q, text) { for (const o of $$('.bubbla')) if (o.textContent === text) o.style.display = 'none'; const e = dom(`<b class="bubbla" style="left:${Math.max(40, Math.min(innerWidth - 40, q.x))}px;top:${Math.max(110, q.y)}px">${text}</b>`); $('#skyltar').append(e); setTimeout(() => e.remove(), 1100); }
let sistRad = ''; const rader = [];
export function lapp(text, ik = 'info', klass = '') { if (sistRad === text && rader.length) return; rader.push([text, ik, klass]); if (rader.length === 1) nastaLapp(); }
function nastaLapp() { const r = rader[0]; if (!r) return; sistRad = r[0]; const e = dom(`<div class="lappen ${r[2]}">${ikon(r[1], 26)}<span>${r[0]}</span></div>`); $('#lappar').append(e); setTimeout(() => e.classList.add('ut'), 2300); setTimeout(() => { e.remove(); rader.shift(); sistRad = ''; nastaLapp(); }, 2520); }
const mitten = (e) => { if (e && 'x' in e && !(e instanceof Element)) return e; const r = (e || document.body).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
// mynten flyger i en båge från källan till räknaren, som räknar upp och studsar
export function flyg(fran, till, sort, n = 7, klar) {
  const a = mitten(fran), e = typeof till === 'string' ? $(till) : till, b = mitten(e); if (!e) { klar?.(); return; } const lugn = document.body.classList.contains('lugn'); if (lugn) n = 2;
  for (let i = 0; i < n; i++) { const m = dom(`<i class="flyger">${ikon(sort, 26)}</i>`); $('#flyg').append(m); const sx = a.x + (Math.random() - 0.5) * 70, sy = a.y + (Math.random() - 0.5) * 40, mx = (sx + b.x) / 2 + (Math.random() - 0.5) * 120, my = Math.min(sy, b.y) - 40 - Math.random() * 60, bild = []; for (let k = 0; k <= 10; k++) { const u = k / 10, w = 1 - u; bild.push({ transform: `translate(${w * w * sx + 2 * w * u * mx + u * u * b.x - 13}px,${w * w * sy + 2 * w * u * my + u * u * b.y - 13}px) scale(${1.15 - u * 0.35}) rotate(${u * 300}deg)` }); }
    m.animate(bild, { duration: 560 + i * 20, delay: i * 55, easing: 'ease-in', fill: 'both' }).onfinish = () => { m.remove(); spela(sort === 'puck' ? 'puckin' : 'mynt', 0.6); studsa(e); if (i === n - 1) klar?.(); }; }
}
export function studsa(e) { e?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 190 }); }
export function rakna(e, fran, till, ms = 600, fore = '') { if (!e) return; const t0 = performance.now(), id = e.dataset.rak = String(Math.random()); const f = () => { if (e.dataset.rak !== id) return; const u = Math.min(1, (performance.now() - t0) / ms); e.textContent = fore + tal(Math.round(fran + (till - fran) * (1 - (1 - u) ** 2))); if (u < 1) requestAnimationFrame(f); }; f(); }
// skärmbyten tonar genom snö
export async function tona(f) { const e = $('#tona'); e.classList.add('pa'); await vanta(200); await f(); await vanta(30); e.classList.remove('pa'); }
export const stapel = (del, text = '', klass = '') => `<div class="stapel ${klass}"><u style="width:${Math.max(0, Math.min(1, del)) * 100}%"></u>${text ? `<span>${text}</span>` : ''}</div>`;
export const knapp = (k, text, { ik = '', klass = '', av = false, fast = '' } = {}) => `<button class="knapp ${klass}${av ? ' av' : ''}" data-k="${k}" ${fast}>${ik ? ikon(ik, 24) : ''}<span>${text}</span></button>`;
export const klocka = (s) => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, q = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${q}` : `${m}:${q}`; };
