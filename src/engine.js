/* ============================================================
   Zakat Universelle — MOTEUR DE CALCUL (Bloc 2) — effort MAX
   Fonctions PURES et testables. Sources : voir PRD §4 & §9.
   Aucune dépendance, aucun effet de bord.
   ⚖️ Toutes les VALEURS de règles (taux, seuils, tables, mots-clés)
   sont lues depuis ZU.RULES (src/rules.js, chargé AVANT ce module) :
   les rectifications des savants ne touchent jamais ce fichier.
   ============================================================ */
(function(){
  "use strict";
  var ZU = (window.ZU = window.ZU || {});

  var RULES = ZU.RULES;
  if(!RULES){ try{ console.error('[ZU.engine] ZU.RULES manquant — charger src/rules.js AVANT engine.js'); }catch(e){} return; }

  /* Coercition numérique sûre : NaN/Infini -> 0 ; montants forcés >= 0 */
  function num(x){ var n=(typeof x==='number')?x:parseFloat(String(x==null?'':x).replace(',','.')); return isFinite(n)?n:0; }
  function pos(x){ return Math.max(0, num(x)); }

  var RATE = RULES.tijara.rate;                      // §3.1 — 2,5 % = 1/40
  var Z_RATE = RULES.zuru.rates;                     // §5.3 — 'ushr / nisf al-'ushr / mixte
  var SAIMA_MIN = RULES.anam.saimaMinGrazingPercent; // §4.1 — seuil sâ'ima (%)

  /* -------------------- DOMAINE A : TIJARA -------------------- */
  function tijara(inp){
    inp = inp || {};
    var stocks = (inp.stocks||[]).reduce(function(s,x){ return s + pos(x&&x.value); }, 0);
    var prod = inp.production||{};
    var production = pos(prod.rawMaterials) + pos(prod.workInProgress) + pos(prod.finishedGoods);
    var cash = inp.cash||{};
    var cashTotal = pos(cash.cashRegister) + pos(cash.bankAccount) + pos(cash.checks);
    var recCertain = (inp.receivables||[]).filter(function(r){ return r && RULES.tijara.receivables.includedStatuses.indexOf(r.status)!==-1; })
                       .reduce(function(s,r){ return s + pos(r.amount); }, 0);

    var tradeValue = pos(inp.tradeValue);              // cheptel de négoce -> Zakat al-Tijara (sur la valeur)
    var propertyForSale = pos(inp.propertyForSale);    // promotion immobilière : biens destinés à la revente
    var perishableRevenue = pos(inp.perishableRevenue);// revenus épargnés des cultures périssables (jumhûr)
    var annualRentals = pos(inp.annualRentals);        // loyers perçus et épargnés (les murs restent exonérés)
    var damagedStock = pos(inp.damagedStock);          // articles endommagés, à leur prix soldé réel (obsolètes = 0, exclus)
    var sharesValue = pos(inp.sharesValue);            // actions/parts : assiette calculée par engine.shares()
    var totalAssets = stocks + production + cashTotal + recCertain + tradeValue + propertyForSale + perishableRevenue + annualRentals + damagedStock + sharesValue;

    // Dettes : court terme en entier ; long terme = échéance annuelle uniquement
    var effectiveDebts = (inp.debts||[]).reduce(function(s,d){
      if(!d) return s;
      return s + ((d.term==='long') ? pos(d.annualInstallment) : pos(d.amount));
    }, 0);

    var method = (RULES.tijara.debtMethods.order.indexOf(inp.debtMethod)!==-1) ? inp.debtMethod : RULES.tijara.debtMethods.fallback;
    var base;
    if(method==='A'){ base = totalAssets - effectiveDebts; }
    else if(method==='C'){ var liquid = cashTotal + recCertain; base = totalAssets - Math.min(liquid, effectiveDebts); }
    else { base = totalAssets; } // B : non-déduction
    base = Math.max(0, base);                          // garde : jamais négatif

    // Quote-part d'associé : la Zakat est individuelle (Volet1 §2). On applique
    // le pourcentage AVANT le Nisab, qui s'apprécie sur la richesse propre.
    var sharePercent = (inp.sharePercent!=null) ? Math.max(0, Math.min(100, pos(inp.sharePercent))) : 100;
    base = base * sharePercent / 100;

    var nissab = pos(inp.nissab);
    var reached = nissab>0 ? (base >= nissab) : (base>0);
    var zakatDue = reached ? Math.round(base * RATE) : 0;

    return { method:method, stocks:stocks, production:production, cash:cashTotal,
             receivablesCertain:recCertain, tradeValue:tradeValue,
             propertyForSale:propertyForSale, perishableRevenue:perishableRevenue, annualRentals:annualRentals, damagedStock:damagedStock,
             sharesValue:sharesValue, sharePercent:sharePercent,
             totalAssets:totalAssets, effectiveDebts:effectiveDebts,
             base:base, nissab:nissab, nissabReached:reached, zakatDue:zakatDue };
  }

  /* -------------------- ACTIONS / PARTS / FONDS (Volet1 §1) --------------------
     Fonction PURE : détermine la fraction ZAKATABLE des titres, ensuite
     injectée dans tijara() via l'entrée sharesValue.
       intent : 'trading' | 'longterm' | 'unknown'
       method (si longterm) : 'zakatableAssets' | 'dividends' | 'fullValue'
     Retourne base=0 si la société acquitte elle-même la Zakat (anti-double). */
  function shares(inp){
    inp = inp || {};
    if(!inp.has) return { base:0, methodUsed:null, excluded:false, ihtiyat:false };
    if(inp.companyPaysZakat && RULES.shares.antiDoubleZakat)
      return { base:0, methodUsed:'companyPays', excluded:true, ihtiyat:false };

    if(inp.intent==='trading')
      return { base:pos(inp.marketValue), methodUsed:'trading', excluded:false, ihtiyat:false };

    if(inp.intent==='unknown'){                        // précaution : valeur totale
      var pm = RULES.ihtiyat.sharesMethod;             // 'fullValue'
      return { base:pos(inp.marketValue), methodUsed:pm, excluded:false, ihtiyat:true };
    }

    // longterm : selon la méthode choisie (obligatoire — sinon base 0, l'UI bloque)
    var m = inp.method;
    if(RULES.shares.longTerm.methods.indexOf(m)===-1)
      return { base:0, methodUsed:null, excluded:false, ihtiyat:false };
    var val = (m==='zakatableAssets') ? pos(inp.zakatableAssets)
            : (m==='dividends')       ? pos(inp.dividends)
            :                           pos(inp.marketValue);   // fullValue
    return { base:val, methodUsed:m, excluded:false, ihtiyat:false };
  }

  /* -------------------- RIKÂZ (trésor enfoui) — Volet1 §3.1 --------------------
     [Nass — Bukhârî 1499] : 20 % immédiat, sans Nisab ni Hawl. Fonction pure. */
  function rikaz(inp){
    inp = inp || {};
    var value = pos(inp.value);
    var rate = RULES.rikaz.rate;                        // 0.20
    return { value:value, rate:rate, due: Math.round(value * rate) };
  }

  /* -------------------- ZAKAT EN RETARD (rattrapage) — Volet1 §4 --------------------
     Fonction PURE. years : [{year, base}] ; nisabFor(year) -> nisab de l'année.
     Déduction en cascade : le dû d'une année réduit l'assiette des suivantes. */
  function arrears(inp){
    inp = inp || {};
    var rate = RATE;
    var nisabFor = (typeof inp.nisabFor==='function') ? inp.nisabFor
                 : function(){ return pos(inp.nissab); };
    var rows = (inp.years||[]).map(function(y){ return { year:+y.year, base:pos(y.base) }; })
                 .sort(function(a,b){ return a.year - b.year; });   // chronologique
    var cumul = 0, out = [];
    rows.forEach(function(r){
      var eff = RULES.arrears.cascadeDeduction ? Math.max(0, r.base - cumul) : r.base;
      var nis = pos(nisabFor(r.year));
      var below = RULES.arrears.skipYearsBelowNisab && nis>0 && eff < nis;
      var due = below ? 0 : Math.round(eff * rate);
      cumul += due;
      out.push({ year:r.year, base:r.base, effectiveBase:eff, nisab:nis, due:due, skipped:below });
    });
    return { perYear:out, totalDue:out.reduce(function(s,r){ return s+r.due; }, 0) };
  }

  /* -------------------- DOMAINE B : AN'ÂM (par tête) -------------------- */
  /* Interpréteur GÉNÉRIQUE des tables par tranches définies dans
     RULES.anam.{sheep,cattle,camels} (Bukhârî 1454). Deux formes de « over » :
       { per, type }  : 1 <type> par tranche pleine de <per> têtes (ovins > 300)
       { units:[u1,u2] } : combinaison exacte x·u1.per + y·u2.per = têtes
         (arrondies à la dizaine) ; u1 est minimisée — l'ordre des unités
         dans rules.js détermine donc la combinaison retenue. */
  function perHeadTable(n, spec){
    n=Math.floor(pos(n)); if(!spec || n<spec.nisab) return [];
    for(var i=0;i<spec.brackets.length;i++){
      var b=spec.brackets[i];
      if(n<=b.upTo) return b.due.map(function(d){ return {count:d.count, type:d.type}; });
    }
    var over=spec.over||{};
    if(over.per && over.type) return [{count:Math.floor(n/over.per), type:over.type}];
    if(over.units && over.units.length===2){
      var m=Math.floor(n/10), p1=over.units[0].per/10, p2=over.units[1].per/10;
      var x=0; while(x*p1<=m && (m-x*p1)%p2!==0) x++;
      if(x*p1>m) return [];                            // garde : pas de combinaison exacte
      var y=(m-x*p1)/p2, out=[];
      if(x>0) out.push({count:x, type:over.units[0].type});
      if(y>0) out.push({count:y, type:over.units[1].type});
      return out;
    }
    return [];
  }
  /* Chameaux 5-24 : 1 shâh par tranche de 5 (les brackets de rules.js couvrent
     cette zone explicitement ; perHeadTable les applique tels quels). */
  function anamSheep(n){ return perHeadTable(n, RULES.anam.sheep); }
  function anamCattle(n){ return perHeadTable(n, RULES.anam.cattle); }
  function anamCamel(n){ return perHeadTable(n, RULES.anam.camels); }
  function anam(inp){
    inp=inp||{};
    if(inp.mode==='trade') return { applicable:false, reason:'trade' };   // -> Tijara (valeur)
    if(inp.mode==='industrial') return { applicable:false, reason:'industrial' }; // aviculture/hors-sol -> Tijara (valeur)
    // Condition sâ'ima : soit le booléen explicite, soit le % de pâturage (< seuil RULES = pas sâ'ima)
    var grazeOk = (inp.grazingMostOfYear!==false) && !(inp.grazingPercent!=null && pos(inp.grazingPercent)<SAIMA_MIN);
    if(!grazeOk || inp.hawlComplete===false)
      return { applicable:false, reason:'conditions', camels:[], cattle:[], sheepGoats:[] };
    return { applicable:true,
      camels:anamCamel(inp.camels), cattle:anamCattle(inp.cattle), sheepGoats:anamSheep(inp.sheepGoats) };
  }

  /* -------------------- DOMAINE C : ZURÛ' wa THIMÂR -------------------- */
  function zuru(inp){
    inp=inp||{};
    var school=(inp.school==='hanafi')?'hanafi':RULES.zuru.schools.defaultSchool;
    var nisabKg=(inp.nisabKg!=null)?pos(inp.nisabKg):RULES.zuru.nisabKg; // 5 wasq ≈ 653 kg (Muslim 979)
    var per=(inp.crops||[]).map(function(c){
      c=c||{}; var kg=pos(c.quantityKg);
      var rate=(Z_RATE[c.irrigation]!=null)?Z_RATE[c.irrigation]:Z_RATE.rain;
      var perishable=(c.kind==='perishable');
      // Jumhûr : fruits/légumes frais NON imposables au poids (→ commerce si destinés à la vente).
      // Hanafî : tout ce que produit la terre est imposable au poids, sans nisab.
      var byWeight=(school==='hanafi') ? true : !perishable;
      var reached=byWeight ? ((school==='hanafi')?(kg>0):(kg>=nisabKg)) : false;
      var due=reached?+(kg*rate).toFixed(3):0;
      return { name:c.name||'', kg:kg, irrigation:(c.irrigation||'rain'), rate:rate,
               kind:(perishable?'perishable':'staple'), byWeight:byWeight, nisabReached:reached, dueKg:due };
    });
    var totalDueKg=per.reduce(function(s,x){ return s+x.dueKg; },0);
    return { school:school, nisabKg:nisabKg, perCrop:per, totalDueKg:+totalDueKg.toFixed(3) };
  }

  /* -------------------- FILTRE CONFORMITÉ HARAM (Blocage Strict) -------------------- */

  /* Mots-clés haram à détecter — définis dans RULES.conformity */
  var HARAM_KEYWORDS = RULES.conformity.forbiddenKeywords;

  function validateConformity(inp){
    inp = inp || {};
    var textInputs = [];

    // Collecte tous les champs de texte libres
    if(inp.description) textInputs.push(inp.description);
    if(inp.productName) textInputs.push(inp.productName);
    if(inp.businessType) textInputs.push(inp.businessType);
    if(inp.animalType) textInputs.push(inp.animalType);
    if(inp.cropName) textInputs.push(inp.cropName);

    var text = textInputs.join(' ').toLowerCase();

    // Vérifie chaque mot-clé haram
    for(var i=0; i<HARAM_KEYWORDS.length; i++){
      if(text.indexOf(HARAM_KEYWORDS[i].toLowerCase()) !== -1){
        return {
          compliant: false,
          violation: HARAM_KEYWORDS[i],
          message: 'Erreur de conformité: Cette activité n\'est pas éligible au calcul de la Zakat dans la jurisprudence islamique.'
        };
      }
    }

    return { compliant: true, violation: null, message: null };
  }

  /* -------------------- NOUVELLES LOGIQUES (Crypto, Riba, Élevage Commercial, Immobilier) -------------------- */

  /* Cryptomonnaies — qualifiées comme عروض التجارة (commerce) */
  function validateCrypto(inp){
    inp = inp || {};
    var cryptoAssets = (inp.crypto || []).reduce(function(s, c){
      return s + pos(c.valueInLocalCurrency || 0);
    }, 0);
    return { cryptoAssets: cryptoAssets, warning: cryptoAssets > 0 ? 'high-volatility' : null };
  }

  /* Revenus Riba — EXCLUS du calcul (à verser en Sadaqah obligatoire) */
  function validateRiba(inp){
    inp = inp || {};
    var ribaIncome = pos(inp.ribaIncome || 0);
    return {
      ribaIncome: ribaIncome,
      excluded: true,
      warning: ribaIncome > 0 ? 'riba-detected' : null
    };
  }

  /* Élevage — distinction sâ'ima vs commercial basée sur % pâturage */
  function anamClassify(inp){
    inp = inp || {};
    var grazingPercent = Math.max(0, Math.min(100, pos(inp.grazingPercent || 0)));
    var isSaima = (grazingPercent >= SAIMA_MIN);  // >= seuil RULES (§4.1) = sâ'ima
    return { isSaima: isSaima, grazingPercent: grazingPercent, reason: isSaima ? 'saima' : 'commercial' };
  }

  /* Immobilier de location — Zakat sur loyers uniquement, pas sur le bien */
  function realEstateRental(inp){
    inp = inp || {};
    var annualRentals = pos(inp.annualRentals || 0);
    var nissab = pos(inp.nissab || 0);
    var zakatDue = (annualRentals >= nissab) ? Math.round(annualRentals * RATE) : 0;
    return { annualRentals: annualRentals, nissab: nissab, zakatDue: zakatDue, propertyValue: 0 };
  }

  /* Immobilier destiné à la revente — commerce (2,5 %) */
  function realEstateForSale(inp){
    inp = inp || {};
    var marketValue = pos(inp.marketValue || 0);
    return { marketValue: marketValue, basis: 'trade', rate: RATE };
  }

  /* Immobilier habitation perso ou indécis — pas de zakat (Ibn Uthaymeen) */
  function realEstatePersonal(inp){
    inp = inp || {};
    return { zakatDue: 0, reason: 'habitation-ou-indecision' };
  }

  /* Services & Professions Libérales — Zakat sur trésorerie uniquement (pas sur outils/matériel) */
  function services(inp){
    inp = inp || {};
    var treasury = pos(inp.treasury || 0);
    var receivablesCertain = (inp.receivables || [])
      .filter(function(r){ return r && r.status === 'certain'; })
      .reduce(function(s, r){ return s + pos(r.amount); }, 0);
    var totalLiquid = treasury + receivablesCertain;
    var nissab = pos(inp.nissab || 0);
    var zakatDue = (totalLiquid >= nissab) ? Math.round(totalLiquid * RATE) : 0;
    return { treasury: treasury, receivablesCertain: receivablesCertain, totalLiquid: totalLiquid,
             nissab: nissab, zakatDue: zakatDue, fixedAssetsExcluded: true };
  }

  /* Stock invendable (cassé, obsolète) — évaluation réaliste ou zéro */
  function evaluateDeadStock(inp){
    inp = inp || {};
    var healthy = pos(inp.healthyValue || 0);
    var damaged = pos(inp.damagedValue || 0);    // réduction pour articles abîmés
    var dead = pos(inp.deadValue || 0);           // articles morts = 0 (ou valeur recyclage)
    var totalInventory = healthy + damaged;       // dead exclu
    return { healthy: healthy, damaged: damaged, dead: dead, totalInventory: totalInventory };
  }

  /* Fruits/légumes frais (non stockables) — Jumhûr vs Hanafî */
  function produceClassification(inp){
    inp = inp || {};
    var school = (inp.school === 'hanafi') ? 'hanafi' : 'jumhur';
    var isFresh = inp.isFresh || false;
    var revenueIfSold = pos(inp.revenueIfSold || 0);

    if(school === 'jumhur' && isFresh){
      // Jumhûr : Pas de zakat au poids ; traiter revenue en commerce (2,5 %)
      return { byWeight: false, asCommerce: true, revenue: revenueIfSold, rate: RATE };
    } else if(school === 'hanafi' && isFresh){
      // Hanafî : Zakat au poids (10% ou 5%)
      return { byWeight: true, asCommerce: false, revenue: revenueIfSold, rate: null };
    } else {
      // Storable (céréales, dattes) : toujours au poids
      return { byWeight: true, asCommerce: false, revenue: 0, rate: null };
    }
  }

  /* Vente de récolte sur pied — bifurcation selon acheteur */
  function harvestedBeforeSale(inp){
    inp = inp || {};
    var soldBefore = inp.soldBefore || false;
    var buyerType = inp.buyerType || 'none';  // 'merchant' ou 'consumer'

    if(!soldBefore){
      return { mode: 'normal-harvest', byWeight: true };
    }
    if(buyerType === 'merchant'){
      // L'agriculteur reste au poids (vente n'exonère pas)
      // Le négociant basculera vers commerce (2.5%)
      return { mode: 'sold-to-merchant', byWeight: true, warning: 'farmer-stays-by-weight' };
    }
    if(buyerType === 'consumer'){
      // L'agriculteur reste au poids
      return { mode: 'sold-to-consumer', byWeight: true };
    }
    return { mode: 'unknown', byWeight: true };
  }

  /* Hawl interrompu — perte du Nisab en cours d'année */
  function hawlInterrupted(inp){
    inp = inp || {};
    var dateDispossessed = inp.dateDispossessed || null;
    var dateRecovered = inp.dateRecovered || null;
    var wasInterrupted = (dateDispossessed !== null);
    return { wasInterrupted: wasInterrupted, dateDispossessed: dateDispossessed,
             dateRecovered: dateRecovered, zakatDue: 0, reason: wasInterrupted ? 'hawl-restarted' : 'continuous' };
  }

  /* -------------------- CONVERSION HIJRI / GREGORIAN (iOS-safe) -------------------- */
  /* Algorithme tabulaire islamique (Meeus / Reingold-Dershowitz), precision +/- 1 jour */
  function hijriToGregorian(hd, hm, hy){
    hd = parseInt(hd,10)||1; hm = parseInt(hm,10)||1; hy = parseInt(hy,10)||1440;
    var jd = Math.floor((11*hy+3)/30) + 354*hy + 30*hm - Math.floor((hm-1)/2) + hd + 1948440 - 385;
    var l = jd + 68569;
    var n = Math.floor(4*l/146097);
    l = l - Math.floor((146097*n+3)/4);
    var i = Math.floor(4000*(l+1)/1461001);
    l = l - Math.floor(1461*i/4) + 31;
    var j = Math.floor(80*l/2447);
    var gd = l - Math.floor(2447*j/80);
    l = Math.floor(j/11);
    var gm = j + 2 - 12*l;
    var gy = 100*(n-49) + i + l;
    return { year:gy, month:gm, day:gd,
      iso: gy+'-'+String(gm).padStart(2,'0')+'-'+String(gd).padStart(2,'0'),
      label: getDayName(gy,gm,gd) + ' ' + gd + ' ' + getGregMonthName(gm,'fr') + ' ' + gy };
  }

  function gregorianToHijri(gDate){
    if(typeof gDate==='string'){ var p=gDate.split('-'); gDate=new Date(+p[0],+p[1]-1,+p[2]); }
    if(!(gDate instanceof Date)) gDate=new Date();
    var gy=gDate.getFullYear(), gm=gDate.getMonth()+1, gd=gDate.getDate();
    var jd = Math.floor((1461*(gy+4800+Math.floor((gm-14)/12)))/4)
           + Math.floor((367*(gm-2-12*Math.floor((gm-14)/12)))/12)
           - Math.floor((3*Math.floor((gy+4900+Math.floor((gm-14)/12))/100))/4)
           + gd - 32075;
    jd = jd - 1948440 + 385;
    var hy = Math.floor((30*jd+10646)/10631);
    var hm = Math.min(12, Math.ceil((jd-29-Math.floor((11*hy+3)/30)-354*hy)/29.5001)+1);
    var hd = jd - Math.floor((11*hy+3)/30) - 354*hy - 30*(hm-1) + Math.floor((hm-1)/2) + 1;
    if(hd<1){ hm--; if(hm<1){hm=12;hy--;} hd=30; }
    return { year:hy, month:hm, day:hd };
  }

  function getDayName(y,m,d){
    var days={fr:['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],
      en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
      ar:['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']};
    var lang=(window.ZU&&window.ZU.state)?window.ZU.state.lang:'fr';
    return (days[lang]||days.fr)[new Date(y,m-1,d).getDay()];
  }

  var HIJRI_MONTHS = {
    fr:['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Thani','Rajab','Sha\'ban','Ramadan','Shawwal','Dhu al-Qi\'da','Dhu al-Hijja'],
    en:['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Thani','Rajab','Sha\'ban','Ramadan','Shawwal','Dhu al-Qi\'da','Dhu al-Hijja'],
    ar:['محرم','صفر','ربيع الأول','ربيع الثاني','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة']
  };

  function getHijriMonthName(m, lang){ return (HIJRI_MONTHS[lang]||HIJRI_MONTHS.fr)[m-1]||''; }

  function getGregMonthName(m, lang){
    var fr=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    var en=['January','February','March','April','May','June','July','August','September','October','November','December'];
    return (lang==='en'?en:fr)[m-1]||'';
  }

  ZU.engine = { num:num, pos:pos, RATE:RATE, Z_RATE:Z_RATE,
    tijara:tijara, anam:anam, anamSheep:anamSheep, anamCattle:anamCattle, anamCamel:anamCamel, zuru:zuru,
    shares:shares, rikaz:rikaz, arrears:arrears,
    validateCrypto:validateCrypto, validateRiba:validateRiba, anamClassify:anamClassify,
    realEstateRental:realEstateRental, realEstateForSale:realEstateForSale, realEstatePersonal:realEstatePersonal,
    services:services, evaluateDeadStock:evaluateDeadStock, produceClassification:produceClassification,
    harvestedBeforeSale:harvestedBeforeSale, hawlInterrupted:hawlInterrupted,
    validateConformity:validateConformity, HARAM_KEYWORDS:HARAM_KEYWORDS,
    hijriToGregorian:hijriToGregorian, gregorianToHijri:gregorianToHijri,
    getGregMonthName:getGregMonthName, getHijriMonthName:getHijriMonthName, HIJRI_MONTHS:HIJRI_MONTHS };

  /* -------------------- AUTO-TESTS (preuve d'exactitude) -------------------- */
  ZU.selfTest = function(verbose){
    var P=0,F=0,log=[];
    function eq(label,got,exp){ var ok=JSON.stringify(got)===JSON.stringify(exp);
      if(ok){P++;} else {F++; log.push('❌ '+label+' → '+JSON.stringify(got)+' ≠ attendu '+JSON.stringify(exp));} }

    // Tijara — exemple du PRD
    var base={ nissab:2295000, stocks:[{value:2500000},{value:800000}],
      cash:{cashRegister:150000,bankAccount:600000,checks:0},
      receivables:[{amount:200000,status:'certain'},{amount:100000,status:'doubtful'}] };
    eq('Tijara B actifs', tijara(Object.assign({debtMethod:'B'},base)).totalAssets, 4250000);
    eq('Tijara B due',    tijara(Object.assign({debtMethod:'B'},base)).zakatDue, 106250);
    var aDebt=Object.assign({debtMethod:'A',debts:[{amount:500000,term:'court'}]},base);
    eq('Tijara A base', tijara(aDebt).base, 3750000);
    eq('Tijara A due',  tijara(aDebt).zakatDue, 93750);
    eq('Tijara A dette longue (échéance)', tijara({debtMethod:'A',nissab:0,cash:{bankAccount:1000000},
        debts:[{amount:900000,term:'long',annualInstallment:100000}]}).base, 900000);
    eq('Tijara C liquide seul', tijara({debtMethod:'C',nissab:0,stocks:[{value:1000000}],
        cash:{cashRegister:200000},debts:[{amount:500000,term:'court'}]}).base, 1000000);
    eq('Tijara sous-nisab', tijara({debtMethod:'B',nissab:2295000,cash:{bankAccount:100000}}).zakatDue, 0);
    eq('Tijara base négative planchée', tijara({debtMethod:'A',nissab:0,cash:{bankAccount:100000},
        debts:[{amount:500000,term:'court'}]}).base, 0);

    // Tijara — négoce de bétail (valeur marchande ajoutée au commerce, 2,5 %)
    eq('Tijara négoce actifs',       tijara({debtMethod:'B',nissab:0,tradeValue:1000000}).totalAssets, 1000000);
    eq('Tijara négoce due',          tijara({debtMethod:'B',nissab:2295000,tradeValue:3000000}).zakatDue, 75000);
    eq('Tijara négoce + stock base', tijara({debtMethod:'B',nissab:0,stocks:[{value:500000}],tradeValue:500000}).base, 1000000);
    eq('Anam negoce -> trade',         anam({mode:'trade'}).reason, 'trade');
    eq('Anam conditions non remplies', anam({grazingMostOfYear:false}).applicable, false);
    eq('Anam hors-sol -> industrial',  anam({mode:'industrial'}).reason, 'industrial');
    eq('Anam paturage 30% -> non saima', anam({grazingPercent:30, sheepGoats:100}).applicable, false);
    eq('Anam paturage 100% -> saima',    anam({grazingPercent:100, hawlComplete:true, sheepGoats:45}).sheepGoats, [{count:1,type:'shah'}]);

    // Promotion immobilière & revenus de cultures périssables (canal financier 2,5 %)
    eq('Tijara promo immobilière actifs', tijara({debtMethod:'B',nissab:0,propertyForSale:5000000}).totalAssets, 5000000);
    eq('Tijara promo immobilière due',    tijara({debtMethod:'B',nissab:2295000,propertyForSale:5000000}).zakatDue, 125000);
    eq('Tijara périssables revenus',      tijara({debtMethod:'B',nissab:0,perishableRevenue:400000}).totalAssets, 400000);
    eq('Tijara périssables due',          tijara({debtMethod:'B',nissab:2295000,perishableRevenue:3000000}).zakatDue, 75000);
    // Négoce 10 000 moutons x 30 000 DA = 300 000 000 -> 2,5 % = 7 500 000
    eq('Tijara négoce 10000 têtes',       tijara({debtMethod:'B',nissab:2295000,tradeValue:300000000}).zakatDue, 7500000);
    // Loyers perçus et épargnés (immobilier locatif : les murs restent à 0)
    eq('Tijara loyers actifs',            tijara({debtMethod:'B',nissab:0,annualRentals:1200000}).totalAssets, 1200000);
    eq('Tijara loyers due',               tijara({debtMethod:'B',nissab:2295000,annualRentals:4000000}).zakatDue, 100000);
    // Stock endommagé : compté à son prix soldé ; les obsolètes (valeur 0) sont exclus
    eq('Tijara stock endommagé',          tijara({debtMethod:'B',nissab:0,stocks:[{value:1000000}],damagedStock:200000}).totalAssets, 1200000);

    // Ovins
    eq('Sheep 39',anamSheep(39),[]);                         eq('Sheep 40',anamSheep(40),[{count:1,type:'shah'}]);
    eq('Sheep 120',anamSheep(120),[{count:1,type:'shah'}]);  eq('Sheep 121',anamSheep(121),[{count:2,type:'shah'}]);
    eq('Sheep 200',anamSheep(200),[{count:2,type:'shah'}]);  eq('Sheep 201',anamSheep(201),[{count:3,type:'shah'}]);
    eq('Sheep 300',anamSheep(300),[{count:3,type:'shah'}]);  eq('Sheep 301',anamSheep(301),[{count:3,type:'shah'}]);
    eq('Sheep 400',anamSheep(400),[{count:4,type:'shah'}]);  eq('Sheep 500',anamSheep(500),[{count:5,type:'shah'}]);

    // Bovins
    eq('Cattle 29',anamCattle(29),[]);                       eq('Cattle 30',anamCattle(30),[{count:1,type:'tabi'}]);
    eq('Cattle 39',anamCattle(39),[{count:1,type:'tabi'}]);  eq('Cattle 40',anamCattle(40),[{count:1,type:'musinna'}]);
    eq('Cattle 59',anamCattle(59),[{count:1,type:'musinna'}]); eq('Cattle 60',anamCattle(60),[{count:2,type:'tabi'}]);
    eq('Cattle 70',anamCattle(70),[{count:1,type:'tabi'},{count:1,type:'musinna'}]);
    eq('Cattle 80',anamCattle(80),[{count:2,type:'musinna'}]);
    eq('Cattle 90',anamCattle(90),[{count:3,type:'tabi'}]);
    eq('Cattle 100',anamCattle(100),[{count:2,type:'tabi'},{count:1,type:'musinna'}]);
    eq('Cattle 120',anamCattle(120),[{count:3,type:'musinna'}]);

    // Chameaux
    eq('Camel 4',anamCamel(4),[]);                           eq('Camel 5',anamCamel(5),[{count:1,type:'shah'}]);
    eq('Camel 24',anamCamel(24),[{count:4,type:'shah'}]);    eq('Camel 25',anamCamel(25),[{count:1,type:'bint_makhad'}]);
    eq('Camel 45',anamCamel(45),[{count:1,type:'bint_labun'}]); eq('Camel 46',anamCamel(46),[{count:1,type:'hiqqa'}]);
    eq('Camel 60',anamCamel(60),[{count:1,type:'hiqqa'}]);   eq('Camel 61',anamCamel(61),[{count:1,type:'jadhaa'}]);
    eq('Camel 75',anamCamel(75),[{count:1,type:'jadhaa'}]);  eq('Camel 76',anamCamel(76),[{count:2,type:'bint_labun'}]);
    eq('Camel 90',anamCamel(90),[{count:2,type:'bint_labun'}]); eq('Camel 91',anamCamel(91),[{count:2,type:'hiqqa'}]);
    eq('Camel 120',anamCamel(120),[{count:2,type:'hiqqa'}]);
    eq('Camel 121',anamCamel(121),[{count:3,type:'bint_labun'}]);
    eq('Camel 130',anamCamel(130),[{count:1,type:'hiqqa'},{count:2,type:'bint_labun'}]);
    eq('Camel 150',anamCamel(150),[{count:3,type:'hiqqa'}]);
    eq('Camel 200',anamCamel(200),[{count:5,type:'bint_labun'}]);

    // Zurû'
    eq('Zuru blé 1200 pluie', zuru({crops:[{quantityKg:1200,irrigation:'rain'}]}).totalDueKg, 120);
    eq('Zuru 600 sous-nisab', zuru({crops:[{quantityKg:600,irrigation:'rain'}]}).totalDueKg, 0);
    eq('Zuru 1000 machine',   zuru({crops:[{quantityKg:1000,irrigation:'machine'}]}).totalDueKg, 50);
    eq('Zuru 1000 mixte',     zuru({crops:[{quantityKg:1000,irrigation:'mixed'}]}).totalDueKg, 75);
    eq('Zuru hanafi sans nisab', zuru({school:'hanafi',crops:[{quantityKg:100,irrigation:'rain'}]}).totalDueKg, 10);
    eq('Zuru jumhur fruits exemptés au poids', zuru({school:'jumhur',crops:[{quantityKg:2000,irrigation:'rain',kind:'perishable'}]}).totalDueKg, 0);
    eq('Zuru hanafi fruits au poids',          zuru({school:'hanafi',crops:[{quantityKg:1000,irrigation:'rain',kind:'perishable'}]}).totalDueKg, 100);
    eq('Zuru jumhur céréale stockable',        zuru({school:'jumhur',crops:[{quantityKg:1200,irrigation:'rain',kind:'staple'}]}).totalDueKg, 120);

    // --- EXTENSIONS Volet 3 ---
    // Rikâz : 20 %
    eq('Rikaz 1 000 000 -> 200 000', rikaz({value:1000000}).due, 200000);
    eq('Rikaz 0 -> 0', rikaz({value:0}).due, 0);
    // Actions / parts
    eq('Shares off', shares({has:false}).base, 0);
    eq('Shares trading', shares({has:true,intent:'trading',marketValue:4000000}).base, 4000000);
    eq('Shares longterm dividendes', shares({has:true,intent:'longterm',method:'dividends',dividends:1000000}).base, 1000000);
    eq('Shares longterm actifs zakatables', shares({has:true,intent:'longterm',method:'zakatableAssets',zakatableAssets:750000}).base, 750000);
    eq('Shares société paie déjà -> exclu', shares({has:true,intent:'trading',marketValue:9000000,companyPaysZakat:true}).excluded, true);
    eq('Shares société paie déjà -> base 0', shares({has:true,intent:'trading',marketValue:9000000,companyPaysZakat:true}).base, 0);
    eq('Shares « je ne sais pas » -> valeur totale', shares({has:true,intent:'unknown',marketValue:2000000}).base, 2000000);
    eq('Shares « je ne sais pas » -> ihtiyat', shares({has:true,intent:'unknown',marketValue:2000000}).ihtiyat, true);
    eq('Shares longterm sans méthode -> base 0 (UI bloque)', shares({has:true,intent:'longterm'}).base, 0);
    // Injection dans tijara (actions tradées + Nisab)
    eq('Tijara + actions tradées due', tijara({debtMethod:'B',nissab:2295000,sharesValue:4000000}).zakatDue, 100000);
    // Quote-part d'associé
    eq('Quote-part 50 % sur base 10M -> base 5M', tijara({debtMethod:'B',nissab:2295000,cash:{bankAccount:10000000},sharePercent:50}).base, 5000000);
    eq('Quote-part 50 % sur base 10M -> due 125 000', tijara({debtMethod:'B',nissab:2295000,cash:{bankAccount:10000000},sharePercent:50}).zakatDue, 125000);
    eq('Quote-part 50 % passe sous Nisab -> 0', tijara({debtMethod:'B',nissab:2295000,cash:{bankAccount:4000000},sharePercent:50}).zakatDue, 0);
    eq('Quote-part défaut 100 %', tijara({debtMethod:'B',nissab:0,cash:{bankAccount:1000000}}).sharePercent, 100);
    // Zakat en retard : cascade
    var arr=arrears({nissab:2295000,years:[{year:1445,base:10000000},{year:1446,base:10000000}]});
    eq('Arrears an1 due 250 000', arr.perYear[0].due, 250000);
    eq('Arrears an2 due 243 750 (cascade)', arr.perYear[1].due, 243750);
    eq('Arrears total 493 750', arr.totalDue, 493750);
    eq('Arrears année sous nisab -> skipped', arrears({nissab:2295000,years:[{year:1445,base:1000000}]}).perYear[0].skipped, true);
    eq('Arrears année sous nisab -> due 0', arrears({nissab:2295000,years:[{year:1445,base:1000000}]}).perYear[0].due, 0);
    eq('Arrears tri chronologique', arrears({nissab:0,years:[{year:1446,base:1000000},{year:1445,base:1000000}]}).perYear[0].year, 1445);

    var res={passed:P,failed:F,total:P+F};
    if(verbose!==false){
      console.log('%c[ZU selfTest] '+P+'/'+(P+F)+' OK'+(F?(' — '+F+' ÉCHEC(S)'):' — tout passe ✅'),
        'font-weight:bold;color:'+(F?'#b5482e':'#0d6e63'));
      log.forEach(function(l){ console.warn(l); });
    }
    return res;
  };

  // Lancement auto des tests si ?selftest dans l'URL
  try{ if(/[?&]selftest/i.test(location.search)) ZU.selfTest(true); }catch(e){}

})();
