# Zakat Universelle -- Contexte Projet

## Vision
Application web mono-fichier (`dist/index.html`, HTML5+CSS3+JS vanilla, zero dependance, 100% hors-ligne) pour calculer la Zakat des biens productifs selon la jurisprudence Ahl as-Sunna wal-Jama'a. Sadaqa Jariya, gratuite, sans pub, sans compte.

## Auteur
XeneX Ameen -- xenex007@gmail.com

## Etat actuel (29 Juin 2026)
- **Bundle:** 208.8 Ko, 3966 lignes, 100% hors-ligne
- **Langues:** FR / AR / EN (trilingue complet, RTL arabe)
- **Phases 1-4 completees:** Setup multi-devise + Moteur enrichi + Questionnaire complet
- **35 etapes** dans le Calcul Assiste (questionnaire pas-a-pas)
- **13 pays** dans NISAB_DB (seul Algerie a un montant pre-rempli, les autres = 0 a saisir)
- **Conversion Hijri/Gregorian** (algorithme tabulaire islamique, +/- 1 jour)

## Architecture
```
index.html          -- Squelette HTML (sections, nav, modales)
style.css           -- CSS unique (design "Terre & Mizan", clair/sombre)
src/rules.js        -- ZU.RULES : SOURCE DE VERITE FIQH (taux, tables betail,
                       seuils, mots-cles conformite, params extensions).
                       Les rectifications des savants se font ICI uniquement,
                       puis tests + bundle. Charge AVANT engine.js.
src/i18n-texts.js   -- ZU.I18N_TEXTS : SOURCE DE VERITE i18n (FR/AR/EN, ~476
                       cles groupees par prefixe). Toute rectification de
                       formulation (preuves fiqh, termes arabes) se fait ICI.
                       Charge AVANT core-i18n.js. Les modules UI n'ont plus
                       de dictionnaires locaux.
src/engine.js       -- Moteur calcul pur (tijara, anam, zuru, hijri, conformite)
                       Lit toutes les valeurs de regles depuis ZU.RULES.
src/core-i18n.js    -- i18n FR/AR/EN + STATE + NISAB_DB + navigation + themes
src/ui-setup.js     -- Page configuration (pays/devise/nisab)
src/ui-guided.js    -- CALCUL ASSISTE (35 etapes, questionnaire complet)
src/ui-tijara.js    -- Vue Complete Commerce (formulaires)
src/ui-anam.js      -- Vue Complete Elevage
src/ui-zuru.js      -- Vue Complete Agriculture
src/ui-results.js   -- Resultats consolides
src/storage.js      -- localStorage, export/import JSON
src/guide.js        -- Guide juridique (accordeon)
bundle.py           -- Reconstitue dist/index.html (fichier unique)
```

## 3 Domaines de Zakat

### A. Commerce & Industrie (Tijara) -- 2,5%
- Stock (categories + valeur marche), Production (matieres, en-cours, finis)
- Caisse, banque, cheques
- Creances (certaine/esperee/douteuse)
- Dettes : 3 methodes (A=deduction exigibles, B=non-deduction, C=liquide seul) avec preuves
- Crypto (= commerce 2,5%), Riba (= exclu, Sadaqah)
- Immobilier (revente=2,5% / location=zakat loyers / personnel=0)
- Stock invendable (sain/endommage/mort)
- Actifs fixes exclus (qunya)
- Nisab officiel algerien indexe sur l'or (2 295 000 DA en 2026)

### B. Elevage (An'am) -- par tete
- Fork: Sa'ima (paturage libre >=60%) vs Negoce (achat-revente -> commerce)
- Ovins/Caprins: nisab 40, tables Bukhari 1454
- Bovins: nisab 30, tabi'/musinna
- Chameaux: nisab 5, tables complexes (bint makhad -> hiqqa)
- Conditions: paturage majeure partie de l'annee + Hawl ecoule

### C. Agriculture (Zuru') -- au poids
- PAS de Hawl (Zakat a la recolte, Coran 6:141)
- Nisab 5 wasq = 653 kg (Muslim 979)
- 10% pluie / 5% pompe / 7,5% mixte
- Jumhur: cereales stockables uniquement / Hanafi: tout ce que produit la terre
- Fruits frais: revenus -> commerce (Jumhur) ou au poids (Hanafi)
- Vente sur pied: bifurcation acheteur (negociant/particulier)

## Flux du Calcul Assiste (v2 — Juillet 2026)
```
intro → domain (multi-select)
COMMERCE: profil (commerce/industrie/services/promo immo/locatif,
    + description libre → routage mots-cles + filtre haram,
    + rappel qunya DES LE DEBUT) → hawl → nisab →
  [commerce/industrie] stock? (Oui → champs INLINE, meme ecran)
  [industrie] prod? (inline, note machines exclues)
  [promo immo] immo (terrains/finis/en cours, valeur marchande)
  [locatif] rentals (loyers percus et epargnes, murs = 0)
  → cash → recv? (inline) → debt? → [method A/B/C, avis 4 ecoles EN 1er,
    choix OBLIGATOIRE] → [liste dettes] → crypto? (inline) → riba? (inline)
  → [hors profils immo] realestate (avec hints) → [immo|rentals]
  → [commerce/industrie] deadstock? (inline, endommage → assiette au prix solde,
    obsolete = 0 exclu)
ELEVAGE: fork 3 voies →
  saima:      grazing% → conditions → camels → cattle → sheep (par tete)
  trade:      tetes × prix moyen → valeur auto (2,5 %, canal financier)
  industrial: hors-sol (volailles/lapins/dindes/oeufs/miel/poissons)
              → valeur animaux + produits (2,5 %)
AGRICULTURE: type (stockable/perissable) → school →
  perissable+jumhur: revenus epargnes → canal financier 2,5 %
  sinon: crops (kg) → sold? → [buyer]
done (Recapitulatif + bouton Voir les resultats) → resultats
```
Les questions Oui/Non affichent leurs champs INLINE sur le meme ecran (plus
de question repetee). Resultats : chaque carte rappelle la regle appliquee
(2,5 % / tables Bukhari 1454 / 10-5-7,5 %), le Riba est affiche comme EXCLU
(Sadaqah de purification), et un champ prix/kg optionnel donne l'equivalent
en numeraire des recoltes.

## Tests
- `node tests/run-tests.mjs` : selfTest moteur (70 cas) + scenarios metier
  (negoce 10 000 tetes, hors-sol, perissables, promo immo, locatif, conformite)
  + completude i18n FR/AR/EN. Doit etre 100 % vert avant tout bundle.
- `python bundle.py` puis test manuel sur dist/ (serveur .claude/launch.json).

## Decisions de Design
- **Mode par defaut:** Calcul Assiste (questionnaire). Vue Complete en option.
- **Hijri = base:** L'utilisateur saisit en Hijri, l'app affiche "correspond au: [date gregorienne]"
- **Nisab:** Seul l'Algerie a un montant pre-rempli. Tous les autres pays = champ vide, l'utilisateur saisit.
- **Dettes:** Aucune methode cochee par defaut. L'utilisateur DOIT choisir parmi A/B/C avec preuves.
- **iOS-safe:** `type="text"` + `inputMode="decimal"`, jamais `type="number"` ni `type="date"`. Font >= 16px.
- **Pas de CDN:** Polices systeme, emojis natifs, zero appel reseau.

## Prochaines etapes (Phase 5+)
- [ ] Enrichir ui-results.js avec flags UI (CONSENSUS/AVIS FORT/MINORITAIRE)
- [ ] Liens source fiqhia (hadiths + 4 madhahib) dans les resultats
- [ ] Export PDF enrichi (recu A4)
- [ ] Historique Nisab interactif (tableau 1993-2026)
- [ ] Audit A11y (WCAG 2.1) + test iOS/Android
- [ ] Traductions AR/EN pour toutes les cles assisted.*
