// Spelar upp det som synt.js räknar ut. publiken() styr sorlet runt rinken och musik() byter låt med en mjuk övergång.
import { hamta, spara } from './mobil.js';
import { NAMN } from './synt.js';

export const reglage = { ljud: true, musik: true, vibb: true, lugn: false, ...hamta('reglage') };
const STYRKA = { klick: 0.35, nej: 0.4, tick: 0.3, oppna: 0.35, stang: 0.3, krita: 0.3, mynt: 0.35, puckin: 0.4, kop: 0.55, bygg: 0.65, niva: 0.6, gava: 0.55, skar: 0.32, puck: 0.55, pass: 0.5, skott: 0.75, tog: 0.4, sarg: 0.7, sarglatt: 0.45, sno: 0.55, stolpe: 0.75, raddning: 0.8, tackling: 0.85, ajda: 0.4, visselpipa: 0.4, spola: 0.4, lur: 0.5, mal: 0.6, jubel: 0.65, oj: 0.55 }, LATAR = ['hem', 'match', 'straffar'];
let ac = null, ut = null, mus = null, trad = null, lat = null, vill = 'hem', sorl = null; const bank = new Map();

export function vack() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
  ac = new K(); const jamn = ac.createDynamicsCompressor(); ut = ac.createGain(); mus = ac.createGain(); ut.connect(jamn); mus.connect(jamn); jamn.connect(ac.destination); nivaer(0.01);
  const forst = ['klick', 'skar', 'skott', 'krita', 'raddning', 'mal', 'jubel', 'oj', 'stolpe', 'sorl', vill], alla = [...new Set([...forst, ...NAMN])], fick = (n, v) => { const b = ac.createBuffer(1, v.length, 22050); b.copyToChannel(v, 0); bank.set(n, b); if (n === vill) musik(vill, true); if (n === 'sorl' && sorl === null) starta(); };
  const har = () => import('./synt.js').then(async (m) => { for (const n of alla) if (!bank.has(n)) { fick(n, m.rakna(n)); await new Promise((r) => setTimeout(r, 30)); } });
  try { trad = new Worker(new URL('./synt.js', import.meta.url), { type: 'module' }); trad.onmessage = ({ data: [n, v] }) => fick(n, v); trad.onerror = () => { trad = null; har(); }; alla.forEach((n) => trad.postMessage(n)); } catch { har(); }
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume().catch(() => {}); });
function nivaer(k = 0.2) { if (!ac) return; ut.gain.setTargetAtTime(reglage.ljud ? 0.95 : 0, ac.currentTime, k); mus.gain.setTargetAtTime(reglage.musik ? 0.3 : 0, ac.currentTime, k); }
export function stall(k, v) { reglage[k] = v; spara('reglage', reglage); nivaer(); }
export function spela(n, styrka = 1) { const b = ac?.state === 'running' && reglage.ljud ? bank.get(n) : null; if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = LATAR.includes(n) ? 1 : 0.96 + Math.random() * 0.08; g.gain.value = (STYRKA[n] ?? 0.5) * styrka; s.connect(g).connect(ut); s.start(); }
let mal = 0; function starta() { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bank.get('sorl'); s.loop = true; g.gain.value = 0; s.connect(g).connect(ut); s.start(); sorl = g; publiken(mal); }
// hur mycket publiken sorlar just nu (0–1). utrop = 'jubel' eller 'oj'
export function publiken(n, utrop) { if (utrop) { spela(utrop, n); return; } mal = n; if (sorl) sorl.gain.setTargetAtTime(n * 0.55, ac.currentTime, 0.5); }
export function musik(n, tvinga) { if (n === vill && lat && !tvinga) return; vill = n; if (!ac || (lat && lat.n === n)) return; const b = bank.get(n); if (!b) return; const nu = ac.currentTime, f = lat; if (f) { f.g.gain.setTargetAtTime(0, nu, 0.3); f.s.stop(nu + 1.6); } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, nu + 0.1, 0.4); s.connect(g).connect(mus); s.start(nu + 0.05); lat = { n, s, g }; }
export const lage = () => ({ ac: ac?.state, bank: bank.size, lat: lat?.n });
