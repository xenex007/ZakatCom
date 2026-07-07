1. \# 🗺️ Guide de Logique Métier & Matrice des Bifurcations pour le Wizard « Zakat Universelle »  
2.   
3. Ce document sert de spécification logique absolue pour le développement du mode guidé (Wizard). L'objectif de ce questionnaire est de traduire le quotidien concret de l'utilisateur (son métier, ses produits) en catégories juridiques strictes du fiqh d'Ahl as-Sunna wal-Jamâ'a, sans qu'il n'ait à maîtriser la complexité des embranchements en amont.  
4.   
5. \---  
6.   
7. \#\# 1\. Cartographie Exhaustive des Activités et Bifurcations  
8.   
9. Peu importe l'activité initiale sélectionnée par l'utilisateur, le Wizard doit qualifier les données pour les orienter vers l'un des \*\*3 canaux de calcul et de sortie finaux\*\* :  
10. 1\. \*\*🪙 Canal Financier :\*\* Taxé à \*\*2,5 %\*\* sur la valeur monétaire ou marchande (année lunaire).  
11. 2\. \*\*🐑 Canal Animal :\*\* Sortie en nature (nombre de têtes) selon les tables prophétiques.  
12. 3\. \*\*🌾 Canal Agricole :\*\* Sortie en nature (au poids) à la récolte (5 %, 7,5 % ou 10 %).  
13.   
14. \#\#\# 🌾 A. Le Secteur Agricole (Agriculture & Récoltes)  
15. L'utilisateur indique qu'il est agriculteur. Le Wizard lui demande de l'aiguiller selon le produit exact de sa récolte.  
16.   
17. \#\#\#\# 📦 Canal 1 : Moteur Agricole au Poids (Denrées Stockables & Subsistance)  
18. Si la culture appartient à cette liste, le calcul s'effectue en Kilogrammes. La Zakat est due le jour de la récolte si le Nisab de \*\*653 kg\*\* est atteint.  
19. \*   \*\*Céréales :\*\* Blé dur, blé tendre, orge, riz, maïs, seigle.  
20. \*   \*\*Légumineuses stockables :\*\* Lentilles, pois chiches, fèves, haricots secs, pois cassés.  
21. \*   \*\*Fruits stockables :\*\* Dattes, raisins secs, olives.  
22. \*   \*Action Wizard :\* Demander le poids en kg ➔ Vérifier le Nisab (653 kg). Si \< 653 kg ➔ Écran informatif (0 dû). Si ≥ 653 kg ➔ Demander le mode d'irrigation :  
23.     \*   Pluie / Sources naturelles / Sans effort : \*\*10 %\*\*  
24.     \*   Pompe / Irrigation artificielle / Eau achetée : \*\*5 %\*\*  
25.     \*   Mixte (artificiel \+ naturel équilibré) : \*\*7,5 %\*\*  
26.   
27. \#\#\#\# 🔀 Canal 2 : Bifurcation vers le Moteur Financier (2,5 %) (Maraîchage & Produits Périssables)  
28. Ces cultures ne se stockent pas à long terme et contiennent un taux d'eau élevé. Elles ne sont pas soumises à la Zakat au poids à la récolte. La Zakat est calculée sur les liquidités issues de leur vente.  
29. \*   \*\*Maraîchage & Légumes frais :\*\* Pommes de terre, tomates, oignons, ails, carottes, navets, courgettes, poivrons, piments, aubergines, concombres, salades, choux, épinards.  
30. \*   \*\*Fruits frais :\*\* Fraises, pastèques, melons, pommes, poires, agrumes (oranges, mandarines, citrons), pêches, abricots, prunes, cerises, bananes, figues fraîches.  
31. \*   \*\*Cultures industrielles & autres :\*\* Tabac, coton, lin, fleurs/plantes d'ornement (pépinières), fourrage/luzerne.  
32. \*   \*Action Wizard :\* Masquer la saisie en kg. Afficher une note pédagogique : \*"Ces cultures ne sont pas soumises au calcul au poids à la récolte. Les revenus épargnés de leur vente s'ajoutent à votre trésorerie globale."\* ➔ Envoyer le montant saisi vers le \*\*Réservoir Financier\*\*.  
33.   
34. \---  
35.   
36. \#\#\# 🐑 B. Le Secteur de l'Élevage (Bétail & Faune)  
37. L'utilisateur indique qu'il possède ou produit des animaux.  
38.   
39. \#\#\#\# 📦 Canal 1 : Moteur Animal par Tête (Élevage Pastoral \- Sâ'ima)  
40. S'applique uniquement si les animaux paissent librement dans la nature la majeure partie de l'année, ne sont pas des animaux de travail, et sont détenus depuis un an (Hawl).  
41. \*   \*\*Espèces concernées :\*\* Ovins/Caprins (moutons, chèvres), Bovins (vaches, taureaux), Chameaux.  
42. \*   \*Action Wizard :\* Demander le nombre de têtes par espèce.   
43.     \*   \*Règle de Nisab initial obligatoire à coder :\* Si Ovins \< 40, ou Bovins \< 30, ou Chameaux \< 5 ➔ Le Wizard affiche : \*"Seuil minimum (Nisab) non atteint pour le calcul par tête."\*  
44.     \*   Si le seuil est dépassé ➔ Calculer la redevance exacte en nature selon les tables prophétiques du PRD.  
45.   
46. \#\#\#\# 🔀 Canal 2 : Bifurcation vers le Moteur Financier (2,5 %) (Élevage Commercial & Industriel)  
47. Si les animaux sont traités comme des marchandises ou exploités de manière industrielle hors sol (nourris avec du fourrage acheté), le calcul par tête s'annule au profit de la valeur marchande globale.  
48. \*   \*\*Élevage pour engraissement / Boucherie :\*\* Agneaux, veaux ou taurillons achetés maigres pour être revendus à court terme (boucherie, Aïd).  
49. \*   \*\*Aviculture & Volailles :\*\* Poulets de chair, poules pondeuses (production d'œufs).  
50. \*   \*\*Apiculture :\*\* Production de miel (ruches).  
51. \*   \*\*Aquaculture :\*\* Pisciculture (bassins de poissons).  
52. \*   \*Action Wizard :\* Masquer le compteur de têtes. Note pédagogique : \*"Élevage commercial/industriel : la Zakat s'applique sur la valeur marchande de votre outil d'exploitation et de vos produits à hauteur de 2,5 %."\* Demander la valeur marchande globale actuelle du stock d'animaux \+ les produits prêts à la vente (œufs, miel) ➔ Envoyer vers le \*\*Réservoir Financier (2,5 %)\*\*.  
53.   
54. \---  
55.   
56. \#\#\# 🏪 C. Le Secteur Commercial, Industriel & Numérique  
57. Bascule automatiquement et intégralement vers le \*\*Moteur Financier (2,5 %)\*\*.  
58.   
59. \*   \*\*Commerce (Gros, Détail, E-commerce) :\*\* Saisie de la valeur marchande actuelle des stocks (prix de vente estimé au jour du calcul, pas le prix d'achat).  
60. \*   \*\*Drop-shipping (Vente sans stock) :\*\* Stock physique nul. Saisie uniquement des bénéfices accumulés sur les comptes financiers au jour du Hawl.  
61. \*   \*\*Industrie, Manufacture & Artisanat :\*\* Saisie de la valeur des matières premières en stock, des produits semi-finis (en cours sur la chaîne de production) et des produits finis. \*Exclusion stricte des actifs fixes (usines, machines, outils, moules).\*  
62. \*   \*\*Sous-traitance & Façonniers (Ateliers) :\*\* Les matières premières confiées par des tiers et les machines à coudre/outils sont exclus. Saisie uniquement de la trésorerie et des créances facturées.  
63.   
64. \---  
65.   
66. \#\#\# 🏢 D. Le Secteur Immobilier  
67. Le traitement dépend de l'intention initiale de l'utilisateur (\`Niyyat at-Tijâra\`).  
68.   
69. \*   \*\*Promotion immobilière, Agences & Achat-Revente :\*\* Terrains ou bâtiments destinés à la revente. Saisie de la valeur marchande actuelle des biens (terrains nus, appartements finis ou encours de construction) ➔ \*\*Moteur Financier (2,5 %)\*\*.  
70. \*   \*\*Investissement locatif :\*\* Immeubles ou locaux détenus pour générer des loyers. Les murs sont des outils de production exonérés (\*Qunya\*). Note pédagogique : \*La valeur des bâtiments est de 0 DA pour la Zakat. Seuls les loyers perçus et épargnés rejoignent la trésorerie.\*  
71.   
72. \---  
73.   
74. \#\#\# 💼 E. Le Secteur des Services & Professions Libérales  
75. \*   \*\*Profils :\*\* Traducteurs officiels, avocats, médecins, développeurs, cabinets de conseil, agences de transport.  
76. \*   \*Action Wizard :\* Pas de formulaire de stock. Passer directement à l'étape Trésorerie Financière (Soldes des comptes bancaires professionnels, caisse physique) \+ Créances certaines ➔ \*\*Moteur Financier (2,5 %)\*\*.  
77.   
78. \---  
79.   
80. \#\# 2\. Matrice de Convergence Finale (Les Réservoirs)  
81.   
82. Le Wizard doit accumuler discrètement les résultats de chaque étape dans trois variables d'état globales :  
83.   
84. \`\`\`javascript  
85. const FINAL\_RESERVOIRS \= {  
86.   financialCashDA: 0, // Somme cumulée des assiettes imposables à 2,5%  
87.   animalTetes: { sheep: 0, cattle: 0, camels: 0 }, // Quantités d'animaux dus en nature  
88.   agriculturalKg: \[\] // Tableau d'objets { cropName: "", dueKg: 0 }  
89. };

## **nstructions d'Architecture pour l'IA de Développement**

Pour coder cette application, l'IA devra respecter scrupuleusement les consignes d'implémentation suivantes :

* **Approche Écran par Écran (Wizard Mono-Fichier) :** Masquer et afficher les sections via des classes CSS (`.active`, `.hidden`) appliquées sur des balises `<section>`. Aucun rechargement de page.  
* **Formulaires Contextuels :** Si l'utilisateur choisit "Agriculture", l'écran suivant doit lister dynamiquement des boutons de filières (Céréales vs Maraîchage). La sélection d'un produit (ex: "Pomme de terre") doit instantanément modifier le routage de l'écran d'après pour afficher une boîte de saisie monétaire (DA) plutôt qu'une boîte de saisie de poids (kg).  
* **Traitement Impératif des Dettes et Créances :** En fin de parcours financier, centraliser les dettes professionnelles. Forcer l'utilisateur à cliquer sur l'une des trois méthodes (A, B ou C) détaillées dans le PRD en affichant clairement leurs preuves textuelles (Athar de 'Uthmân, etc.). Aucun choix par défaut.  
* **Affichage Cloisonné des Résultats :** L'écran final et l'export PDF doivent séparer strictement le bilan en trois blocs distincts (Argent dû, Animaux dus, Kilos de récolte dus).  
* **Filtre de Conformité et de Sécurité Absolue :**  
  1. *Mots-clés interdits :* Si l'utilisateur saisit manuellement dans un champ de texte libre un mot-clé lié à une activité illicite (`porc`, `cochon`, `خنزير`), le Wizard doit immédiatement bloquer la progression, désactiver le bouton "Suivant" et afficher un message d'erreur rouge : *"Erreur de conformité : Cette activité n'est pas éligible au calcul de la Zakat dans la jurisprudence islamique."*  
  2. *Sécurité Technique :* Appliquer une taille de police de 16px minimum sur tous les champs textuels à saisie décimale (`inputmode="decimal"`) pour bloquer le zoom automatique d'iOS. Toutes les entrées textuelles personnalisées par l'utilisateur doivent être nettoyées avec une fonction d'échappement HTML avant d'être injectées dans le DOM pour neutraliser tout risque d'attaque XSS.

\#\#\#\# 🔀 Cas particulier : Vente de la récolte sur pied (avant moisson)

Si l'utilisateur déclare avoir vendu sa récolte avant la récolte effective, deux cas de figure se présentent :

1\. \*\*L'acheteur est un négociant / commerçant\*\* : 

   \- Pour l'agriculteur-vendeur : La Zakat agricole (au poids) \*\*reste due\*\* sur la récolte car elle est attachée à la terre et à la production. Le Wizard doit \*\*maintenir\*\* la saisie en kg et afficher une note pédagogique : \*"La vente anticipée ne vous exonère pas de la Zakat au poids. Vous devez estimer le poids de votre récolte pour calculer votre dû."\*

   \- Pour le négociant-acheteur : Ce n'est pas de l'agriculture, c'est du \*\*commerce\*\*. Le Wizard doit \*\*basculer\*\* vers le Canal Financier (2.5%) sur le prix d'achat (stock marchandise), et \*\*masquer\*\* la saisie en kg.

2\. \*\*L'acheteur est un particulier / consommateur\*\* (vente directe sur pied) :

   \- L'agriculteur reste soumis à la Zakat au poids. Le Wizard maintient la saisie en kg.

\*Action Wizard :\* Ajouter une question intermédiaire :

   \- \*"Avez-vous vendu cette récolte avant la moisson ?"\* → Oui / Non

   \- Si \*\*Oui\*\* → \*"L'acheteur est-il un commerçant ou un particulier ?"\*

        \- Si \*\*Commerçant\*\* → Bascule vers le Canal Financier (2.5%) sur le prix de vente (car pour le commerçant, c'est du stock).

        \- Si \*\*Particulier\*\* → Reste en Canal Agricole (Poids).

\---

\#\#\# 🔀 Cas Particulier : Vente de la récolte sur pied (avant moisson)

\*\*Contexte :\*\* L'utilisateur peut vendre sa récolte avant qu'elle ne soit récoltée (vente en vert, vente sur pied, vente de la parcelle avant la moisson). Dans ce cas, la question de l'entonnoir de calcul (Canal Poids vs Canal Financier) dépend de la nature de l'acheteur et du statut de l'utilisateur.

\---

\#\#\#\# 📦 Scenario 1 : L'acheteur est un négociant / commerçant

\- \*\*Pour l'agriculteur-vendeur :\*\*

  \- La Zakat agricole (au poids) \*\*reste due\*\* sur la récolte, car l'obligation est attachée à la terre et à la production (principe du 'ayn al-mâl). La vente anticipée ne l'exonère pas.

  \- \*Action Wizard :\* Le Wizard \*\*maintient\*\* la saisie en kg et affiche une note pédagogique :  

    \> \*"La vente anticipée de votre récolte ne vous exonère pas de la Zakat au poids. Vous devez estimer le poids de votre récolte pour calculer votre dû. La Zakat est due le jour de la récolte, conformément au verset 6:141."\*

  \- \*\*Orientation finale :\*\* 🌾 \*\*Canal Agricole (Poids)\*\*.

\- \*\*Pour le négociant-acheteur :\*\*

  \- La transaction est un acte de \*\*commerce\*\* (achat pour revente). Le bien n'est plus une récolte sur pied pour lui, mais une \*\*marchandise\*\* ('urûd at-tijâra).

  \- \*Action Wizard :\* Le Wizard \*\*masque\*\* la saisie en kg et bascule vers le \*\*Canal Financier (2,5 %)\*\* sur le prix d'achat (valeur marchande du stock).

  \- \*\*Orientation finale :\*\* 🪙 \*\*Canal Financier (2,5 %)\*\*.

\---

\#\#\#\# 📦 Scenario 2 : L'acheteur est un particulier / consommateur (vente directe)

\- L'agriculteur reste soumis à la Zakat au poids, car la vente à un consommateur final ne transforme pas la récolte en marchandise commerciale.

\- \*Action Wizard :\* Le Wizard \*\*maintient\*\* la saisie en kg.

\- \*\*Orientation finale :\*\* 🌾 \*\*Canal Agricole (Poids)\*\*.

\---

\#\#\#\# 📦 Scenario 3 : L'utilisateur est un négociant qui achète une récolte sur pied

\- Pour le négociant, il s'agit d'un \*\*stock de marchandises\*\* (commerce). La Zakat n'est pas due à la récolte, mais au terme du Hawl (année lunaire) sur la valeur marchande du stock.

\- \*Action Wizard :\* Le Wizard \*\*masque\*\* la saisie en kg et demande la \*\*valeur marchande actuelle\*\* du stock acheté.

\- \*\*Orientation finale :\*\* 🪙 \*\*Canal Financier (2,5 %)\*\*.

\---

\#\#\#\# 🧭 Logique de Bifurcation dans le Wizard

Le Wizard doit insérer une \*\*étape intermédiaire\*\* dans le parcours Agricole après la sélection du produit et avant la saisie du poids :

1\. \*\*Question :\*\* \*"Avez-vous vendu cette récolte avant la moisson ?"\*

   \- \*\*Oui\*\* → Question suivante :

     \- \*"L'acheteur est-il un commerçant/négociant ou un particulier ?"\*

       \- \*\*Commerçant\*\* → Le Wizard affiche la note pédagogique (Scenario 1 \- Vendeur) et \*\*maintient\*\* la saisie en kg (Canal Poids) pour l'agriculteur. \*(Pour le négociant-acheteur, l'entrée se fait par le Secteur Commercial).\*

       \- \*\*Particulier\*\* → Le Wizard \*\*maintient\*\* la saisie en kg (Canal Poids).

   \- \*\*Non\*\* → Le Wizard \*\*maintient\*\* la saisie en kg (Canal Poids).

2\. \*\*Cas du négociant-acheteur :\*\*

   \- Si l'utilisateur sélectionne \*\*Commerce\*\* et déclare avoir acheté une récolte sur pied, le Wizard \*\*masque\*\* la saisie en kg et demande la valeur marchande (Canal Financier).

\---

\#\#\#\# ⚠️ Rappel des Fondements Fiqh

| Principe | Référence |

| :--- | :--- |

| La Zakat agricole est due le \*\*jour de la récolte\*\*, indépendamment de la vente anticipée. | Coran 6:141 |

| La vente anticipée ne transforme pas la récolte en marchandise pour le producteur. | Jumhûr (avis majoritaire) |

| L'achat d'une récolte sur pied par un négociant est un acte de \*\*commerce\*\* ('urûd at-tijâra). | Consensus des 4 madhâhib |

| La Zakat sur les marchandises est calculée sur la \*\*valeur marchande\*\* à 2,5 %. | Ibn Qudâma, Lajna Dâ'ima |

\---

\#\#\#\# 📊 Récapitulatif des Orients finaux

| Acteur | Transaction | Canal final |

| :--- | :--- | :--- |

| Agriculteur | Vente à un négociant (vente sur pied) | 🌾 \*\*Poids\*\* (la vente n'exonère pas) |

| Agriculteur | Vente à un particulier (vente sur pied) | 🌾 \*\*Poids\*\* |

| Négociant | Achat de récolte sur pied (stock) | 🪙 \*\*Financier (2,5 %)\*\* |

\---

\*   \*\*Cas particulier "Vente sur pied" :\*\*

    \*   Dans le parcours \*\*Agriculture\*\*, après la sélection du produit, le Wizard doit poser la question : \*"Avez-vous vendu cette récolte avant la moisson ?"\* (Oui/Non).

    \*   Si \*\*Oui\*\* → Poser la question : \*"L'acheteur est-il un commerçant/négociant ou un particulier ?"\*

        \*   Si \*\*Commerçant\*\* → Afficher la note : \*"La vente anticipée ne vous exonère pas de la Zakat au poids. Vous devez estimer le poids de votre récolte."\* → Saisie en \*\*kg\*\* → Canal Poids.

        \*   Si \*\*Particulier\*\* → Saisie en \*\*kg\*\* → Canal Poids.

    \*   Si \*\*Non\*\* → Saisie en \*\*kg\*\* → Canal Poids.

    \*   \*\*Cas du négociant :\*\* Si l'utilisateur sélectionne \*\*Commerce\*\* et déclare avoir acheté une récolte sur pied (via une catégorie "Produits agricoles achetés"), le Wizard \*\*masque\*\* la saisie en kg et demande la \*\*valeur marchande\*\* → Canal Financier (2,5 %).

