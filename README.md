# Zakat Universelle 🌙

Application de calcul de la **Zakat des biens productifs** (commerce, industrie, métiers, élevage, agriculture, actions/parts, rikâz, rattrapage), selon la jurisprudence sunnite — chaque règle sourcée.

- **100 % hors-ligne** : aucun serveur, aucun compte, aucune collecte de données.
- **Trilingue** : Français / العربية (RTL) / English.
- Offerte comme **Sadaqa Jariya** : gratuite, librement partageable.

> ⚠️ Le patrimoine **personnel** (or, argent, épargne privée) est hors périmètre — application distincte.

## 🚀 Tester l'application

- **En ligne** : ouvrez simplement le lien GitHub Pages du dépôt (voir section *About* / *Settings → Pages* du repo).
- **Hors-ligne / en local** : téléchargez [`dist/index.html`](dist/index.html) — fichier unique, ouvrez-le directement dans un navigateur, aucune installation requise.

## 📂 Structure du projet

| Chemin | Rôle |
|---|---|
| `index.html` + `style.css` + `src/*.js` | Code source modulaire (dev) |
| `dist/index.html` | Bundle mono-fichier généré par `bundle.py` (distribution) |
| `bundle.py` | Reconstruit `dist/index.html` à partir des sources |
| `tests/run-tests.mjs` | Suite de tests automatisés (moteur de calcul + i18n) |
| `src/rules.js` | **Source de vérité fiqh** : tous les taux, seuils, tables — rectifiables sans toucher au code |
| `src/i18n-texts.js` | **Source de vérité des textes** FR/AR/EN |
| `Dossier-Soumission-Savants.md` | Dossier de validation soumis à un comité de savants |
| `Volet1-*.md`, `Volet2-*.md` | Documents de conception (recherche fiqh, arbre de décision) |
| `PRD-Zakat-Universelle.md`, `Guide de Logique Métier & Matrice des...md`, `REGLES_CENTRALISEES.md` | Cahier des charges et référentiel fonctionnel |

## 🛠️ Développement

```bash
node tests/run-tests.mjs   # lance la suite de tests (moteur + i18n)
python bundle.py           # régénère dist/index.html après une modification
```

Toute correction de règle fiqh ou de traduction se fait **uniquement** dans `src/rules.js` / `src/i18n-texts.js`, puis tests + bundle — jamais dans la logique applicative.

---

*Consultez un savant de confiance en cas de doute sur votre situation. Qu'Allah accepte cette œuvre.*
