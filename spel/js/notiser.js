// Påminnelserna. Spelet frågar själv först, efter en vinst. Högst två om dagen, aldrig 21–09, och bara om sådant som väntar.
import { t, SPR } from './ord.js';
import { hamta, spara, tillagg, mat, ADRESS } from './mobil.js';
import * as Vn from './vanner.js';

const P = { svar: '', token: '', timme: 17, ...hamta('notiser') }, minns = () => spara('notiser', P), LATSAS = ADRESS.has('testnotis') ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null;
const lokala = () => tillagg('LocalNotifications') || LATSAS, push = () => tillagg('PushNotifications'), NR = [710, 711, 712, 713, 714, 715];
let laget = () => ({});
export const finns = () => !!lokala(), pa = () => P.svar === 'ja', skaFraga = () => finns() && !P.svar;
const dagen = (n, min) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(Math.max(10, Math.min(20, P.timme)), min, 0, 0); return d.getTime(); };
const vaken = (ms) => { const d = new Date(ms); if (d.getHours() >= 21) d.setDate(d.getDate() + 1); if (d.getHours() >= 21 || d.getHours() < 9) d.setHours(9, 10, 0, 0); return d.getTime(); };
export function planen(nu = Date.now()) {
  const l = laget(), f = []; for (const [i, b] of (l.byggen || []).slice(0, 2).entries()) if (b.slut - nu > 9e5) f.push([NR[i], b.slut, t('n.bygget', b.namn)]);
  if (l.malvakt) f.push([NR[2], dagen(1, 0), t('n.malvakt', l.malvakt)]); else f.push([NR[2], dagen(1, 0), t('n.isen')]); f.push([NR[3], dagen(2, 15), t('n.gavan')], [NR[4], dagen(4, 5), t('n.kiosken')], [NR[5], dagen(9, 0), t('n.saknad')]);
  const dagar = {}; return f.map(([id, ms, body]) => ({ id, body, ms: vaken(ms) })).filter((q) => { const d = new Date(q.ms).toDateString(); dagar[d] = (dagar[d] || 0) + 1; return q.ms > nu && dagar[d] < 3; });
}
const taBort = async () => { try { await lokala()?.cancel?.({ notifications: NR.map((id) => ({ id })) }); } catch { /* inget planerat */ } };
async function planera() { const L = lokala(); if (!pa() || !L?.schedule) return; try { if ((await L.checkPermissions()).display !== 'granted') return; await taBort(); await L.schedule({ notifications: planen().map((q) => ({ id: q.id, title: 'Pond Kings', body: q.body, schedule: { at: new Date(q.ms), allowWhileIdle: true } })) }); } catch (e) { console.warn('påminnelser', e?.message); } }
async function anmalPush() { const p = push(); if (!p) return; try { let r = (await p.checkPermissions()).receive; if (r === 'prompt') r = (await p.requestPermissions()).receive; if (r === 'granted') await p.register(); } catch { /* provar igen nästa start */ } }
export async function svara(ja) {
  P.svar = ja ? 'ja' : 'nej'; minns(); if (!ja) { mat('notis_nej'); await taBort(); halsa(true); return; }
  try { const L = lokala(); let r = (await L.checkPermissions()).display; if (r !== 'granted' && r !== 'denied') r = (await L.requestPermissions()).display; mat(r === 'granted' ? 'notis_ja' : 'notis_nej'); if (r !== 'granted') { P.svar = 'nej'; minns(); return; } } catch { /* saknas */ } anmalPush();
}
// servern får veta att telefonen är vaken, men högst var tionde minut eller när något har ändrats
let sagt = 0, forra = ''; export function halsa(tvinga) { const l = laget(), v = { sprak: SPR, token: pa() ? P.token : null, niva: l.niva || 1, svit: l.svit || 0, lag: l.lag }, nyckel = JSON.stringify(v); if (!tvinga && nyckel === forra && Date.now() - sagt < 6e5) return; sagt = Date.now(); forra = nyckel; Vn.anmal(v); }
export function starta(f) {
  laget = f; P.timme = new Date().getHours(); minns(); lokala()?.addListener?.('localNotificationActionPerformed', () => mat('notis_oppnad')); const p = push(); p?.addListener?.('pushNotificationActionPerformed', () => mat('notis_oppnad')); p?.addListener?.('registration', (r) => { if (r?.value && r.value !== P.token) { P.token = r.value; minns(); halsa(true); } }); if (pa()) anmalPush();
  document.addEventListener('visibilitychange', () => { if (document.hidden) planera(); else { taBort(); halsa(); } }); taBort(); halsa(true);
}
