// Småsakerna runt spelet: betygsfrågan i glada stunder och paketen som uppdaterar spelet av sig självt.
import { hamta, spara, tillagg, mat8, oppnaLank } from './mobil.js';
import { APP_STORE_ID, VERSION, WEB } from './config.js';

// Apples egen betygsruta. Tidigast tredje speldagen eller tredje glada stunden, och högst var 120:e dag
export function gladStund(orsak, speldagar) {
  const B = { antal: 0, senast: 0, ...hamta('betyg') }, R = tillagg('InAppReview') || window.__betygProv; B.antal++; B.orsak = orsak; const dags = !!R && (speldagar >= 3 || B.antal >= 3) && Date.now() - B.senast > 120 * 864e5; if (dags) B.senast = Date.now(); spara('betyg', B);
  if (dags) { mat8('betyg', 'visad'); setTimeout(async () => { try { await R.requestReview(); } catch { /* Apple bestämmer själv */ } }, 1300); } return dags;
}
export function skrivOmdome() { mat8('betyg', 'knapp'); oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); }

const nyare = (a, b) => { const [x, y] = [a, b].map((v) => String(v).split('.').map(Number)); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
let letar = false;
async function letaPaket(U) {
  if (letar) return; letar = true;
  try { const r = await fetch(`${WEB}version.json?${Date.now()}`, { cache: 'no-store' }), v = r.ok ? await r.json() : {}; if (v.zip && /^[0-9a-f]{64}$/.test(v.sha256 || '') && nyare(v.version, VERSION)) { const finns = ((await U.list())?.bundles || []).find((b) => b.version === v.version && b.status !== 'error'), p = finns || await U.download({ version: v.version, url: WEB + v.zip, checksum: v.sha256 }); if (p?.id) await U.next({ id: p.id }); } } catch (e) { console.warn('uppdateringen', e?.message || e); } finally { letar = false; }
}
export function hallUppdaterad() { const U = tillagg('CapacitorUpdater'); if (!U) return; Promise.resolve(U.notifyAppReady()).catch(() => {}); setTimeout(() => letaPaket(U), 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) letaPaket(U); }); }
