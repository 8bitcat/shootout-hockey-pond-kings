// Vännerna: en sexsiffrig kod, dagens straffar, straffdueller och veckopokalen mot spelets egen server.
// Inga namn lämnar telefonen. Varje fråga får fyra sekunder på sig och kastar aldrig: utan nät svarar den {ok: false, fel: 'nat'}.
import { SERVER } from './config.js';
import { hamta, spara, glom } from './mobil.js';

const siffror = (s) => String(s ?? '').replace(/[^0-9]/g, '');
export const idag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function jag() { let i = hamta('jag'); if (!i) { i = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); spara('jag', i); } return i; }
export const kod = () => hamta('kod');
export const namn = (k) => hamta('smeknamn', {})[k] || '', doep = (k, n) => { const s = hamta('smeknamn', {}); s[k] = String(n || '').trim().slice(0, 16); spara('smeknamn', s); };

async function ropa(vag, data) {
  const av = new AbortController(), tid = setTimeout(() => av.abort(), 4000);
  try { const r = await fetch(SERVER + vag, data ? { method: 'POST', signal: av.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: jag(), ...data }) } : { signal: av.signal, cache: 'no-store' }), j = await r.json(); return j && typeof j === 'object' ? j : { ok: false, fel: 'nat' }; } catch { return { ok: false, fel: 'nat' }; } finally { clearTimeout(tid); }
}
// anmäler telefonen. Servern svarar med koden. Det som inte gick att skicka förra gången skickas nu
export async function anmal(nytt = {}) {
  const v = { ...hamta('anmald', { sprak: 'en' }), ...nytt }; spara('anmald', v); let tz = 0; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || new Date().getTimezoneOffset(); } catch { tz = new Date().getTimezoneOffset(); }
  const j = await ropa('/reg', { ...v, tz }); if (!/^[0-9]{6}$/.test(j.kod || '')) return null; spara('kod', j.kod); const kvar = hamta('osant'); if (kvar && (await ropa('/dag', kvar)).ok) glom('osant'); return j.kod;
}
async function fraga(vag, data) { let j = await ropa(vag, data); if (j.fel === 'id' && await anmal()) j = await ropa(vag, data); return j; }
export async function laggTill(text) { const k = siffror(text); if (k.length !== 6) return { ok: false, fel: 'kod' }; if (k === kod()) return { ok: false, fel: 'egen' }; const j = await fraga('/van', { kod: k }); if (j.ok) spara('vanner', j.vanner || []); return j; }
export async function taBort(k) { const j = await fraga('/van/bort', { kod: k }); if (j.ok) spara('vanner', hamta('vanner', []).filter((v) => v.kod !== k)); return j; }
// vännerna med dagens poäng, veckans mål och öppna dueller
export async function lista(vecka) {
  const vag = () => `/vanner?id=${encodeURIComponent(jag())}&dag=${idag()}&vecka=${vecka}`; let j = await ropa(vag()); if (j.fel === 'id' && await anmal()) j = await ropa(vag());
  if (!Array.isArray(j.vanner)) return { vanner: hamta('vanner', []), dueller: [], utanNat: true }; if (j.kod) spara('kod', j.kod); spara('vanner', j.vanner); return { vanner: j.vanner, dueller: j.dueller || [] };
}
export async function beratta(d) { const r = { dag: idag(), ...d }, j = await fraga('/dag', r); if (j.fel === 'nat') spara('osant', r); return j; }
// duellen: utmana med tre ritade straffar, svara med sina egna, eller lämna resultatet
export const utmana = (k, vagar) => fraga('/duell', { kod: k, vagar }), svara = (nr, slappta, vagar) => fraga('/duell/svar', { nr, slappta, vagar }), avsluta = (nr, slappta) => fraga('/duell/slut', { nr, slappta }), sett = (nr) => fraga('/duell/sett', { nr });
export async function raderaAllt() { const j = await ropa('/bort', {}); if (!j.ok) return false; for (const k of ['jag', 'kod', 'vanner', 'osant', 'anmald', 'smeknamn']) glom(k); return true; }
