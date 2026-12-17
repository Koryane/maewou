# Nuvelo : ce qui a changé depuis l'ancienne page (à corriger sur le site)

Ancienne version = celle du dossier `a-publier/nuvelo/` et des pages actuelles de `main` (12/12/2026).
Nouvelle version = « Le Cycle des Mille Gouttes » (refonte des 13-15/12). Détails et sources : `LISEZMOI.md`.

## 1. Renommés (remplacer partout, FR et EN)
| Ancien FR | Ancien EN | Nouveau FR | Nouveau EN |
|---|---|---|---|
| chemin (5 chemins) | path | royaume (5 royaumes) | realm |
| halte (8 par chemin) | stop | monde (8 par royaume) | world |
| Nuée | Cloudrise | Royaume des Brumes Chaudes | Realm of the Warm Mists |
| Averse | Shower | Royaume des Nuées | Realm of the Clouds |
| Onde | Ripple | Royaume des Cimes Blanches | Realm of the White Peaks |
| Givre (« en préparation ») | Frost | Les Veines du Monde (jouable) | The Veins of the World |
| Rosée | Dew | Le Jardin des Rosées | The Garden of Dew |
| Souple | Relaxed | Fluide | Flow |
| Serré | Tight | Cristal | Crystal |
| halte Matin (de la Nuée) | Morning | L'Aube Fumante (monde 1 des Brumes Chaudes) | The Steaming Dawn |
| Midi, Orage… (noms de haltes) | Noon, Storm… | 40 noms de mondes (LISEZMOI § 9) | |
| Vaï | Vaï | Maji | Maji |
| « Je ne bouge pas » (le conte) | “I Don't Move” | « Le voyage de Maji » | “The Journey of Maji” |
| onglet « Chemins » | “Paths” | onglet « Royaumes » | “Realms” |
| entraînement | training ground | Entraînement | Practice |
| « gouttes » pour les pièces | drops | nuages, plaques de glace, flots, filets d'eau (« goutte » = Maji seule) | clouds, ice floes, ripples, trickles |
| soudure, souder | weld | se rejoindre | join |

## 2. Règles et chiffres qui ont changé
- Chiffres : « 6 400 ciels », « cinq chemins, huit haltes » → **5 royaumes, 40 mondes, 400 marches, 10 ciels par
  marche, 8 000 ciels** (4 000 en Fluide + 4 000 en Cristal).
- Nuées (ex-Averse) : « une goutte emporte la perle qu'elle touche » → « **un nuage** emporte la perle qu'il touche ».
- Cimes Blanches (ex-Onde) : « ce qui bute contre la glace y gèle » → « une plaque qui s'arrête contre la glace, ou
  contre une plaque gelée, gèle sur place ».
- Veines du Monde (ex-Givre) : nouvelle règle, le **courant** : « ce qui s'arrête dans le courant file jusqu'au
  bout ». Ne plus écrire que Givre est en préparation.
- Jardin (ex-Rosée) : « chaque bouton touché par une goutte fleurit » → « un **bourgeon** fleurit quand l'eau
  **s'arrête** dessus ; passer dessus ne suffit pas » ; but : faire fleurir tous les bourgeons.
- Modes : « Chaque ciel a son jumeau dans l'autre mode » → « Fluide et Cristal ont chacun leurs ciels » ; Cristal ne
  dit plus « pas un souffle de plus » mais « aucune réserve ».
- Indice : « après quelques essais » → **au 6e essai d'un ciel**, en Fluide comme en Cristal, dans les cinq royaumes
  (entraînement « Gestes » : toujours allumé).
- Gratuit : « halte Matin de la Nuée, première marche des autres haltes, un ciel d'essai dans chacun des autres
  chemins » → « **L'Aube Fumante** en entier ; la marche 1 des **7 autres mondes des Brumes Chaudes** ; **un ciel
  d'essai par monde** dans les 4 autres royaumes (après la marche 3 de l'Aube Fumante) ; entraînement et ciel du jour ».
- Nuvelo Plus : « ouvre toutes les marches de tous les chemins » → « ouvre la marche 1 de chaque monde des cinq
  royaumes et Cristal partout ; ensuite les marches s'ouvrent une à une en jouant ; Bilan complet ». Prix inchangé :
  4,99 € en France, un seul paiement, sans abonnement.
- Message de bienvenue « Bienvenue dans Nuvelo. Ici, tout est eau. » et le texte d'introduction du 12/12 (« elle
  monte en nuées, tombe en averse, court en ondes, se fige en givre et perle en rosée ») : **retirés du jeu**.
  Remplaçant proposé : LISEZMOI § 9 (à valider).
- Points forts anciens à retirer : « Cinq chemins, cinq visages de l'eau », « Souple pour flâner, Serré pour viser le
  parcours parfait », « Un univers dessiné à la main » peut rester ; ajouter Maji et Zéphyrin (le joueur est le vent).
- Style « Lavis » / « Carnet de nuées » : noms internes, à ne pas employer sur le site.
- Confidentialité : « ton meilleur score » n'existe plus dans le jeu (retiré le 11/12) ; ajouter le royaume choisi
  et la page lue du récit (LISEZMOI § 6).

## 3. Où sont les textes périmés sur `main` (relevé du 15/12, lecture seule)
- `fr/nuvelo/index.html`, `nuvelo/index.html` : toute la page (chemins, haltes, Matin, Souple/Serré, jumeau, Givre).
- `fr/index.html`, `index.html` : carte Nuvelo, « Cinq chemins d'eau, des nuages qui se rejoignent… ».
- `fr/help/index.html`, `help/index.html` : « Quelle différence entre Souple et Serré ? », « Qu'est-ce qui est
  gratuit… halte Matin du chemin de la Nuée… », « Pourquoi le chemin du Givre est-il… ».
- `fr/privacy/index.html`, `privacy/index.html` : section Nuvelo (« ton meilleur score »).
- `fr/terms/index.html`, `terms/index.html` : « 10. Notes par application, Nuvelo » (halte Matin, chemins).
- `play/nuvelo/index.html`, `play/nuvelo-en/index.html` : à remplacer par `demos/nuvelo-demo-fr.html` et
  `demos/nuvelo-demo-en.html`.
- `nx.js` : à vérifier (script de la page Nuvelo, mini-ciel jouable : utiliser `mini_ciels/mini_ciels.json` et
  `sons/sons.json`).
- Images : anciennes captures `nuvelo-*.png` et logo : remplacer par `captures/` et `visuels/`.

## 4. Inchangés
Nuvelo, Nuvelo Plus, 4,99 €, ciel, marche, souffle, référence, réserve, ciel du jour, entraînement, missions du jour,
« Le sais-tu ? », volutes, souffles économisés, pics ; « D'un souffle, tout le ciel s'en va » ; sans publicité, sans
traceur, sans compte, hors ligne ; Lora + Inter ; mûre #5D4266 ; encre du logotype #2F4B68.

## Pages de confidentialité (17/12/2026)
`site/privacy/index.html` et `site/fr/privacy/index.html` remplacent `privacy/index.html` et `fr/privacy/index.html` de `main` :
ajout de « Sauvegarde en ligne facultative » (iCloud, désactivée par défaut) dans la rubrique Nuvelo, date de mise à jour
au 17/12/2026, et correction de « Nuvelo, Nuvelo, Carrelo… » dans les descriptions de la page anglaise.
