// ALLA siffror i Pond Kings: matchen, straffarna, publiken, priserna, väntan, puckarna, gåvorna och köpen.
//
// Så hänger det ihop: PUBLIKEN är motorn. En vinst ger ett mynt per supporter. Allt man bygger, tränar och värvar lockar fler
// supportrar. Matcherna ger dessutom POÄNG, och poängen höjer klubbnivån (1–40), som öppnar nya saker på hyllan.
// Varje nivå har ett visst antal matcher (matcherVid), och sakerna på nivåns hylla kostar tillsammans just de matcherna.

// ---------- isen (meter) och matchen ----------
export const IS = { b: 9.8, l: 22, mal: 18.4, stolpe: 1.9, djup: 1.4, horn: 4 };   // halva bredden, halva längden, mållinjen, halva målet
export const MATCH = { perioder: 3, sek: 30, tekning: 1.1, malpaus: 2.4, periodpaus: 1.3 };
export const AK = {
  fart: 8.6, gas: 19, glid: 1.5, puckfart: 0.92,          // toppfart, acceleration, friktion och farten med pucken
  skott: 25, pass: 16.5, puckfriktion: 0.42, studs: { sarg: 0.72, sno: 0.18 },
  tag: 1.25, peta: 1.35, petar: 0.62,                      // räckvidd för att ta pucken, peta loss den och chansen per sekund
  tackla: { fart: 15, tid: 0.3, vila: 1.5, ned: 1.05, rack: 1.5 },
  snofall: 0.86,                                           // allt går så här mycket trögare i snöfall
  utvisad: 12, utvisning: 0.45,                            // sekunder på bänken och risken när man tacklar någon utan puck
};
export const MALIS = { fart: 6.4, reaktion: 0.2, rack: 0.9, ut: 1.7 };       // målvakterna i matchen vid styrka 1
// motståndarnas styrka växer med klubbnivån, precis som laget gör när man tränar
export const styrkaMot = (n) => 0.7 + 0.0125 * (n - 1);
export const TRANAT = { fart: 0.013, skott: 0.015, pass: 0.022, kropp: 0.024, malis: 0.022, straff: 0.008 };   // per träningsnivå
export const LATT = [0.62, 0.72, 0.8, 0.86];               // de första matcherna är snällare

// ---------- straffarna ----------
export const STRAFF = {
  start: 13, slapp: 4.6, fart: 8.4, skott: 21, black: 26,  // avstånd till målet, där skottet går, fart, skottfart och längsta streck
  hojd: 2.0, rack: 1.0, antal: 5,
};
// målvakternas sätt: lagg = hur sent han hänger med, fart = i sidled, hog = hur bra han är på höga skott, lut = sida han drar åt
export const MALVAKTER = {
  nybor: { lagg: 0.62, fart: 2.5, hog: 0.45, lut: 0.35 },
  muren: { lagg: 0.24, fart: 5.4, hog: 0.66, lut: 0.12 }, katten: { lagg: 0.2, fart: 6.2, hog: 0.85, lut: 0.25 },
  stolpen: { lagg: 0.4, fart: 4.2, hog: 1, lut: -0.2 }, farfar: { lagg: 0.5, fart: 3.8, hog: 0.7, lut: 0.45 },
  tvillingen: { lagg: 0.24, fart: 5.6, hog: 0.72, lut: -0.4 }, isbjorn: { lagg: 0.42, fart: 4, hog: 0.9, lut: 0.1 },
};
export const DAGENS_MALVAKT = ['muren', 'katten', 'stolpen', 'farfar', 'tvillingen', 'isbjorn'];
export const POANG_STRAFF = { mal: 150, stil: 50 };        // stil: hur nära stolpen eller ribban och hur mycket dekis

// ---------- hyllan: allt man köper för mynt ----------
// r = klubbnivån där det första köpet öppnar, steg = nivåer mellan köpen, max = högsta nivå, v = pris mot de andra på samma hylla
export const RINKEN = {
  bank: { r: 1, steg: 5, max: 8, v: 0.8, tid: 60 }, is: { r: 2, steg: 6, max: 7, v: 0.9, tid: 600 },
  stuga: { r: 3, steg: 6, max: 6, v: 1, tid: 600 }, sarg: { r: 8, steg: 6, max: 6, v: 1.1, tid: 2700 },
  kiosk: { r: 11, steg: 5, max: 6, v: 1.1, tid: 2700 }, ljus: { r: 14, steg: 5, max: 6, v: 1.1, tid: 7200 },
  garage: { r: 18, steg: 4, max: 6, v: 1.1, tid: 7200 }, laktare: { r: 22, steg: 3, max: 6, v: 1.2, tid: 7200 },
  tavla: { r: 27, steg: 3, max: 5, v: 1.1, tid: 21600 }, tak: { r: 33, steg: 2, max: 4, v: 1.3, tid: 21600 },
};
export const TRANING = {
  fart: { r: 1, steg: 2, max: 20, v: 1 }, skott: { r: 2, steg: 2, max: 19, v: 1 }, pass: { r: 3, steg: 3, max: 13, v: 0.9 },
  malis: { r: 4, steg: 3, max: 12, v: 1 }, straff: { r: 5, steg: 2, max: 19, v: 0.9 }, kropp: { r: 7, steg: 3, max: 11, v: 0.95 },
};
// egenskapen (g) märks på isen. Fyra spelare finns från början, 24 värvas
export const EGENSKAPER = ['langskott', 'tvarstopp', 'raket', 'limmet', 'bjornen', 'ogat', 'hogt', 'gladje'];
const VARVA = [
  ['pim', 6, 'raket'], ['otto', 8, 'bjornen'], ['saga', 9, 'ogat'], ['bruno', 11, 'langskott'], ['tuva', 12, 'tvarstopp'], ['enzo', 14, 'limmet'],
  ['mabel', 15, 'gladje'], ['kasper', 17, 'hogt'], ['ling', 18, 'raket'], ['torvald', 20, 'bjornen'], ['nadia', 21, 'ogat'], ['felix', 23, 'limmet'],
  ['greta', 24, 'langskott'], ['amadou', 25, 'tvarstopp'], ['iris', 27, 'hogt'], ['bjarne', 28, 'gladje'], ['yuna', 29, 'raket'], ['pavel', 31, 'langskott'],
  ['rosa', 32, 'limmet'], ['sven', 33, 'bjornen'], ['zoe', 35, 'tvarstopp'], ['milo', 36, 'ogat'], ['freja', 37, 'hogt'], ['kung', 39, 'gladje'],
];
export const START = { hugge: 'bjornen', nick: 'raket', dolly: 'ogat' };        // skogshuggaren, tonåringen och bagaren. Brevis står i mål
export const SPELARE = Object.fromEntries(VARVA.map(([k, r, g], i) => [k, { r, g, nr: 10 + i * 3, steg: 1, max: 1, v: 0.9 }]));
// fjällsjön, den andra rinken: öppnar efter första säsongen. r = steget i säsongen, sedan ett nytt köp var femte steg
export const FJALL = { koja: { r: 0, tid: 600 }, kata: { r: 1, tid: 600 }, bastu: { r: 2, tid: 1800 }, torn: { r: 3, tid: 1800 }, lift: { r: 4, tid: 1800 } };
export const FJALLTOPP = 5, FJALLSTEG = 5;
export const ALLT = { ...RINKEN, ...TRANING, ...SPELARE };
export const slag = (k) => (RINKEN[k] || FJALL[k] ? 'rink' : TRANING[k] ? 'traning' : 'spelare');
export const BORJAR = { fart: 1, skott: 1, pass: 1, malis: 1, kropp: 1, straff: 1 };

export const SISTA = 40;
export const kravs = (k, n) => FJALL[k] ? FJALL[k].r + (n - 1) * FJALLSTEG : ALLT[k].r + (n - 1 - (BORJAR[k] || 0)) * ALLT[k].steg;
export const HYLLA = Array.from({ length: SISTA + 1 }, () => []);
export const TOPP = {};
for (const k in ALLT) {
  TOPP[k] = BORJAR[k] || 0;
  while (TOPP[k] < ALLT[k].max && kravs(k, TOPP[k] + 1) < SISTA) { TOPP[k]++; HYLLA[kravs(k, TOPP[k])].push(k); }
}
for (const k in FJALL) TOPP[k] = FJALLTOPP;
const VIKT = HYLLA.map((l) => l.reduce((s, k) => s + ALLT[k].v, 0) || 1);

// ---------- publiken, poängen och priserna ----------
export const PUBLIK = 80, VAXT = 1.13;
export const publikVid = (n) => PUBLIK * VAXT ** (n - 1);
export const ANDEL_KOP = 0.75;                             // så stor del av nivåns nya supportrar kommer av köpen, resten av matcherna
export const perKop = (n) => (n > 35 ? 1.15 : Math.min(1.42, 0.98 + n * 0.022)); // matcher per köp: tätt i början, glesare sedan
export const matcherVid = (n) => Math.max(2.4, HYLLA[n].length) * perKop(n);
export const POANG = { vinst: 3, straffvinst: 2, straffforlust: 1, forlust: 1 };
export const poangVid = (n) => Math.round(matcherVid(n) * 1.9);
export const BETALT = { vinst: 1, forlust: 0.4, mal: 0.04, maxmal: 5 };   // mynt per supporter, och per eget mål
export const extraVid = (n) => Math.min(1.55, 0.98 + n * 0.035); // gåvor, uppdrag, kiosken och dagens straffar ovanpå matcherna, mätt av balansagenten
export const publikAv = (k, n) => { if (FJALL[k]) return publikVid(SISTA) * 0.022; const r = kravs(k, n); return (publikVid(r + 1) - publikVid(r)) * ANDEL_KOP * ALLT[k].v / VIKT[r]; };
export const publikAvMatch = (n, p) => (publikVid(n + 1) - publikVid(n)) * (1 - ANDEL_KOP) * p / poangVid(Math.min(n, SISTA - 1));
export function jamnt(x) { if (x < 100) return Math.round(x / 5) * 5; const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; }
export function pris(k, n) { if (FJALL[k]) return jamnt(publikVid(SISTA) * (3.1 + 0.07 * kravs(k, n))); if (k === 'bank' && n === 1) return 75; if (k === 'fart' && n === 2) return 90; const r = kravs(k, n); return jamnt(publikVid(r) * matcherVid(r) * extraVid(r) * ALLT[k].v / VIKT[r]); }

// ---------- serierna och det som öppnar ----------
export const SERIER = [{ k: 'dammen', n: 1 }, { k: 'byn', n: 7 }, { k: 'dalen', n: 16 }, { k: 'kusten', n: 24 }, { k: 'riks', n: 31 }, { k: 'vinter', n: 37 }];
export const OPPNAR = { uppdrag: 2, vanner: 1, dagens: 5, laget: 6, tackling: 8, duell: 9, pokal: 10, meny: 11, troja: 12, snofall: 16, sjalvmal: 17, bana: 13, gast: 15, uppstall: 18, utvisning: 19, spola: 20, fest: 22 };

// ---------- säsongerna ----------
// På klubbnivå 40 samlas matchpoängen till säsongens pokal. Nästa säsong har starkare lag, en ny pokal och en ny tröja
export const SASONG = { forsta: 60, poang: 120, steg: 6, starkare: 0.04, tak: 0.24, puckar: 30 };   // steg = poäng per steg på fjällsjön
export const SASONGMONSTER = ['istapp', 'guld', 'natt'];   // går bara att vinna, ett per säsong

// ---------- gästlaget varje månad och veckans straffbana ----------
// regeln: dubbel = varje mål räknas dubbelt, storm = snöstorm, halt = hal is, resten är lagets egenskaper mot vårt
export const GASTER = { tomtar: { dubbel: 1 }, snogubbar: { storm: 1, fart: 0.95 }, pingviner: { halt: 1 }, renar: { fart: 1.18, kropp: 0.6 }, pension: { pass: 2, skott: 1.1, fart: 0.88 }, troll: { kropp: 1.9, skott: 1.15, fart: 0.88 } };
export const GASTMANAD = ['snogubbar', 'pingviner', 'renar', 'pension', 'troll', 'renar', 'pingviner', 'pension', 'renar', 'troll', 'snogubbar', 'tomtar'];
export const GASTPUCKAR = 10;
export const BANOR = ['burkar', 'tva', 'smalt'];           // burkar på ribban, två målvakter, ett smalt mål
export const BANA = { skott: 5, puckar: 5, lon: 1.2, burk: 200, smal: 0.55, burkar: [-1.45, -0.72, 0, 0.72, 1.45] };

// ---------- väntan och hoppen ----------
export const byggtid = (k, n) => { if (FJALL[k]) return n === 1 ? FJALL[k].tid : 60; const B = RINKEN[k]; if (!B) return 0; return n === 1 ? B.tid : B.tid > 2700 && n < 4 ? 600 : 60; };
export const HOPP = [[60, 2], [600, 6], [2700, 15], [7200, 29], [21600, 62]];
export function hoppPris(s) { if (s <= 3) return 0; let i = HOPP.findIndex(([t]) => s <= t); if (i < 0) i = HOPP.length - 1; if (!i) return HOPP[0][1]; const [t0, p0] = HOPP[i - 1], [t1, p1] = HOPP[i]; return Math.ceil(p0 + (p1 - p0) * Math.min(1, (s - t0) / (t1 - t0))); }

// ---------- medan man är borta: värmestugan och kiosken ----------
export const BORTA = { stuga: 0.022, kiosk: 0.03, tak: 8, menybonus: 0.1 };   // vinster per timme och nivå, och högst så många timmar

// ---------- puckar (köpvalutan) ----------
export const BORJA = { mynt: 0, puckar: 10 };
export const PUCKAR = { niva: 3, serie: 10, dagens: 3, uppdrag: 1, trean: 2, forstaVinst: 1 };
export const FULLSATT = { pris: 20, ganger: 2 };            // en fullsatt kväll: nästa vinst betalar dubbelt
export const MARKEN = { tuss: 0, gran: 25, stjarna: 30, fisk: 30, anka: 40, blixt: 40, flinga: 50, alg: 50, bjorn: 60, ratt: 60, krona: 80, kung: 120 };
export const MONSTER = { slat: 0, rand: 25, brost: 30, ruta: 40, ok: 40, stick: 60, pil: 60, retro: null, zick: 80, norrsken: 110 };
export const FARGER = ['tegel', 'gran', 'himmel', 'senap', 'plommon', 'natt', 'rosa', 'turkos', 'snoe', 'kol'];
export const JUBEL = { mossa: 0, glid: 40, flyg: 60, dans: 80, spela: 100 };
export const KOPMONSTER = ['fjall', 'karo', 'blixtrand', 'snokorn', 'hav'];   // följer bara med Tröjfabriken
const summa = (o) => Object.values(o).reduce((a, b) => a + (b || 0), 0);
export const ALLT_UTSEENDE = summa(MARKEN) + summa(MONSTER) + summa(JUBEL);

// ---------- varje dag. En missad dag tar aldrig något ----------
export const GAVOR = [{ m: 0.8 }, { p: 3 }, { m: 1 }, { p: 4 }, { m: 1.3, p: 2 }, { p: 5 }, { m: 2, p: 10 }];   // m = i vinster, p = puckar
export const SVIT = { per: 0.05, max: 0.5 };
export const UPPDRAG = { mal: 6, pass: 12, raddning: 8, vinst: 2, straff: 4, tackling: 5, nolla: 1 };
export const UPPDRAGSLON = 0.4;
export const DAGENSLON = { bas: 0.4, mal: 0.16 };
export const SPOLA = { lon: 0.7, sek: 40 };                 // köra Berta själv, en gång om dagen
export const SJALVMAL = { lon: 0.12, skott: 8 };            // per räddning i målvaktsträningen, en gång om dagen
export const FEST = { matcher: 3, lon: 1.5, puckar: 6 };    // Vinterfesten, en gång i veckan
export const DAGENS_DUBBEL = 2;                            // så många matcher om dagen ger dubbla poäng
export const POKAL = { mal: 40, puckar: 5 };                // veckopokalen: mål tillsammans

// ---------- uppställningarna ----------
export const UPPSTALL = { jamn: [0, 0], anfall: [0.35, 0], forsvar: [-0.35, 0], brett: [0, 0.4], kassen: [0.2, -0.45] };

// ---------- köpen för riktiga pengar ----------
export const KOPEN = {
  kit: { puckar: 60, mynt: 1200, monster: 'retro' }, berta: { byggnader: 1.25 }, crew: { lag: 1 }, tryck: { utseende: 1 },
  pase: { puckar: 40 }, lada: { puckar: 250 }, klubben: { ger: ['berta', 'crew', 'tryck'], puckar: 200 },
};
export const ERBJUD = { pass: 3, serie: 1 };                 // startväskan: tidigast tredje passet, efter en vinst i Byserien
