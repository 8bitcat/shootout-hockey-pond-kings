// Alla texter. {0} byts mot ett värde. {0#vinst|vinster} väljer böjning efter talet, och polskan har tre former.
import { hamta, ADRESS } from './mobil.js';
export const SPRAKEN = { en: 'English', sv: 'Svenska', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', nl: 'Nederlands', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', pl: 'Polski', tr: 'Türkçe', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu' };
export let SPR = 'en'; let nu = {}, reserv = {}, antal = new Intl.PluralRules('en'), skriv = new Intl.NumberFormat('en');
function telefonens() { const l = [ADRESS.get('sprak'), hamta('sprak'), ...(navigator.languages || [navigator.language])]; for (const s of l) { const k = String(s || '').toLowerCase().split(/[-_]/)[0], m = { no: 'nb', nn: 'nb', in: 'id' }[k] || k; if (SPRAKEN[m]) return m; } return 'en'; }
export async function hamtaOrd(k = telefonens()) {
  reserv = (await import('./sprak/en.js')).default; try { nu = k === 'en' ? reserv : (await import(`./sprak/${k}.js`)).default; SPR = k; } catch { nu = reserv; SPR = 'en'; }
  antal = new Intl.PluralRules(SPR); skriv = new Intl.NumberFormat(SPR, { maximumFractionDigits: 0 }); document.documentElement.lang = SPR;
}
export const tal = (n) => { n = Math.round(n); if (n < 1e6) return skriv.format(n).replace(/\s/g, '\u00a0'); return new Intl.NumberFormat(SPR, { maximumFractionDigits: 1 }).format(n / 1e6) + 'M'; };
const boj = (n, former) => { const f = former.split('|'), r = antal.select(Number(n)); if (f.length > 2) return r === 'one' ? f[0] : r === 'few' ? f[1] : f[2]; return r === 'one' ? f[0] : f[1] ?? f[0]; };
export function t(k, ...v) { const s = nu[k] ?? reserv[k]; if (s === undefined) return k; return s.replace(/\{(\d)(?:#((?:[^{}]|\{\d\})*))?\}/g, (_, i, f) => (f ? boj(v[i], f).replace(/\{(\d)\}/g, (__, j) => (typeof v[j] === 'number' ? tal(v[j]) : v[j])) : typeof v[i] === 'number' ? tal(v[i]) : v[i] ?? '')); }
export const finnsOrd = (k) => reserv[k] !== undefined;
// 2 tim 5 min · 45 min · 30 s
export function tiden(s) { s = Math.max(0, Math.ceil(s)); if (s < 60) return t('tid.s', s); const m = Math.ceil(s / 60); if (m < 60) return t('tid.m', m); return m % 60 ? t('tid.hm', Math.floor(m / 60), m % 60) : t('tid.h', m / 60); }
