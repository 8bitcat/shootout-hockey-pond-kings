// Telefonen: tilläggen i appen, sparminnet, mätningen, vibrationen och länkarna. I en webbläsare blir allt tyst och ofarligt.
const forsok = (f, annars = null) => { try { const v = f(); return v ?? annars; } catch { return annars; } };
export const ADRESS = new URLSearchParams(forsok(() => location.search, ''));
export const iTelefonen = () => forsok(() => window.Capacitor.isNativePlatform(), false);
export const tillagg = (n) => (iTelefonen() ? forsok(() => window.Capacitor.Plugins[n]) : null);
export const mat = (vad, falt) => forsok(() => window.stats8.h(vad, falt));
export const mat8 = (f, ...a) => forsok(() => window.stats8[f](...a));

const FORE = 'pondkings:', minne = new Map();
export function hamta(k, annars = null) { const r = forsok(() => localStorage.getItem(FORE + k)) ?? minne.get(k); return r == null ? annars : forsok(() => JSON.parse(r), annars); }
export function spara(k, v) { const r = JSON.stringify(v); try { localStorage.setItem(FORE + k, r); return true; } catch { minne.set(k, r); return false; } }
export function glom(k) { minne.delete(k); forsok(() => localStorage.removeItem(FORE + k)); }

export const oppnaLank = (u) => forsok(() => window.open(u, '_blank'));
let vibb = true; export const setVibb = (v) => { vibb = v; };
export function kann(hur = 'LIGHT') { if (!vibb) return; const h = tillagg('Haptics'); if (h) Promise.resolve(forsok(() => h.impact({ style: hur }))).catch(() => {}); else forsok(() => navigator.vibrate?.(hur === 'HEAVY' ? 26 : 7)); }
