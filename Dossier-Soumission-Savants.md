# 📖 Dossier de soumission aux savants — Zakat Universelle
## وثيقة عرض على أهل العلم لمراجعة الأحكام الفقهية المطبَّقة

> **Objet :** soumettre à un comité de savants en fiqh des transactions financières islamiques l'ensemble des règles de calcul de la Zakat implémentées dans l'application, pour validation ou rectification.
> **Date du dossier :** 7 juillet 2026 · **Version de l'application :** `RULES.meta.version = 1.0.0`
> **Portée :** Zakat des **biens productifs** uniquement (commerce, industrie, métiers, élevage, agriculture, actions/parts, rikâz, rattrapage). Le **patrimoine personnel** (or, argent, épargne privée) est **hors périmètre** (application distincte).

---

## 1. Comment lire et rectifier ce dossier

Chaque règle ci-dessous porte :
- sa **valeur actuellement appliquée** ;
- sa **clé technique** entre `code` — soit dans `src/rules.js` (valeurs : taux, seuils, tables), soit dans `src/i18n-texts.js` (textes et sources affichés) ;
- l'**avis retenu** et sa **source** ;
- une case **✅ / ⚠️** : ⚠️ = point où l'application a fait un **choix** parmi des avis divergents, ou référence à confirmer.

**Procédure de rectification :** le savant annote la règle (ex. « le taux mixte doit être X », « déplacer telle culture », « la source correcte est Y »). L'auteur reporte la correction **uniquement** dans `rules.js` ou `i18n-texts.js`, relance les tests automatiques (92 contrôles de calcul), puis régénère l'application. **Aucune logique de code n'est touchée.**

> جزاكم الله خيراً على مراجعتكم. كل تصحيح يُدوَّن في ملف واحد للقيم (`rules.js`) وملف واحد للنصوص (`i18n-texts.js`)، دون المساس ببرمجة التطبيق.

---

## 2. Conditions générales d'assujettissement

| Règle | Valeur / clé | Avis retenu & source | |
|---|---|---|---|
| Taux de la Zakat monétaire | **2,5 % (1/40)** · `RULES.tijara.rate` | Consensus (ijmâ') des quatre écoles | ✅ |
| Hawl | Année lunaire complète (~354 j) ; agriculture exemptée | Jumhûr | ✅ |
| Nisab de référence | Seuil **officiel du Ministère des Affaires Religieuses (Algérie)**, indexé sur l'or, annoncé chaque 1er Muharram ; 2026 = 2 295 000 DA · `RULES.nisabHistory.values` | Choix : étalon **or** (85 g) retenu comme norme. L'avis de l'**argent** (595 g, plus favorable aux pauvres) est mentionné pour information mais non appliqué | ⚠️ **Choix à valider** : étalon or vs argent |

---

## 3. Commerce / Industrie / Métiers (عروض التجارة)

| Règle | Valeur / clé | Avis & source | |
|---|---|---|---|
| Base imposable | Stock (valeur **de marché** au jour du Hawl) + trésorerie + créances certaines + production | Ibn Qudâma (al-Mughnî) ; Lajna Dâʼima · texte `g9.s4.b` | ✅ |
| Actifs fixes (local, machines, véhicules) | **Exonérés** (qunya) | Consensus | ✅ |
| Créances | Seules les **certaines** entrent dans l'assiette chaque année · `RULES.tijara.receivables.includedStatuses` | Hanafî, Hanbalî ; Ibn Uthaymîn · `g9.s5.b` | ✅ |
| Créance « je ne sais pas » | Incluse **par précaution** (ihtiyât) · `RULES.ihtiyat.receivableStatus` | Choix de prudence | ⚠️ Confirmer que la précaution = inclusion |
| **Traitement des dettes** | **3 avis présentés, choix obligatoire de l'utilisateur** · `RULES.tijara.debtMethods` | A : déduction des dettes échues (4 madhâhib, athar de 'Uthmân, al-Muwattaʼ) — B : sans déduction (précaution) — C : déduction sur le liquide seul (contemporain) · `assisted.debt.method.*` | ⚠️ Valider les 3 formulations et l'athar |
| Dette à long terme | Seule l'**échéance de l'année** est déduite | 4 madhâhib | ✅ |
| Riba (intérêts perçus) | **Exclu** de l'assiette ET de la Zakat ; à donner en Sadaqah de purification · `RULES.tijara.riba.excluded` | Nass | ✅ |
| Cryptomonnaies | Traitées comme 'urûd at-tijâra (valeur marchande) | Fatwas contemporaines | ⚠️ Position à confirmer |

---

## 4. Actions, parts sociales, fonds (الأسهم والحصص) — **module nouveau**

| Situation | Valeur / clé | Avis & source | |
|---|---|---|---|
| Titres de **trading** (achat-revente) | 2,5 % de la **valeur de marché** · `RULES.shares.trading` | Application de la Zakat al-Tijâra (jumhûr contemporain) | ⚠️ |
| Titres **long terme** — 3 méthodes au choix obligatoire · `RULES.shares.longTerm.methods` | (A) quote-part des **actifs zakatables** de la société ; (B) **dividendes** perçus et épargnés ; (C) précaution : **valeur totale** | Fatwas contemporaines ; AAOIFI (norme Zakât) · `assisted.shares.m.*` | ⚠️ **À valider en priorité** — voir §9 réf. Majma'/AAOIFI |
| Société qui **acquitte déjà** sa Zakat | Titres **exclus** de l'assiette (anti-double-zakat) · `RULES.shares.antiDoubleZakat` | Principe « lâ thinâ fî as-sadaqa » | ⚠️ Confirmer |
| « Je ne sais pas » | Précaution : valeur totale · `RULES.ihtiyat.sharesMethod` | Ihtiyât | ⚠️ |

---

## 5. Sociétés à associés multiples (الخُلطة)

| Règle | Valeur / clé | Avis & source | |
|---|---|---|---|
| Quote-part | La Zakat porte sur la **part de l'associé musulman** ; parts des non-musulmans **hors calcul** · `RULES.partnership` | Caractère individuel de l'obligation (ijmâ') · `assisted.partner.note` | ⚠️ Valider que le Nisab s'apprécie sur la quote-part |

---

## 6. Élevage (بهيمة الأنعام)

| Règle | Valeur / clé | Avis & source | |
|---|---|---|---|
| Tables par tête (ovins ≥ 40, bovins ≥ 30, chameaux ≥ 5) | `RULES.anam.sheep / cattle / camels` (tranches complètes) | Lettre d'Abû Bakr as-Siddîq, **al-Bukhârî 1454** · `res.rule.anam` | ⚠️ Vérifier les tables tranche par tranche (annexe technique disponible) |
| Condition sâ'ima | Pâturage libre **≥ 60 % de l'année** · `RULES.anam.saimaMinGrazingPercent` | Choix d'un seuil opérationnel pour « la majeure partie de l'année » | ⚠️ **Valider le seuil de 60 %** (le fiqh dit « la plupart de l'année » sans %) |
| Bétail de négoce / hors-sol | Traité en **commerce** (valeur marchande), non par tête | Jumhûr | ✅ |

> **Détail des tables** : les barèmes complets (bint makhâd, bint labûn, hiqqa, jadha'a, tabî', musinna, et les combinaisons au-delà de 120 chameaux / 100 bovins / 300 ovins) sont dans `RULES.anam` et vérifiés par 60 tests automatiques. Un tableau imprimable peut être fourni au comité sur demande.

---

## 7. Agriculture (الزروع والثمار)

| Règle | Valeur / clé | Avis & source | |
|---|---|---|---|
| Fait générateur | Jour de la **récolte**, sans Hawl | Coran, al-An'âm **6:141** · `g9.s7.b` | ✅ |
| Nisab | **5 wasq ≈ 653 kg** (éditable) · `RULES.zuru.nisabKg` | Sahih Muslim **979** (jumhûr) | ⚠️ Valider l'équivalence 5 wasq = 653 kg |
| Taux | **10 %** pluie/source · **5 %** irrigation à frais · **7,5 %** mixte · `RULES.zuru.rates` | Nass | ✅ |
| École par défaut | **Jumhûr** (Nisab requis) ; **Hanafî** (sans Nisab) en option · `RULES.zuru.schools` | Divergence exposée à l'utilisateur | ✅ |
| Fruits/légumes frais (jumhûr) | Non imposables au poids → relèvent du commerce s'ils sont vendus | Jumhûr | ⚠️ Confirmer |
| « Je ne sais pas » (type de culture) | Précaution : traité comme **stockable** (au poids) | Ihtiyât | ⚠️ |

---

## 8. Cas particuliers — **modules nouveaux**

### 8.1 Rikâz (الركاز — trésor enfoui)
| Règle | Valeur / clé | Avis & source | |
|---|---|---|---|
| Taux | **20 % (khums)**, immédiat, **sans Nisab ni Hawl** · `RULES.rikaz` | « وَفِي الرِّكَازِ الْخُمُسُ » — **al-Bukhârî 1499** · `res.rule.rikaz` | ⚠️ Confirmer n° du hadith (Muslim ?) |
| Extraction commerciale (ma'din) | Traitée en **commerce** (2,5 %) ; divergence Hanafî (20 %) signalée en note · `RULES.madin` | Qiyâs de l'auteur — **à valider** | ⚠️ **Choix à valider** |

### 8.2 Zakat en retard (قضاء الزكاة الفائتة)
| Règle | Valeur / clé | Avis & source | |
|---|---|---|---|
| Imprescriptibilité | La Zakat non acquittée reste **due** (dette envers Allah) · `g9`/`res.rule.arrears` | Position des 4 écoles (al-Mughnî) | ⚠️ Confirmer la localisation |
| Méthode de rattrapage | **Année par année**, avec **déduction en cascade** (le dû d'une année réduit l'assiette de la suivante) · `RULES.arrears.cascadeDeduction` | Pratique des comités contemporains | ⚠️ **Valider la cascade** |
| Année sous le Nisab | **Exonérée** cette année-là · `RULES.arrears.skipYearsBelowNisab` | Logique du Nisab | ✅ |
| Nisab des années passées | Historique officiel algérien 1993-2026 · `RULES.nisabHistory` ; devise étrangère → Nisab actuel + note de précaution | Choix pragmatique | ⚠️ |

---

## 9. Références à confirmer par le comité (priorité)

| # | Référence | Sujet | Statut actuel dans l'app |
|---|---|---|---|
| 1 | **Majma' al-Fiqh al-Islâmî (OCI)** — résolution sur la zakat des actions | §4 actions | Non affichée dans l'app ; sous-tend la logique. **N° de session à fournir** |
| 2 | **AAOIFI** — norme charaïque sur la Zakât (n° 35 présumé) | §3 dettes, §4 actions | Mentionnée génériquement (« institutions contemporaines ») ; **n° de norme à confirmer** |
| 3 | **al-Bukhârî 1499** (rikâz) / n° Muslim correspondant | §8.1 | Affiché ; **n° Muslim à confirmer** |
| 4 | **al-Mughnî** (Ibn Qudâma) — imprescriptibilité de la Zakat fâʼita | §8.2 | Position tenue pour certaine ; **localisation exacte à confirmer** |
| 5 | **al-Bukhârî 1454** / **Muslim 979** | §6, §7 | Citations standard (Fath al-Bârî / 'Abd al-Bâqî) ; **confirmer selon l'édition du comité** |
| 6 | Extension **shâfi'ite de la khulta** aux biens monétaires (al-Majmû', an-Nawawî) | §5 | Sous-tend §5 ; **localisation à confirmer** |

---

## 10. Points de choix explicites soumis à arbitrage

Ce sont les endroits où, en présence d'une divergence, l'application a **tranché** ou proposé un défaut. Le comité peut confirmer ou demander un changement :

1. **Étalon du Nisab : or (retenu) vs argent** (§2).
2. **Seuil sâ'ima fixé à 60 %** du temps de pâturage (§6) — le fiqh dit « la plupart de l'année » sans pourcentage chiffré.
3. **Ma'din (extraction) traité en commerce à 2,5 %** plutôt qu'en khums 20 % (§8.1) — qiyâs de l'auteur.
4. **Rattrapage avec déduction en cascade** (§8.2).
5. **Créance/actions/culture « je ne sais pas » → avis de précaution** (inclusion / valeur totale / au poids).
6. **Méthode dettes jamais présélectionnée** : l'utilisateur choisit consciemment A, B ou C.

> Pour chacun, l'application affiche la règle appliquée avec un **badge de force** (نصّ / إجماع / جمهور / مذهب / احتياط) afin que l'utilisateur sache sur quoi repose le calcul.

---

## 11. Ce que l'application NE calcule volontairement PAS

- Patrimoine **personnel** (or/argent/bijoux, épargne privée) — application distincte.
- Zakat du **miel** (débat non tranché) — signalée comme non calculée · `g9.s9.b`.
- **Salaires** en tant que tels (seule l'accumulation atteignant Nisab + Hawl est concernée).
- Avis isolé attribué à **al-Albânî** (absence de taux fixe sur les marchandises) — écarté comme châdh · `g9.s9.b`.

---

*Fin du dossier. Toute annotation du comité sera reportée dans `rules.js` (valeurs) et `i18n-texts.js` (textes/sources), suivie des 92 contrôles de calcul automatiques et de la régénération de l'application. وبالله التوفيق.*
