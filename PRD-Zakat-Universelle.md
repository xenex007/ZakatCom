# 📘 PRD — Application « Zakat Universelle »
## حاسبة الزكاة الشاملة — Zakat des biens productifs

> **Version :** 1.0 (document de référence figé)
> **Date :** 22 Juin 2026
> **Auteur :** XeneX Ameen — xenex007@gmail.com
> **Statut :** PRD validé, base contractuelle du développement
> **Remplace :** l'ébauche `Zakat universelle.md` (conservée pour mémoire ; ce PRD fait foi)
> **Nature :** Aumône obligatoire et cultuelle — **aucune règle n'est laissée au hasard ni à un choix personnel** ; chaque règle est adossée à une source de l'**Ahl as-Sunna wal-Jamâ'a** (hadith Sahih, fatwa de savant reconnu, ouvrage de référence).

---

## 📑 Table des matières
1. Vision & objectifs
2. Périmètre (3 domaines)
3. Public cible
4. Fondements de fiqh (cœur du document)
5. Exigences fonctionnelles
6. Exigences non-fonctionnelles (technique, sécurité, iOS)
7. Architecture technique
8. Modèle de données (schéma JSON)
9. Algorithmes de calcul
10. Design system (« Terre & Mîzân »)
11. UI/UX & navigation
12. Feuille de route (blocs)
13. Checklist de développement
14. Glossaire des termes
15. Sources & références
16. Crédits & licence

---

## 1. Vision & objectifs

Application web **mono-fichier** (`index.html`, HTML5 + CSS3 + JS vanilla, **zéro dépendance / zéro CDN / 100 % hors-ligne**) permettant à tout musulman exerçant une **activité productive** de calculer sa Zakat conformément à la jurisprudence sunnite reconnue.

- **Sadaqa Jariya** : gratuite, sans publicité, sans compte, sans serveur, librement partageable.
- **Aussi simple que complète** : mode guidé (assistant) pour le débutant, mode complet pour l'expert.
- **Bilingue FR/AR** avec support **RTL**, mode clair/sombre.
- **Pédagogique** : chaque règle est expliquée et sourcée ; l'utilisateur comprend *pourquoi*.

### Dédicace
> *اللهم اجعله صدقةً جاريةً عنّي وعن والديّ*

---

## 2. Périmètre

### 2.1 Ce que couvre l'application
La Zakat des **biens productifs / professionnels**, en **3 domaines combinables** pour un même utilisateur :

| Code | Domaine | Couvre | Moteur de calcul |
|------|---------|--------|------------------|
| **A** | 🏪 Commerce / Industrie / Métiers / Services | détail, gros, artisanat, manufacture, prestataires | **Zakat al-Tijara** — valeur × 2,5 % |
| **B** | 🐑 Élevage | chameaux, bovins, ovins/caprins | **Zakat al-An'âm** — par tête (tables) |
| **C** | 🌾 Agriculture | céréales, fruits, récoltes stockables | **Zakat az-Zurû' wa-th-Thimâr** — 'ushr (10 % / 5 %) |

### 2.2 Ce que l'application NE couvre PAS
- Le **patrimoine personnel** (or/argent personnels, épargne, liquidités privées) → géré par l'application sœur **« Zakat Calculator »** (particuliers). Un lien/renvoi sera proposé.
- Zakât al-Fitr (forfait de fin de Ramadan) — hors périmètre.

### 2.3 Fork structurant : élevage *vs* négoce de bétail ⭐
C'est un point de fiqh **critique** que l'app doit gérer dès l'entrée du domaine Élevage :

- **Élevage sâ'ima** (animaux de pâturage, gardés pour le **lait / la reproduction / la croissance**) → Zakat **al-An'âm** (par tête, tables).
- **Négoce d'animaux** (achat-revente, l'animal est une **marchandise**) → Zakat **al-Tijara** (sur la **valeur marchande**, 2,5 %) ; ces animaux basculent alors dans le domaine A et **ne sont pas** comptés par tête.

> ⚠️ Sans ce fork, l'utilisateur risque un **double comptage** ou une règle erronée. L'assistant pose la question explicitement.

---

## 3. Public cible
- Commerçants de détail et de gros.
- Artisans, industriels, manufacturiers.
- Prestataires de services / professions libérales (stock nul, mais caisse + créances).
- Éleveurs (pâturage) et négociants de bétail.
- Agriculteurs.
- Cible principale : **Algérie** (devise DA), mais devise/libellé configurables.

---

## 4. Fondements de fiqh (cœur du document)

> **Méthode :** on s'appuie exclusivement sur **Ahl as-Sunna wal-Jamâ'a** (4 madhâhib + savants contemporains reconnus : Ibn Bâz, Ibn Uthaymîn, Lajna Dâ'ima/Comité Permanent). Aucune source chiite ou sectaire. Les **divergences légitimes (ikhtilâf)** sont exposées **avec leurs preuves**, et le choix est laissé à l'utilisateur selon sa conviction — jamais tranché arbitrairement par l'app.

### 4.1 Conditions générales d'obligation
1. **Islam** et propriété **complète** du bien.
2. **Atteinte du Nisab** (seuil minimum).
3. **Écoulement du Hawl** (année lunaire ≈ 354 j) — **sauf l'agriculture** (due à la récolte, pas de Hawl).
4. Pour le commerce : **intention de commerce (niyyat at-tijâra)** dès l'acquisition.
5. Pour l'élevage : **pâturage (sâ'ima)** la majeure partie de l'année + non animaux de **travail**.

### 4.2 Le Nisab (domaines A et négoce) — DÉCISION FIGÉE
- **Norme unique : le Nisab officiel annuel du Ministère des Affaires Religieuses (Algérie)**, **indexé sur l'or**, exprimé directement en **DA**. Ex. **2 295 000 DA en 2026**.
- **Pas de saisie de poids ni de prix** (or ou argent) : on adopte la valeur **publiée chaque année** par l'autorité officielle. Décision de l'auteur (suivi de l'autorité religieuse locale).
- **Table officielle 1993–2026** intégrée (`NISSAB_HISTORY`, valeurs exactes fournies, à ne pas altérer). Chaque année grégorienne est **affichée avec son année hégirienne** correspondante (annonce faite chaque **1ᵉʳ Muharram**), ex. `2026 / 1448`. **Cas particulier 2008** : cette année grégorienne contient **deux** débuts d'année hégirienne (1ᵉʳ Muharram **1429** le 10 jan. + **1430** le 29 déc.) → affichée `2008 / 1429-1430` (mapping `HIJRI_MAP`).
- **Seules les deux dernières années** (ex. 2026, 2025) sont **sélectionnables** ; les précédentes restent **affichées en information** (non cliquables). Valeur **éditable** pour un cas particulier.
- **Vue « Historique du Nisab »** : 34 années listées ; les 2 récentes sont des boutons (un clic applique au calcul), les autres en lecture seule.

> *L'avis « argent (595 g), plus avantageux pour les pauvres » (Ibn Uthaymîn) pourra être **mentionné dans le Guide** à titre informatif, mais **n'est pas la méthode opérationnelle** de l'app : la norme retenue est le seuil officiel algérien indexé sur l'or.*
> *Note : les montants officiels suivent le cours de l'or et peuvent donc **baisser** certaines années (ex. 2013 → 2014).*

### 4.3 Domaine A — Commerce / Industrie / Métiers (Tijara)

| Règle | Détail | Source |
|-------|--------|--------|
| **Taux** | **2,5 %** (1/40) | Consensus des 4 madhâhib + Lajna Dâ'ima |
| **Évaluation du stock** | à la **valeur de marché actuelle** au jour du Hawl, **PAS au prix d'achat** | Ibn Qudâma (*al-Mughnî*), Lajna Dâ'ima |
| **Hawl** | année lunaire ; pour un commerce établi, le Hawl du **capital** est **continu** (on ne le redémarre pas à chaque achat/vente ; on fixe une **date annuelle de Zakat**) | jumhûr |

**Actifs IMPOSABLES (inclus) :**
- Stock de marchandises (par **catégories**, valeur marché).
- Matières premières, produits **en cours**, produits **finis**.
- Caisse (espèces), comptes **bancaires professionnels**, chèques en portefeuille.
- **Créances certaines** (voir 4.5).

**Actifs EXCLUS (qunya, jamais imposés — section déclarative pédagogique) :**
- Local commercial, terrains d'exploitation, machines, outillage, **véhicules** (même de livraison), mobilier, matériel informatique.

> *Source exclusion actifs fixes : ce sont des biens d'usage (qunya), non destinés à la vente — jumhûr ; Ibn Uthaymîn.*

### 4.4 Domaine A — Traitement des dettes (3 avis, présentés à égalité avec preuves) ⭐

> **Correction majeure vs l'ébauche :** l'ébauche présentait la **non-déduction** comme « avis majoritaire / ijmâ' contemporain » — **c'est inexact**. Les **4 madhâhib** et la plupart des **institutions contemporaines** (AAOIFI, comités de zakât) **déduisent** les dettes **échues**. Le PRD présente donc les 3 avis **neutrement**, **chacun avec sa preuve**, **sans pré-sélection imposée** ; l'utilisateur choisit selon sa conviction.

| Avis | Règle de calcul | Preuve / école (daleel) |
|------|-----------------|--------------------------|
| **A — Déduction des dettes exigibles** | On soustrait les dettes **dues**. Pour une **dette longue** (crédit pluriannuel), on ne déduit que **l'échéance de l'année en cours** (et non tout le capital). | Athar de **'Uthmân** (rapporté dans *al-Muwattaʼ* de Mâlik) : « C'est le mois de votre zakât, que celui qui a une dette la paie, puis qu'il acquitte la zakât du reste. » L'endetté n'est pas *ghanî* à hauteur de sa dette. Position **Hanbalite** + **institutions contemporaines** (AAOIFI). |
| **B — Non-déduction (précaution)** | Zakat due sur la **valeur totale** des actifs, sans déduire les dettes. | La Zakat est attachée au **bien lui-même** (*'ayn al-mâl*), surtout pour les **biens apparents** (*amwâl zâhira*) ; évite qu'un endettement (long terme) fasse échapper à la Zakat. **Avis de précaution défendable** — **et non « l'ijmâ' »**. |
| **C — Déduction du liquide seulement (hybride)** | Les dettes sont imputées **uniquement** sur la caisse + créances, **pas** sur le stock. | Conciliation contemporaine : on rembourse ses dettes avec sa **liquidité**, pas en liquidant son stock. Avis de **certains savants contemporains**. |

**Dettes saisissables (passif) :** fournisseurs, emprunts bancaires commerciaux, effets à payer, salaires dus. Chaque dette porte un type **court terme / long terme** (+ montant de l'échéance annuelle pour les dettes longues).

> ⚠️ L'app **affiche les 3 preuves** et **mémorise** le choix. Aucune option n'est cochée par défaut : l'utilisateur **doit** choisir (écran explicatif).

### 4.5 Domaine A — Traitement des créances (impayés clients)

| Statut | Description | Récupérable ? | Traitement Zakat | Source |
|--------|-------------|---------------|------------------|--------|
| 🟢 **Certaine** | chèque en main, client solvable, contrat signé | Oui | **Incluse — Zakat chaque année** | Dette « forte » : Hanafî/Hanbalî, Ibn Uthaymîn (« zakât due chaque année sur la dette d'un solvable qui reconnaît ») |
| 🟡 **Espérée** | client en difficulté mais solvable à terme | Incertaine | **Au choix** ; recommandé : Zakat **à l'encaissement** | Dette « intermédiaire » (catégorisation d'Abû Hanîfa) |
| 🔴 **Douteuse / Irrécouvrable** | client en faillite, **escroc en fuite**, disparu, litige perdu | Non | **Exclue** ; si encaissée plus tard → Zakat **d'une seule année** | Dette « faible » : pas de zakât tant qu'elle n'est pas perçue (jumhûr) |

> *Note : le paiement de la zakât d'une créance certaine peut être **différé** jusqu'à l'encaissement, puis acquitté pour **toutes** les années écoulées (Hanafî/Hanbalî). Pour la créance douteuse encaissée : **une année** seulement (avis retenu).*

### 4.6 Domaine B — Élevage (Zakat al-An'âm)

**Conditions cumulatives :** (1) Nisab atteint, (2) **Hawl** écoulé, (3) **sâ'ima** (pâturage la majeure partie de l'année, sans fourrage acheté en majorité), (4) **non animaux de travail** (labour, transport, irrigation exemptés).

**Source de base :** lettre d'**Abû Bakr as-Siddîq** (envoyée à Anas ibn Mâlik) — **Sahih al-Bukhârî n° 1454**.

#### 4.6.1 Ovins & Caprins (ghanam) — Nisab 40
| Nombre | Zakat due |
|--------|-----------|
| 1 – 39 | rien |
| 40 – 120 | 1 mouton/chèvre (shâ) |
| 121 – 200 | 2 |
| 201 – 300 | 3 |
| > 300 | **1 par centaine** (ex. 301–399 → 3 ; 400 → 4 ; 500 → 5…) |

#### 4.6.2 Bovins (baqar) — Nisab 30
| Nombre | Zakat due |
|--------|-----------|
| 1 – 29 | rien |
| 30 – 39 | 1 **tabî'/tabî'a** (veau 1 an) |
| 40 – 59 | 1 **musinna** (génisse 2 ans) |
| 60 – 69 | 2 tabî' |
| 70 – 79 | 1 tabî' + 1 musinna |
| 80 – 89 | 2 musinna |
| 90 – 99 | 3 tabî' |
| ≥ 100 | règle générale : **1 tabî' / 30 têtes** + **1 musinna / 40 têtes** (combinaison optimale) |

#### 4.6.3 Chameaux (ibil) — Nisab 5
| Nombre | Zakat due |
|--------|-----------|
| 1 – 4 | rien |
| 5 – 9 | 1 mouton (shâ) |
| 10 – 14 | 2 moutons |
| 15 – 19 | 3 moutons |
| 20 – 24 | 4 moutons |
| 25 – 35 | 1 **bint makhâd** (chamelle 1 an ; à défaut, *ibn labûn* mâle) |
| 36 – 45 | 1 **bint labûn** (chamelle 2 ans) |
| 46 – 60 | 1 **hiqqa** (chamelle 3 ans, apte à la saillie) |
| 61 – 75 | 1 **jadha'a** (chamelle 4 ans) |
| 76 – 90 | 2 bint labûn |
| 91 – 120 | 2 hiqqa |
| > 120 | règle générale : **1 bint labûn / 40 têtes** + **1 hiqqa / 50 têtes** |

> *Les âges/désignations (bint makhâd, bint labûn, hiqqa, jadha'a) sont expliqués dans le glossaire et en tooltip. L'app indique la **catégorie d'animal** à donner, et peut estimer une **valeur en DA** si l'utilisateur préfère s'acquitter en numéraire (avis admis par plusieurs contemporains).*

### 4.7 Domaine C — Agriculture (Zakat az-Zurû' wa-th-Thimâr)

**Particularité :** **PAS de Hawl** — la Zakat est due **au jour de la récolte**.
> *Coran, sourate al-An'âm (6:141) : « وآتوا حقه يوم حصاده » — « Acquittez-en le droit le jour de la récolte. »*

| Règle | Valeur | Source |
|-------|--------|--------|
| **Nisab** | **5 wasq ≈ 653 kg** (1 wasq = 60 sâ' ; 5 wasq = 300 sâ') — valeur **éditable** (fourchette ~612–653 kg selon estimation du sâ') | **Sahih Muslim n° 979** : « Pas de zakât en deçà de 5 wasq » |
| **Taux 10 %** ('ushr) | culture irriguée **naturellement** (pluie, source, ba'l) — sans coût/effort | Hadith : « ce qu'arrosent le ciel et les sources : le dixième » (Bukhârî) |
| **Taux 5 %** (nisf al-'ushr) | culture irriguée par **effort/coût** (puits, pompe, eau achetée) | même hadith : « ce qui est arrosé par irrigation : la moitié du dixième » |
| **Taux 7,5 %** (3/4 'ushr) | culture **mixte** (les deux modes dans l'année) | refinement des fuqahâ' |

**Cultures concernées :**
- **Défaut = avis du jumhûr** (Mâlik/Shâfi'î/Ahmad) : denrées **stockables / de subsistance** (blé, orge, dattes, raisins secs, et assimilés).
- **Option = avis Hanafî** (mentionné) : **tout** ce que produit la terre (y compris légumes/fruits), **sans Nisab**.

> *L'app retient le jumhûr par défaut (avec Nisab 5 wasq), et expose l'avis Hanafî en note.*

### 4.8 Bénéficiaires de la Zakat (guide)
Les **8 catégories** coraniques — sourate **At-Tawba (9:60)** : les pauvres (fuqarâ'), les nécessiteux (masâkîn), les agents de collecte, les cœurs à rallier, l'affranchissement des esclaves, les endettés (ghârimûn), la voie d'Allah (fî sabîlillâh), le voyageur en détresse (ibn as-sabîl).

### 4.9 Notes et avis particuliers
- **Al-Albânî** : a soutenu qu'il n'y a pas de taux fixe de Zakat sur les marchandises de commerce. **Avis isolé**, contredisant les 4 madhâhib et Ibn Bâz/Ibn Uthaymîn/Lajna → **mentionné en note du guide, NON implémenté**.
- **Miel ('asal)** : objet de divergence (Abû Hanîfa/Ahmad : 'ushr sous conditions ; Mâlik/Shâfi'î : pas de zakât) → **note dans le guide**, pas de calculateur dédié (sauf demande ultérieure).
- **Honnêteté sur les sources :** les **chiffres, tables et hadiths** ci-dessus sont vérifiés (Bukhârî 1454, Muslim 979, Coran 6:141 & 9:60). Les **URL de fatwas et numéros exacts** des avis contemporains seront **figés et re-vérifiés au Bloc 9 (Guide)** avant affichage. **Aucune référence ne sera fabriquée** ; en cas de doute, l'avis est présenté avec la mention « réf. à vérifier » plutôt qu'une citation inventée.

---

## 5. Exigences fonctionnelles

### 5.1 Transverses
- **F-01** Bascule **FR/AR** + **RTL** automatique, choix persistant.
- **F-02** Mode **clair/sombre**, persistant, sans flash au chargement.
- **F-03** **Mode Guidé** (assistant, 1 question/écran, branché par domaine) **et** **Mode Complet** (tous les formulaires sur une page).
- **F-04** **Calcul en temps réel** des totaux à chaque saisie.
- **F-05** **Sélection des domaines** actifs (A / B / C) — l'utilisateur n'active que ce qui le concerne.
- **F-06** **Sauvegarde locale** (localStorage auto), **export/import JSON**, **réinitialisation** confirmée.
- **F-07** **Export PDF** (reçu A4 : date hégirienne + grégorienne, Nisab utilisé, méthode dettes choisie, détail par domaine, total).
- **F-08** **Partage** (Web Share API mobile / copie de lien-fichier en repli).
- **F-09** **Modale d'accueil** (Sadaqa Jariya, explication « enregistrer le fichier en local », données 100 % locales) — réouvrable.
- **F-10** **Tooltips pédagogiques** (ℹ️) sur chaque concept fiqh.
- **F-11** **Notifications toast** (sauvegarde, erreurs, validations).

### 5.2 Domaine A (Commerce/Industrie/Métiers)
- **F-A1** Date annuelle de Zakat (hégirienne) + **Nisab officiel par année** (table Min. Affaires Religieuses, Algérie) + historique cliquable.
- **F-A2** Stock par **catégories** (nom + valeur marché), ajout/suppression dynamiques.
- **F-A3** Production : matières premières, en-cours, produits finis.
- **F-A4** Caisse, banque pro, chèques.
- **F-A5** **Créances catégorisées** (certaine/espérée/douteuse).
- **F-A6** **Dettes** (court/long terme + échéance annuelle) + **choix de méthode A/B/C avec preuves**.
- **F-A7** **Actifs fixes** déclaratifs (exclus du calcul, rappel pédagogique).

### 5.3 Domaine B (Élevage)
- **F-B1** Question **sâ'ima vs négoce** (si négoce → bascule vers domaine A en valeur).
- **F-B2** Saisie du nombre de **chameaux / bovins / ovins-caprins**.
- **F-B3** Cases **pâturage majeure partie de l'année** + **Hawl écoulé**.
- **F-B4** Résultat **en têtes** (catégorie d'animal due) + **estimation en DA** optionnelle.

### 5.4 Domaine C (Agriculture)
- **F-C1** Saisie des **récoltes** (nom + quantité en kg).
- **F-C2** **Mode d'irrigation** par récolte (pluie 10 % / machine 5 % / mixte 7,5 %).
- **F-C3** Vérification du **Nisab 5 wasq** (éditable) ; option avis Hanafî.
- **F-C4** Résultat **en quantité** (kg) + estimation en DA optionnelle.

### 5.5 Pédagogique
- **F-G1** Guide juridique bilingue complet (toutes les sections du §4, sourcées).
- **F-G2** Historique des Nisab (tableau par année).
- **F-G3** Exemples concrets par domaine.

---

## 6. Exigences non-fonctionnelles

### 6.1 Technique
- **NF-01** **Un seul fichier** `index.html` (CSS + JS inline). **Zéro** dépendance, CDN, librairie, appel réseau.
- **NF-02** Fonctionne **hors-ligne**, ouvert en `file://` ou servi statiquement.
- **NF-03** Compatible **PC + Android + iOS**, mobile-first responsive.

### 6.2 Sécurité (leçons de l'app sœur)
- **NF-04** **Échappement systématique** (anti-XSS) de **toute** donnée saisie ou importée affichée en `innerHTML` (noms de catégories, clients, créanciers, actifs, JSON chargé).
- **NF-05** `localStorage` encapsulé en **try/catch** (mode privé Safari lève une exception).
- **NF-06** **Validation stricte** du JSON importé (forme, types, coercition numérique, garde NaN).
- **NF-07** Garde **NaN / négatif** sur le moteur : la méthode A peut produire un résultat négatif → **planché à 0** (« pas de Zakat / dette nette »).

### 6.3 iOS-safe **par construction** (l'auteur ne peut pas tester iOS)
- **NF-08** Champs numériques : `type="text"` + `inputmode="decimal"`, **jamais** `type="number"` ni `type="date"`.
- **NF-09** Normalisation **virgule → point** en direct ; **séparateurs de milliers** à l'affichage (montants en millions de DA).
- **NF-10** Police des inputs **≥ 16 px** (évite le zoom auto iOS).
- **NF-11** Validation au **blur/change**, pas seulement à l'`input`.
- **NF-12** `viewport-fit=cover` + safe-area-inset ; cibles tactiles **≥ 44 px**.

### 6.4 Accessibilité & perf
- **NF-13** ARIA, `:focus-visible`, contrastes AA, `prefers-reduced-motion` respecté.
- **NF-14** Rendu fluide, pas de reflow coûteux ; graphiques en **CSS pur**.

---

## 7. Architecture technique

- **Stack :** HTML5 sémantique, CSS3 (variables pour thèmes/RTL), JavaScript ES6+ vanilla.
- **Vues (routing interne, sans rechargement) :**
  1. 🏠 Accueil (sélection des domaines + résumé).
  2. 📿 Mode Guidé (assistant).
  3. 🧮 Mode Complet (formulaires par domaine).
  4. 📊 Résultats (par domaine + total combiné).
  5. 📖 Guide juridique.
  6. 📜 Historique Nisab.
- **i18n :** dictionnaire `I18N = { fr:{…}, ar:{…} }` ; `applyLang()` met à jour textes + `dir`.
- **Thèmes :** `html[data-theme="dark"]` + script anti-flash en `<head>`.
- **État :** objet `STATE` unique, sérialisé en JSON (schéma §8), persistance débouncée.

---

## 8. Modèle de données (schéma JSON)

```javascript
{
  "version": "1.0",
  "lang": "fr",                 // "fr" | "ar"
  "theme": "light",             // "light" | "dark"
  "currency": "DA",
  "domains": { "tijara": true, "anam": false, "zuru": false },

  "params": {
    "hawl": { "day": 1, "month": 1, "year": 1447 },   // hégirien
    "nissabYear": 2026,           // année officielle sélectionnée
    "nissab": 2295000             // valeur officielle DA (table Algérie, éditable)
  },

  "tijara": {
    "debtMethod": null,          // "A" | "B" | "C"  (null = non choisi → choix forcé)
    "stocks":        [ { "category": "Électronique", "value": 2500000 } ],
    "production":    { "rawMaterials": 0, "workInProgress": 0, "finishedGoods": 0 },
    "cash":          { "cashRegister": 0, "bankAccount": 0, "checks": 0 },
    "receivables":   [ { "client": "Client A", "amount": 200000, "status": "certain" } ],
    "debts":         [ { "creditor": "Fournisseur X", "amount": 500000,
                         "term": "court", "annualInstallment": 0 } ],   // term: "court"|"long"
    "fixedAssets":   [ { "name": "Local commercial", "value": 8000000 } ]
  },

  "anam": {
    "mode": "saima",             // "saima" (par tête) | "trade" (→ bascule tijara/valeur)
    "grazingMostOfYear": true,
    "hawlComplete": true,
    "camels": 0,
    "cattle": 0,
    "sheepGoats": 0
  },

  "zuru": {
    "school": "jumhur",          // "jumhur" (Nisab 5 wasq) | "hanafi" (sans Nisab)
    "nisabKg": 653,
    "crops": [ { "name": "Blé", "quantityKg": 0, "irrigation": "rain" } ] // rain|machine|mixed
  },

  "lastCalculation": {
    "date": "2026-06-22",
    "tijara":  { "totalAssets": 0, "deductedDebts": 0, "zakatableBase": 0, "nissabReached": false, "zakatDue": 0 },
    "anam":    { "camels": "—", "cattle": "—", "sheepGoats": "—" },
    "zuru":    { "perCrop": [], "totalKg": 0 },
    "totalCashZakatDA": 0
  }
}
```

---

## 9. Algorithmes de calcul

### 9.1 Domaine A — Tijara
```
totalActifs = Σ stocks.value
            + production(raw + wip + finished)
            + cash(register + bank + checks)
            + Σ receivables[status == "certain"].amount

// dettes prises en compte : court terme en entier ; long terme = échéance annuelle
detteEffective = Σ debts(term=="court").amount
               + Σ debts(term=="long").annualInstallment

switch debtMethod:
  A: base = totalActifs - detteEffective
  B: base = totalActifs
  C: liquide = cash + receivablesCertain
     base = totalActifs - min(liquide, detteEffective)

base = max(0, base)                         // garde négatif
si base >= nissab → zakat = round(base * 0.025)
sinon            → zakat = 0
```

### 9.2 Domaine B — An'âm
```
si mode == "trade" → ne pas compter par tête ; valeur → tijara.stocks
si !grazingMostOfYear || !hawlComplete → 0 (afficher la raison)
sinon → appliquer les tables 4.6.1 / 4.6.2 / 4.6.3
        retourner { catégorie d'animal due, quantité } + estimation DA optionnelle
```

### 9.3 Domaine C — Zurû'
```
pour chaque crop:
  taux = { rain:0.10, machine:0.05, mixed:0.075 }[crop.irrigation]
  si school == "jumhur" && crop.quantityKg < nisabKg → due = 0
  sinon → due = crop.quantityKg * taux        // en kg
total = Σ due  (+ estimation DA optionnelle)
```

### 9.4 Agrégation
Résultat combiné : Zakat **numéraire** (A + estimations B/C si l'utilisateur paie en argent) et Zakat **en nature** (têtes d'animaux, kg de récolte) clairement séparées.

### 9.5 Exemples concrets (à intégrer au guide)
- **Commerçant électronique (Alger)** : stock 2 500 000 + accessoires 800 000 + caisse 150 000 + banque 600 000 + créance certaine 200 000 = **4 250 000 DA** ; Nisab or 2 295 000 ✅ ; **Avis B → 4 250 000 × 2,5 % = 106 250 DA**. (Local 8 000 000 = actif fixe **exclu** ; créance douteuse 100 000 **exclue**.)
- **Éleveur** : 45 moutons sâ'ima, Hawl écoulé → **1 mouton** (tranche 40–120).
- **Agriculteur** : 1 200 kg de blé, irrigation pluviale → ≥ 653 kg ✅ → **10 % = 120 kg**.

---

## 10. Design system (« Terre & Mîzân ») — direction neuve

Identité **distincte** de l'app sœur (verte/or). Thème *terre & équilibre* (récolte, troupeau, balance/mîzân) :
- **Palette (proposition) :** base terre/sable chaud, accent profond (indigo ou teal), réussite (vert olive sobre), alerte (terracotta). Validée au Bloc 1.
- **Typographie :** une serif élégante pour les titres + sans-serif lisible pour le corps ; **Amiri/Scheherazade-like system** pour l'arabe (sans CDN → polices système avec repli).
- **Icônes :** emojis natifs (🏪 🐑 🌾 ⚖️ 🪙) — hors-ligne, neutres.
- **Composants :** cartes, tableaux éditables « + Ajouter », modales, toasts, jauge de Nisab, segmented control pour le choix de domaine/méthode.
- **Tonalité :** sobre, spirituelle, sans surcharge.

---

## 11. UI/UX & navigation

```
┌───────────────────────────────────────────────┐
│ HEADER : Titre │ FR/AR │ ☀️/🌙 │ ❔ Aide        │
├───────────────────────────────────────────────┤
│ NAV : 🏠 │ 📿 Guidé │ 🧮 Complet │ 📊 │ 📖 │ 📜 │
├───────────────────────────────────────────────┤
│ CONTENU (vue active)                           │
├───────────────────────────────────────────────┤
│ FOOTER : 💾 │ 📄 PDF │ 🔗 Partager │ ♻️ Reset   │
└───────────────────────────────────────────────┘
```

**Mode Guidé — étapes (branchées par domaine actif) :**
1. Sélection des domaines (commerce / élevage / agriculture).
2. (A) Date + Nisab → méthode dettes (preuves) → stock → production → caisse → créances → dettes → actifs fixes.
3. (B) sâ'ima ? → nombres → conditions → résultat têtes.
4. (C) récoltes → irrigation → Nisab → résultat kg.
5. Récapitulatif + Export PDF.

---

## 12. Feuille de route (blocs validés un à un)

| Bloc | Livrable | Validation |
|------|----------|------------|
| **1** | Squelette : design system neuf (clair/sombre), i18n FR/AR+RTL, header/nav, routing des vues | rendu visuel + navigation |
| **2** | Moteur de calcul pur (3 domaines, 3 méthodes dettes, créances, Nisab) + **auto-tests console** | exactitude du calcul |
| **3** | Domaine A : formulaires complets + dettes avec preuves + actifs fixes | saisie → totaux temps réel |
| **4** | Domaine B : fork sâ'ima/négoce + saisie + tables | têtes correctes |
| **5** | Domaine C : récoltes + 'ushr + Nisab | kg corrects |
| **6** | Mode Guidé (assistant bilingue, branché par domaine) | flux complet |
| **7** | Résultats + répartition (graph CSS) + **PDF reçu A4** | reçu propre |
| **8** | Persistance : localStorage, export/import JSON validé, reset, partage | sauvegarde fiable |
| **9** | **Guide juridique bilingue complet + sources vérifiées** + Historique Nisab + modale accueil + crédits | contenu sourcé |
| **10** | Finitions : a11y, audit iOS, sécurité (échappement/validation), perf, test hors-ligne | app prête à distribuer |

---

## 13. Checklist de développement

**Phase 1 — Structure :** [ ] HTML sémantique · [ ] CSS variables thèmes · [ ] i18n FR/AR+RTL · [ ] header/nav/routing.
**Phase 2 — Moteur :** [ ] Tijara · [ ] An'âm (3 tables) · [ ] Zurû' · [ ] 3 méthodes dettes · [ ] créances · [ ] auto-tests.
**Phase 3 — Saisie A :** [ ] stock · [ ] production · [ ] caisse · [ ] créances · [ ] dettes+preuves · [ ] actifs fixes.
**Phase 4 — Saisie B/C :** [ ] fork sâ'ima/négoce · [ ] nombres+conditions · [ ] récoltes+irrigation+Nisab.
**Phase 5 — UX :** [ ] mode guidé · [ ] mode complet · [ ] FR/AR · [ ] sombre/clair · [ ] toasts · [ ] tooltips.
**Phase 6 — Sortie :** [ ] résultats+graph · [ ] PDF · [ ] localStorage · [ ] JSON I/O · [ ] partage · [ ] reset.
**Phase 7 — Contenu :** [ ] guide sourcé · [ ] historique Nisab · [ ] exemples · [ ] modale accueil.
**Phase 8 — Finitions :** [ ] hors-ligne · [ ] iOS/Android/PC · [ ] a11y · [ ] sécurité · [ ] perf · [ ] crédits.

---

## 14. Glossaire

| Terme | Définition |
|-------|-----------|
| **Zakât** | aumône obligatoire, 3e pilier de l'Islam. |
| **Nisab** | seuil minimum de richesse déclenchant la Zakat. |
| **Hawl** | écoulement d'une année lunaire de possession. |
| **'Urûd at-Tijâra** | marchandises de commerce. |
| **Sâ'ima** | bétail de pâturage (par opposition au bétail nourri/de travail). |
| **An'âm** | bétail (chameaux, bovins, ovins/caprins). |
| **'Ushr / Nisf al-'ushr** | dixième (10 %) / demi-dixième (5 %) agricole. |
| **Wasq** | mesure de capacité ; 1 wasq = 60 sâ' ; 5 wasq ≈ 653 kg. |
| **Bint makhâd** | chamelle d'1 an (dans sa 2e année). |
| **Bint labûn** | chamelle de 2 ans (dans sa 3e). |
| **Hiqqa** | chamelle de 3 ans (apte à la saillie/monte). |
| **Jadha'a** | chamelle de 4 ans. |
| **Tabî' / Musinna** | veau d'1 an / génisse de 2 ans (bovins). |
| **Qunya** | bien d'usage (non destiné à la vente, non imposable). |
| **Ghârim** | endetté (catégorie de bénéficiaires). |

---

## 15. Sources & références

**Hadiths & Coran (vérifiés) :**
- Coran, **al-An'âm 6:141** (Zakat agricole à la récolte) ; **at-Tawba 9:60** (8 bénéficiaires).
- **Sahih al-Bukhârî n° 1454** — lettre d'Abû Bakr (tables du bétail).
- **Sahih Muslim n° 979** — « pas de zakât en deçà de 5 wasq ».

**Ouvrages de référence :**
- *al-Mughnî* — Ibn Qudâma (Hanbalî).
- *al-Majmû'* — an-Nawawî (Shâfi'î).
- *Fath al-Qadîr* — Ibn al-Humâm (Hanafî).
- *al-Fiqh al-Islâmî wa Adillatuh* — Dr Wahba az-Zuhaylî.
- *Majmû' Fatâwâ* — Ibn Uthaymîn ; Fatâwâ Ibn Bâz.
- Fatâwâ de la **Lajna Dâ'ima** (Comité Permanent, Arabie Saoudite).
- Normes **AAOIFI** (zakât, traitement des dettes).

**Fatwas en ligne consultées (à figer/vérifier au Bloc 9) :**
- IslamQA — avis sur la zakât et les dettes (réf. n° 125854, 71267, 49041…).
- Masarat Initiative — zakât du commerce / du bétail / des récoltes.

> **Engagement d'intégrité :** toute référence affichée dans l'app sera **exacte et vérifiable**. En cas d'incertitude sur un numéro de fatwa, la mention « réf. à vérifier » sera utilisée — **jamais** de citation inventée.

---

## 16. Crédits & licence

- **Auteur :** XeneX Ameen — xenex007@gmail.com
- **Licence :** usage libre, gratuit, à but non commercial (**Sadaqa Jariya**).
- **Dédicace :** *اللهم اجعله صدقةً جاريةً عنّي وعن والديّ*

---

*Fin du PRD — document de référence figé. Toute évolution majeure de périmètre ou de fiqh fera l'objet d'une nouvelle version datée.*
