# 📜 Référentiel Fiqh — Zakat Universelle
## Document de travail destiné à la validation par un comité de savants (finance islamique / fiqh az-zakât)

> **Statut :** document de travail, non publié dans l'application. Il sert de preuve documentaire pour l'examen charaïque de l'application « Zakat Universelle » avant sa distribution publique.
> **Auteur :** XeneX Ameen — xenex007@gmail.com
> **Portée :** ce document couvre exclusivement les règles de calcul implémentées dans le moteur logiciel (`src/engine.js`) et le questionnaire guidé (`src/ui-guided.js`). Il ne couvre pas la Zakat du patrimoine personnel (or/argent/épargne privée), hors périmètre de l'application.
> **Structure :** Partie I — version française intégrale. Partie II (النسخة العربية الكاملة) — version arabe intégrale, même plan.
> **Avertissement à l'attention des examinateurs :** ce document a été compilé par l'auteur du logiciel (non-spécialiste) à partir de sources qu'il croit fiables. Toute erreur d'attribution, de traduction ou de compréhension doit être signalée et sera corrigée. Les références marquées **« à vérifier »** (§8) n'ont pas encore été confirmées avec un numéro/lien exact et ne doivent pas être considérées comme établies tant qu'elles n'ont pas été validées.

---

## Sommaire

**Partie I — Français**
0. Méthodologie et échelle de force des sources
1. Fondements généraux d'obligation de la Zakat
2. Le Nisab — norme retenue
3. Domaine A — Commerce, Industrie, Métiers & Services (Zakat al-Tijâra)
4. Domaine B — Élevage (Zakat al-An'âm)
5. Domaine C — Agriculture (Zakat az-Zurû' wa-th-Thimâr)
6. Bénéficiaires de la Zakat (contexte)
7. Avis mentionnés mais délibérément non retenus (transparence)
8. Références marquées « à vérifier »
9. **Points à valider en priorité** par les examinateurs (raisonnements récents / qiyâs / choix méthodologiques)
10. Table récapitulative des formules de calcul appliquées par le logiciel

**Partie II — النسخة العربية**
(نفس الخطة أعلاه، مترجمة بالكامل)

---
---

# PARTIE I — FRANÇAIS

## 0. Méthodologie et échelle de force des sources

Ce document s'appuie exclusivement sur la jurisprudence de l'**Ahl as-Sunna wal-Jamâ'a** : les quatre écoles juridiques (Hanafite, Mâlikite, Shâfi'ite, Hanbalite) et les savants/institutions contemporains largement reconnus (Ibn Bâz, Ibn al-'Uthaymîn, la Lajna Dâ'ima — Comité Permanent des Fatwas d'Arabie Saoudite, l'AAOIFI — organisme de normalisation comptable et charaïque pour la finance islamique). **Aucune source chiite ou sectaire** n'est utilisée.

Pour permettre aux examinateurs de juger rapidement du niveau de solidité de chaque règle, chaque point est étiqueté selon l'échelle suivante :

| Étiquette | Signification |
|---|---|
| **[Nass]** — نصّ قطعي | Texte catégorique : verset coranique ou hadith authentique (Sahîh), sans divergence sur le sens général. |
| **[Ijmâ']** — إجماع | Consensus rapporté des quatre écoles. |
| **[Jumhûr]** — الجمهور | Avis majoritaire (trois écoles ou plus, ou position dominante largement suivie). |
| **[Madhhab]** — مذهب | Position propre à une école déterminée, présentée comme telle. |
| **[Fatwa contemporaine]** | Avis d'un savant ou d'une institution contemporaine reconnue, sur une question où le texte classique ne tranche pas directement (ex. traitement comptable des dettes, cryptomonnaies). |
| **[Qiyâs de l'auteur]** | Raisonnement par analogie appliqué par le développeur de l'application pour couvrir un cas non traité explicitement dans les textes classiques. **Ces points sont isolés en §9 et doivent être examinés en priorité.** |

---

## 1. Fondements généraux d'obligation de la Zakat

**[Ijmâ']** Cinq conditions cumulatives conditionnent l'obligation de la Zakat sur les biens productifs :

1. **Islam** et **propriété complète** (milk tâmm) du bien.
2. **Atteinte du Nisab** (seuil minimum de richesse).
3. **Écoulement du Hawl** (année lunaire ≈ 354 jours) — **à l'exception de l'agriculture**, où la Zakat est due le jour de la récolte, sans condition de Hawl (voir §5.1).
4. Pour le commerce : **intention de commerce** (niyyat at-tijâra) présente **dès l'acquisition** du bien.
5. Pour l'élevage : **pâturage libre** (sâ'ima) la majeure partie de l'année, et animaux **non affectés au travail** (labour, transport, irrigation étant exemptés).

*Source : position constante des quatre écoles, résumée notamment dans al-Mughnî (Ibn Qudâma, Hanbalite) et al-Fiqh al-Islâmî wa Adillatuh (Wahba az-Zuhaylî).*

---

## 2. Le Nisab — norme retenue

**[Qiyâs de l'auteur — choix méthodologique, voir §9.1]** L'application n'exige pas de l'utilisateur qu'il calcule lui-même la valeur du Nisab en or ou en argent. Elle retient le **montant officiel publié annuellement par l'autorité religieuse compétente du pays de l'utilisateur** (pour l'Algérie : Ministère des Affaires Religieuses, indexé sur l'or, ex. 2 295 000 DA en 2026). Pour tout autre pays, le champ Nisab est laissé **vide et modifiable** : l'utilisateur doit se renseigner lui-même auprès de l'autorité compétente de son pays et le saisir.

**[Fatwa contemporaine, mentionnée à titre informatif seulement, non implémentée en calcul]** L'avis d'Ibn al-'Uthaymîn selon lequel le Nisab en argent (595 g), plus favorable aux pauvres, devrait être retenu par prudence, est mentionné dans le guide pédagogique de l'application mais **n'est pas** la méthode opérationnelle : le logiciel ne fait aucun calcul de Nisab lui-même, il se contente d'afficher/collecter le chiffre officiel.

> **Point à examiner :** est-il acceptable, du point de vue charaïque, de déléguer à l'autorité religieuse civile du pays de résidence de l'utilisateur la détermination du montant du Nisab, plutôt que d'imposer un calcul uniforme sur le cours mondial de l'or/argent ? Voir raisonnement détaillé en §9.1.

---

## 3. Domaine A — Commerce, Industrie, Métiers & Services (Zakat al-Tijâra)

### 3.1 Taux général — 2,5 %

**[Ijmâ']** Le taux de la Zakat sur les marchandises de commerce ('urûd at-tijâra) est de **2,5 % (1/40)** de la base imposable, au terme du Hawl.

*Source : consensus des quatre écoles ; confirmé par la Lajna Dâ'ima et Ibn Qudâma (al-Mughnî).*

**Formule appliquée par le logiciel :** `Zakat = Base imposable × 0,025`, calculée uniquement si `Base imposable ≥ Nisab`.

### 3.2 Évaluation du stock à la valeur de marché actuelle

**[Jumhûr]** Le stock de marchandises est évalué à sa **valeur de marché au jour du Hawl** (prix de vente estimé du jour), **et non** à son prix d'achat.

*Source : Ibn Qudâma (al-Mughnî) ; confirmé par la Lajna Dâ'ima.*

### 3.3 Actifs exclus — biens d'usage (qunya)

**[Jumhûr]** Les biens d'usage, non destinés à la vente, sont **exclus** de l'assiette de la Zakat, quelle que soit leur valeur : local commercial, terrain d'exploitation, machines, outillage, véhicules (y compris de livraison), mobilier, matériel informatique/administratif.

*Source : principe général du fiqh (biens de qunya vs biens de tijâra) ; Ibn al-'Uthaymîn.*

> Ce principe est rappelé explicitement à l'utilisateur **dès le début du questionnaire**, avant toute saisie de matières premières ou de stock, afin d'éviter toute confusion entre outil de production (exonéré) et marchandise destinée à la vente (imposable).

### 3.4 Traitement des dettes — trois avis présentés à égalité

**[Ijmâ' partiel + fatwa contemporaine]** Il n'existe pas d'unanimité sur le traitement des dettes professionnelles dans le calcul de la Zakat commerciale. L'application présente **trois avis, avec leurs preuves respectives**, sans présélection : l'utilisateur choisit selon sa conviction, un choix reste **obligatoire** (aucune méthode n'est cochée par défaut).

| Avis | Règle | Force | Preuve |
|---|---|---|---|
| **A — Déduction des dettes exigibles** | On soustrait les dettes dues de l'année ; pour une dette longue, seule l'échéance annuelle est déduite. | **[Jumhûr + fatwa contemporaine]** Position des quatre madhâhib et des institutions contemporaines (AAOIFI). | Athar de **'Uthmân ibn 'Affân** (رضي الله عنه), rapporté dans **al-Muwatta'** de l'imâm Mâlik : *« C'est le mois de votre Zakat ; que celui qui a une dette la règle, puis qu'il acquitte la Zakat du reste. »* |
| **B — Non-déduction (précaution)** | La Zakat est due sur la valeur totale des actifs, sans déduire les dettes. | **[Avis de précaution, minoritaire]** — n'est **pas** l'ijmâ' contrairement à ce qu'affirmait une version antérieure et erronée du document de travail interne. | La Zakat est attachée au bien lui-même (*'ayn al-mâl*), en particulier pour les biens apparents (*amwâl zâhira*). |
| **C — Déduction du liquide seulement** | Les dettes sont imputées uniquement sur la caisse et les créances certaines, jamais sur le stock. | **[Fatwa contemporaine]** Avis de conciliation de certains savants contemporains. | On rembourse ses dettes avec sa liquidité, non en liquidant son stock de travail. |

> **Correction méthodologique assumée :** une version antérieure du document de travail interne présentait la non-déduction (méthode B) comme « avis majoritaire / ijmâ' contemporain ». C'était **inexact** et a été corrigé : ce sont bien les quatre madhâhib et la majorité des institutions contemporaines qui **déduisent** les dettes échues (méthode A). L'application affiche désormais la méthode A en premier, avec la mention explicite « avis des quatre écoles (majoritaire) », sans pour autant la présélectionner : l'utilisateur doit toujours choisir activement.

**Formule appliquée :**
- Méthode A : `Base = Actifs totaux − (dettes court terme + échéances annuelles des dettes longues)`
- Méthode B : `Base = Actifs totaux` (aucune déduction)
- Méthode C : `Base = Actifs totaux − min(liquidités + créances certaines, dettes effectives)`
- Dans les trois cas : `Base = max(0, Base)` (aucune Zakat négative).

### 3.5 Traitement des créances (impayés clients)

**[Madhhab / Jumhûr selon statut]**

| Statut | Description | Traitement | Source |
|---|---|---|---|
| 🟢 Certaine | Client solvable, chèque en main, contrat signé | **Incluse chaque année** dans le calcul | **[Madhhab hanafite/hanbalite]** ; Ibn al-'Uthaymîn : la Zakat est due chaque année sur la dette d'un solvable qui la reconnaît. |
| 🟡 Espérée | Client en difficulté mais solvable à terme | **Au choix de l'utilisateur** ; Zakat recommandée à l'encaissement | **[Catégorisation hanafite]** (dette « intermédiaire »). |
| 🔴 Douteuse | Client en faillite, disparu, litige perdu | **Exclue** ; si encaissée plus tard, Zakat d'**une seule année** | **[Jumhûr]** pas de Zakat tant qu'elle n'est pas perçue. |

### 3.6 Riba (intérêts bancaires) — exclusion stricte

**[Nass — interdiction du Riba, Coran 2:275 et suivants]** Les intérêts perçus sont du Riba, **illicite**. L'application les **exclut intégralement** de l'assiette de la Zakat (ils ne sont ni comptés dans la fortune imposable, ni dans le montant de la Zakat) et affiche un avertissement invitant l'utilisateur à les reverser **en totalité** en aumône de purification (Sadaqah), sans en attendre de récompense.

*Source : interdiction absolue du Riba (Coran, sourate al-Baqara 2:275-279) ; consensus sur l'obligation de s'en débarrasser sans compensation lorsqu'il a été perçu involontairement (ex. intérêts bancaires imposés).*

### 3.7 Immobilier professionnel

**[Jumhûr, application du principe de l'intention de commerce]**

- **Bien destiné à la revente** (promotion immobilière, achat-revente, terrains ou constructions en cours) : traité comme une marchandise ordinaire — **2,5 % de la valeur marchande actuelle**, dès lors que l'intention de commerce (niyyat at-tijâra) est établie dès l'acquisition.
  *Source : Ibn Qudâma (al-Mughnî) traite explicitement le cas de la terre achetée avec intention de revente comme un bien de commerce ordinaire.*

- **Bien immobilier locatif** (murs loués) : le bien lui-même (les murs) est un **outil de production exonéré** (qunya) ; **seuls les loyers perçus et encore épargnés** au jour du calcul entrent dans l'assiette, à 2,5 % s'ils atteignent le Nisab.
  *Source : **[Fatwa contemporaine, cf. §8]** — position attribuée à Ibn al-'Uthaymîn, référence exacte à confirmer.*

- **Bien à usage personnel ou professionnel non commercial** (résidence, atelier, usine) : **jamais soumis** à la Zakat (qunya).

> **Point de nuance à faire trancher par les examinateurs :** pour l'immobilier locatif, le logiciel traite le loyer épargné comme un flux de trésorerie ordinaire entrant dans la base du Hawl général du commerce, sans lui appliquer un Hawl distinct décompté à partir de la date de perception de chaque loyer. Cette simplification est-elle acceptable, ou faut-il exiger un Hawl propre à chaque versement locatif perçu séparément (position plus stricte de certains contemporains) ? Voir §9.3.

### 3.8 Stock invendable, endommagé, obsolète

**[Application du principe d'évaluation à la valeur de marché réelle, §3.2]**

- Articles en **bon état** : comptés à leur valeur de marché normale.
- Articles **endommagés mais encore vendables** : comptés à leur **prix soldé réel** (valeur de revente effective, généralement inférieure au prix normal).
- Articles **obsolètes / invendables** (démodés, périmés, cassés, techniquement dépassés) : valeur retenue = **0**, exclus du calcul, faute de valeur marchande réelle.

*Ce traitement découle directement du principe déjà établi en §3.2 (évaluation à la valeur de marché réelle, pas au prix d'achat théorique) ; il ne s'agit pas d'une règle nouvelle mais d'une application cohérente du même principe à des cas particuliers.*

### 3.9 Vente de récolte sur pied (bascule entre domaine C et domaine A)

Voir développement complet en §5.6. Résumé : la vente anticipée d'une récolte ne dispense pas l'agriculteur-vendeur de la Zakat au poids (due le jour de la récolte, indépendamment de la vente — **[Nass]** Coran 6:141) ; en revanche, pour le **négociant-acheteur**, la récolte achetée devient un stock de marchandises ordinaire, imposé selon les règles du présent domaine A (§3.1-3.2).

### 3.10 Cryptomonnaies

**[Qiyâs de l'auteur — voir raisonnement détaillé en §9.2]** Les cryptomonnaies détenues à des fins de commerce (achat-revente, spéculation) sont traitées comme des biens de commerce ('urûd at-tijâra) : **2,5 % de leur valeur actuelle** en devise locale au jour du Hawl.

### 3.11 Élevage hors-sol à visée commerciale (aviculture, cuniculture, apiculture, aquaculture)

**[Qiyâs de l'auteur — voir raisonnement détaillé en §9.4]** Lorsque l'élevage est pratiqué hors sol, à but commercial (poulets de chair, poules pondeuses, lapins, dindes, ruches, bassins de poissons), il **bascule** dans le présent domaine A : Zakat de 2,5 % sur la valeur marchande des animaux destinés à la vente et des produits prêts à la vente (œufs, miel), les tables par tête du domaine B (§4) ne s'appliquant pas.

---

## 4. Domaine B — Élevage (Zakat al-An'âm)

### 4.1 Conditions cumulatives

**[Ijmâ']** La Zakat par tête ne s'applique qu'aux animaux réunissant **quatre conditions** : (1) Nisab atteint, (2) Hawl écoulé, (3) pâturage libre (**sâ'ima**) la majeure partie de l'année, sans fourrage acheté en majorité, (4) animaux **non affectés au travail** (labour, transport, irrigation exemptés).

*Source de base : lettre d'**Abû Bakr as-Siddîq** (رضي الله عنه) envoyée à Anas ibn Mâlik — **[Nass] Sahîh al-Bukhârî n° 1454.**

### 4.2 Tables par espèce

**[Nass — Sahîh al-Bukhârî n° 1454]**

**Ovins & Caprins (ghanam) — Nisab 40**

| Nombre | Zakat due |
|---|---|
| 1 – 39 | rien |
| 40 – 120 | 1 mouton/chèvre (shâh) |
| 121 – 200 | 2 |
| 201 – 300 | 3 |
| > 300 | 1 par centaine supplémentaire |

**Bovins (baqar) — Nisab 30**

| Nombre | Zakat due |
|---|---|
| 1 – 29 | rien |
| 30 – 39 | 1 tabî'/tabî'a (veau 1 an) |
| 40 – 59 | 1 musinna (génisse 2 ans) |
| 60 – 69 | 2 tabî' |
| 70 – 79 | 1 tabî' + 1 musinna |
| 80 – 89 | 2 musinna |
| 90 – 99 | 3 tabî' |
| ≥ 100 | 1 tabî'/30 têtes + 1 musinna/40 têtes (combinaison optimale) |

**Chameaux (ibil) — Nisab 5**

| Nombre | Zakat due |
|---|---|
| 1 – 4 | rien |
| 5 – 9 | 1 mouton |
| 10 – 14 | 2 moutons |
| 15 – 19 | 3 moutons |
| 20 – 24 | 4 moutons |
| 25 – 35 | 1 bint makhâd (à défaut, ibn labûn mâle) |
| 36 – 45 | 1 bint labûn |
| 46 – 60 | 1 hiqqa |
| 61 – 75 | 1 jadha'a |
| 76 – 90 | 2 bint labûn |
| 91 – 120 | 2 hiqqa |
| > 120 | 1 bint labûn/40 têtes + 1 hiqqa/50 têtes |

### 4.3 Fork sâ'ima / négoce — bascule vers le commerce

**[Jumhûr]** Si les animaux sont détenus **pour l'achat-revente** (négoce de bétail), l'animal est une **marchandise** : il bascule dans le domaine A (§3.1), imposé à 2,5 % sur sa **valeur marchande totale**, et **n'est pas** compté par tête. Sans ce fork, l'utilisateur risquerait un double comptage ou une règle erronée ; l'application pose donc la question explicitement dès l'entrée du domaine élevage.

*Source : distinction classique entre bétail sâ'ima (Zakat par tête, Bukhârî 1454) et bétail détenu avec intention de commerce (Zakat al-Tijâra, principe de la niyyat at-tijâra).*

---

## 5. Domaine C — Agriculture (Zakat az-Zurû' wa-th-Thimâr)

### 5.1 Pas de Hawl — Zakat due le jour de la récolte

**[Nass]** Contrairement aux autres domaines, la Zakat agricole est due **le jour de la récolte**, sans attendre l'écoulement d'une année lunaire.

*Source : Coran, sourate al-An'âm, verset 141 : « وَآتُوا حَقَّهُ يَوْمَ حَصَادِهِ » — « Acquittez-en le droit le jour de la récolte. »*

### 5.2 Nisab — 5 wasq ≈ 653 kg

**[Nass]** Aucune Zakat n'est due en deçà de **5 wasq** (1 wasq = 60 sâ' ; 5 wasq = 300 sâ' ≈ 653 kg selon l'estimation retenue du sâ', fourchette admise ~612-653 kg).

*Source : **Sahîh Muslim n° 979** : « لَيْسَ فِيمَا دُونَ خَمْسَةِ أَوْسُقٍ صَدَقَةٌ » — « Pas de Zakat en deçà de cinq wasq. »*

### 5.3 Taux — 10 % / 5 % / 7,5 % selon l'irrigation

**[Nass]**

| Taux | Condition | Source |
|---|---|---|
| **10 %** ('ushr) | Irrigation naturelle : pluie, source, sans effort/coût | Hadith rapporté par al-Bukhârî : « فِيمَا سَقَتِ السَّمَاءُ وَالْعُيُونُ... الْعُشْرُ » |
| **5 %** (nisf al-'ushr) | Irrigation par effort/coût : pompe, puits, eau achetée | Même hadith : « وَمَا سُقِيَ بِالنَّضْحِ نِصْفُ الْعُشْرِ » |
| **7,5 %** (3/4 'ushr) | Irrigation mixte (les deux modes durant l'année) | **[Jumhûr]** — raffinement des fuqahâ' par répartition proportionnelle |

### 5.4 Cultures concernées — Jumhûr vs Hanafî

**[Jumhûr par défaut, avis Hanafî en option]**

- **Position par défaut retenue (Jumhûr — Mâlik/Shâfi'î/Ahmad)** : seules les denrées **stockables / de subsistance** sont soumises à la Zakat au poids (céréales : blé, orge, riz, maïs ; légumineuses stockables ; fruits secs : dattes, raisins secs, olives). Nisab de 653 kg applicable.
- **Position optionnelle (Hanafî)**, exposée en note dans l'application : **tout ce que produit la terre** est soumis à la Zakat au poids, **sans condition de Nisab**.

*Source : divergence classique bien documentée ; al-Fiqh al-Islâmî wa Adillatuh (az-Zuhaylî) ; al-Majmû' (an-Nawawî, Shâfi'ite) ; Fath al-Qadîr (Ibn al-Humâm, Hanafite).*

### 5.5 Fruits et légumes frais / périssables

**[Jumhûr]** Les fruits et légumes frais à forte teneur en eau (tomates, pommes de terre, oignons, pastèques, agrumes, etc.) ne sont **pas** soumis à la Zakat au poids selon l'avis majoritaire, faute d'être des denrées stockables au sens de la définition retenue en §5.4. **Si ces cultures sont destinées à la vente**, ce sont les **revenus épargnés de leur vente** qui rejoignent la trésorerie du commerçant-agriculteur et sont imposés selon les règles ordinaires du domaine A (§3.1), à 2,5 %, sans qu'il s'agisse d'une règle nouvelle : c'est une simple application du principe général selon lequel toute trésorerie professionnelle épargnée entre dans l'assiette du commerce.

*Source : mêmes références qu'en §5.4 ; application combinée avec le principe général de la Zakat sur la trésorerie commerciale (§3.1).*

### 5.6 Vente de récolte sur pied (avant la moisson)

**[Jumhûr]** Trois scénarios sont distingués selon l'acheteur et le statut du vendeur :

1. **Agriculteur vendant à un négociant** : la Zakat agricole au poids **reste due** pour l'agriculteur-vendeur (la vente anticipée ne l'exonère pas, l'obligation étant attachée à la production elle-même, cf. §5.1). Pour le **négociant-acheteur**, la récolte achetée est une marchandise ordinaire (domaine A, §3.1-3.2), imposée sur sa valeur d'achat/marché.
2. **Agriculteur vendant à un particulier/consommateur** : la Zakat au poids reste due par l'agriculteur ; la vente à un consommateur final ne transforme pas la récolte en marchandise commerciale.
3. **Négociant achetant une récolte sur pied** : pour lui, il s'agit d'un stock de marchandises ; la Zakat n'est pas due à la récolte mais au terme du Hawl du commerçant, sur la valeur marchande du stock (domaine A).

*Source : principe du 'ayn al-mâl (l'obligation attachée au bien productif lui-même) combiné au principe de la niyyat at-tijâra pour le commerçant ; consensus des quatre madhâhib sur le fait que l'achat d'une récolte sur pied par un négociant constitue un acte de commerce ('urûd at-tijâra).*

---

## 6. Bénéficiaires de la Zakat (contexte, hors moteur de calcul)

**[Nass]** Les huit catégories coraniques de bénéficiaires — sourate **at-Tawba, verset 60** : les pauvres (fuqarâ'), les nécessiteux (masâkîn), les agents de collecte (al-'âmilûn 'alayhâ), les cœurs à rallier (al-mu'allafa qulûbuhum), l'affranchissement des esclaves (fî ar-riqâb), les endettés (al-ghârimûn), la voie d'Allah (fî sabîlillâh), le voyageur en détresse (ibn as-sabîl). Cette liste est rappelée dans le guide pédagogique de l'application à titre informatif ; elle n'intervient pas dans le moteur de calcul.

---

## 7. Avis mentionnés mais délibérément non retenus (transparence)

- **Al-Albânî** a soutenu qu'il n'existe pas de taux fixe de Zakat sur les marchandises de commerce. C'est un **avis isolé**, contredisant les quatre madhâhib et les fatwas d'Ibn Bâz/Ibn al-'Uthaymîn/Lajna Dâ'ima. Il est **mentionné dans le guide** de l'application à titre d'information sur l'existence d'une divergence, mais **non implémenté** dans le moteur de calcul (qui applique le taux consensuel de 2,5 %).
- **Zakat du miel ('asal)** : objet de divergence entre Abû Hanîfa/Ahmad (Zakat sous conditions, 'ushr) et Mâlik/Shâfi'î (pas de Zakat spécifique). L'application ne propose **pas** de calculateur dédié au miel en tant que tel ; la production de miel issue d'une apiculture commerciale est traitée par le canal financier générique (§3.11), pas par un calcul spécifique au 'asal.

---

## 8. Références marquées « à vérifier »

**Ces références sont incluses par souci de transparence totale, à la demande explicite de l'auteur, mais n'ont pas encore été confirmées avec un numéro ou lien exact vérifié. Elles ne doivent pas être présentées comme établies tant qu'elles n'auront pas été validées par les examinateurs ou par une vérification directe des sources.**

| Référence citée dans les documents de travail internes | Sujet | Statut |
|---|---|---|
| IslamQA, réf. n° 125854 | Zakat et dettes | **À vérifier** — numéro non re-contrôlé sur le site source |
| IslamQA, réf. n° 71267 | Zakat et dettes | **À vérifier** |
| IslamQA, réf. n° 49041 | Zakat et dettes | **À vérifier** |
| Masarat Initiative | Zakat du commerce / du bétail / des récoltes | **À vérifier** — référence générale, pas de numéro de fatwa précis identifié |
| Ibn al-'Uthaymîn — immobilier locatif (§3.7) | Zakat sur les loyers, exonération des murs | **À vérifier** — attribution correcte quant au fond (position largement diffusée dans l'enseignement d'Ibn al-'Uthaymîn), mais référence exacte (recueil, tome, page) non confirmée |
| Ibn al-'Uthaymîn — Nisab en argent 595 g (§2) | Nisab alternatif, à titre informatif | **À vérifier** — référence exacte non confirmée, position générale correctement attribuée |

> **Engagement d'intégrité :** aucune référence ne sera présentée comme définitivement établie dans l'application publique tant qu'elle ne figure pas dans ce tableau comme confirmée. En cas de doute persistant après vérification, la mention « réf. à vérifier » sera conservée dans le guide pédagogique plutôt que d'afficher une citation non garantie.

---

## 9. Points à valider en priorité par les examinateurs

Cette section regroupe, **de façon isolée et volontairement mise en avant**, les points de la présente application qui reposent sur un **raisonnement par analogie (qiyâs) de l'auteur**, ou sur un **choix méthodologique** ne découlant pas directement d'un texte classique univoque. Ce sont, par nature, les points où l'avis d'un comité de savants en finance islamique est le plus nécessaire avant toute distribution publique de l'application.

### 9.1 Adoption du Nisab officiel publié par l'autorité religieuse civile (au lieu d'un calcul direct or/argent)

**Raisonnement :** plutôt que de demander à l'utilisateur de calculer lui-même la valeur du Nisab à partir du cours de l'or (85 g) ou de l'argent (595 g) — exercice sujet à erreur pour un non-spécialiste — l'application délègue cette détermination à l'autorité religieuse compétente de son pays de résidence (pour l'Algérie : Ministère des Affaires Religieuses, publication annuelle indexée sur l'or). Pour tout autre pays, l'utilisateur doit lui-même se renseigner et saisir le montant applicable.

**Question posée aux examinateurs :** cette délégation à l'autorité civile/religieuse locale est-elle charaïquement admissible comme méthode par défaut, sous réserve que l'utilisateur reste libre de saisir manuellement une autre valeur s'il suit un avis différent ? Faut-il au contraire imposer un calcul direct sur le cours de l'or comme méthode de référence unique, la valeur officielle n'étant proposée qu'à titre indicatif ?

### 9.2 Cryptomonnaies traitées comme biens de commerce (2,5 %)

**Raisonnement par analogie :** les cryptomonnaies ne sont ni de la monnaie fiduciaire classique, ni de l'or/argent physique. L'application les traite par analogie avec les **biens de commerce ('urûd at-tijâra)** dès lors qu'elles sont détenues dans une intention d'achat-revente ou de spéculation : leur valeur actuelle en devise locale est imposée à 2,5 % au jour du Hawl, au même titre qu'un stock de marchandises.

**Question posée aux examinateurs :** cette analogie est-elle valide ? Faut-il au contraire traiter les cryptomonnaies comme une forme de monnaie (naqd), avec les implications spécifiques que cela pourrait avoir (ex. condition de "thamaniyya", risque, volatilité) ? Un avertissement sur la haute volatilité est déjà affiché à l'utilisateur (`assisted.crypto.hint`) — est-il suffisant ?

### 9.3 Point de départ du Hawl sur les loyers de l'immobilier locatif

**Raisonnement :** l'application traite le loyer perçu et épargné comme un flux de trésorerie ordinaire, intégré à la base de calcul du commerce, sans lui appliquer un Hawl distinct décompté séparément à partir de la date de perception de chaque versement locatif.

**Question posée aux examinateurs :** cette simplification (Hawl unique global plutôt qu'un Hawl propre à chaque loyer perçu) est-elle acceptable en pratique, ou une position plus stricte doit-elle être adoptée et implémentée ?

### 9.4 Élevage hors-sol à visée commerciale (aviculture, cuniculture, apiculture, aquaculture) traité comme négoce (2,5 %)

**Raisonnement par analogie :** le fiqh classique distingue le bétail sâ'ima (Zakat par tête, §4) du bétail de négoce (Zakat sur la valeur, §3.11). L'application étend ce second traitement, par analogie, à l'élevage hors-sol à but commercial qui n'est **structurellement pas éligible** au statut sâ'ima (animaux non gardés au pâturage libre, alimentation par fourrage acheté, cycle de production court à but exclusivement commercial : poulets de chair, poules pondeuses, lapins, ruches, bassins de poissons).

**Question posée aux examinateurs :** cette analogie (élevage hors-sol commercial = négoce de bétail = commerce) est-elle valide et suffisamment fondée ? Faut-il distinguer, au sein de cette catégorie, les reproducteurs conservés durablement (ex. poules pondeuses elles-mêmes, jamais vendues) — traités dans l'application comme un outil de production dont seuls les produits (œufs) sont imposés — de la volaille destinée elle-même à la vente à court terme (poulets de chair) ?

### 9.5 Promotion immobilière (achat-revente de biens) traitée comme commerce (2,5 %)

**Raisonnement :** bien que ce point s'appuie sur une source classique relativement solide (Ibn Qudâma, al-Mughnî, traitant de la terre acquise avec intention de revente), il est ici isolé par prudence car il s'agit d'une application à un secteur économique moderne (promotion immobilière structurée, sociétés de développement) distinct du cas historique simple d'un terrain acheté par un particulier.

**Question posée aux examinateurs :** confirmer que le traitement en Zakat al-Tijâra (2,5 % sur la valeur marchande actuelle des terrains nus, logements finis et constructions en cours destinés à la revente) s'applique sans réserve à une activité de promotion immobilière structurée et récurrente, et non seulement à une opération isolée d'achat-revente.

---

## 10. Table récapitulative des formules de calcul appliquées par le logiciel

Cette table permet aux examinateurs de vérifier que l'implémentation logicielle correspond exactement aux règles énoncées ci-dessus (fichier source : `src/engine.js`).

| Domaine | Formule appliquée | Renvoi |
|---|---|---|
| Commerce — assiette | `Actifs = Stock + Production + Trésorerie + Créances certaines + Cheptel de négoce/hors-sol + Immobilier à revendre + Revenus périssables + Loyers épargnés + Stock endommagé` | §3.1-3.11 |
| Commerce — dettes (méthode A) | `Base = Actifs − (dettes court terme + échéances annuelles des dettes longues)` | §3.4 |
| Commerce — dettes (méthode B) | `Base = Actifs` (aucune déduction) | §3.4 |
| Commerce — dettes (méthode C) | `Base = Actifs − min(liquidités + créances certaines, dettes effectives)` | §3.4 |
| Commerce — garde-fou | `Base = max(0, Base)` | §3.4 |
| Commerce — Zakat due | `Zakat = Base × 0,025` si `Base ≥ Nisab`, sinon `0` | §3.1 |
| Riba | Exclu de tout calcul ; affiché séparément comme montant à donner en Sadaqah | §3.6 |
| Élevage — sâ'ima | Application directe des tables §4.2 par tranche (chameaux/bovins/ovins-caprins) | §4.2 |
| Élevage — condition sâ'ima | Applicable seulement si pâturage ≥ 60 % du temps ET Hawl écoulé | §4.1 |
| Élevage — négoce/hors-sol | `Zakat = Valeur marchande totale (têtes × prix moyen, ou animaux + produits) × 0,025`, injectée dans l'assiette du commerce | §3.11, §4.3 |
| Agriculture — due au poids | `Due (kg) = Quantité récoltée (kg) × taux`, si `Quantité ≥ 653 kg` (jumhûr) ou toujours (hanafî) | §5.2-5.4 |
| Agriculture — taux | `rain → 10 %`, `machine → 5 %`, `mixed → 7,5 %` | §5.3 |
| Agriculture — périssable (jumhûr) | Pas de calcul au poids ; revenus de vente épargnés → assiette du commerce (§3.1) | §5.5 |

---
---

# PARTIE II — النسخة العربية الكاملة
## المرجعية الفقهية — تطبيق «الزكاة الشاملة»
### وثيقة عمل مُعَدّة لعرضها على لجنة من أهل العلم المتخصصين في المعاملات المالية الإسلامية

> **الحالة:** وثيقة عمل داخلية، غير منشورة داخل التطبيق. الغرض منها تقديم دليل موثَّق لأجل المراجعة الشرعية لتطبيق «الزكاة الشاملة» قبل توزيعه للعموم.
> **المؤلف:** زين إكس أمين — xenex007@gmail.com
> **نطاق الوثيقة:** تغطي هذه الوثيقة حصراً القواعد الحسابية المطبَّقة فعلياً في محرك البرنامج (`src/engine.js`) والاستبيان الموجَّه (`src/ui-guided.js`). لا تغطي زكاة المال الشخصي (الذهب/الفضة/الادخار الخاص)، فهي خارج نطاق هذا التطبيق.
> **البنية:** الجزء الأول — النسخة الفرنسية الكاملة (أعلاه). الجزء الثاني (هذا الجزء) — النسخة العربية الكاملة، بنفس الخطة.
> **تنبيه موجَّه إلى لجنة المراجعة:** جُمعت هذه الوثيقة من قِبل مطوِّر البرنامج (وهو غير متخصص) من مصادر يظنّها موثوقة. أي خطأ في العزو أو الترجمة أو الفهم يُرجى التنبيه عليه، وسيُصحَّح فوراً. المراجع المُعلَّمة بـ **«بحاجة إلى تحقق»** (الفقرة 8) لم تُؤكَّد بعد برقم أو رابط دقيق، ولا ينبغي اعتبارها ثابتة قبل التحقق منها.

---

## 0. المنهجية وسلّم قوة الأدلة

تعتمد هذه الوثيقة حصراً على فقه **أهل السنة والجماعة**: المذاهب الفقهية الأربعة (الحنفي، المالكي، الشافعي، الحنبلي)، وعلماء ومؤسسات معاصرة معتبرة (ابن باز، ابن عثيمين، اللجنة الدائمة للبحوث العلمية والإفتاء بالمملكة العربية السعودية، هيئة المحاسبة والمراجعة للمؤسسات المالية الإسلامية AAOIFI). **لا تُستخدم أي مصادر شيعية أو فرقية**.

ولتمكين لجنة المراجعة من الحكم سريعاً على درجة قوة كل حكم، تُصنَّف كل نقطة وفق السلّم التالي:

| الرمز | الدلالة |
|---|---|
| **[نصّ]** | نصّ قطعي: آية قرآنية أو حديث صحيح، دون خلاف في المعنى العام. |
| **[إجماع]** | إجماع منقول عن المذاهب الأربعة. |
| **[الجمهور]** | قول الأغلبية (ثلاثة مذاهب فأكثر، أو الموقف الراجح المتَّبع على نطاق واسع). |
| **[مذهب]** | قول خاص بمذهب معيَّن، يُعرض على هذا الأساس. |
| **[فتوى معاصرة]** | رأي عالِم أو مؤسسة معاصرة معتبرة، في مسألة لا يوجد فيها نصّ صريح قاطع (مثل: المعالجة المحاسبية للديون، العملات الرقمية). |
| **[قياس المؤلف]** | استنباط بالقياس طبَّقه مطوِّر التطبيق لتغطية حالة لم تُعالَج صراحةً في النصوص الكلاسيكية. **هذه النقاط مُفرَدة في الفقرة 9 وتحتاج مراجعة ذات أولوية.** |

---

## 1. الأسس العامة لوجوب الزكاة

**[إجماع]** يشترط لوجوب الزكاة على الأموال المُنتِجة خمسة شروط مجتمعة:

1. **الإسلام** و**الملك التامّ** للمال.
2. **بلوغ النصاب** (الحد الأدنى من الثروة).
3. **تمام الحول** (سنة قمرية ≈ 354 يوماً) — **باستثناء الزروع**، حيث تجب الزكاة يوم الحصاد دون شرط الحول (انظر الفقرة 5.1).
4. في التجارة: **نيّة التجارة** حاضرة **منذ اقتناء المال**.
5. في الأنعام: **السَّوم** (الرعي الحر) معظم العام، وأن تكون الحيوانات **غير مُستخدَمة في العمل** (الحرث والنقل والسقي معفاة).

*المصدر: موقف ثابت لدى المذاهب الأربعة، ملخَّص خاصة في المغني (ابن قدامة الحنبلي) والفقه الإسلامي وأدلته (د. وهبة الزحيلي).*

---

## 2. النصاب — المعيار المعتمد

**[قياس المؤلف — خيار منهجي، انظر الفقرة 9.1]** لا يُلزِم التطبيق المستخدمَ بحساب قيمة النصاب بنفسه انطلاقاً من سعر الذهب أو الفضة. بل يعتمد **المبلغ الرسمي الذي تُعلنه سنوياً السلطة الدينية المختصة في بلد المستخدم** (بالنسبة للجزائر: وزارة الشؤون الدينية، إعلان سنوي مرتبط بسعر الذهب، مثال: 2,295,000 دج سنة 2026). أما بالنسبة لأي بلد آخر، فحقل النصاب يُترَك **فارغاً وقابلاً للتعديل**: على المستخدم أن يستفسر بنفسه لدى الجهة المختصة في بلده ويُدخل القيمة المعمول بها.

**[فتوى معاصرة، مذكورة للعلم فقط، غير مُطبَّقة في الحساب]** يُذكَر في الدليل الفقهي للتطبيق رأي الشيخ ابن عثيمين القائل بأن نصاب الفضة (595 غ)، وهو الأنفع للفقراء، ينبغي اعتماده احتياطاً، لكنه **ليس** المنهجية التشغيلية المعتمدة: البرنامج لا يقوم بأي حساب للنصاب بنفسه، بل يكتفي بعرض/جمع الرقم الرسمي المُعلَن.

> **نقطة تحتاج إلى فحص:** هل يجوز شرعاً تفويض تحديد مبلغ النصاب إلى السلطة الدينية المدنية في بلد إقامة المستخدم، بدلاً من فرض حساب موحَّد على سعر الذهب/الفضة العالمي؟ انظر التفصيل في الفقرة 9.1.

---

## 3. القسم أ — التجارة والصناعة والحِرَف والخدمات (زكاة التجارة)

### 3.1 المعدَّل العام — 2.5%

**[إجماع]** معدَّل زكاة عروض التجارة هو **2.5% (ربع العشر)** من الوعاء الزكوي، عند تمام الحول.

*المصدر: إجماع المذاهب الأربعة؛ أكَّدته اللجنة الدائمة وابن قدامة (المغني).*

**الصيغة الحسابية المطبَّقة:** `الزكاة = الوعاء الزكوي × 0.025`، تُحسَب فقط إذا كان `الوعاء الزكوي ≥ النصاب`.

### 3.2 تقويم البضاعة بالقيمة السوقية الحالية

**[الجمهور]** تُقوَّم بضاعة التجارة **بقيمتها السوقية يوم تمام الحول** (سعر البيع التقديري في ذلك اليوم)، **لا** بسعر الشراء.

*المصدر: ابن قدامة (المغني)؛ أكَّدته اللجنة الدائمة.*

### 3.3 الأصول المستثناة — أموال القُنية

**[الجمهور]** أموال القُنية (غير المعدَّة للبيع) **مستثناة** من وعاء الزكاة أياً كانت قيمتها: المحل التجاري، أرض الاستغلال، الآلات، العدد، السيارات (ولو للتوصيل)، الأثاث، معدات المكتب/الحاسوب.

*المصدر: قاعدة فقهية عامة (مال القُنية مقابل مال التجارة)؛ الشيخ ابن عثيمين.*

> يُذكَّر المستخدم بهذا المبدأ صراحةً **منذ بداية الاستبيان**، قبل أي إدخال للمواد الأولية أو المخزون، تفادياً للخلط بين أداة الإنتاج (المعفاة) والبضاعة المعدَّة للبيع (الخاضعة للزكاة).

### 3.4 معالجة الديون — ثلاثة أقوال معروضة على قدم المساواة

**[إجماع جزئي + فتوى معاصرة]** لا يوجد اتفاق تامّ على معالجة الديون المهنية في حساب زكاة التجارة. يعرض التطبيق **ثلاثة أقوال، بأدلتها**، دون ترجيح مسبق: يختار المستخدم حسب قناعته، والاختيار **إلزامي** (لا تُفعَّل أي طريقة تلقائياً).

| القول | القاعدة | القوة | الدليل |
|---|---|---|---|
| **أ — خصم الديون الحالّة** | تُخصَم الديون المستحقة هذا العام؛ للدين طويل الأجل، يُخصَم قسط السنة فقط. | **[الجمهور + فتوى معاصرة]** قول المذاهب الأربعة والمؤسسات المعاصرة (AAOIFI). | أثر **عثمان بن عفان** (رضي الله عنه)، في **الموطأ** للإمام مالك: «هذا شهر زكاتكم، فمن كان عليه دين فليؤدِّه، ثم ليزكِّ ما بقي من ماله.» |
| **ب — عدم الخصم (احتياط)** | تجب الزكاة على القيمة الإجمالية للأصول، دون خصم الديون. | **[قول احتياطي، أقلّي]** — **ليس** إجماعاً كما ورد خطأً في نسخة سابقة من وثيقة العمل الداخلية. | الزكاة متعلقة بعين المال، خاصة الأموال الظاهرة. |
| **ج — الخصم من النقد فقط** | تُخصَم الديون من الصندوق والذمم المؤكدة فقط، لا من البضاعة أبداً. | **[فتوى معاصرة]** قول توفيقي لبعض العلماء المعاصرين. | تُسدَّد الديون من السيولة، لا بتصفية بضاعة العمل. |

> **تصحيح منهجي مُعتمَد:** كانت نسخة سابقة من وثيقة العمل الداخلية تعرض عدم الخصم (القول ب) على أنه «القول الراجح/الإجماع المعاصر». وهذا **غير دقيق**، وقد صُحِّح: فالمذاهب الأربعة وأغلب المؤسسات المعاصرة تخصم الديون الحالّة (القول أ). أصبح التطبيق الآن يعرض القول أ أولاً، مع الإشارة الصريحة «قول المذاهب الأربعة (الراجح)»، دون ترجيحه تلقائياً: يبقى على المستخدم أن يختار بنفسه دوماً.

**الصيغة الحسابية المطبَّقة:**
- القول أ: `الوعاء = إجمالي الأصول − (الديون قصيرة الأجل + أقساط الديون طويلة الأجل المستحقة هذا العام)`
- القول ب: `الوعاء = إجمالي الأصول` (بلا خصم)
- القول ج: `الوعاء = إجمالي الأصول − أدنى(السيولة + الذمم المؤكدة، الديون الفعلية)`
- في الحالات الثلاث: `الوعاء = الحد الأقصى(0، الوعاء)` (لا زكاة سالبة).

### 3.5 معالجة الذمم (ديون العملاء)

**[مذهب/الجمهور حسب الحالة]**

| الحالة | الوصف | المعالجة | المصدر |
|---|---|---|---|
| 🟢 مؤكدة | عميل مليء، شيك في اليد، عقد موقَّع | **تدخل كل سنة** في الحساب | **[مذهب حنفي/حنبلي]**؛ ابن عثيمين: تجب الزكاة كل سنة على دين المليء المُقِرّ به. |
| 🟡 مرجوّة | عميل متعثر لكنه مليء على المدى | **بخيار المستخدم**؛ يُستحسن تزكيتها عند القبض | **[تصنيف حنفي]** (دين «متوسط»). |
| 🔴 مشكوك فيها | عميل مفلس، هارب، نزاع خاسر | **مستثناة**؛ إن قُبضت لاحقاً، تُزكَّى عن **سنة واحدة فقط** | **[الجمهور]** لا زكاة فيها حتى تُقبَض. |

### 3.6 الربا (الفوائد البنكية) — استثناء قطعي

**[نصّ — تحريم الربا، سورة البقرة 2:275 وما بعدها]** الفوائد المقبوضة رِبا **محرَّم**. يستثنيها التطبيق **كلياً** من وعاء الزكاة (لا تُحتسَب لا في المال الزكوي ولا في مقدار الزكاة)، ويعرض تحذيراً يدعو المستخدم إلى التخلص منها **بالكامل** في وجوه الخير (صدقة تطهُّر)، دون احتساب أجر.

*المصدر: التحريم القطعي للربا (سورة البقرة 2:275-279)؛ اتفاق على وجوب التخلص منه دون مقابل إذا قُبض قهراً (مثل الفوائد البنكية المفروضة).*

### 3.7 العقارات المهنية

**[الجمهور، تطبيق مبدأ نيّة التجارة]**

- **عقار معدّ للبيع** (ترقية عقارية، شراء وبيع، أراضٍ أو بناءات قيد الإنجاز): يُعامَل كبضاعة عادية — **2.5% من القيمة السوقية الحالية**، ما دامت نيّة التجارة ثابتة منذ الاقتناء.
  *المصدر: ابن قدامة (المغني) يتناول صراحةً حالة الأرض المُشتراة بنيّة إعادة البيع كمال تجارة عادي.*

- **عقار للتأجير** (جدران مؤجَّرة): العقار نفسه (الجدران) أداة إنتاج **معفاة** (قُنية)؛ **الأُجرة المقبوضة والمدَّخرة فقط** يوم الحساب تدخل في الوعاء، بنسبة 2.5% إذا بلغت النصاب.
  *المصدر: **[فتوى معاصرة، انظر الفقرة 8]** — موقف منسوب إلى الشيخ ابن عثيمين، المرجع الدقيق بحاجة إلى تأكيد.*

- **عقار للاستعمال الشخصي أو المهني غير التجاري** (سكن، ورشة، مصنع): **لا تجب فيه الزكاة أبداً** (قُنية).

> **نقطة دقيقة تحتاج فصل لجنة المراجعة فيها:** بالنسبة للعقار المؤجَّر، يُعامِل البرنامج الأُجرة المدَّخرة كتدفق نقدي عادي يدخل ضمن وعاء الحول العام للتجارة، دون تطبيق حول مستقل يُحتسَب من تاريخ قبض كل دفعة إيجارية على حدة. فهل هذا التبسيط (حول واحد شامل بدلاً من حول خاص بكل إيجار مقبوض) مقبول عملياً، أم يجب اعتماد موقف أكثر تشدداً وتطبيقه؟ انظر الفقرة 9.3.

### 3.8 المخزون غير القابل للبيع، المتضرر، المتقادم

**[تطبيق لمبدأ التقويم بالقيمة السوقية الحقيقية المذكور في الفقرة 3.2]**

- سلع **بحالة جيدة**: تُحسَب بقيمتها السوقية العادية.
- سلع **متضررة لكنها قابلة للبيع**: تُحسَب **بسعرها المخفَّض الحقيقي** (القيمة الفعلية لإعادة البيع، عادة أقل من السعر العادي).
- سلع **متقادمة/غير قابلة للبيع** (خارج الموضة، منتهية الصلاحية، معطَّلة، متجاوَزة تقنياً): القيمة المعتمدة = **صفر**، خارج الحساب، لعدم وجود قيمة سوقية حقيقية لها.

*هذه المعالجة تنبثق مباشرة من المبدأ المُقرَّر سلفاً في الفقرة 3.2 (التقويم بالقيمة السوقية الحقيقية، لا بسعر الشراء النظري)؛ وليست حكماً جديداً، بل تطبيقاً متسقاً لنفس المبدأ على حالات خاصة.*

### 3.9 بيع المحصول على الشجر (انتقال بين القسم ج والقسم أ)

انظر التفصيل الكامل في الفقرة 5.6. الملخص: البيع المسبق للمحصول لا يُسقط عن المزارع-البائع زكاة الوزن (الواجبة يوم الحصاد، بصرف النظر عن البيع — **[نصّ]** سورة الأنعام 6:141)؛ أما بالنسبة **للتاجر-المشتري**، فإن المحصول المُشترى يصبح بضاعة تجارية عادية، تخضع لقواعد هذا القسم أ (الفقرتان 3.1-3.2).

### 3.10 العملات الرقمية

**[قياس المؤلف — انظر التفصيل في الفقرة 9.2]** العملات الرقمية المُقتناة بغرض التجارة (شراء وبيع، مضاربة) تُعامَل معاملة عروض التجارة: **2.5% من قيمتها الحالية** بالعملة المحلية يوم تمام الحول.

### 3.11 التربية الحيوانية المكثفة ذات الغرض التجاري (دواجن، أرانب، نحل، أسماك)

**[قياس المؤلف — انظر التفصيل في الفقرة 9.4]** عندما تُمارَس التربية الحيوانية بشكل مكثف وخارج السَّوم، بغرض تجاري (دجاج اللحم، الدجاج البيّاض، الأرانب، النحل، أحواض الأسماك)، فإنها **تنتقل** إلى هذا القسم أ: زكاة 2.5% على القيمة السوقية للحيوانات المعدَّة للبيع والمنتجات الجاهزة للبيع (البيض، العسل)، دون تطبيق جداول القسم ب (الفقرة 4) بالرأس.

---

## 4. القسم ب — الأنعام (زكاة الأنعام)

### 4.1 الشروط المجتمعة

**[إجماع]** لا تجب الزكاة بالرأس إلا على الحيوانات المستوفية **أربعة شروط**: (1) بلوغ النصاب، (2) تمام الحول، (3) **السَّوم** (الرعي الحر) معظم العام دون علف مشترى في الغالب، (4) الحيوانات **غير مُستخدَمة في العمل** (الحرث والنقل والسقي معفاة).

*المصدر الأساسي: كتاب **أبي بكر الصدّيق** (رضي الله عنه) الذي بعثه إلى أنس بن مالك — **[نصّ] صحيح البخاري رقم 1454.**

### 4.2 الجداول حسب النوع

**[نصّ — صحيح البخاري رقم 1454]**

**الغنم (الضأن والماعز) — النصاب 40**

| العدد | الزكاة الواجبة |
|---|---|
| 1 – 39 | لا شيء |
| 40 – 120 | شاة واحدة |
| 121 – 200 | شاتان |
| 201 – 300 | ثلاث شياه |
| أكثر من 300 | شاة عن كل مائة زائدة |

**البقر — النصاب 30**

| العدد | الزكاة الواجبة |
|---|---|
| 1 – 29 | لا شيء |
| 30 – 39 | تبيع/تبيعة (عجل سنة) |
| 40 – 59 | مسنّة (سنتان) |
| 60 – 69 | تبيعان |
| 70 – 79 | تبيع + مسنّة |
| 80 – 89 | مسنّتان |
| 90 – 99 | ثلاثة أتبعة |
| 100 فأكثر | تبيع لكل 30 + مسنّة لكل 40 (أفضل توزيع) |

**الإبل — النصاب 5**

| العدد | الزكاة الواجبة |
|---|---|
| 1 – 4 | لا شيء |
| 5 – 9 | شاة |
| 10 – 14 | شاتان |
| 15 – 19 | ثلاث شياه |
| 20 – 24 | أربع شياه |
| 25 – 35 | بنت مخاض (وعند عدمها ابن لبون ذكر) |
| 36 – 45 | بنت لبون |
| 46 – 60 | حِقّة |
| 61 – 75 | جذعة |
| 76 – 90 | بنتا لبون |
| 91 – 120 | حِقّتان |
| أكثر من 120 | بنت لبون لكل 40 + حِقّة لكل 50 |

### 4.3 تفريع السَّوم/التجارة — الانتقال إلى التجارة

**[الجمهور]** إذا كانت الحيوانات مُقتناة **للشراء وإعادة البيع** (تجارة المواشي)، فالحيوان **بضاعة**: ينتقل إلى القسم أ (الفقرة 3.1)، تجب فيه الزكاة بنسبة 2.5% على **قيمته السوقية الإجمالية**، **ولا يُحسَب** بالرأس. ودون هذا التفريع، قد يقع المستخدم في ازدواجية الحساب أو تطبيق حكم خاطئ؛ لذا يطرح التطبيق هذا السؤال صراحةً منذ الدخول إلى قسم الأنعام.

*المصدر: التمييز الكلاسيكي بين الماشية السائمة (زكاة بالرأس، البخاري 1454) والماشية المُقتناة بنيّة التجارة (زكاة التجارة، مبدأ نيّة التجارة).*

---

## 5. القسم ج — الزروع والثمار (زكاة الزروع والثمار)

### 5.1 لا حول — الزكاة واجبة يوم الحصاد

**[نصّ]** خلافاً للأقسام الأخرى، تجب زكاة الزروع **يوم الحصاد**، دون انتظار مرور سنة قمرية.

*المصدر: سورة الأنعام، الآية 141: «وَآتُوا حَقَّهُ يَوْمَ حَصَادِهِ».*

### 5.2 النصاب — 5 أوسق ≈ 653 كغ

**[نصّ]** لا زكاة فيما دون **5 أوسق** (الوسق = 60 صاعاً؛ 5 أوسق = 300 صاع ≈ 653 كغ حسب التقدير المعتمد للصاع، وهامش مقبول ~612-653 كغ).

*المصدر: **صحيح مسلم رقم 979**: «لَيْسَ فِيمَا دُونَ خَمْسَةِ أَوْسُقٍ صَدَقَةٌ».*

### 5.3 المعدَّل — 10% / 5% / 7.5% حسب السقي

**[نصّ]**

| المعدَّل | الشرط | المصدر |
|---|---|---|
| **10%** (العُشر) | سقي طبيعي: مطر، عين، بلا كلفة | حديث رواه البخاري: «فِيمَا سَقَتِ السَّمَاءُ وَالْعُيُونُ... الْعُشْرُ» |
| **5%** (نصف العُشر) | سقي بكلفة: مضخة، بئر، ماء مشترى | نفس الحديث: «وَمَا سُقِيَ بِالنَّضْحِ نِصْفُ الْعُشْرِ» |
| **7.5%** (ثلاثة أرباع العُشر) | سقي مختلط (الطريقتان خلال العام) | **[الجمهور]** — تفصيل الفقهاء بالتوزيع النسبي |

### 5.4 المحاصيل المعنيّة — الجمهور مقابل الحنفية

**[الجمهور افتراضياً، رأي الحنفية كخيار]**

- **الموقف الافتراضي المعتمد (الجمهور — مالك/الشافعي/أحمد)**: المدَّخرات فقط (الحبوب: قمح، شعير، أرز، ذرة؛ البقول المدَّخرة؛ الثمار الجافة: تمر، زبيب، زيتون) تخضع للزكاة بالوزن. النصاب 653 كغ معمول به.
- **الموقف الاختياري (الحنفية)**، معروض كملاحظة في التطبيق: **كل ما تنبته الأرض** يخضع للزكاة بالوزن، **دون شرط النصاب**.

*المصدر: خلاف كلاسيكي موثَّق جيداً؛ الفقه الإسلامي وأدلته (الزحيلي)؛ المجموع (النووي، شافعي)؛ فتح القدير (ابن الهمام، حنفي).*

### 5.5 الفواكه والخضروات الطازجة/سريعة التلف

**[الجمهور]** الفواكه والخضروات الطازجة ذات نسبة الماء العالية (طماطم، بطاطا، بصل، بطيخ، حمضيات، إلخ) **لا** تخضع للزكاة بالوزن على قول الجمهور، لكونها ليست من المدَّخرات بالمعنى المُقرَّر في الفقرة 5.4. **فإن كانت هذه المحاصيل معدَّة للبيع**، فإن **عوائد بيعها المدَّخرة** هي التي تنضمّ إلى سيولة التاجر-المزارع وتُزكَّى وفق القواعد العادية للقسم أ (الفقرة 3.1)، بنسبة 2.5%، دون أن يكون ذلك حكماً جديداً: إنه مجرد تطبيق للمبدأ العام القاضي بأن كل سيولة مهنية مدَّخرة تدخل في وعاء التجارة.

*المصدر: نفس مراجع الفقرة 5.4؛ تطبيق مركَّب مع المبدأ العام لزكاة السيولة التجارية (الفقرة 3.1).*

### 5.6 بيع المحصول على الشجر (قبل الحصاد)

**[الجمهور]** تُميَّز ثلاثة سيناريوهات حسب المشتري وصفة البائع:

1. **مزارع يبيع لتاجر**: زكاة الوزن **تبقى واجبة** على المزارع-البائع (البيع المسبق لا يُسقطها، لأن الوجوب متعلق بالإنتاج نفسه، انظر الفقرة 5.1). أما **التاجر-المشتري**، فالمحصول المُشترى بضاعة عادية (القسم أ، الفقرتان 3.1-3.2)، تُزكَّى على قيمة الشراء/السوق.
2. **مزارع يبيع لفرد/مستهلك**: تبقى زكاة الوزن واجبة على المزارع؛ البيع لمستهلك نهائي لا يحوِّل المحصول إلى بضاعة تجارية.
3. **تاجر يشتري محصولاً على الشجر**: بالنسبة له، هو مخزون بضائع؛ الزكاة لا تجب عند الحصاد بل عند تمام حول التاجر، على القيمة السوقية للمخزون (القسم أ).

*المصدر: مبدأ تعلُّق الوجوب بعين المال المُنتِج، مقروناً بمبدأ نيّة التجارة للتاجر؛ اتفاق المذاهب الأربعة على أن شراء التاجر لمحصول على الشجر يشكِّل عملية تجارية (عروض تجارة).*

---

## 6. مستحقو الزكاة (للعلم، خارج محرك الحساب)

**[نصّ]** الأصناف الثمانية القرآنية للمستحقين — سورة **التوبة، الآية 60**: الفقراء، المساكين، العاملون عليها، المؤلَّفة قلوبهم، في الرقاب، الغارمون، في سبيل الله، ابن السبيل. تُذكَر هذه القائمة في الدليل الفقهي للتطبيق للعلم فقط؛ ولا تتدخل في محرك الحساب.

---

## 7. آراء مذكورة لكنها استُبعِدت عمداً (شفافية)

- ذهب **الشيخ الألباني** إلى أنه لا يوجد معدَّل ثابت لزكاة عروض التجارة. هذا **قول منفرد**، يخالف المذاهب الأربعة وفتاوى ابن باز/ابن عثيمين/اللجنة الدائمة. يُذكَر **في دليل التطبيق** للعلم بوجود هذا الخلاف، لكنه **غير مُطبَّق** في محرك الحساب (الذي يعتمد المعدَّل المُجمَع عليه 2.5%).
- **زكاة العسل**: محل خلاف بين أبي حنيفة وأحمد (الزكاة بشروط، العُشر) ومالك والشافعي (لا زكاة خاصة فيه). لا يقترح التطبيق حاسبة مخصَّصة للعسل بحدّ ذاته؛ إنتاج العسل الناتج عن تربية نحل تجارية يُعالَج عبر القناة المالية العامة (الفقرة 3.11)، لا عبر حساب خاص بالعسل.

---

## 8. المراجع المُعلَّمة بـ «بحاجة إلى تحقق»

**أُدرِجت هذه المراجع حرصاً على الشفافية التامة، بطلب صريح من المؤلف، لكنها لم تُؤكَّد بعد برقم أو رابط دقيق. لا ينبغي عرضها كمُثبَتة قبل أن تُراجَع من قِبل اللجنة أو عبر تحقق مباشر من المصادر.**

| المرجع المذكور في وثائق العمل الداخلية | الموضوع | الحالة |
|---|---|---|
| إسلام ويب/IslamQA، رقم 125854 | الزكاة والديون | **بحاجة إلى تحقق** — الرقم لم يُعَد التأكد منه في الموقع المصدر |
| IslamQA، رقم 71267 | الزكاة والديون | **بحاجة إلى تحقق** |
| IslamQA، رقم 49041 | الزكاة والديون | **بحاجة إلى تحقق** |
| مبادرة مسارات (Masarat Initiative) | زكاة التجارة/الماشية/المحاصيل | **بحاجة إلى تحقق** — مرجع عام، دون رقم فتوى دقيق محدَّد |
| ابن عثيمين — العقار المؤجَّر (الفقرة 3.7) | زكاة الإيجارات، إعفاء الجدران | **بحاجة إلى تحقق** — العزو صحيح من حيث المضمون العام (موقف منتشر في تعليم ابن عثيمين)، لكن المرجع الدقيق (الكتاب، الجزء، الصفحة) غير مؤكَّد |
| ابن عثيمين — نصاب الفضة 595 غ (الفقرة 2) | نصاب بديل، للعلم فقط | **بحاجة إلى تحقق** — المرجع الدقيق غير مؤكَّد، الموقف العام مذكور بشكل صحيح |

> **التزام بالنزاهة:** لن يُعرَض أي مرجع كمُثبَت نهائياً في التطبيق العام ما لم يظهر في هذا الجدول كمؤكَّد. وفي حال استمرار الشك بعد التحقق، ستبقى عبارة «مرجع بحاجة إلى تحقق» في الدليل الفقهي بدلاً من عرض اقتباس غير مضمون.

---

## 9. نقاط تحتاج مراجعة ذات أولوية من قِبل اللجنة

تجمع هذه الفقرة، **بشكل معزول ومُبرَز عمداً**، النقاط في هذا التطبيق التي تعتمد على **استنباط بالقياس من المؤلف**، أو على **خيار منهجي** لا ينبثق مباشرة من نصّ كلاسيكي قاطع. هذه هي، بطبيعتها، النقاط التي تكون فيها الحاجة إلى رأي لجنة من أهل العلم في المعاملات المالية الإسلامية أشدّ إلحاحاً قبل أي توزيع عام للتطبيق.

### 9.1 اعتماد النصاب الرسمي المُعلَن من السلطة الدينية المدنية (بدلاً من حساب مباشر على الذهب/الفضة)

**الاستدلال:** بدلاً من مطالبة المستخدم بحساب قيمة النصاب بنفسه انطلاقاً من سعر الذهب (85 غ) أو الفضة (595 غ) — وهو تمرين عرضة للخطأ لغير المتخصص — يُفوِّض التطبيق هذا التحديد إلى السلطة الدينية المختصة في بلد إقامته (بالنسبة للجزائر: وزارة الشؤون الدينية، إعلان سنوي مرتبط بالذهب). وبالنسبة لأي بلد آخر، على المستخدم أن يستفسر بنفسه ويُدخل المبلغ المعمول به.

**السؤال المطروح على اللجنة:** هل هذا التفويض للسلطة المدنية/الدينية المحلية مقبول شرعاً كمنهجية افتراضية، شريطة أن يبقى المستخدم حراً في إدخال قيمة أخرى يدوياً إن اتَّبع رأياً مختلفاً؟ أم يجب فرض حساب مباشر على سعر الذهب كمرجعية وحيدة، وأن تُعرَض القيمة الرسمية للاستئناس فقط؟

### 9.2 العملات الرقمية معامَلة معاملة عروض التجارة (2.5%)

**الاستدلال بالقياس:** العملات الرقمية ليست نقداً تقليدياً، ولا ذهباً أو فضة ماديين. يعامِلها التطبيق بالقياس على **عروض التجارة** ما دامت مُقتناة بنيّة الشراء وإعادة البيع أو المضاربة: تُزكَّى قيمتها الحالية بالعملة المحلية بنسبة 2.5% يوم تمام الحول، كأي مخزون بضائع.

**السؤال المطروح على اللجنة:** هل هذا القياس صحيح؟ أم يجب معاملة العملات الرقمية كصورة من صور النقد، بما يترتب على ذلك من أحكام خاصة (شرط الثمنية، الغرر، التقلب الشديد)؟ يُعرَض على المستخدم بالفعل تحذير بشأن التقلب الشديد (`assisted.crypto.hint`) — فهل هذا كافٍ؟

### 9.3 بداية احتساب الحول على إيجارات العقار المؤجَّر

**الاستدلال:** يعامِل التطبيق الإيجار المقبوض والمدَّخر كتدفق نقدي عادي، يُدمَج في وعاء حساب التجارة، دون تطبيق حول مستقل يُحتسَب بشكل منفصل من تاريخ قبض كل دفعة إيجارية.

**السؤال المطروح على اللجنة:** هل هذا التبسيط (حول واحد شامل بدلاً من حول خاص بكل إيجار مقبوض) مقبول عملياً، أم يجب اعتماد موقف أكثر تشدداً وتطبيقه؟

### 9.4 التربية الحيوانية المكثفة ذات الغرض التجاري (دواجن، أرانب، نحل، أسماك) معامَلة معاملة تجارة المواشي (2.5%)

**الاستدلال بالقياس:** يميِّز الفقه الكلاسيكي بين الماشية السائمة (زكاة بالرأس، الفقرة 4) وماشية التجارة (زكاة على القيمة، الفقرة 3.11). يوسِّع التطبيق هذه المعاملة الثانية، بالقياس، لتشمل التربية المكثفة خارج السَّوم ذات الغرض التجاري، وهي **غير مؤهَّلة بنيوياً** لصفة السَّوم (حيوانات لا تُرعى رعياً حراً، تُغذَّى بعلف مشترى، دورة إنتاج قصيرة ذات غرض تجاري محض: دجاج اللحم، الدجاج البيّاض، الأرانب، خلايا النحل، أحواض الأسماك).

**السؤال المطروح على اللجنة:** هل هذا القياس (التربية المكثفة التجارية = تجارة المواشي = تجارة) صحيح ومؤسَّس بما يكفي؟ وهل ينبغي التمييز داخل هذه الفئة بين الأمهات المحتفَظ بها لأمد طويل (مثل الدجاج البيّاض نفسه، لا يُباع أبداً) — التي يعامِلها التطبيق كأداة إنتاج تُزكَّى منتجاتها فقط (البيض) — وبين الدواجن المعدَّة هي نفسها للبيع على المدى القصير (دجاج اللحم)؟

### 9.5 الترقية العقارية (شراء وبيع العقارات) معامَلة معاملة التجارة (2.5%)

**الاستدلال:** رغم استناد هذه النقطة إلى مصدر كلاسيكي قوي نسبياً (ابن قدامة، المغني، في تناوله للأرض المُقتناة بنيّة إعادة البيع)، فقد أُفرِدت هنا احتياطاً لأنها تطبيق على قطاع اقتصادي حديث (الترقية العقارية المُهيكَلة، شركات التطوير العقاري) يختلف عن الحالة التاريخية البسيطة لفرد اشترى أرضاً.

**السؤال المطروح على اللجنة:** التأكد من أن معاملة زكاة التجارة (2.5% من القيمة السوقية الحالية للأراضي العارية، والمساكن المنجزة، والبناءات قيد الإنجاز المعدَّة لإعادة البيع) تنطبق دون تحفُّظ على نشاط ترقية عقارية مُهيكَل ومتكرِّر، لا على عملية معزولة واحدة من الشراء وإعادة البيع فقط.

---

## 10. جدول ملخَّص للصيغ الحسابية المطبَّقة في البرنامج

يتيح هذا الجدول للجنة المراجعة التحقق من أن التطبيق البرمجي يطابق تماماً القواعد المذكورة أعلاه (الملف المصدر: `src/engine.js`).

| القسم | الصيغة المطبَّقة | الإحالة |
|---|---|---|
| التجارة — الوعاء | `الأصول = المخزون + الإنتاج + السيولة + الذمم المؤكدة + قطيع التجارة/التربية المكثفة + العقار المعدّ للبيع + عوائد المحاصيل الطازجة + الإيجارات المدَّخرة + المخزون المتضرر` | 3.1-3.11 |
| التجارة — الديون (القول أ) | `الوعاء = الأصول − (الديون قصيرة الأجل + أقساط الديون طويلة الأجل السنوية)` | 3.4 |
| التجارة — الديون (القول ب) | `الوعاء = الأصول` (بلا خصم) | 3.4 |
| التجارة — الديون (القول ج) | `الوعاء = الأصول − أدنى(السيولة + الذمم المؤكدة، الديون الفعلية)` | 3.4 |
| التجارة — ضمانة | `الوعاء = الحد الأقصى(0، الوعاء)` | 3.4 |
| التجارة — الزكاة الواجبة | `الزكاة = الوعاء × 0.025` إذا `الوعاء ≥ النصاب`، وإلا `0` | 3.1 |
| الربا | مستثنى من كل حساب؛ يُعرَض منفصلاً كمبلغ يُعطى صدقة | 3.6 |
| الأنعام — السائمة | تطبيق مباشر لجداول الفقرة 4.2 حسب الشريحة (إبل/بقر/غنم) | 4.2 |
| الأنعام — شرط السَّوم | لا تُطبَّق إلا إذا كان الرعي ≥ 60% من الوقت وتمّ الحول | 4.1 |
| الأنعام — تجارة/تربية مكثفة | `الزكاة = القيمة السوقية الإجمالية (رؤوس × متوسط السعر، أو حيوانات + منتجات) × 0.025`، تُضاف إلى وعاء التجارة | 3.11، 4.3 |
| الزروع — الواجب بالوزن | `الواجب (كغ) = الكمية المحصودة (كغ) × المعدَّل`، إذا `الكمية ≥ 653 كغ` (الجمهور) أو دائماً (الحنفية) | 5.2-5.4 |
| الزروع — المعدَّل | `مطر → 10%`، `مضخة → 5%`، `مختلط → 7.5%` | 5.3 |
| الزروع — الطازج (الجمهور) | لا حساب بالوزن؛ عوائد البيع المدَّخرة → وعاء التجارة (3.1) | 5.5 |

---

*نهاية الوثيقة — وثيقة عمل قابلة للتعديل بناءً على ملاحظات لجنة المراجعة. كل تصحيح أو تدقيق سيُدرَج في نسخة لاحقة مؤرَّخة.*

*Fin du document — document de travail modifiable selon les retours du comité de vérification. Toute correction ou précision fera l'objet d'une nouvelle version datée.*
