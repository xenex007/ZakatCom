/* ============================================================
   Zakat Universelle — Tests Node (moteur + i18n + chargement)
   Usage : node tests/run-tests.mjs
   - Charge tous les modules src/ dans un DOM factice
   - Exécute ZU.selfTest() (tables An'am, Tijara, Zuru, etc.)
   - Vérifie la complétude i18n : chaque clé FR existe en AR et EN
   - Vérifie les nouveaux flux (négoce, hors-sol, périssables, immo)
   ============================================================ */
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

let PASS = 0, FAIL = 0;
const failures = [];
function check(label, cond){
  if(cond){ PASS++; }
  else { FAIL++; failures.push(label); console.error("  ❌ " + label); }
}

/* ---------- DOM factice minimal ---------- */
function dummyEl(){
  const el = {
    style: {}, dataset: {}, children: [], hidden: false, disabled: false,
    value: "", textContent: "", innerHTML: "", className: "", checked: false,
    classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    setAttribute(){}, getAttribute(){ return null; }, removeAttribute(){},
    appendChild(c){ el.children.push(c); return c; },
    addEventListener(){}, removeEventListener(){},
    querySelectorAll(){ return []; }, querySelector(){ return null; },
    cloneNode(){ return dummyEl(); }, focus(){}, remove(){},
    closest(){ return null; }, scrollIntoView(){}
  };
  return el;
}
const documentStub = {
  readyState: "complete",
  documentElement: dummyEl(),
  body: dummyEl(),
  createElement(){ return dummyEl(); },
  getElementById(){ return dummyEl(); },
  querySelector(){ return null; },
  querySelectorAll(){ return []; },
  addEventListener(){}, removeEventListener(){},
  dispatchEvent(){ return true; }
};
globalThis.window = globalThis;
globalThis.document = documentStub;
globalThis.CustomEvent = class { constructor(n, o){ this.type = n; this.detail = o && o.detail; } };
globalThis.requestAnimationFrame = (fn) => fn();
globalThis.scrollTo = () => {};
globalThis.localStorage = {
  _d: {},
  getItem(k){ return this._d[k] != null ? this._d[k] : null; },
  setItem(k, v){ this._d[k] = String(v); },
  removeItem(k){ delete this._d[k]; }
};
globalThis.location = { search: "" };

/* ---------- Chargement des modules (ordre du bundle) ---------- */
const MODULES = ["rules", "i18n-texts", "engine", "core-i18n", "ui-setup", "ui-tijara", "ui-anam", "ui-zuru", "ui-results", "ui-guided", "storage", "guide"];
for(const m of MODULES){
  const src = readFileSync(join(ROOT, "src", m + ".js"), "utf8");
  try {
    (0, eval)(src);
    check("Module " + m + ".js se charge sans erreur", true);
  } catch(e) {
    check("Module " + m + ".js se charge sans erreur (" + e.message + ")", false);
  }
}

const ZU = globalThis.window.ZU;
check("ZU.engine exposé", !!(ZU && ZU.engine));

/* ---------- Intégrité de ZU.RULES (source de vérité fiqh) ---------- */
const R = ZU && ZU.RULES;
check("ZU.RULES exposé (version " + (R && R.meta && R.meta.version) + ")", !!(R && R.meta && R.meta.version));
check("RULES.tijara.rate est un taux valide (0..1)", !!(R && R.tijara && R.tijara.rate > 0 && R.tijara.rate < 1));
check("RULES.zuru.rates contient rain/machine/mixed", !!(R && R.zuru && R.zuru.rates
  && R.zuru.rates.rain > 0 && R.zuru.rates.machine > 0 && R.zuru.rates.mixed > 0));
check("RULES.zuru.nisabKg > 0", !!(R && R.zuru && R.zuru.nisabKg > 0));
check("RULES.anam : nisab 40/30/5 + tranches croissantes", !!(R && R.anam
  && R.anam.sheep.nisab === 40 && R.anam.cattle.nisab === 30 && R.anam.camels.nisab === 5
  && [R.anam.sheep, R.anam.cattle, R.anam.camels].every(sp =>
       sp.brackets.every((b, i) => i === 0 || b.upTo > sp.brackets[i-1].upTo))));
check("RULES.conformity.forbiddenKeywords non vide", !!(R && R.conformity && R.conformity.forbiddenKeywords.length > 0));
check("RULES.tijara.debtMethods : ordre A/B/C + fallback valide", !!(R && R.tijara.debtMethods
  && R.tijara.debtMethods.order.length === 3
  && R.tijara.debtMethods.order.indexOf(R.tijara.debtMethods.fallback) !== -1));
check("ZU.I18N exposé (fr/ar/en)", !!(ZU && ZU.I18N && ZU.I18N.fr && ZU.I18N.ar && ZU.I18N.en));

/* ---------- Auto-tests du moteur (PRD §9 + nouveaux flux) ---------- */
const st = ZU.selfTest(false);
console.log(`[selfTest moteur] ${st.passed}/${st.total} OK`);
check("selfTest moteur : 0 échec", st.failed === 0);
if(st.failed > 0) ZU.selfTest(true);

/* ---------- Scénarios métier supplémentaires ---------- */
const E = ZU.engine;

/* 10 000 moutons en NÉGOCE : pas de table par tête, 2,5 % de la valeur */
const negoce = E.tijara({ debtMethod:"B", nissab:2295000, tradeValue: 10000 * 30000 });
check("Négoce 10 000 moutons → base 300 000 000", negoce.base === 300000000);
check("Négoce 10 000 moutons → Zakat 7 500 000", negoce.zakatDue === 7500000);
check("Négoce : anam() renvoie trade (pas de comptage par tête)", E.anam({mode:"trade", sheepGoats:10000}).reason === "trade");

/* Élevage hors-sol (poulets/lapins/dindes) → canal financier */
check("Hors-sol : anam() renvoie industrial", E.anam({mode:"industrial"}).reason === "industrial");
const poulets = E.tijara({ debtMethod:"B", nissab:2295000, tradeValue: 5000*800 + 500000 });
check("5 000 poulets (4 000 000) + œufs (500 000) → Zakat 112 500", poulets.zakatDue === 112500);

/* Sâ'ima : 45 moutons, pâturage 100 %, Hawl → 1 mouton (PRD ex.) */
const saima = E.anam({ mode:"saima", grazingPercent:100, hawlComplete:true, sheepGoats:45 });
check("Sâ'ima 45 moutons → 1 shâh", saima.applicable && saima.sheepGoats.length === 1 && saima.sheepGoats[0].count === 1);

/* Pâturage < 60 % → pas de zakat par tête */
check("Pâturage 30 % → conditions non remplies", E.anam({ mode:"saima", grazingPercent:30, sheepGoats:100 }).applicable === false);

/* Promotion immobilière : 2,5 % de la valeur marchande */
const promo = E.tijara({ debtMethod:"B", nissab:2295000, propertyForSale: 50000000 });
check("Promo immobilière 50 000 000 → Zakat 1 250 000", promo.zakatDue === 1250000);

/* Immobilier locatif : seuls les loyers épargnés comptent */
const locatif = E.tijara({ debtMethod:"B", nissab:2295000, annualRentals: 3000000 });
check("Locatif : loyers 3 000 000 → Zakat 75 000", locatif.zakatDue === 75000);

/* Cultures périssables (jumhûr) : revenus → 2,5 %, pas de poids */
const perish = E.tijara({ debtMethod:"B", nissab:2295000, perishableRevenue: 4000000 });
check("Périssables : revenus 4 000 000 → Zakat 100 000", perish.zakatDue === 100000);
const zPerish = E.zuru({ school:"jumhur", crops:[{quantityKg:5000, irrigation:"rain", kind:"perishable"}] });
check("Périssables jumhûr : 0 kg dû au poids", zPerish.totalDueKg === 0);

/* Récolte stockable : 1 200 kg pluie → 120 kg ; estimation numéraire 120 × 60 = 7 200 */
const zStaple = E.zuru({ school:"jumhur", crops:[{quantityKg:1200, irrigation:"rain"}] });
check("Blé 1 200 kg pluie → 120 kg dus", zStaple.totalDueKg === 120);
check("Estimation numéraire 120 kg × 60 = 7 200", Math.round(zStaple.totalDueKg * 60) === 7200);
const zMixed = E.zuru({ school:"jumhur", crops:[{quantityKg:1000, irrigation:"mixed"}] });
check("Irrigation mixte 1 000 kg → 75 kg (7,5 %)", zMixed.totalDueKg === 75);

/* Riba : exclu du calcul */
const riba = E.validateRiba({ ribaIncome: 250000 });
check("Riba 250 000 → exclu (Sadaqah)", riba.excluded === true && riba.ribaIncome === 250000);

/* Stock endommagé au prix soldé, obsolètes exclus */
const dmg = E.tijara({ debtMethod:"B", nissab:0, stocks:[{value:1000000}], damagedStock:150000 });
check("Stock 1 000 000 + endommagé 150 000 → base 1 150 000", dmg.base === 1150000);

/* Filtre de conformité (mots-clés haram) */
check("Conformité : 'élevage de porc' bloqué", E.validateConformity({businessType:"élevage de porc"}).compliant === false);
check("Conformité : 'commerce de tissu' accepté", E.validateConformity({businessType:"commerce de gros de tissu"}).compliant === true);
check("Conformité : 'خنزير' bloqué", E.validateConformity({businessType:"تربية خنزير"}).compliant === false);

/* ---------- Complétude i18n : clés du questionnaire présentes en AR et EN ---------- */
const fr = ZU.I18N.fr, ar = ZU.I18N.ar, en = ZU.I18N.en;
const prefixes = ["assisted.", "setup.", "res.", "anam.", "zuru.", "sum.", "rec.", "term.", "animal.", "irrig.", "full.", "debt.", "nisab.", "domain.", "nav.", "home.", "guided.", "footer."];
let missingAr = [], missingEn = [];
for(const k of Object.keys(fr)){
  if(!prefixes.some(p => k.startsWith(p))) continue;
  if(ar[k] == null) missingAr.push(k);
  if(en[k] == null) missingEn.push(k);
}
check("i18n AR complet (manquantes : " + (missingAr.slice(0,8).join(", ") || "aucune") + (missingAr.length>8?"…":"") + ")", missingAr.length === 0);
check("i18n EN complet (manquantes : " + (missingEn.slice(0,8).join(", ") || "aucune") + (missingEn.length>8?"…":"") + ")", missingEn.length === 0);

/* Les clés critiques signalées par l'utilisateur ne doivent plus s'afficher brutes */
for(const k of ["setup.warning.label","setup.warning.text","setup.country.other","setup.nisab.label","setup.nisab.modifiable","setup.nisab.placeholder","setup.nisab.hint"]){
  check("Clé " + k + " définie en FR/AR/EN", fr[k] != null && ar[k] != null && en[k] != null);
}

/* Accents français corrigés */
check("FR : 'Chèques' accentué et explicite", /Chèques reçus, non encore déposés/.test(fr["assisted.cash.checks"]));
check("FR : 'Matières premières' accentué", /Matières premières/.test(fr["assisted.prod.raw"]));
check("FR : 'prêts à vendre' accentué", /prêts à vendre/.test(fr["assisted.prod.fin"]));
check("FR : 'Précédent' accentué", fr["assisted.prev"] === "Précédent");

/* ---------- Bilan ---------- */
console.log("");
console.log(`===== RÉSULTAT : ${PASS} OK / ${FAIL} ÉCHEC(S) =====`);
if(FAIL > 0){
  console.error("Échecs : " + failures.join(" | "));
  process.exit(1);
}
