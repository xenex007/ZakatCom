# 📜 Volet 1 — Synthèse charaïque des extensions « Zakat Universelle v2 »
## Document de travail préalable à l'arbre de décision (Volet 2) et à l'implémentation (Volet 3)

> **Statut :** proposition soumise à validation de l'auteur AVANT toute implémentation.
> **Méthode :** mêmes conventions que `REGLES_CENTRALISEES.md` — étiquettes **[Nass] / [Ijmâ'] / [Jumhûr] / [Madhhab] / [Fatwa contemporaine] / [Qiyâs de l'auteur]** ; toute référence non re-vérifiée porte la mention **« à vérifier »** ; aucune citation n'est fabriquée.
> **Périmètre confirmé (décision auteur, 6 juillet 2026) :** le **patrimoine personnel** (or/argent/bijoux, épargne privée, comptes personnels, salaires non investis) reste **EXCLU** — domaine de l'app sœur « Zakat Calculator ». Ce document ne couvre que les **biens productifs / professionnels**.

---

## Sommaire
1. Actions cotées, parts sociales et fonds d'investissement
2. Sociétés à associés multiples (musulmans / non-musulmans / personnes morales)
3. Rikâz (trésors) et Ma'din (minerais) — activité d'extraction
4. Zakat en retard (rattrapage des années non acquittées)
5. Hawl : entrées et sorties de fonds en cours d'année
6. Choix d'école (madhab) et étiquettes de force dans l'UI
7. Cas « autre situation / je ne sais pas » (ihtiyât)
8. Références à vérifier (tableau récapitulatif)
9. Points d'arbitrage soumis à validation

---

## 1. Actions cotées, parts sociales et fonds d'investissement

> Couvre l'investisseur **professionnel** ou le commerçant détenant des titres dans le cadre de son activité. C'est le sujet moderne le plus documenté par les académies contemporaines.

### 1.1 Principe directeur : l'intention (niyya) détermine le régime

**[Fatwa contemporaine — consensus des académies]** Le traitement dépend de l'intention de détention :

| Profil | Intention | Régime | Force |
|---|---|---|---|
| **Trader / spéculateur** | achat-revente ('urûd at-tijâra) | **2,5 % de la valeur de marché** des titres au jour du Hawl (comme un stock) | **[Jumhûr contemporain]** — application directe de la Zakat al-Tijâra classique |
| **Investisseur long terme** | percevoir des dividendes (istighlâl) | Le titre = outil de production (analogie avec l'immobilier locatif, §3.7 du Référentiel). Zakat sur la **part des actifs zakatables de la société** correspondant aux titres détenus ; à défaut d'information, voir 1.3 | **[Fatwa contemporaine]** Majma' al-Fiqh al-Islâmî (OCI), résolution sur la zakat des actions — **n° exact à vérifier** ; AAOIFI, norme charaïque Zakât (n° 35 — **à vérifier**) |

### 1.2 Règle anti-double-zakat

**[Fatwa contemporaine]** Si la **société elle-même** s'acquitte de la Zakat sur ses actifs (cas de certaines juridictions ou sociétés islamiques), l'actionnaire **ne repaye pas** sur les mêmes actifs — la Zakat n'est pas due deux fois sur le même bien la même année.
*Source : principe classique « lâ thinâ fî as-sadaqa » (pas de double prélèvement) appliqué par le Majma' al-Fiqh — réf. à vérifier.*

### 1.3 Investisseur long terme : trois niveaux de praticabilité

1. **Idéal** : calculer la quote-part des **actifs zakatables** de la société (trésorerie + stocks + créances, hors immobilisations) revenant à l'actionnaire → 2,5 %. Réaliste seulement si les états financiers sont accessibles et lisibles.
2. **Repli pragmatique** : certains contemporains admettent, à défaut, de zakater les **dividendes perçus et épargnés** intégrés à la trésorerie (comme les loyers, §3.7 du Référentiel) — **[Fatwa contemporaine, réf. à vérifier]**.
3. **Précaution (ihtiyât)** : zakater 2,5 % de la **valeur de marché totale**, comme un trader. Toujours licite, jamais insuffisant.

> **Proposition d'implémentation :** question « Dans quelle intention détenez-vous ces titres ? » → *trading* = valeur marchande (canal financier) ; *long terme* = 3 options affichées avec preuves (comme la méthode dettes A/B/C), choix obligatoire, l'option précaution proposée par défaut visuel en cas de « je ne sais pas ».

### 1.4 Fonds d'investissement et OPCVM

**[Qiyâs de l'auteur — à valider]** Même logique que les actions : parts détenues pour revente → valeur liquidative × 2,5 % ; parts de rendement → selon 1.3. Un fonds non conforme (obligations à intérêts) relève du traitement Riba (§3.6 du Référentiel) pour la fraction illicite.

---

## 2. Sociétés à associés multiples

### 2.1 Principe : la Zakat est individuelle

**[Ijmâ']** La Zakat est une obligation **personnelle** du musulman propriétaire. Dans une société :
- Chaque **associé musulman** doit la Zakat sur **sa quote-part** des actifs zakatables de la société (au prorata de ses parts).
- L'**associé non-musulman** n'est pas assujetti à la Zakat ; sa quote-part est simplement **hors calcul**.

### 2.2 La khulta (mélange des biens) — fondement classique

**[Madhhab]** La khulta (biens mélangés traités comme un patrimoine unique pour le calcul) est textuellement établie pour le **bétail** (lettre d'Abû Bakr, Bukhârî 1454 : « on ne sépare pas ce qui est réuni… ») ; l'école **Shâfi'ite** l'étend aux biens monétaires et marchandises ; les autres écoles la limitent au bétail.
**[Fatwa contemporaine]** Les comités contemporains calculent en pratique la Zakat **au niveau de la société** (assiette globale) puis la répartissent **au prorata des associés musulmans** — approche retenue par les institutions de zakat — réf. à vérifier.

> **Proposition d'implémentation :** un seul champ supplémentaire dans le parcours Commerce : « Votre part dans l'entreprise (%) » (défaut 100 %). L'assiette calculée est multipliée par ce pourcentage. Note pédagogique : chaque associé musulman fait son propre calcul ; les parts des associés non musulmans ne sont pas soumises.

---

## 3. Rikâz (trésors) et Ma'din (minerais) — activité d'extraction

### 3.1 Rikâz — trésor enfoui antéislamique

**[Nass]** « وَفِي الرِّكَازِ الْخُمُسُ » — « Sur le rikâz : le cinquième (20 %). » — **Sahîh al-Bukhârî n° 1499** (hadith d'Abû Hurayra ; également chez Muslim — n° à vérifier).

| Règle | Position | Force |
|---|---|---|
| Taux | **20 % (khums)** immédiatement à la découverte | **[Nass]** |
| Nisab | **Aucun** (jumhûr) | **[Jumhûr]** ; les Shâfi'ites exigent le nisab — **[Madhhab]** |
| Hawl | **Aucun** — dû à la découverte | **[Ijmâ']** rapporté |
| Définition | trésor **enfoui par les hommes** (marques antéislamiques) — distinct du minerai naturel | **[Jumhûr]** |

### 3.2 Ma'din — minerais extraits du sol

**[Divergence classique]**
- **Hanafî** : le minerai est assimilé au rikâz → **20 %**.
- **Jumhûr (Mâlik, Shâfi'î, Ahmad)** : **2,5 %** avec condition de **nisab** (assimilé à l'or/argent) ; pas de hawl pour l'extraction elle-même selon plusieurs.

**[Qiyâs de l'auteur — à valider]** Une **entreprise minière moderne** (carrière, sel, extraction structurée) est avant tout un **commerce** : stocks de minerai destinés à la vente + trésorerie → Zakat al-Tijâra 2,5 % au Hawl. Le débat khums/2,5 % concerne surtout l'individu qui extrait pour lui-même.

> **Proposition d'implémentation :** module **léger** — dans le parcours guidé, une entrée « Extraction / découverte » avec 2 branches : (a) *découverte d'un trésor (rikâz)* → 20 % de la valeur, immédiat, sans nisab ni hawl (écran dédié, hors réservoirs) ; (b) *activité d'extraction commerciale* → bascule canal financier 2,5 % (avec note sur la divergence Hanafî). Fréquence d'usage très faible : à placer derrière « Autre activité ».

---

## 4. Zakat en retard (rattrapage des années non acquittées)

### 4.1 Principe

**[Ijmâ' rapporté]** La Zakat non acquittée est une **dette envers Allah** attachée au bien : elle ne s'éteint **ni par le temps ni par la négligence** ; le rattrapage (qadâ') est obligatoire dès la prise de conscience, avec le repentir.
*Source : position constante des quatre écoles ; cf. al-Mughnî — réf. exacte à vérifier.*

### 4.2 Méthode de calcul du rattrapage

**[Jumhûr + pratique des comités contemporains]**
1. Pour **chaque année lunaire écoulée**, estimer la valeur des biens zakatables **telle qu'elle était au jour du Hawl de cette année-là** (estimation de bonne foi — *ghalabat azh-zhann* — admise quand les registres manquent).
2. Appliquer le taux de l'année : 2,5 % (commerce) ; tables (bétail) ; 10/5/7,5 % (récoltes de l'année).
3. **Déduction en cascade** : la Zakat due de l'année N est une **dette** qui diminue l'assiette de l'année N+1 (sinon on zakate un argent qui ne nous appartient plus religieusement).
4. Si l'assiette d'une année était **sous le nisab**, rien n'est dû pour cette année.

> **Proposition d'implémentation :** écran « Années en retard ? » (Oui → nombre d'années + estimation de l'assiette pour chaque année, avec pré-remplissage dégressif facultatif à partir de l'assiette actuelle). Résultat affiché **année par année** + total, séparé de la Zakat de l'année courante. Table `NISSAB_HISTORY` (1993-2026) déjà intégrée : elle sert ici à vérifier le nisab de chaque année algérienne — réutilisation directe.

---

## 5. Hawl : entrées et sorties de fonds en cours d'année

### 5.1 Règle déjà appliquée par l'app (à confirmer comme suffisante)

**[Jumhûr — pratique commerciale]** Pour un commerce établi, le Hawl du **capital** est continu : on fixe une **date annuelle** et on zakate **tout ce qui est présent** au jour J. Les profits générés par le capital suivent le hawl du capital (**« الربح تابع لأصله »** — le profit suit son principal) — pas de hawl séparé par encaissement.

### 5.2 Cas de l'apport indépendant en cours d'année

**[Madhhab]** Un apport **sans lien** avec le capital commercial (héritage, donation reçue en cours d'année) a en théorie **son propre hawl** (jumhûr) ; l'école **Hanafî** l'agrège au capital existant s'il est de même nature — plus simple et plus favorable aux pauvres.

> **Proposition d'implémentation :** ne rien changer au moteur (le jour J reste la règle), mais ajouter une **note pédagogique** à l'étape Hawl exposant les deux avis, avec mention que zakater l'apport récent au jour J relève de la précaution admise. Pas de champ supplémentaire — complexité non justifiée.

---

## 6. Choix d'école (madhab) et étiquettes de force dans l'UI

### 6.1 Ce que demande le cahier des charges

- Choix d'un **madhab préféré** en début de parcours, ou comparaison des résultats.
- Étiquette de force sur chaque règle du résultat : **Ijmâ' / Rajih / Divergence**.

### 6.2 Contraintes issues du PRD (non négociables)

- PRD §4.4 : la méthode dettes n'est **jamais présélectionnée** — le choix reste obligatoire et conscient.
- L'app **n'impose pas** un tarjîh arbitraire : elle présente les preuves.

### 6.3 Proposition conforme

1. **Pas de « mode madhab » qui décide à la place de l'utilisateur.** À la place : sur chaque écran de divergence (dettes A/B/C, cultures jumhûr/hanafî, créances, titres 1.3), l'option correspondant au madhab affiché **en premier avec son étiquette** (déjà le cas pour les dettes : « avis des 4 écoles » en premier).
2. **Étiquettes de force dans les résultats** (Phase 5 déjà prévue au CONTEXTE_PROJET) : chaque carte de résultat porte un badge — `[نصّ / Nass]`, `[إجماع / Ijmâ']`, `[جمهور / Jumhûr]`, `[خلاف / Divergence — votre choix : X]`. Réutilise l'échelle du Référentiel Fiqh, déjà validée.
3. **Comparaison inter-écoles** : uniquement là où le résultat chiffré change (dettes, cultures) — bouton « Comparer les 3 méthodes » sur la carte résultat, affichant les 3 montants côte à côte. Faible coût, forte pédagogie.

---

## 7. Cas « autre situation / je ne sais pas » (ihtiyât)

**[Principe de précaution]** À chaque bifurcation sensible, ajouter une option **« Je ne sais pas »** qui :
1. oriente vers l'avis de **précaution** (celui qui ne risque jamais de sous-payer la Zakat : non-déduction des dettes, inclusion de la créance, valeur marchande totale des titres) ;
2. affiche systématiquement : *« En cas de doute réel, consultez un savant — la précaution a été appliquée par défaut. »* ;
3. marque le résultat d'un badge « avis de précaution appliqué ».

Étapes concernées : statut des créances · méthode dettes · intention immobilier · intention titres · sâ'ima/négoce · type de culture.

---

## 8. Références à vérifier (nouvelles, s'ajoutant au §8 du Référentiel)

| Référence | Sujet | Statut |
|---|---|---|
| Majma' al-Fiqh al-Islâmî (OCI) — résolution zakat des actions (session de Jeddah, années 1980-90) | actions : trader vs investisseur, anti-double-zakat | **À vérifier** — numéro et session exacts non confirmés |
| AAOIFI — norme charaïque n° 35 (Zakât) | méthode de calcul actions/sociétés | **À vérifier** — numéro de norme à confirmer |
| Sahîh Muslim — hadith du rikâz | khums 20 % | **À vérifier** — le n° Bukhârî 1499 est retenu avec bonne confiance ; le n° Muslim reste à confirmer |
| al-Mughnî (Ibn Qudâma) — imprescriptibilité de la zakat non acquittée | rattrapage | **À vérifier** — position certaine, localisation exacte à confirmer |
| Extension shâfi'ite de la khulta aux biens monétaires | sociétés | **À vérifier** — al-Majmû' (an-Nawawî), localisation à confirmer |

---

## 9. Points d'arbitrage soumis à validation (avant Volet 2)

| # | Question | Recommandation de l'auteur du doc |
|---|---|---|
| 1 | Inclure le module **Rikâz/Ma'din** malgré sa rareté d'usage ? | Oui, mais **minimal** (2 écrans, derrière « Autre activité ») |
| 2 | Actions long terme : proposer les **3 niveaux** (actifs zakatables / dividendes / précaution) ou seulement 2 ? | Les 3, format « méthode dettes » (preuves + choix obligatoire) |
| 3 | **Zakat en retard** : saisie année par année (précis mais long) ou estimation globale simplifiée ? | Année par année, avec pré-remplissage facultatif |
| 4 | **Parts d'associés** : simple pourcentage (recommandé) ou gestion détaillée de plusieurs associés ? | Simple pourcentage |
| 5 | Comparaison inter-écoles : limitée aux divergences chiffrées (dettes, cultures) ? | Oui — pas de « mode madhab » global |
| 6 | Salariés/revenus du travail : simple **note de renvoi** vers l'app sœur ? | Oui (hors périmètre confirmé) |

---

*Une fois ces 6 points arbitrés, le Volet 2 (arbre de décision complet intégrant les nouvelles bifurcations dans le flux existant du Calcul Assisté) sera rédigé, puis le Volet 3 (implémentation src/*.js + tests) après validation.*
