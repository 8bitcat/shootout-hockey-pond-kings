// Köpen i App Store. Varan delas ut och sparas i samma stund som köpet bokförs. ?testkop=1 låtsas köpa i proven.
import { BUNDLE } from './config.js';
import { ADRESS, tillagg, mat8 } from './mobil.js';
import { SPR } from './ord.js';

// engang = köps en gång och kan återställas. dollar visas bara på webben: i appen står … tills App Store har svarat
export const VAROR = {
  kit: { dollar: '$2.99', kr: 29, engang: true }, klubben: { dollar: '$11.99', kr: 119, engang: true }, berta: { dollar: '$5.99', kr: 59, engang: true }, crew: { dollar: '$3.99', kr: 39, engang: true },
  tryck: { dollar: '$3.99', kr: 39, engang: true }, pase: { dollar: '$0.99', kr: 12 }, lada: { dollar: '$5.99', kr: 59 },
};
const LATSAS = ADRESS.has('testkop'), PRIS = new Map(), butiken = () => tillagg('NativePurchases'), hela = (k) => `${BUNDLE}.${k}`;
const kort = (s) => { const k = String(s || '').replace(BUNDLE + '.', ''); return k in VAROR ? k : null; };
let bok = { levererad: () => false, skriv() {}, dela() {}, ager: () => false }, hander = () => {}, pagar = 0;
export const kopplaBok = (b) => { bok = b; };
export const pris = (k) => PRIS.get(k)?.text || (butiken() ? '…' : VAROR[k].dollar), harPris = (k) => !butiken() || PRIS.has(k), kanKopa = () => !!butiken() || LATSAS;
const belopp = (k) => PRIS.get(k)?.belopp || VAROR[k].kr, valuta = (k) => PRIS.get(k)?.valuta || 'SEK';
// hur mycket mer man får per krona i den stora lådan, och hur mycket man sparar på Hela klubben, räknat på App Stores egna priser
export const merILadan = () => Math.max(0, Math.floor((250 / belopp('lada')) / (40 / belopp('pase')) * 100 - 100));
export const klubbenSparar = () => Math.max(0, Math.floor(100 - belopp('klubben') / (['berta', 'crew', 'tryck'].filter((k) => !bok.ager(k)).reduce((s, k) => s + belopp(k), 0) + belopp('lada') * 0.8) * 100));   // bara det som inte redan är köpt

// vad ett antal puckar är värt i pengar, räknat på puckpåsens pris i App Store. Tomt tills priset är känt
export function motsvarar(n) { const p = PRIS.get('pase'); if (!n || (butiken() && !p)) return ''; const v = (p ? p.belopp : 0.99) / 40 * n; try { return '≈ ' + new Intl.NumberFormat(SPR, { style: 'currency', currency: p?.valuta || 'USD', maximumFractionDigits: v >= 100 ? 0 : undefined }).format(v); } catch { return ''; } }

// ett kvitto från App Store: dela ut varan en enda gång
function kvitto(tx) { const k = kort(tx?.productIdentifier), nr = String(tx?.transactionId ?? tx?.id ?? ''); if (!k || tx.revocationDate || (nr && bok.levererad(nr))) return null; if (nr) bok.skriv(nr); bok.dela(k); return k; }
// svarar: klart · avbrutet · vantar · fel · webben · har
export async function kop(k, plats) {
  const v = VAROR[k]; if (!v) return 'fel'; if (v.engang && bok.ager(k)) return 'har'; mat8('kopStart', k, plats); const B = butiken();
  if (!B) { if (!LATSAS) return 'webben'; bok.dela(k); mat8('kop', k, v.kr, 'SEK', plats); return 'klart'; }
  pagar++;
  try { const tx = await B.purchaseProduct({ productIdentifier: hela(k), productType: 'inapp', quantity: 1, isConsumable: !v.engang }); if (!kvitto(tx) && !tx?.transactionId) bok.dela(k); mat8('kop', k, belopp(k), valuta(k), plats); return 'klart'; } catch (e) {
    const s = String(e?.message ?? e ?? ''); if (/cancel/i.test(s)) { mat8('kopAvbrutet', k, plats, 'avbrot'); return 'avbrutet'; } if (/pending|deferred/i.test(s)) { mat8('kopVantar', k, plats); return 'vantar'; } mat8('kopFel', k, plats, s.slice(0, 80)); return 'fel';
  } finally { pagar--; }
}
// hämtar tillbaka engångsköpen. Svarar med antalet, eller 'webben' / 'fel'
export async function aterstall(tyst = false) {
  const B = butiken(); if (!B) return LATSAS ? 0 : 'webben';
  try { if (!tyst) { mat8('aterstall'); await B.restorePurchases(); } const svar = await B.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true }); let n = 0; for (const tx of svar?.purchases || []) if (kvitto(tx)) n++; return n; } catch { return 'fel'; }
}
export async function oppna(nar) {
  hander = nar; const B = butiken(); if (!B) return; B.addListener?.('transactionUpdated', (tx) => { const k = kvitto(tx); if (!k) return; if (!pagar) mat8('kop', k, belopp(k), valuta(k), 'sent'); hander(k); });
  setTimeout(() => aterstall(true).then((n) => { if (n > 0) hander(null); }), 3000);
  try { const svar = await B.getProducts({ productIdentifiers: Object.keys(VAROR).map(hela), productType: 'inapp', vantaTills: true }); for (const p of svar?.products || []) { const k = kort(p.identifier || p.productIdentifier); if (k && p.priceString) PRIS.set(k, { text: String(p.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '), belopp: +p.price || VAROR[k].kr, valuta: p.currencyCode || 'USD' }); } hander(null); } catch { /* priserna kommer vid nästa start */ }
}
