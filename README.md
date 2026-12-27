# Disballed

![Disballed](logo.svg)


Foot en fauteuil roulant (mécaniques Rocket League), jouable en ligne dans le navigateur, jusqu'à 3 contre 3.
Aucun serveur à payer : les joueurs se connectent directement entre eux (PeerJS / WebRTC).

## Mettre le jeu en ligne sur GitHub (gratuit)

Les boutons GitHub sont en anglais, la traduction est entre parenthèses.

1. Crée un compte sur https://github.com (**Sign up** = s'inscrire).
2. En haut à droite, clique sur **+** puis **New repository** (nouveau dépôt).
   - **Repository name** (nom) : `turbo-foot` (ou `disballed`)
   - Coche **Public**
   - Clique sur **Create repository** (créer).
3. Sur la page qui s'ouvre, clique sur le lien **uploading an existing file** (envoyer un fichier).
4. Glisse les fichiers `index.html` et `README.md` dans la page, puis clique sur **Commit changes** (enregistrer).
5. Va dans **Settings** (paramètres) → menu de gauche **Pages**.
   - Sous **Branch** (branche), choisis `main`, puis `/ (root)`, puis **Save** (enregistrer).
6. Attends 1 à 2 minutes et recharge la page : ton lien apparaît en haut, du genre
   `https://TON-PSEUDO.github.io/turbo-foot/`

## Modes de jeu

- **Recherche de partie** : te met avec d'autres joueurs du même mode et format (1v1, 2v2, 3v3). S'il n'y a personne, tu deviens l'hôte et des bots jouent en attendant ; chaque joueur qui arrive remplace un bot.
- **Partie privée** : un code à 5 lettres à donner à tes potes (les places vides sont prises par des bots).
- **Contre des bots** / **Entraînement libre** : hors ligne.
- Modes : Classique, Heatseeker (la balle fonce vers le but adverse après chaque touche), Gravité lunaire, Ballon géant, Turbo fou (boost infini), Randomizer.
- Maps : Stade de Noël (neige qui tombe, sapins géants, guirlandes, aurore boréale, traîneau du Père Noël), Stade de nuit (dirigeable, bâches géantes), Coucher de soleil (palmiers, montgolfières), Néon City (gratte-ciel, voitures volantes), Station de ski (télécabines, montagnes), Canyon (mesas, cactus, virevoltants).
- Thèmes : Halloween, Plage, Cerisiers, Espace, Nouvel an ou Noël, au choix dans Réglages, Image. Ils s'ajoutent à toutes les maps et aux menus, et ne changent jamais tout seuls.
- Boost personnalisé : Feu, Plasma, Toxique, Galaxie, Arc-en-ciel, Or (les autres joueurs le voient).
- Replay automatique après chaque but.

## Randomizer

À chaque engagement, chaque joueur (bots compris) tire un handicap ou un trouble au sort. Une carte donne l'effet dans le jeu et une vraie information. But : en parler et apprendre, pas se moquer. Les effets sont exagérés.

| Carte | Effet |
|---|---|
| Trisomie 21 | commandes inversées |
| Aveugle | écran noir, bip de la balle |
| Sourd | plus de son |
| Muet | pas de turbo |
| Un seul bras | ne tourne que d'un côté |
| Alcoolisme | le fauteuil zigzague |
| Autisme | avancer et reculer inversés, ça change en plein match |
| Schizophrénie | monte peu à peu : balles et joueurs qui se dédoublent, silhouette, faux but |
| Obésité | ne décolle pas du sol |
| Hyperactivité (TDAH) | deux fois plus vite, turbo sans fin |
| Psychopathie | terrain ensanglanté, rires, jumpscares |
| Daltonisme | une équipe rouge, une verte, vues de la même couleur |
| Myopie | flou, sauf tout près |
| Rétinite pigmentaire | seulement le centre de l'écran |
| Narcolepsie | s'endort deux secondes |
| Maladie de Parkinson | direction qui tremble |
| Syndrome de La Tourette | gestes involontaires |
| Acouphènes | sifflement permanent |
| Asthme | à bout de souffle après trop de turbo |
| Bégaiement | commandes qui se bloquent |
| Maladie d'Alzheimer | plus de score, de temps ni de jauge |
| Crise d'angoisse | cœur et vue qui se ferment près des adversaires |
| Épilepsie (absences) | une ou deux secondes d'absence, le fauteuil continue |
| Sclérose en plaques | fatigue qui monte à l'effort, descend au repos |
| AVC | un côté de l'écran disparaît, un bras répond mal |
| TOC | trois sauts d'affilée pour avoir droit au turbo |
| Dyspraxie | gestes en retard d'un quart de seconde |
| DMLA | le centre de l'écran disparaît |
| Dépression | tout est gris, sourd et plus lent |
| Migraine avec aura | trop de lumière, tache qui se déplace |
| Diabète de type 1 | le sucre baisse, un plot de turbo le remonte |
| Vertiges (maladie de Menière) | le stade tangue |

Pour essayer une carte précise contre des bots : ajouter `?hc=` à l'adresse avec `tri`, `bli`, `deaf`, `mute`, `arm`, `alc`, `aut`, `schi`, `obe`, `adhd`, `psy`, `dal`, `myo`, `tun`, `nar`, `park`, `tou`, `aco`, `asth`, `beg`, `alz`, `anx`, `epi`, `sep`, `avc`, `toc`, `dyp`, `dml`, `dep`, `mig`, `dia` ou `ver`. Les jumpscares se coupent dans Réglages, Image.

## Explosions de but et caisses

28 explosions (fauteuils adverses emportés). En match, chacun les voit depuis sa propre caméra et garde ses commandes. Vient ensuite un ralenti de 5 secondes : nom du buteur et du passeur, vitesse en km/h, distance et hauteur du tir. La touche de saut le passe quand tous les joueurs l'ont demandé. Les 28, dont 20 dans les caisses. Boutique : onde de choc, feu d'artifice, confettis, électrique, blizzard, pluie de météores, disco, tournée du Père Noël. Caisses : kraken, minuit, train fou, pop-corn géant, horizon des événements, bombe atomique, géode d'améthyste, éruption, dragon, main de Midas, supernova, tornade, tsunami, enlèvement, épée céleste, requin des pelouses, laser orbital, canard géant, erreur système, cerisier géant.

Une caisse coûte 2 000 crédits, gagnés en jouant, jamais en argent. Chances : rare 55 %, épique 30 %, légendaire 13 %, mythique 2 %, et une mythique garantie au plus tard à la 40e caisse. Les doublons sont remboursés en partie. Les deux mythiques (horizon des événements et bombe atomique) ne se trouvent que dans les caisses.

## Classé

Un contre un, sans compte. Le jeu cherche 25 secondes un vrai joueur, sinon un bot du même niveau. Points Elo, sept rangs de trois divisions. Quitter compte comme une défaite. Le rang est gardé dans le navigateur.

## Mécaniques

Rouler sur les murs et le plafond, double saut, saltos, vrilles, aériens, air dribble, flip reset (toucher la balle avec les roues en l'air redonne le salto), **half-flip** (pendant un salto, tirer dans l'autre sens l'annule), **wavedash** (retomber pendant un salto donne un petit coup de vitesse), **démolitions** (percuter un adversaire à pleine vitesse l'élimine 3 secondes).

## Bots

- **Débutants** : simples.
- **Pros** : IA complète, chaque bot a sa personnalité et change de style pendant le match (flicks avant, diagonaux ou musty, speed-flip ou kickoff droit, air dribble ou frappe directe).
- **Légendes** et **Dieux** : priorités (attaque, défense, turbo, aériens) réglées par évolution sur plus de 3 000 matchs IA contre IA.
- **Frappes et aériens planifiés** (Pros, Légendes, Dieux) : avant de jouer la balle, le bot rejoue la vraie physique du jeu pour des dizaines de façons de la toucher (saut, salto, aérien, flip reset au sol ou depuis un mur) et garde celle qui marque. Plus le niveau monte, plus il en essaie.

## Garage

Bouton « Garage » dans le menu, une catégorie par onglet avec un aperçu 3D de chaque objet : **peinture du kart** (14 couleurs, gratuites), 15 véhicules (rugby, course, bélier, hover, trône, buggy, jet, traîneau, baignoire, monoplace, locomotive, requin, fusée, soucoupe, dragon), 21 têtes, 12 jantes en relief, châssis, maillot, roues, tête, turbo et explosion de but. Le maillot reste aux couleurs de l'équipe pour qu'on reconnaisse les camps. Tout est sauvegardé et visible par les autres joueurs. Les objets payants s'achètent dans la boutique avec les crédits gagnés en match.

Les menus se pilotent aussi à la manette : croix ou stick pour se déplacer, A pour choisir, B pour revenir, LB / RB pour changer d'onglet.

Les athlètes et les karts sont sculptés par les scripts Python du dossier `modeles` (`python3 go.py` refait `sfx/models.bin` ; avec `FT=.42` devant, la version allégée des téléphones).

## Manette

| Action | PlayStation | Xbox | Clavier |
|---|---|---|---|
| Avancer, reculer | R2, L2 | RT, LT | Z, S |
| Sauter, salto | Croix | A | Espace |
| Turbo | Rond | B | Shift |
| Air roll libre (en l'air) / drift (au sol) | Carré | X | Ctrl |
| Vrille | L1, R1 | LB, RB | A, E |
| Caméra balle | Triangle | Y | C |
| Regarder autour, derrière | Stick droit, R3 | Stick droit, RS | V |
| Messages rapides | Croix directionnelle | Croix directionnelle | 1 à 4 |
| Tableau des joueurs | Share | View | Tab |
| Menu | Options | Menu | Échap |

## Jouer avec tes potes

1. Ouvre le lien, mets ton pseudo, clique sur **Créer une partie en ligne**.
2. Envoie le **code à 5 lettres** (ou le lien avec le bouton « Copier le lien d'invitation ») à tes potes.
3. Eux ouvrent le lien, tapent le code et cliquent sur **Rejoindre**.

⚠️ L'hôte (celui qui crée la partie) doit **garder l'onglet du jeu au premier plan**, sinon la partie se fige pour tout le monde.
Si un pote n'arrive pas à se connecter, c'est souvent le réseau (wifi d'école/boulot) : essayez en partage de connexion 4G.

## Jouer sur iPhone (.ipa)

GitHub construit l'appli à chaque mise à jour du jeu : https://github.com/Haze15/turbo-foot/releases/tag/ipa

Le fichier `Disballed.ipa` n'est pas signé, donc iOS refuse de l'ouvrir directement. Installe-le depuis un ordinateur avec Sideloadly ou AltStore et ton identifiant Apple. Avec un compte Apple gratuit, l'appli est à réinstaller tous les 7 jours. Il faut iOS 16.4 ou plus récent.

## Touches (AZERTY)

| Action | Clavier | Manette |
|---|---|---|
| Avancer / reculer | Z / S ou flèches | Gâchettes RT / LT |
| Tourner | Q / D | Stick gauche |
| Pencher en l'air (avant / arrière) | Z / S | Stick gauche haut / bas |
| Vrille (air roll) | A / E (QWERTY : Q / E) | LB / RB |
| Sauter (garder = plus haut) | Espace ou clic droit | A |
| Salto / esquive | 2e saut + direction | 2e saut + stick |
| Turbo | Shift ou clic gauche | B / X |
| Caméra balle on/off | C | – |
| Couper le son | M | – |
| Graphismes élevés / bas | G | – |
| Rejouer (hôte, fin de match) | R | – |

Mécaniques : rouler sur les murs et le plafond (fonce dedans), double saut, saltos, vrilles, aériens, air dribble, flip reset (toucher la balle avec les roues en l'air redonne le salto), pads de boost. Terrain aux cotes de Rocket League (longueur, largeur, hauteur, buts) avec les 34 pads aux mêmes places. Pour regagner un deuxième salto, il faut avoir quitté la balle entre-temps.


## Interface

Sources React/TypeScript/Tailwind dans `ui/`. Après une modification :

    cd ui && npm install && npm run build

La construction réinjecte le résultat dans `index.html`.

## Fréquentation

`stats.html` affiche les visites, les nouveaux joueurs, les retours (lendemain, semaine, mois), les parties et le temps de jeu. Les chiffres viennent de compteurs publics [Abacus](https://abacus.jasoncameron.dev), espace `disballed-tf` : le jeu y ajoute 1, sans pseudo ni identifiant. Chaque joueur peut couper la mesure dans Réglages, Langue. Un compteur non lu pendant 6 mois est effacé par le service.
