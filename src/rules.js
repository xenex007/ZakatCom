/* ============================================================
   Zakat Universelle — RÈGLES DE CALCUL CENTRALISÉES (données)
   ============================================================
   ⚖️ SOURCE DE VÉRITÉ FIQH — FICHIER DE RECTIFICATION SAVANTS

   Toute rectification validée par le comité de savants se fait
   ICI (et uniquement ici), puis :
       1. node tests/run-tests.mjs   (doit être 100 % vert)
       2. python bundle.py           (régénère dist/index.html)

   Chaque bloc porte une clé "ref" renvoyant au paragraphe du
   document de validation REGLES_CENTRALISEES.md (FR + AR), ou au
   document Volet1-Synthese-Charaique-Extensions.md.

   ⚠️ Ce fichier contient les VALEURS des règles. Les textes
   pédagogiques affichés (hints, guide) restent dans les
   dictionnaires i18n (core-i18n.js, guide.js…) : si un taux ou un
   seuil change ici, penser à mettre à jour les textes qui le
   citent (rechercher la valeur, ex. « 653 »).

   Ce module doit être chargé AVANT engine.js.
   ============================================================ */
(function(){
  "use strict";
  var ZU = (window.ZU = window.ZU || {});

  ZU.RULES = {

    meta: {
      version: "1.0.0",
      date: "2026-07-07",
      referentiel: "REGLES_CENTRALISEES.md",
      note: "Toute modification doit être documentée : qui a rectifié, quand, sur quelle preuve."
    },

    /* ---------- DOMAINE A : COMMERCE / INDUSTRIE / SERVICES ---------- */
    tijara: {
      ref: "§3",
      /* §3.1 [Ijmâ'] — 2,5 % (ربع العشر) de la base imposable au Hawl */
      rate: 0.025,

      /* §3.4 — traitement des dettes : 3 avis présentés à égalité.
         order  : ordre d'affichage (A = 4 madhâhib, affichée en premier)
         fallback : méthode appliquée par le MOTEUR si aucun choix n'est
                    enregistré (B = précaution, assiette pleine). L'UI, elle,
                    ne présélectionne JAMAIS (PRD §4.4). */
      debtMethods: {
        ref: "§3.4",
        order: ["A", "B", "C"],
        fallback: "B"
      },

      /* §3.5 — créances : seules les créances « certaines » entrent
         dans l'assiette chaque année. */
      receivables: {
        ref: "§3.5",
        /* 'unknown' = « je ne sais pas » : par précaution (ihtiyât) la créance
           est incluse, comme une créance certaine (Volet2 §6). */
        includedStatuses: ["certain", "unknown"]
      },

      /* §3.6 [Nass] — Riba : exclu de l'assiette ET de la Zakat,
         à reverser intégralement en Sadaqah de purification. */
      riba: { ref: "§3.6", excluded: true }
    },

    /* ---------- DOMAINE B : ÉLEVAGE (AN'ÂM) ---------- */
    anam: {
      ref: "§4",
      /* §4.1 — sâ'ima : pâturage libre la majeure partie de l'année.
         Seuil opérationnel retenu : >= 60 % du temps. */
      saimaMinGrazingPercent: 60,

      /* §4.2 [Nass — Sahîh al-Bukhârî 1454] — tables par tranches.
         brackets : jusqu'à « upTo » têtes inclus → dû « due ».
         over     : au-delà de la dernière tranche. */
      sheep: {
        ref: "§4.2 (ovins/caprins)",
        nisab: 40,
        brackets: [
          { upTo: 120, due: [{ count: 1, type: "shah" }] },
          { upTo: 200, due: [{ count: 2, type: "shah" }] },
          { upTo: 300, due: [{ count: 3, type: "shah" }] }
        ],
        /* > 300 : 1 shâh par centaine (301-399 → 3 ; 400 → 4…) */
        over: { per: 100, type: "shah" }
      },

      cattle: {
        ref: "§4.2 (bovins)",
        nisab: 30,
        brackets: [
          { upTo: 39, due: [{ count: 1, type: "tabi" }] },
          { upTo: 59, due: [{ count: 1, type: "musinna" }] },
          { upTo: 69, due: [{ count: 2, type: "tabi" }] },
          { upTo: 79, due: [{ count: 1, type: "tabi" }, { count: 1, type: "musinna" }] },
          { upTo: 89, due: [{ count: 2, type: "musinna" }] },
          { upTo: 99, due: [{ count: 3, type: "tabi" }] }
        ],
        /* >= 100 : 1 tabî' / 30 têtes + 1 musinna / 40 têtes
           (combinaison exacte, la 1re unité listée est minimisée
           → maximise les musinna, plus favorable aux pauvres) */
        over: { units: [{ per: 30, type: "tabi" }, { per: 40, type: "musinna" }] }
      },

      camels: {
        ref: "§4.2 (chameaux)",
        nisab: 5,
        brackets: [
          { upTo: 9,   due: [{ count: 1, type: "shah" }] },
          { upTo: 14,  due: [{ count: 2, type: "shah" }] },
          { upTo: 19,  due: [{ count: 3, type: "shah" }] },
          { upTo: 24,  due: [{ count: 4, type: "shah" }] },
          { upTo: 35,  due: [{ count: 1, type: "bint_makhad" }] },
          { upTo: 45,  due: [{ count: 1, type: "bint_labun" }] },
          { upTo: 60,  due: [{ count: 1, type: "hiqqa" }] },
          { upTo: 75,  due: [{ count: 1, type: "jadhaa" }] },
          { upTo: 90,  due: [{ count: 2, type: "bint_labun" }] },
          { upTo: 120, due: [{ count: 2, type: "hiqqa" }] }
        ],
        /* > 120 : 1 bint labûn / 40 têtes + 1 hiqqa / 50 têtes
           (la 1re unité listée — hiqqa — est minimisée
           → maximise les bint labûn, conforme aux exemples classiques) */
        over: { units: [{ per: 50, type: "hiqqa" }, { per: 40, type: "bint_labun" }] }
      }
    },

    /* ---------- DOMAINE C : AGRICULTURE (ZURÛ') ---------- */
    zuru: {
      ref: "§5",
      /* §5.2 [Nass — Sahîh Muslim 979] — 5 wasq ≈ 653 kg (éditable par l'utilisateur) */
      nisabKg: 653,
      /* §5.3 [Nass] — taux selon le mode d'irrigation */
      rates: { rain: 0.10, machine: 0.05, mixed: 0.075 },
      /* §5.4 — école appliquée par défaut (jumhûr : denrées stockables,
         Nisab requis ; hanafî : tout produit de la terre, sans Nisab) */
      schools: { defaultSchool: "jumhur", options: ["jumhur", "hanafi"] }
    },

    /* ---------- FILTRE DE CONFORMITÉ (activités illicites) ---------- */
    conformity: {
      ref: "Guide de Logique Métier — filtre de conformité",
      forbiddenKeywords: [
        "porc", "cochon", "خنزير", "pork", "pig",
        "marijuana", "cannabis", "heroine", "drogue", "cocaine", "meth", "ecstasy",
        "alcool", "bière", "vin", "alcohol", "beer", "wine", "whisky", "vodka", "خمر", "جعة",
        "pari", "jeu", "gambling", "betting", "قمار",
        "insecte", "insect", "serpent", "snake", "حشرة",
        "riba", "usure", "intérêt illicite", "ribawi"
      ]
    },

    /* ================================================================
       EXTENSIONS VALIDÉES (Volet 1, arbitrées le 6-7 juillet 2026)
       Paramètres consommés par l'implémentation du Volet 3.
       ================================================================ */

    /* Rikâz — trésor enfoui [Nass — Bukhârî 1499] : 20 %, sans nisab ni hawl */
    rikaz: {
      ref: "Volet1 §3.1",
      rate: 0.20,
      requiresNisab: false,
      requiresHawl: false
    },

    /* Ma'din / extraction commerciale → canal financier (tijara 2,5 %) ;
       la divergence Hanafî (khums) est exposée en note pédagogique. */
    madin: {
      ref: "Volet1 §3.2",
      treatment: "tijara"
    },

    /* Actions / parts / fonds */
    shares: {
      ref: "Volet1 §1",
      trading: { treatment: "tijara" },          /* trader → 2,5 % valeur marchande */
      longTerm: {
        /* 3 méthodes présentées avec preuves, choix obligatoire (format « dettes ») */
        methods: ["zakatableAssets", "dividends", "fullValue"],
        precaution: "fullValue"                   /* appliquée si « je ne sais pas » */
      },
      antiDoubleZakat: true                       /* société déjà zakatée → associé exonéré */
    },

    /* Sociétés à associés multiples : quote-part musulmane uniquement */
    partnership: {
      ref: "Volet1 §2",
      muslimShareOnly: true,
      defaultSharePercent: 100
    },

    /* Zakat en retard : rattrapage année par année, déduction en cascade */
    arrears: {
      ref: "Volet1 §4",
      cascadeDeduction: true,
      skipYearsBelowNisab: true
    },

    /* Option « je ne sais pas » : l'avis de précaution est appliqué */
    ihtiyat: {
      ref: "Volet1 §7",
      debtMethod: "B",              /* non-déduction */
      receivableStatus: "certain",  /* inclusion */
      sharesMethod: "fullValue"     /* valeur marchande totale */
    },

    /* ---------- BADGES DE FORCE (affichés sur les cartes de résultat) ----------
       Chaque règle → niveau de preuve. Libellés dans i18n (badge.*). */
    badges: {
      ref: "Volet2 §7.1",
      "tijara.rate": "ijma",        /* 2,5 % : consensus */
      "anam.tables": "nass",        /* tables par tête : texte prophétique */
      "zuru.rates":  "nass",        /* 10/5/7,5 % : texte */
      "zuru.nisab":  "jumhur",      /* 5 wasq : avis majoritaire */
      "zuru.hanafi": "madhhab",     /* sans nisab : école hanafite */
      "debt.A": "madhahib4", "debt.B": "ihtiyat", "debt.C": "contemporain",
      "shares.trading": "jumhur", "shares.longterm": "contemporain", "shares.ihtiyat": "ihtiyat",
      "rikaz.rate": "nass",         /* 20 % : Bukhârî 1499 */
      "arrears": "ijma",            /* dette imprescriptible : consensus rapporté */
      "partnership": "ijma"         /* Zakat individuelle : consensus */
    },

    /* ---------- HISTORIQUE DU NISAB (Algérie, indexé sur l'or, DA) ----------
       Source : Ministère des Affaires Religieuses (Algérie), chiffres officiels
       fournis par l'auteur — NE PAS ALTÉRER sans validation.
       Sert au calcul du rattrapage (arrears) année par année. */
    nisabHistory: {
      ref: "Volet2 §5",
      values: {
        2026:2295000, 2025:1615000, 2024:1105000, 2023:892500, 2022:816000, 2021:731000, 2020:705500,
        2019:582250, 2018:552500, 2017:450500, 2016:450500, 2015:395250, 2014:395250, 2013:501500,
        2012:467500, 2011:467500, 2010:335750, 2009:229500, 2008:199750, 2007:152150, 2006:118154,
        2005:118154, 2004:118154, 2003:100200, 2002:97750, 2001:96050, 2000:96050, 1999:95200,
        1998:94350, 1997:93500, 1996:89250, 1995:84000, 1994:84000, 1993:56000
      },
      /* Année hégirienne correspondante (1er Muharram tombant dans l'année grégorienne).
         2008 : DEUX débuts d'année (1429 le 10 jan + 1430 le 29 déc) → '1429-1430'. */
      hijri: {
        2026:'1448',2025:'1447',2024:'1446',2023:'1445',2022:'1444',2021:'1443',2020:'1442',
        2019:'1441',2018:'1440',2017:'1439',2016:'1438',2015:'1437',2014:'1436',2013:'1435',
        2012:'1434',2011:'1433',2010:'1432',2009:'1431',2008:'1429-1430',2007:'1428',2006:'1427',
        2005:'1426',2004:'1425',2003:'1424',2002:'1423',2001:'1422',2000:'1421',1999:'1420',
        1998:'1419',1997:'1418',1996:'1417',1995:'1416',1994:'1415',1993:'1414'
      }
    }
  };

})();
