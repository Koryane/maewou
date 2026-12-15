# Nuvelo v2, « Le Cycle des Mille Gouttes » : dossier de publication pour maewou.com

Source de vérité pour le site (page Nuvelo FR/EN, carte de l'accueil, Aide, Confidentialité, Conditions, démos).
Établi le 15/12/2026 d'après le code et les documents du jeu (dépôt de travail `nuee`, build figé dont le fichier de
publication a pour md5 `cbf9df43…`, celui livré à Fred ce jour). Chaque fait porte sa source entre crochets.
« À confirmer » = non établi par le code ou par une décision écrite de Fred. Ce qui change par rapport à l'ancienne
page est listé dans `CHANGEMENTS.md`.

## 0. Statut
- **Pas encore sorti.** Ni App Store ni Google Play. Partout sur le site : « Bientôt sur iOS et Android » /
  « Coming soon to iOS and Android ». [brief agent : « Rien n'est publié » ; achat réel non branché, revue_1412/code.md B2]
- Version web : seulement les démos gratuites de ce dossier (`demos/`).
- Éditeur affiché : Maewou. Contact : l'adresse d'assistance de Maewou, jamais en clair (lien « cette adresse »).
- Langues : français et anglais (américain). [textes.js : TX.fr, TX.en, mêmes clés]

## 1. Pitch

### 1.1 Accroche (une phrase) — texte du jeu, validé
- FR : D'un souffle, tout le ciel s'en va.
- EN : One breath, and the whole sky goes.
[textes.js `tagline[0]`, écran de lancement]

### 1.2 Paragraphe (4 à 5 lignes) — nouveau, à valider par Fred
- FR : Maji est une toute petite goutte, née un matin sur un pétale. Le soleil l'a soulevée : la voilà partie à
  travers cinq royaumes pour retrouver sa fleur. Toi, tu es Zéphyrin, le vent. D'un souffle, tous les nuages glissent
  ensemble, et ceux qui se touchent ne se quittent plus. Couvre la forme de sable, ciel après ciel, et emmène Maji
  jusqu'au bout de son voyage.
- EN : Maji is a tiny drop, born one morning on a petal. The sun lifted her up, and now she is off through five
  realms to find her flower again. You are Zéphyrin, the wind. With one gust, all the clouds slide together, and the
  ones that touch never let go. Cover the sand shape, sky after sky, and take Maji all the way to the end of her
  journey.

### 1.3 Version longue pour la page — nouvelle, à valider par Fred
FR
- **L'histoire.** Maji est une toute petite goutte de rosée, née un matin sur le pétale d'une fleur jaune, au pied
  d'une vieille montagne. Le soleil l'a réchauffée : devenue vapeur, elle s'est envolée. Pour retrouver sa fleur, elle
  va faire tout le voyage de l'eau : monter en brume, voyager dans les nuages, geler sur les cimes, courir sous la
  terre, puis se poser en rosée au jardin. Toi, tu es Zéphyrin, le vent qui la pousse. Et c'est la montagne qui
  raconte : son récit, « Le voyage de Maji », se lit dans le jeu, un chapitre par monde, avec quarante illustrations.
- **Le geste.** Glisse ton doigt : c'est un souffle. Tous les nuages partent ensemble dans ce sens, jusqu'à un bord,
  un obstacle ou un nuage arrêté. Quand ils s'arrêtent, ceux qui se touchent se rejoignent et ne se quittent plus.
- **Le but.** Couvrir toute la forme de sable. Un nuage peut déborder, ce n'est pas grave. Au Jardin des Rosées, le
  but change : faire fleurir tous les bourgeons.
- **Cinq royaumes, cinq façons de jouer.** Chaque royaume ajoute une règle simple (voir § 2) : des perles à
  emporter, de la glace qui fige, un courant qui entraîne, des bourgeons à faire fleurir.
- **Le voyage.** 5 royaumes, 8 mondes par royaume, 10 marches par monde, de plus en plus difficiles, 10 ciels par
  marche. Réussir un seul ciel d'une marche ouvre la suivante.
- **Deux façons de jouer.** Fluide : quelques souffles de réserve en plus de la référence. Cristal : aucune
  réserve, la solution la plus courte. Fluide et Cristal ont chacun leurs propres ciels : 8 000 ciels en tout.
- **Pour s'aider.** Annuler un souffle autant de fois que tu veux ; voir, doigt posé, où chaque nuage va s'arrêter ;
  un indice qui s'allume au 6e essai d'un ciel ; un entraînement par royaume ; un ciel du jour, chaque jour.
- **Calme et sans piège.** Sans publicité, sans traceur, sans compte. Le jeu fonctionne hors ligne.

EN
- **The story.** Maji is a tiny dewdrop, born one morning on the petal of a yellow flower, at the foot of an old
  mountain. The sun warmed her: she turned into vapor and floated away. To find her flower again, she will travel
  the whole journey of water: rise as mist, ride the clouds, freeze on the peaks, run under the earth, then settle as
  dew in the garden. You are Zéphyrin, the wind that pushes her. And the mountain tells the tale: “The Journey of
  Maji” can be read in the game, one chapter per world, with forty illustrations.
- **The move.** Swipe: that's one gust. All the clouds move that way together, until they hit an edge, an obstacle
  or a cloud that has stopped. When they stop, the ones that touch join together and never part.
- **The goal.** Cover the whole sand shape. A cloud can spill over: that's fine. In the Garden of Dew, the goal
  changes: make every bud bloom.
- **Five realms, five ways to play.** Each realm adds one simple rule (see § 2): beads to carry, ice that sets,
  a current that sweeps you along, buds to bring into bloom.
- **The journey.** 5 realms, 8 worlds per realm, 10 steps per world, harder and harder, 10 skies per step. Solving
  just one sky in a step unlocks the next.
- **Two ways to play.** Flow: a few reserve gusts on top of the reference. Crystal: no reserve, the shortest
  solution. Flow and Crystal each have their own skies: 8,000 skies in all.
- **Help along the way.** Undo a gust as often as you like; keep your finger down to see where each cloud will stop;
  a hint that lights up on your 6th try at a sky; practice for each realm; a sky of the day, every day.
- **Calm, no tricks.** No ads, no trackers, no account. The game works offline.

Faits de cette version longue : [conte_fr.md / conte_en.md : narratrice = la montagne, 40 chapitres ; T.pemO ;
T.r2 goal, blow, join, scale, modes ; T.a2 cHintIn « L'ampoule s'allume à ton 6e essai » ; plateau.js HINT_AFTER = 5 ;
noAds, noAdsP ; illustrations : DECISIONS_EN_VIGUEUR § 0 « 40 illustrations du conte »]

## 2. Les cinq royaumes (dans l'ordre du voyage)
Règle commune : un souffle pousse toutes les pièces ; à l'arrêt, celles qui se touchent se rejoignent. Chaque royaume
a 8 mondes et 80 marches (800 ciels en Fluide + 800 en Cristal = 1 600). [mesuré dans le build : nAt, nEt, nGr, grM]

| # | FR | EN | La règle, en mots simples (FR / EN) | Fond (dégradé clair, haut → bas) | Accent (encre du royaume) |
|---|---|---|---|---|---|
| I | Royaume des Brumes Chaudes (court : Brumes Chaudes) | Realm of the Warm Mists (Warm Mists) | Quand les nuages s'arrêtent, ceux qui se touchent se collent et ne se quittent plus. / When the clouds stop, the ones that touch stick together for good. | #FFE5D4 → #ECF4E5 | #2F4B68 (#25415E sur les écrans) |
| II | Royaume des Nuées (Nuées) | Realm of the Clouds (Clouds) | Un nuage qui s'arrête contre une perle de pluie l'emporte avec lui. / A cloud that stops against a raindrop bead takes it along. | #EAE9F5 → #F2F1F6 | #374B5A (#2D4150 sur les écrans) |
| III | Royaume des Cimes Blanches (Cimes Blanches) | Realm of the White Peaks (White Peaks) | Une plaque qui s'arrête contre la glace gèle sur place et ne bouge plus. / A floe that stops against the ice freezes and never moves again. | #E1EBF5 → #EEF3F7 | #1A4F53 (#0C4448 sur les écrans) |
| IV | Les Veines du Monde (Veines du Monde) | The Veins of the World (Veins of the World) | Ce qui s'arrête dans le courant est emporté jusqu'au bout de la rivière. / Whatever stops in the current is carried to the end of the river. | #D8EFE7 → #EBF4EE | #1A4F53 (#0C4448 sur les écrans), le même que III |
| V | Le Jardin des Rosées (Jardin des Rosées) | The Garden of Dew (Garden of Dew) | Un bourgeon fleurit quand l'eau s'arrête dessus, et il reste en fleur ; passer dessus ne suffit pas. / A bud blooms when water stops on it, and it stays in bloom; sliding over it isn't enough. | #EAF3D9 → #FDF3EC | #364F27 (#2C451D sur les écrans) |

Sources : noms [textes.js `univ`] ; règles [textes.js `U.*.seenRule`, `a2.rRule`, `a2.cRule`, moteurs src/engine*.js :
Nuée = jonction à l'arrêt par un côté ; Averse = perle emportée à la fin du coup ; Onde = gel au contact de la banquise
ou d'une plaque gelée ; courant = dérive jusqu'au bout, vasque à la sortie ; Rosée = bourgeon fleuri à l'arrêt, gagné
quand tous ont fleuri, pas forcément en même temps] ; fonds [styles/base.css, bloc « fonds des cinq royaumes »,
--f-sky → --f-soft, validés par Fred le 13/12 à 16 h 56] ; accents [jetons.css --u-ink, et `body .screen` pour la
teinte foncée posée sur les écrans]. Sombre : fonds presque noirs (I #23160E → #12160F…), encres claires (I #B7C8E0,
II #BACAD6, III et IV #97D2CD, V #B5D39A).
Pièces mobiles : nuages (I, II), plaques de glace (III), flots (IV), filets d'eau (V) ; EN clouds, ice floes,
ripples, trickles. [T.a2.obj] Obstacles fixes : pics et rochers (« ne bougent jamais ») ; aux Nuées, des feuilles
portées par le vent ; au Jardin, des objets du jardin. [T.r2.blow, U.averse.interdit, obstacles.js]
Les mondes de chaque royaume : voir § 9.

## 3. Les chiffres exacts (mesurés dans le build, pas de mémoire)
| Quoi | Nombre |
|---|---|
| Royaumes | 5 |
| Mondes | 40 (8 par royaume) |
| Marches | 400 (10 par monde) |
| Ciels par marche | 10 dans chaque mode |
| Ciels de campagne, tous modes | **8 000** = 4 000 en Fluide + 4 000 en Cristal (1 600 par royaume) |
| Ciels du jour | 366 (un par jour de l'année) |
| Chapitres du « Voyage de Maji » | 40 (un par monde), 40 illustrations |
| Accessoires de Maji | 40 (un par monde) |
| Version gratuite | 202 rangs × 2 modes = **404 ciels de campagne**, plus l'entraînement et le ciel du jour |

[totauxPlus() = [3 798, 4 000] ; grM('prec', …) = 800 par royaume ; DAILY.length = 366 ; Règles du jeu :
« 1 600 ciels par royaume. 8 000 en tout. » ; fenêtre Plus : « 8 000 ciels, et chaque souffle compte. »]
Ne plus citer : 6 400 ciels, cinq chemins, huit haltes (ancienne version).

## 4. Vocabulaire
Définitif (décidé par Fred, appliqué dans tout le jeu) [DECISIONS_EN_VIGUEUR § 0 ; DECISIONS_REFONTE 13/12 ;
lot aides, « mots du jeu », Fred 14/12 18 h 24] :

| FR | EN | Sens |
|---|---|---|
| royaume | realm | les 5 grandes parties du voyage |
| monde | world | 8 par royaume (noms propres, § 9) |
| marche | step | 10 par monde ; une marche porte un titre de scène (« Le dernier froid de la nuit ») |
| ciel | sky / skies | une partie, une forme à couvrir |
| souffle | gust | un geste du doigt |
| Fluide | Flow | mode avec réserve (EN « Flow », pas « Flowing ») |
| Cristal | Crystal | mode sans réserve |
| référence | reference | le plus petit nombre de souffles trouvé |
| réserve (brune) | reserve (brown) | souffles en plus, en Fluide (1 à 3 selon la marche) |
| se rejoindre | join | ce que font deux pièces qui se touchent à l'arrêt (jamais « souder ») |
| la forme (de sable) | the (sand) shape | la cible |
| pic, rocher | peak, rock | obstacles fixes |
| perle | bead | goutte de pluie suspendue (Nuées) |
| plaque (de glace), glace | (ice) floe, ice | Cimes Blanches |
| flot, courant, rivière | ripple, current, river | Veines du Monde |
| filet d'eau, bourgeon, fleur | trickle, bud, bloom | Jardin des Rosées |
| Maji | Maji | l'héroïne, la goutte (le mot « goutte » lui est réservé) |
| Zéphyrin | Zéphyrin | le joueur, le vent (accent gardé en anglais) |
| l'Aride | the Dry | le vent sec du récit |
| Le voyage de Maji | The Journey of Maji | le récit, dit par la montagne |
| Nuvelo Plus | Nuvelo Plus | l'achat unique |
| ciel d'essai | trial sky | ciel gratuit dans un monde réservé |
| Entraînement | Practice | |
| Ciel du jour | Sky of the day | |
| Missions du jour | Today's missions | |
| Le sais-tu ? | Did you know? | |
| Bilan | Stats | |
| volutes | wisps | 1 à 3 selon la qualité d'une réussite |
| souffles économisés | gusts saved | |

« Rosée » : nom du royaume V et de la rosée du récit ; ce n'est ni une monnaie ni un compteur du jeu.
Mots bannis des textes : chemin, halte, Souple, Serré, Vaï, souder/soudure, parcours, palier. [test3/vocabulaire.js]

Provisoire ou à confirmer :
- Relecture anglaise par un natif : jamais faite. [DECISIONS_EN_VIGUEUR § 2]
- Noms de récompenses « Double / Triple jonction » et trois noms de gestes de l'entraînement en « jonction » :
  à aligner sur « se rejoindre » (accord de Fred le 15/12 à 11 h 53, pas encore appliqué au build figé).
- Huit noms de mondes trop longs pour certaines largeurs (formes courtes non tranchées). [DECISIONS_NUIT_1412]

## 5. Gratuit et Nuvelo Plus (exact, d'après js/acces.js et js/essais.js)
Version gratuite
- **L'Aube Fumante** (monde 1 des Brumes Chaudes) en entier : ses 10 marches, une après l'autre (un ciel réussi
  ouvre la marche suivante).
- **Cristal de l'Aube Fumante** : s'ouvre après un ciel réussi en Fluide à chacune des marches 1, 2 et 3.
- Un ciel réussi à la **marche 3 de l'Aube Fumante** ouvre :
  - la marche 1 (ses 10 ciels) des **7 autres mondes des Brumes Chaudes**, en Fluide et en Cristal ;
  - dans les **4 autres royaumes**, **un ciel d'essai par monde** (32 en tout), en Fluide et en Cristal. Ce ciel
    d'essai est un ciel choisi de la marche 1 ou 2 du monde (pas forcément le ciel 1).
- Toujours ouverts : l'**entraînement** et le **ciel du jour**.
- Le Bilan en version gratuite : tout le jeu, les souffles économisés et les points ; le reste est flouté.
- Avant la marche 3 de l'Aube Fumante, toucher un autre royaume ouvre directement la fenêtre Nuvelo Plus.
Total : 404 ciels de campagne (202 en Fluide, 202 en Cristal), plus l'entraînement et 366 ciels du jour.

Nuvelo Plus
- Ouvre dès l'achat **la marche 1 de chaque monde des cinq royaumes**, et **Cristal partout**.
- Ensuite, marche après marche : un ciel réussi ouvre la marche suivante (en Cristal, il faut une réussite en
  Cristal ; en Fluide, une réussite dans l'un ou l'autre mode suffit). Aucune marche n'est sautée.
- Le Bilan complet (royaumes, maîtrise, récompenses, jours).
- **Prix : 4,99 € en France, achat unique, sans abonnement.** Le jeu affiche ce prix par défaut (« 4,99 € » en
  français, « €4.99 » en anglais) ; l'app native affichera le prix local de la boutique. Aucun écart avec l'annonce
  de Fred. [fenetres.js PRICE = 4,99 EUR, nuveloSetPrice ; T.buySub « Un seul paiement, sans abonnement. »]
- Dans les démos du site, le prix n'est pas affiché (le site le montre lui-même) ; « Débloquer » prévient la page.

Écart de texte signalé (pas de règle) : les Règles disent « Un ciel réussi ouvre la marche suivante, dans le même
mode » ; le code laisse aussi une réussite en Cristal ouvrir la marche suivante du Fluide (décision du 12/12, gardée).
Sources : acces.js (stepAccess, gridAccess, precOpen, atOpen, freeGrid), essais.js (accesMarche, accesCiel,
totauxPlus), docs/lotB/essais.json ; T.r2.free / plus / open ; vérifié dans la démo (test : etangs_m2 = plus,
nuees_essai = ok, nuees_autre = plus, aube_cr = ok après les marches 1 à 3).

## 6. Données personnelles (à déclarer)
- **Aucun compte, aucune publicité, aucun traceur, aucune donnée collectée.** [noAds, noAdsP ; code : aucun fetch,
  XMLHttpRequest, sendBeacon ni WebSocket dans src/ ; démos testées : 0 requête réseau]
- **Rien n'est envoyé.** Le seul échange possible : « Partager ton résultat » du ciel du jour, à la demande du joueur,
  par la feuille de partage du système (texte : date et nombre de souffles), ou copie dans le presse-papiers.
- **Stocké sur l'appareil seulement** (localStorage ; app native : stockage local, à confirmer) :
  - `nuvelo-prog-v2` : la progression (meilleur résultat par ciel et par mode, essais et indices utilisés, ciel en
    cours, entraînement, séries et jours joués, missions du jour, compteurs du Bilan, prise en main faite) ;
  - `nuvelo-set-v1` : les réglages (sons, vibrations, animations, aperçu, boutons, apparence, contraste, grands
    textes) ;
  - `nuvelo-paid-v1` : Nuvelo Plus débloqué ou non ;
  - `nuvelo-roy-v1`, `nuvelo-roys-v1` : le royaume choisi, les royaumes déjà visités ;
  - `nuvelo-conte-v1` : la dernière page lue du « Voyage de Maji » ;
  - `nuvelo-tip-…` : les bulles d'aide déjà vues ;
  - copies de sécurité locales : `nuvelo-prog-v3-avant-ciel2`, `nuvelo-prog-v4-avant-serre` (anciennes sauvegardes),
    `nuvelo-prog-corrompue-AAAA-MM-JJ` (si une sauvegarde est illisible).
  Aucune ne contient de nom, d'adresse ni d'identifiant. Réglages › Réinitialiser efface tout ; désinstaller aussi.
  [socle.js, ecrans.js, fenetres.js, serre.js]
- **Sauvegarde iCloud / Google : à confirmer.** Le jeu affiche dans les Réglages « Sauvegarde en ligne : Disponible
  dans l'app, sur l'App Store et Google Play », et sa fiche Confidentialité dit : « Facultative. Si tu le veux, la copie
  est gardée par ton téléphone (Apple ou Google), jamais par nous. » La version native n'existe pas encore : rien
  n'est branché (prévu comme pour Carrelo, revue_1412/code.md B4).
- **Achats** : Nuvelo Plus s'achètera par la boutique (App Store, Google Play). Le jeu ne voit que « débloqué ou non ».
  Achat réel et restauration : pas encore branchés (à confirmer à la sortie). [revue_1412/code.md B2]
- À corriger sur le site : « ton meilleur score » n'est plus gardé ni montré (retiré le 11/12).

## 7. Palette, polices, ton

Palette de la marque dans l'app (clair / sombre) [jetons.css]
| Rôle | Clair | Sombre |
|---|---|---|
| Fond de page (papier) | #FBF9F3 | #121015 |
| Fenêtres (crème) | #F8F5EE | #1D1A22 |
| Cartes | #FFFDF8 | #1D1A22 |
| Texte | #26222B | #EEEAF1 |
| Texte secondaire | #544E5C | #ABA4B4 |
| Accent Maewou (mûre : boutons, actif) | #5D4266 | #C9B3D3 |
| Logotype « nuvelo » et icônes (encre bleue, royaume I) | #2F4B68 | #B7C8E0 |
| Sable (forme à couvrir) | #C8964A ; texte sable #8A6024 | #D9AE68 |
| Jaune d'attention (indice, en cours) | #E3A21A | #F4C54A |
| Or (référence atteinte) | #A8741A | — |
| Réserve (brune) | #877050 | — |
| Maji : encre / corps / fleur | #1B3658 ; dégradé #D7EBFA → #C2DCF2 → #F3E2B4 → #EEC986 ; fleur #F7CF2E, cœur #E08A1E | — |
Couleurs de chaque royaume : § 2.

Polices [build.js] : **Lora italique** (titres, noms des royaumes, mondes et marches), **Lora droite** (texte du
« Voyage de Maji »), **Inter** 400 et 600 (interface, chiffres). Le logotype « nuvelo » est un dessin au trait rond,
en minuscules (pas une police).

Ton de l'app [DECISIONS_EN_VIGUEUR § 2] : tutoiement ; phrases courtes, mots d'enfant ; toujours positif (jamais
« perdu », « échec ») ; aucun texte pour rassurer, seulement ce qui sert au jeu ; Maji au cœur de chaque écran ;
anglais américain. Sur le site : « nous », jamais « je ».

## 8. Les phrases qui définissent l'app (à reprendre telles quelles, textes du jeu déjà validés)
1. FR « D'un souffle, tout le ciel s'en va. » / EN “One breath, and the whole sky goes.” [tagline]
2. FR « Ce qui se touche ne se quitte pas. » / EN “What touches never lets go.” [tagline]
3. FR « Maji est une toute petite goutte, née un matin sur un pétale. Le soleil l'a soulevée : elle part en voyage
   à travers cinq royaumes, de nuage en flocon, de torrent en jardin, pour retrouver sa fleur. Toi, tu es le vent :
   d'un souffle, tu la guides. » / EN “Maji is a tiny drop, born one morning on a petal. The sun lifted her up: she
   sets off through five realms, from cloud to snowflake, from torrent to garden, to find her flower again. You are
   the wind: with a gust, you guide her.” [pemO, validé le 13/12]
4. FR « L'eau voyage sans fin : elle monte en vapeur, s'amasse en nuées, se fige sur les cimes, court dans les
   veines du monde et se pose en rosée au jardin. » / EN “Water is always on a journey: it rises as vapor, gathers
   into clouds, freezes on the peaks, runs through the veins of the world and settles as dew in the garden.” [r2.deco]
5. FR « Sans publicité. Sans traceur. Sans compte. » / EN “No ads. No trackers. No account.” [noAds]

## 9. Texte d'introduction pour les boutiques — MIS À JOUR, à valider par Fred
Le texte validé le 12/12 (« Ici, tout est eau… cinq chemins… givre… ») est périmé : il n'est plus dans le jeu et
parle des chemins. Proposition :

- FR : Bienvenue dans Nuvelo. Maji est une toute petite goutte, née un matin sur un pétale. Le soleil l'a soulevée,
  et la voilà partie à travers cinq royaumes : les Brumes Chaudes, les Nuées, les Cimes Blanches, les Veines du Monde
  et le Jardin des Rosées. Toi, tu es Zéphyrin, le vent. D'un souffle, fais glisser l'eau (nuages, plaques de glace,
  flots ou filets d'eau) pour qu'elle couvre une forme, et ramène Maji jusqu'à sa fleur.
- EN : Welcome to Nuvelo. Maji is a tiny drop, born one morning on a petal. The sun lifted her up, and now she is off
  through five realms: the Warm Mists, the Clouds, the White Peaks, the Veins of the World and the Garden of Dew. You
  are Zéphyrin, the wind. With a gust, slide the water (clouds, ice floes, ripples or trickles) until it covers a
  shape, and bring Maji back to her flower.

Les 40 mondes (FR / EN), pour la page si besoin [textes.js `at`] :
- I : L'Aube Fumante, Les Étangs d'Argent, La Canopée Moite, Le Midi Blanc, Les Marais Flottants, La Mer Respirante,
  Les Cheminées de Vapeur, Le Berceau des Cumulus / The Steaming Dawn, The Silver Ponds, The Dripping Canopy, The White
  Noon, The Floating Marshes, The Breathing Sea, The Steam Chimneys, The Cradle of Cumulus.
- II : Les Cumulus Paresseux, Le Ciel Moutonné, La Tour des Orages, La Citadelle d'Éclairs, L'Averse d'Été, Les
  Bruines d'Automne, La Mousson des Géants, L'Arc des Promesses / The Lazy Cumulus, The Dappled Sky, The Storm Tower,
  The Citadel of Lightning, The Summer Downpour, The Autumn Mists, The Giants' Monsoon, The Arch of Promises.
- III : Le Premier Givre, La Danse des Flocons, La Forêt Poudrée, Les Glaciers Anciens, La Grotte Bleue, La Banquise
  Errante, Le Lac Verrouillé, Le Grand Dégel / The First Frost, The Dance of Snowflakes, The Powdered Forest, The Ancient
  Glaciers, The Blue Cave, The Wandering Ice Floe, The Locked Lake, The Great Thaw.
- IV : La Source Timide, Les Torrents d'Avril, Le Ruisseau des Prés, Les Gorges Profondes, La Nappe Souterraine, La
  Rivière aux Méandres, Le Fleuve Majestueux, Le Delta des Mille Bras / The Shy Spring, April Torrents, The Meadow
  Brook, The Deep Gorges, The Hidden Pool, The Winding River, The Majestic River, The Delta of a Thousand Arms.
- V : La Terre Assoiffée, Le Printemps Pointe, Le Verger en Fête, La Prairie Vivante, Les Serres Secrètes, Le Champ de
  Lavande, Le Jardin d'Automne, La Rosée du Matin / The Thirsty Earth, Spring Peeks Through, The Festive Orchard, The
  Living Meadow, The Secret Greenhouses, The Lavender Field, The Autumn Garden, The Morning Dew.

## 10. Contenu du dossier
- `LISEZMOI.md` (ce fichier), `CHANGEMENTS.md` (ce qui est périmé sur le site).
- `captures/` : 72 WebP, `<langue>_<appareil>_<écran>.webp` ; téléphone = 440 × 956 points (image 880 × 1912),
  tablette = 720 × 960 points (image 1440 × 1920) ; mode clair, sans cadre, état Nuvelo Plus avec quelques ciels
  réussis (la fenêtre Nuvelo Plus chez un joueur gratuit). Écrans : accueil ; royaume_brumes_chaudes,
  royaume_jardin_des_rosees (page Royaumes) ; monde_marches_aube_fumante (les 10 marches d'un monde) ;
  marche_ciels_aube_fumante (les 10 ciels d'une marche) ; plateau_<royaume> ×5 et plateau_cristal_cimes_blanches
  (un souffle joué) ; fin_de_ciel_jardin_des_rosees_scene (la scène, les bourgeons en fleur),
  fin_de_ciel_jardin_des_rosees et fin_de_ciel_brumes_chaudes (feuille de réussite, Maji en joie) ; bilan ;
  voyage_de_maji_lecteur (chapitre 1, illustration) et voyage_de_maji_jardin (dernier chapitre) ; nuvelo_plus.
- `visuels/logo/` : nuvelo_logo (Maji + « nuvelo », comme l'en-tête de l'accueil), nuvelo_logotype (le mot seul, clair
  et sombre), nuvelo_icone (icône de l'app, arrondie, sombre, carrée pour les boutiques) : SVG + PNG 512 et 1024.
  Note : l'icône de l'app est encore le nuage de l'avant-refonte (sans Maji) : à confirmer si elle doit changer.
- `visuels/maji/` : maji (illustration), maji_vignette (trait du logo), maji_repere_plateau ; `expressions/` (7),
  `etats/` (brume, flocon, glace, lumière), `accessoires/` (40, un par monde : maji_royaumeR_mondeM) en SVG + WebP 512
  transparents ; maji_accessoires_planche.webp (les 40).
- `visuels/royaumes/` : paysage_N_<royaume>.webp (en-tête de la page Royaumes, 1328 × 930, Maji avec l'accessoire du
  monde 1) et medaillon_N_<royaume>.webp (528 × 528, transparent).
- `visuels/partage/` : nuvelo_partage_fr_1200x630.jpg, nuvelo_partage_en_1200x630.jpg (+ versions ×2).
- Poids : captures, Maji et royaumes en WebP, image de partage en JPEG, logo et icône en PNG (exigé par les
  boutiques) ; `outils/alleger.py` refait la conversion après les scripts de génération (13 Mo au lieu d'environ 93 Mo).
- `demos/` : nuvelo-demo-fr.html, nuvelo-demo-en.html (≈ 1,38 Mo chacune, un seul fichier, hors ligne ; seuls les
  ciels utiles au joueur gratuit y sont, voir § 11).
- `mini_ciels/mini_ciels.json` : 5 ciels 5 × 5 prouvés, un par royaume ; `sons/sons.json` : les sons du jeu.
- `outils/` : les scripts qui ont tout produit (rejouables).

## 11. Les démos (variante décrite)
Fabriquées par `outils/fabrique_demos.js` à partir du build de PRODUCTION du jeu (`node build.js prod`, fait dans une
copie du dépôt : ni « Tout débloquer », ni achat simulé). Remplacements, chacun vérifié présent une seule fois :
langue fixée (fr / en) ; bouton « Débloquer » = `parent.postMessage({maewou:'buy',app:'nuvelo'},'*')` ; « Restaurer
mes achats » masqué ; prix masqué. La progression est gardée dans le localStorage du site (mêmes clés que le jeu).

Version gratuite allégée (15/12, `outils/demos_ciels.js`) : la démo n'embarque plus les 8 000 ciels du jeu.
- Complets (plateau et solution) : les 202 ciels gratuits de chaque mode (Brumes Chaudes : le monde Matin et la
  marche 1 des sept autres mondes, soit 170 ; ailleurs, le ciel d'essai de chaque monde, soit 8 par royaume).
- Plateau sans solution : les 9 autres ciels de chaque marche d'essai (leurs aperçus à cadenas se voient sur la page
  de la marche) : 72 par royaume et par mode (70 en Fluide au Jardin des Rosées, deux étant ciels du jour).
- Ciels du jour hors des Brumes Chaudes (des ciels Fluide des marches 2 à 10) : tous ceux que le jeu peut tirer du
  1er décembre 2026 au 31 décembre 2027, quel que soit le niveau du joueur (1 473 ciels, calculés avec la vraie
  fonction du jeu). Les 366 ciels du jour des Brumes Chaudes restent tous. Hors de cette fenêtre, un jour qui
  tomberait sur un ciel absent prend le ciel du jour des Brumes Chaudes : **refabriquer les démos avant fin 2027**
  (`node outils/fabrique_demos.js <prod.min.html> demos [début fin]`).
- Tous les autres ciels ne gardent que leur référence (la fourchette « n à m souffles » des listes de marches reste
  juste) : 2 039 en Fluide, 3 510 en Cristal.
- Entraînements, carnet, Bilan, illustrations, conte, noms et motifs des ciels : complets ; le conte et les noms ne
  gardent que la langue de la démo.
Poids : 1 384 925 octets (fr) et 1 380 616 octets (en), contre 1 764 892 avant (−22 %).

Contrôles (`outils/test_demos.js`, Chrome, démo dans un cadre comme sur le site ; `outils/safari_demos.js`) :
0 erreur, 0 requête réseau ; les 404 ciels ouverts au gratuit sont complets (solution rejouée par le moteur) ; les 98
marches ouvertes montrent tous leurs aperçus ; un ciel gratuit de chaque royaume s'ouvre en Fluide et en Cristal ; deux
ciels résolus ; un ciel payant touché ouvre Nuvelo Plus et le message d'achat arrive à la page parente ; ciel du jour
identique au build d'essai (3 dates × 3 niveaux) ; entraînement et conte ouverts ; aucun mot de l'autre langue ;
syntaxe Safari 15.4. Non testé sur iPhone (Chrome seulement).

## 12. Mini-ciels de la page (`mini_ciels/mini_ciels.json`)
Un ciel 5 × 5 par royaume, trouvé et prouvé avec les vrais moteurs (parcours de toutes les positions) ; référence =
minimum prouvé, solution la plus courte unique, rejouée coup par coup ; la règle du royaume sert vraiment (le même
ciel joué avec la seule règle des Brumes Chaudes est impossible, ou plus long). Références : Brumes Chaudes 5,
Nuées 4, Cimes Blanches 5, Veines du Monde 5, Jardin des Rosées 4.
Limites honnêtes : les cinq règles tiennent sur 5 × 5. Mais au royaume IV, seule une rivière droite à un seul sens
tient : le coude (Méandres) et le radeau n'y ont pas la place. Le dessin des pièces (nuages, perles, glace, lit de
rivière, bourgeons) n'est pas dans le JSON : à reprendre des captures.
Sons (`sons/sons.json`) : oscillateur sinusoïdal à enveloppe exponentielle (tons) et bruit blanc filtré passe-bas
(souffle, refus), valeurs exactes du jeu et fonctions JavaScript de référence.
