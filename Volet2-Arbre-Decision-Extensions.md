# 🌳 Volet 2 — Arbre de décision des extensions « Zakat Universelle v2 »
## Cahier des charges fonctionnel, prêt à implémenter (Volet 3)

> **Statut :** soumis à validation de l'auteur AVANT implémentation.
> **Base :** Volet 1 arbitré (6 points « OK recommandations », 7 juillet 2026) + architecture « règles = données » (`rules.js` / `i18n-texts.js`).
> **Principe :** aucune bifurcation existante n'est modifiée ; les extensions s'INSÈRENT dans le flux actuel du Calcul Assisté. Chaque paramètre chiffré vient de `ZU.RULES`, chaque texte de `ZU.I18N_TEXTS`.

---

## 1. Vue d'ensemble du flux enrichi

Les marqueurs ✚ signalent les nouveautés.

```
intro → domain (✚ 4e option « Autre : trésor / extraction »)
│
├─ COMMERCE (tijara)
│   tij.profile
│   ✚ tij.partner        « Êtes-vous seul propriétaire ? » → % de parts
│   tij.hawl
│   (tij.nisab si non configuré)
│   [stock / prod / immo / loyers selon profil]
│   tij.cash
│   tij.recv.q            (✚ statut « je ne sais pas » → certaine + badge ihtiyât)
│   tij.debt.q → method   (✚ option « je ne sais pas » → méthode B + badge)
│   tij.crypto.q
│   ✚ tij.shares.q        actions / parts / fonds (intention → 3 méthodes)
│   tij.riba.q
│   [realestate / deadstock]
│
├─ ÉLEVAGE (anam)      — inchangé
├─ AGRICULTURE (zuru)  — zuru.type : ✚ « je ne sais pas » → stockable (poids) + badge
│
├─ ✚ RIKAZ (si « Autre » coché)
│   rikaz.fork  : trésor découvert │ extraction commerciale
│   rikaz.value : valeur du trésor → 20 % immédiat
│   (extraction → note + bascule vers domaine Commerce)
│
├─ ✚ arrears.q  « Des années de Zakat non payées ? » (tous domaines, avant done)
│   arrears.list : saisie année par année (assiette estimée)
│
└─ done → RÉSULTATS (✚ badges de force, ✚ carte Rikâz, ✚ carte Rattrapage,
                      ✚ bouton « Comparer les méthodes » sur dettes et récoltes)
```

Coût en écrans : **+5 étapes maximum** (partner, shares, rikaz.fork, rikaz.value, arrears) — la plupart en Oui/Non avec champs inline, conformes au style existant (`yesNoGateway`).

---

## 2. ✚ tij.partner — Quote-part d'associés (Volet 1 §2)

**Position :** juste après `tij.profile`.

| Élément | Spécification |
|---|---|
| Question | « Êtes-vous seul propriétaire de cette activité ? » |
| Oui (défaut) | `sharePercent = 100`, aucune autre saisie |
| Non | Champ « Votre part dans l'entreprise (%) » (1–100, entier) + note pédagogique |
| Note (infoBox) | « Chaque associé musulman calcule sa Zakat sur sa quote-part. Les parts des associés non-musulmans ne sont pas soumises à la Zakat. » `[Ijmâ' — Volet 1 §2.1]` |
| State | `tijara.sharePercent` (défaut `RULES.partnership.defaultSharePercent = 100`) |
| Moteur | `tijara()` : nouvelle entrée `sharePercent` ; la **base** (après dettes) est multipliée par `sharePercent/100` AVANT comparaison au Nisab. Le détail affiché indique « Quote-part appliquée : X % » |
| Clés i18n | `assisted.partner.q`, `assisted.partner.pct`, `assisted.partner.note`, `res.line.share` |

**Règle moteur (précision fiqh) :** le Nisab s'apprécie sur la quote-part de l'associé (sa richesse propre), pas sur l'assiette globale — conforme au caractère individuel de l'obligation.

---

## 3. ✚ tij.shares.q — Actions, parts sociales, fonds (Volet 1 §1)

**Position :** après `tij.crypto.q` (zone « actifs financiers »).

### 3.1 Écran unique à 3 niveaux (progressif, inline)

**Niveau 1 — Gateway Oui/Non :** « Détenez-vous des actions, parts sociales ou parts de fonds dans le cadre de votre activité ? »

**Niveau 2 — Intention (choiceCards, si Oui) :**

| Carte | Effet |
|---|---|
| 🔄 **Achat-revente (trading)** | → champ « Valeur de marché totale » ; assiette += valeur `[Jumhûr contemporain]` |
| 📈 **Investissement long terme (dividendes)** | → Niveau 3 |
| ❓ **Je ne sais pas** | → méthode précaution (valeur totale) + badge ihtiyât `RULES.ihtiyat.sharesMethod` |

**Niveau 3 — Méthode long terme (format « méthode dettes » : preuves affichées, choix OBLIGATOIRE, jamais présélectionné) :**

| Méthode | Champ saisi | Étiquette |
|---|---|---|
| A. Actifs zakatables de la société (quote-part) | montant estimé | `[Fatwa contemporaine — Majma'/AAOIFI, réf. à vérifier]` — recommandée si états financiers accessibles |
| B. Dividendes perçus et épargnés | montant | `[Fatwa contemporaine]` — repli pragmatique |
| C. Précaution : valeur de marché totale | montant | `[Ihtiyât]` — jamais insuffisante |

**Question complémentaire (checkbox) :** « La société s'acquitte-t-elle déjà elle-même de la Zakat ? » → si cochée : titres **exclus** de l'assiette + note anti-double-zakat `[RULES.shares.antiDoubleZakat]`.

### 3.2 State & moteur

```
tijara.shares = { has:false, intent:null,            // 'trading'|'longterm'|'unknown'
                  method:null,                       // 'zakatableAssets'|'dividends'|'fullValue'
                  marketValue:0, zakatableAssets:0, dividends:0,
                  companyPaysZakat:false }
```

Nouvelle fonction PURE `ZU.engine.shares(inp)` → `{ base, methodUsed, excluded, ihtiyat }` :
- `companyPaysZakat` → `base=0, excluded=true`
- `trading` → `base=marketValue`
- `longterm` → base selon `method` ; si method absent → blocage navigation (comme méthode dettes)
- `unknown` → `base=marketValue`, `ihtiyat=true`
- `base` est ensuite injectée dans `tijara()` (entrée `sharesValue`), soumise à quote-part, dettes et Nisab comme le reste.

**Clés i18n :** `assisted.shares.q/.intent.*/.method.*/.company.q/.note.*`, `res.line.shares`.

---

## 4. ✚ RIKAZ — Trésor et extraction (Volet 1 §3)

**Position :** 4e case à l'étape `domain` : « Autre : trésor découvert / extraction » (discrète, sous les trois principales). `state.domains.rikaz = false` par défaut.

### 4.1 rikaz.fork — bifurcation

| Option | Suite |
|---|---|
| 🏺 **J'ai découvert un trésor enfoui (rikâz)** | → `rikaz.value` |
| ⛏️ **J'exploite une activité d'extraction (carrière, sel, minerai…)** | → infoBox : « Activité traitée comme un commerce : stocks + trésorerie à 2,5 % `[Qiyâs — Volet 1 §3.2]`. Divergence : l'école Hanafî applique 20 % sur le minerai extrait. » + coche automatiquement le domaine Commerce (`domains.tijara=true`) si non coché |
| ❓ Je ne sais pas | → note « consultez un savant » + les deux descriptions affichées |

### 4.2 rikaz.value — trésor

- Champ : « Valeur estimée du trésor (en devise) »
- Note `[Nass — Bukhârî 1499]` : « وَفِي الرِّكَازِ الْخُمُسُ — 20 %, dû immédiatement, sans Nisab ni Hawl. »
- **Hors réservoirs** : ne passe ni par l'assiette commerce ni par le Hawl.
- State : `state.rikaz = { found:false, value:0 }`
- Moteur : `ZU.engine.rikaz(inp)` → `{ due: value × RULES.rikaz.rate }` (fonction pure, 3 lignes)
- Résultats : **carte séparée « Rikâz (trésor) »** — valeur, taux 20 %, dû ; badge `[Nass]` ; ajouté au Total en numéraire.
- Clés i18n : `assisted.rikaz.*`, `res.rikaz.*`.

---

## 5. ✚ arrears — Zakat en retard (Volet 1 §4)

**Position :** étape unique `arrears.q` juste AVANT `done`, quel que soit le domaine (le retard concerne le patrimoine professionnel dans sa globalité).

### 5.1 Écran

**Gateway :** « Avez-vous des années précédentes où la Zakat n'a pas été acquittée ? »

**Si Oui (listBlock année par année) :** chaque ligne =
| Champ | Détail |
|---|---|
| Année | sélecteur descendant depuis l'année courante −1 (libellé grégorien + hijri via `NISSAB_HISTORY`/`HIJRI_LABELS`) |
| Assiette estimée cette année-là | montant (estimation de bonne foi — *ghalabat azh-zhann*, infoBox) |

**Note pédagogique :** « La Zakat non payée reste une dette envers Allah : elle ne s'éteint pas avec le temps `[Ijmâ' rapporté — Volet 1 §4.1]`. Estimez de bonne foi ; en cas d'incertitude, prenez l'estimation haute. »

### 5.2 Moteur — cascade

`ZU.engine.arrears(inp)` → `{ perYear:[{year, base, nisab, due, skipped}], totalDue }` :

1. Années triées **chronologiquement** ;
2. Pour l'année N : `baseEffective = base − cumul des dues des années antérieures` (`RULES.arrears.cascadeDeduction`) ;
3. Nisab de l'année : `NISSAB_HISTORY[year]` si devise DZD ; sinon Nisab actuel + note ihtiyât (`RULES.arrears`) ;
4. `baseEffective < nisab` → `due=0, skipped=true` (`RULES.arrears.skipYearsBelowNisab`) ;
5. Sinon `due = round(baseEffective × RULES.tijara.rate)`.

**Exemple chiffré (test) :** 2 années, assiettes 10 000 000 puis 10 000 000 DA, nisab 2 295 000 :
- Année 1 : 10 000 000 × 2,5 % = **250 000**
- Année 2 : (10 000 000 − 250 000) × 2,5 % = **243 750** — total 493 750 DA.

### 5.3 Restitution

Carte séparée « Rattrapage des années passées » : ligne par année (année · assiette · dû ou « sous le Nisab »), total, badge `[Ijmâ']`, note « à verser en plus de la Zakat de l'année courante, avec repentir ». Ajouté au Total en numéraire.

**Prérequis technique :** déplacer `NISSAB_HISTORY` + `HIJRI_LABELS` de `ui-tijara.js` vers **`rules.js`** (`RULES.nisabHistory`) — c'est une donnée fiqh rectifiable, elle a sa place dans la source de vérité. `ui-tijara.js` la lira depuis `RULES` (comportement inchangé).

---

## 6. ✚ Option « Je ne sais pas » (ihtiyât — Volet 1 §7)

Ajoutée UNIQUEMENT aux bifurcations où l'utilisateur peut réellement être perdu, avec application de l'avis de précaution défini dans `RULES.ihtiyat` :

| Étape | Option ajoutée | Précaution appliquée |
|---|---|---|
| `tij.recv.q` (statut créance) | « Je ne sais pas » | statut **certaine** (incluse) |
| `tij.debt.method` | « Je ne sais pas » | méthode **B** (non-déduction) |
| `tij.shares` (intention) | « Je ne sais pas » | **valeur totale** |
| `zuru.type` (stockable/périssable) | « Je ne sais pas » | **stockable** (au poids) |

Chaque usage : (a) marque un drapeau `ihtiyat:true` dans le state ; (b) affiche l'infoBox « L'avis de précaution a été appliqué. En cas de doute réel, consultez un savant » ; (c) fait apparaître sur la carte de résultat concernée le badge **« ⚠ avis de précaution appliqué »**.

**Non ajoutée** à : intention immobilier (l'indécision a déjà une règle propre : pas de Zakat, Ibn Uthaymîn — Référentiel §3.7) ; sâ'ima/négoce (le % de pâturage est factuel, pas un doute d'avis).

---

## 7. ✚ Badges de force + comparaison inter-écoles (Volet 1 §6)

### 7.1 Badges sur les résultats

Chaque `r-rule` des cartes de résultat reçoit un badge préfixe selon la force de la règle, définie en DONNÉES :

```
RULES.badges = {
  "tijara.rate":   "ijma",      "anam.tables": "nass",
  "zuru.rates":    "nass",      "zuru.nisab":  "jumhur",
  "debt.A":"madhahib4", "debt.B":"ihtiyat", "debt.C":"contemporain",
  "rikaz.rate":    "nass",      "arrears":    "ijma", ...
}
```

Libellés i18n : `badge.nass` = « نصّ / Texte », `badge.ijma` = « إجماع / Consensus », `badge.jumhur` = « جمهور / Majorité », `badge.divergence` = « خلاف / Divergence — votre choix : {x} », `badge.ihtiyat` = « ⚠ précaution ». Style : petite pastille colorée avant le texte de règle (CSS `.rule-badge`, tons du thème).

### 7.2 Bouton « Comparer »

| Carte | Condition | Affichage |
|---|---|---|
| Commerce | des dettes existent | 3 montants côte à côte : Zakat selon A / B / C (le choix actif surligné) |
| Agriculture | récoltes saisies | 2 montants : jumhûr (avec Nisab) / hanafî (sans Nisab) |

Simple appel du moteur avec paramètres alternatifs (fonctions pures — aucun état modifié), rendu dans un panneau repliable sous la carte. Clés : `res.compare.btn`, `res.compare.title`, `res.compare.active`.

---

## 8. Impact moteur — récapitulatif des signatures

| Fonction | Type | Entrées | Sorties |
|---|---|---|---|
| `engine.shares(inp)` | NOUVELLE, pure | intent, method, montants, companyPaysZakat | `{base, methodUsed, excluded, ihtiyat}` |
| `engine.rikaz(inp)` | NOUVELLE, pure | value | `{value, rate, due}` |
| `engine.arrears(inp)` | NOUVELLE, pure | years:[{year, base}], nisabByYear, rate | `{perYear[], totalDue}` |
| `engine.tijara(inp)` | ÉTENDUE | + `sharesValue`, + `sharePercent` | + `sharesValue`, `sharePercent` dans le détail |

Tout paramètre chiffré : `RULES.shares / rikaz / arrears / partnership / ihtiyat` (déjà en place depuis le refactor).

---

## 9. Plan de tests (à ajouter à selfTest + run-tests)

| Test | Attendu |
|---|---|
| Rikâz 1 000 000 | dû 200 000 (20 %) |
| Rikâz 0 | dû 0 |
| Shares trading 4 000 000 (nisab 2 295 000) | assiette +4 000 000 → Zakat 100 000 |
| Shares longterm dividendes 1 000 000 | assiette +1 000 000 |
| Shares companyPaysZakat | assiette +0, excluded=true |
| Shares unknown 2 000 000 | assiette +2 000 000, ihtiyat=true |
| Quote-part 50 % sur base 10 000 000 | base finale 5 000 000 → Zakat 125 000 |
| Quote-part 50 % sur base 4 000 000 (nisab 2 295 000) | base 2 000 000 < nisab → 0 |
| Arrears 2 ans (ex. §5.2) | 250 000 puis 243 750, total 493 750 |
| Arrears année sous nisab | skipped=true, dû 0 |
| Cascade : an 2 réduit de l'an 1 | vérifié dans l'ex. §5.2 |
| i18n : toutes les nouvelles clés en FR/AR/EN | complétude (préfixes déjà testés) |

---

## 10. Points résiduels — ARBITRÉS (7 juillet 2026)

1. **Rattrapage hors-DZD** : ✅ **Nisab actuel appliqué aux années passées + note ihtiyât** (l'utilisateur DZD garde l'historique 1993-2026 précis via `RULES.nisabHistory`).
2. **Placement de `tij.shares.q`** : ✅ **dans le parcours Commerce** (après crypto) ; note à l'étape domaines pour l'investisseur sans activité commerciale.

*Document validé — prêt pour le Volet 3 : implémentation complète (state + moteur + écrans + résultats + tests + bundle).*
