// Det gemensamma: klubben (K), läget och de funktioner som sidorna ropar på. Fylls i av start.js, hem.js och guide.js.
import { t } from './ord.js';
import { LAGFARG } from './figur.js';
import { MOTMARKEN } from './ikoner.js';
import { SERIER, OPPNAR, slag, kravs, byggtid } from './balans.js';

export const G = { K: null, lage: 'start', vy: null, paus: false, nyheter: [] };
export const S = () => G.K.S;
export const heter = (k) => (slag(k) === 'spelare' ? t('folk.' + k) : t('sak.' + k));
// motståndarlaget: sju lag i varje serie, med namn, färger och märke
export function lagmot(nr, serie) { const [a, b] = LAGFARG[(nr + serie * 2) % 7], egen = S().trojan.farg; const [farg, farg2] = a === egen ? [b === egen ? 'kol' : b, a === egen && b === 'snoe' ? 'kol' : 'snoe'] : [a, b]; return { namn: t(`lag.${serie}.${nr}`), farg, farg2: farg2 === farg ? 'kol' : farg2, monster: ['slat', 'rand', 'brost', 'ok', 'pil', 'ruta', 'stick'][(nr + serie) % 7], marke: MOTMARKEN[(nr * 2 + serie) % 9], motNr: nr + serie * 7 }; }
export const serienamn = (i) => t('serie.' + SERIER[i].k);
export const troja = () => ({ ...S().trojan });
export { OPPNAR, slag, kravs, byggtid };
