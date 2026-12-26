// Delad straff: en bild med strecket på isen, målvakten och poängen, ritad på en canvas.
import { APP_STORE_ID } from './config.js';
import { fardigBild } from './bilder.js';
import { FARG } from './form.js';
import { IS, STRAFF } from './balans.js';
import { t, tal } from './ord.js';
import { mat8 } from './mobil.js';

const B = 1080, H = 1350, ladda = (src) => new Promise((ok) => { if (!src) { ok(null); return; } const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
// gör filen direkt, så att delningen kan öppnas i samma tryck
export async function delbild({ vag, poang, namn, foto }) {
  try {
    const c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'), F = FARG, bit = (f, ...p) => { x.fillStyle = f; x.beginPath(); p.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); };
    x.fillStyle = '#a9d4ea'; x.fillRect(0, 0, B, H); for (let i = 0; i < 7; i++) bit(i % 2 ? '#b9deef' : '#9ccae3', [0, 210 + i * 170], [B, 120 + i * 190], [B, 190 + i * 190], [0, 330 + i * 170]);
    // målet är uppe och pucken nere. S = punkter per meter
    const S = 74, X = (u) => B / 2 + u * S, Z = (z) => 330 + z * S; x.strokeStyle = F.tegel; x.lineWidth = 9; x.beginPath(); x.moveTo(0, Z(0)); x.lineTo(B, Z(0)); x.stroke(); bit('#7fb6dc', ...[-2.6, -2.1, -1.1, 1.1, 2.1, 2.6].map((u, i) => [X(u), Z([0, 1.3, 2.1, 2.1, 1.3, 0][i])])); x.lineWidth = 6; x.strokeRect(X(-7.4), Z(5.4), 0.1, 0.1);
    for (const u of [-5.2, 5.2]) { x.beginPath(); for (let i = 0; i <= 14; i++) x.lineTo(X(u) + Math.cos(i / 14 * 6.283) * 150, Z(6) + Math.sin(i / 14 * 6.283) * 150); x.stroke(); x.fillStyle = F.tegel; x.fillRect(X(u) - 12, Z(6) - 12, 24, 24); }
    bit('#ffffffaa', [X(-IS.stolpe), Z(0)], [X(-IS.stolpe * 0.8), Z(-1.1)], [X(IS.stolpe * 0.8), Z(-1.1)], [X(IS.stolpe), Z(0)]); x.strokeStyle = F.tegel; x.lineWidth = 16; x.beginPath(); x.moveTo(X(-IS.stolpe), Z(0)); x.lineTo(X(-IS.stolpe * 0.8), Z(-1.1)); x.lineTo(X(IS.stolpe * 0.8), Z(-1.1)); x.lineTo(X(IS.stolpe), Z(0)); x.stroke();
    const p = [...vag.p, [vag.x, 0]], skala = Math.min(1, 8 / STRAFF.start); for (const [f, w] of [[F.natt, 40], [F.senap, 24]]) { x.strokeStyle = f; x.lineWidth = w; x.lineJoin = x.lineCap = 'round'; x.beginPath(); p.forEach(([a, b]) => x.lineTo(X(a), Z(b * skala))); x.stroke(); } x.fillStyle = F.mork; x.beginPath(); x.ellipse(X(p[0][0]), Z(p[0][1] * skala), 40, 28, 0, 0, 7); x.fill(); bit(F.senap, ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const r = i % 2 ? 26 : 58, a = i * 0.6283 - 1.5708; return [X(vag.x) + Math.cos(a) * r, Z(0) + Math.sin(a) * r]; }));
    // fanan överst, porträttet och poängen
    bit(F.natt, [0, 0], [B, 0], [B, 168], [0, 190]); bit(F.senap, [0, 190], [B, 168], [B, 180], [0, 202]); x.fillStyle = F.gradde; x.textAlign = 'center'; const skriv = (s, y, st, max, a = B / 2) => { x.font = `${st}px Rubrik, serif`; x.fillText(s, a, y, max); }; skriv('Shootout Hockey: Pond Kings', 118, 72, B - 90);
    bit(F.gradde, [40, H - 330], [B - 30, H - 350], [B - 40, H - 40], [30, H - 50]); x.strokeStyle = F.senap; x.lineWidth = 8; x.strokeRect(62, H - 322, B - 126, 258); const i = await ladda(fardigBild(foto)); if (i) { x.imageSmoothingQuality = 'high'; x.drawImage(i, 84, H - 306, 226, 226); }
    x.fillStyle = F.natt; skriv(namn, H - 216, 74, 640, 660); x.fillStyle = F.tegel; skriv(t('poangLang', tal(poang)), H - 106, 96, 640, 660);
    const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9)); return b && { fil: new File([b], 'pond-kings.jpg', { type: 'image/jpeg' }), poang };
  } catch { return null; }
}
export async function delaNu(d) {
  const text = t('delaText', tal(d?.poang || 0)), url = `https://apps.apple.com/app/id${APP_STORE_ID}`; mat8('dela', 'straff');
  if (d && navigator.canShare?.({ files: [d.fil] })) { try { await navigator.share({ files: [d.fil], text: `${text} ${url}` }); return 'delad'; } catch (e) { if (e?.name === 'AbortError') return 'avbruten'; } }
  return window.flerspel8?.dela({ id: APP_STORE_ID, text, titel: 'Pond Kings' });
}
