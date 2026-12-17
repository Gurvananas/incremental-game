# Sylve — Document de conception

> Copie de travail du document de conception (Claude Docs), version du 25 novembre 2026.
> En cas de désaccord, la décision la plus récente l'emporte : voir aussi `docs/decisions.md`.
> Toute décision de design qui change doit être reportée ici.

## Vision et piliers

Sylve est un jeu incrémental textuel : le joueur incarne l'esprit d'une forêt, fait pousser une friche jusqu'à la forêt ancienne, puis la laisse brûler pour renaître plus forte. Le ton est contemplatif et naturaliste, avec des faits réels de biologie dans les textes.

**Fantasme du joueur** : être la forêt elle-même. Patiente, cyclique, faite de milliers d'êtres qui se nourrissent les uns les autres.

**Les cinq piliers**

1. **Chaînes vivantes.** Chaque ressource est produite par un être vivant et en nourrit un autre. Aucune ressource n'est une fin en soi.
2. **La diversité est la puissance.** L'Équilibre, un indice de biodiversité, multiplie toute la production. La monoculture rapporte vite, puis se paie en épidémies et en surpâturage.
3. **Le temps est une ressource.** Les arbres mettent des saisons, voire des années, à mûrir. L'hiver met la forêt en dormance et oblige à stocker.
4. **Les perturbations nourrissent.** Tempêtes, sécheresses et feu détruisent, mais créent du bois mort, des clairières et de la cendre. Chaque catastrophe a un revers utile.
5. **Révélation progressive.** La partie commence avec deux ressources et un bouton. Chaque ère ouvre un onglet et un nouveau système.

**Ce qu'on garde de Kittens Game, et ce qui change**

| Kittens Game                      | Sylve                                  | Ce qui change                                                        |
| --------------------------------- | -------------------------------------- | -------------------------------------------------------------------- |
| Herbe à chat, bois, minerai       | Eau, Sève, Humus, Graines              | Chaque ressource vient d'un être vivant                              |
| Chatons et métiers                | Espèces animales et niches d'habitat   | On attribue des niches à des espèces, qui mangent et se reproduisent |
| Bonheur                           | Équilibre                              | Dépend de la diversité, pas du luxe                                  |
| Bâtiments instantanés             | Plantations qui mûrissent              | Stades de croissance : semis, jeune, adulte, vieux                   |
| Science et bibliothèques          | Spores et réseau mycélien              | La recherche passe par les champignons du sol                        |
| Atelier                           | Adaptations                            | Améliorations payées en ressources variées                           |
| Saisons                           | Saisons, météo, années de glandée      | L'hiver stoppe la croissance                                         |
| Commerce avec les races           | Échanges avec les biomes voisins       | Possibles seulement au passage des migrateurs                        |
| Religion, espace, temps           | Esprit, Territoire, Mémoire des cernes | Mêmes rôles, thème forestier                                         |
| Réinitialisation (paragon, karma) | L'Incendie (Cendre, Graines dormantes) | Le prestige est un vrai phénomène écologique                         |

## Ressources et chaînes de production

Le jeu compte 17 ressources sur trois niveaux. Chaque niveau s'ouvre avec une ère, et chaque ressource a un plafond de stockage qu'il faut agrandir. Au départ, seules l'Eau et la Sève sont visibles.

| Ressource | Niveau      | Produite par                                                                           | Sert à                                                                 | Plafond agrandi par                                           |
| --------- | ----------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| Eau       | Brute       | Pluie, rosée sur la mousse                                                             | Toutes les plantes en consomment                                       | Mousse, Mare forestière                                       |
| Sève      | Brute       | Photosynthèse des plantes (Eau × lumière de saison)                                    | Monnaie de base des plantations                                        | Chaque plantation adulte (+5)                                 |
| Humus     | Brute       | Vers de terre (Litière → Humus), Lichen                                                | Planter les grandes essences                                           | Profondeur du sol (adaptations)                               |
| Litière   | Brute       | Feuilles mortes, herbes et fleurs fanées, surtout en automne                           | Nourrit vers et insectes, devient Humus                                | Tapis forestier (base 100)                                    |
| Azote     | Brute       | Trèfle, lichen, décomposition (vers, champignons, bois mort), animaux, orages, Rivière | Faire pousser les semis, surtout les arbres                            | Trèfle (+5), arbres adultes (+10)                             |
| Bois mort | Brute       | Vieux arbres qui tombent, tempêtes                                                     | Champignons, insectes, cavités                                         | Se décompose seul : 1 % par jour                              |
| Nectar    | Transformée | Fleurs                                                                                 | Nourrit les pollinisateurs                                             | Prairie fleurie                                               |
| Graines   | Transformée | Fleurs pollinisées, noisetiers, arbres                                                 | Monnaie des plantations à partir de l'Ère II                           | Fleurs (+10), Noisetier (+50), Dispersion (×2), Souche creuse |
| Baies     | Transformée | Ronces, noisetiers, sureaux (été, automne)                                             | Nourrit mésanges et renards quand leur nourriture principale manque    | Périssable : 2 % par jour                                     |
| Insectes  | Transformée | Fleurs et ronces, puis litière et bois mort                                            | Nourrit les insectivores ; trop nombreux, ils deviennent des ravageurs | Fleurs (+5), Ronces (+20)                                     |
| Résine    | Transformée | Pins                                                                                   | Protège des parasites, devient Ambre                                   | Pin adulte                                                    |
| Spores    | Avancée     | Lichen (un peu), champignons (beaucoup)                                                | Recherche (équivalent de la science)                                   | Réseau mycélien                                               |
| Chants    | Avancée     | Oiseaux                                                                                | Appels pour attirer de nouvelles espèces (équivalent de la culture)    | Arbres à chanteurs                                            |
| Lueur     | Avancée     | Lucioles, champignons luminescents, vieux arbres                                       | Rituels de l'Esprit (équivalent de la foi)                             | Clairière sacrée                                              |
| Ambre     | Avancée     | Résine qui mûrit avec le temps                                                         | Structures anciennes (équivalent de l'acier)                           | Aucun                                                         |
| Cernes    | Avancée     | Arbres vénérables, un par an et par arbre                                              | Couche du temps (Mémoire)                                              | Aucun                                                         |
| Minéraux  | Avancée     | La Montagne (Échanges)                                                                 | Coloniser le Territoire                                                | Aucun (stockage 1 000)                                        |

Les conversions manuelles reprennent l'artisanat de Kittens Game. Par exemple, le joueur peut « composter » 100 Litière en 1 Humus avant que les vers de terre ne le fassent seuls.

```mermaid
flowchart LR
  P[Plantations<br/>boivent l'Eau, captent la lumière] --> Seve[Sève]
  P --> Nectar --> |pollinisateurs| Graines
  P --> Litiere[Litière] --> |vers de terre| Humus
  P --> Baies --> |oiseaux| Chants
  P --> BoisMort[Bois mort] --> |champignons| Spores
  P --> Resine[Résine] --> |le temps| Ambre
  P --> |trèfle, décomposition| Azote --> |croissance des semis| P
  Seve --> Planter
  Graines --> Planter
  Humus --> Planter
  Chants --> Attirer[Attirer des espèces]
  Spores --> Rechercher
  Ambre --> Anciennes[Structures anciennes]
  Planter -.->|chaque plantation achetée relance la boucle| P
```

Les plantations produisent ; le vivant transforme ; le joueur dépense surtout pour replanter. Les Insectes, nés de la litière et du bois mort, nourrissent aussi les oiseaux. La Lueur et les Cernes arrivent en fin de partie, avec les lucioles et les vieux arbres.

**Azote** (décision du 12/12/2026, pour la v1.0 ; chiffres réglés au simulateur le même jour). L'azote est l'élément qui manque le plus aux forêts tempérées. Il devient une ressource à part entière : il remplace le bonus d'Azote de la Rivière et donne un rôle au trèfle, à l'orage, à la décomposition et à la pluie. Il suit la succession : en terrain ouvert, le trèfle fixe l'azote de l'air ; sous une forêt fermée, l'azote vient surtout du recyclage (vers, champignons, bois mort, animaux), comme dans une vraie forêt mûre. Le joueur passe donc d'une source à l'autre au fil des ères. Tout est en jeu (ressource, sources, consommation par les semis, lessivage, orage fertile, sol saturé), réglé pour que les semis en manquent environ un huitième du temps, surtout quand les arbres se plantent en nombre (voir la mesure plus bas).

- **Apparition** : avec la Symbiose, puisque le trèfle vit en symbiose avec des bactéries qui fixent l'azote. Avant, rien n'en produit (le lichen non plus) ni n'en consomme, et sa ligne n'apparaît pas sur la fiche du lichen ; seuls l'herbe, la mousse et le lichen se plantent avant, et aucun ne demande d'azote. Stockage de départ 100 ; +5 par trèfle adulte, +10 par arbre adulte (bouleau, pin, chêne, hêtre).
- **Trèfle** : +0,01 Azote/s par adulte, × (1 − canopée) comme toute plante de soleil, et × (1 − part du stockage remplie) : un trèfle fixe d'autant moins que le sol est déjà riche (c'est vrai des légumineuses). Il garde son bonus de +5 % de Sève : ses voisines profitent de son azote.
- **Autres sources** : Lichen +0,001 Azote/s (certains abritent des cyanobactéries) ; chaque ver de terre nourri +0,001 Azote/s ; Champignons +0,005 Azote/s, avec le même facteur d'ombre que leurs Spores ; chaque unité de Bois mort qui pourrit (1 % par jour) libère 0,2 Azote ; chaque animal (sauf les vers) +0,0002 Azote/s (déjections). **Rivière** : l'échange (50 Bois mort) donne 100 Azote au lieu de 30 jours de croissance accélérée, car les saumons qui remontent les rivières apportent l'azote de la mer.
- **Croissance** : un semis consomme de l'azote pendant qu'il pousse, réparti sur toute sa croissance, et rien l'hiver. Azote pour pousser : Herbes folles et Trèfle 0, Fleurs sauvages 6, Ronces 15, Noisetier 30, Pin 30 (essence frugale), Bouleau 60, Hêtre 240, Chêne 360. Un semis de chêne boit donc 0,3 Azote par jour pendant 3 ans. Les semis plantés par les animaux en consomment aussi. Tant que le stock n'est pas vide, tout est servi ; stock vide, les semis se partagent la production et poussent à 25 % + 75 % × (part servie) de leur vitesse. Les Mycorhizes réduisent de 25 % l'azote des semis d'arbres (les champignons le leur apportent). La consommation suit la vitesse de croissance : un semis qui pousse plus vite (Graines ailées, Bénédiction des semis) consomme plus vite, un semis brouté plus lentement, et le total reste le même. Le détail de l'Azote montre les semis en croissance et, quand ils en manquent, leur vitesse. **Joueur simulé** : quand ses semis manquent d'azote, il plante d'abord ce qui en rapporte le plus à ce moment (trèfle tant que la canopée est ouverte, champignons ensuite) et échange avec la Rivière même sans surplus de Bois mort.
- **Lessivage** : chaque jour de Pluie ou d'Orage (pas de Tempête, qui n'apporte pas plus d'eau), 1 % du stock part avec l'eau, y compris pendant l'Appel de la pluie.
- **Sécheresse et pins** : pendant une sécheresse, vers, champignons et bois mort ne libèrent plus d'azote, car un sol sec ne décompose plus. La litière acide des pins réduit cet azote comme l'Humus : −1 % par pin adulte, la moitié au plus.
- **Sol saturé** (menace) : au-dessus de 90 % du stockage, lichens et mousses produisent moitié moins. C'est vrai : l'excès d'azote les tue, ce qui en fait des indicateurs de pollution. Le journal l'annonce dès 75 %, puis quand le sol sature, au plus une fois par saison chacun, comme la sécheresse ; il prévient de même quand les semis manquent d'azote. La parade : planter, puisque les semis consomment, et la pluie qui lessive.
- **Orage fertile** (événement à cliquer) : chaque jour d'orage (environ 4 par an), une chance sur 3 que l'éclair ait fixé l'azote de l'air. L'événement attend 30 secondes dans le journal, et l'éclair dans la bande illustrée, comme les autres événements à cliquer, sans prendre leur place. Un clic donne 30 % du stockage d'Azote, dans la limite de la place ; sans clic, la pluie en lessive les trois quarts et le quart restant arrive seul. Dans la nature aussi, une petite part de l'azote vient de la foudre. L'orage devient un pari : risque de foudre et cadeau. Il est tiré sur la suite de hasard des événements à cliquer, comme eux seulement si le stockage d'Azote a de la place, et le joueur simulé attentif l'attrape aussi (`npm run sim:windfalls`).
- **Le Feu** fait partir l'azote en fumée : la forêt suivante repart de 0, et les trèfles le refixent vite.
- **Sol pauvre** (Épreuve) divise aussi l'Azote par 2.

## Population : espèces et niches

Les animaux remplacent les chatons. Les plantations créent des niches d'habitat, et le joueur choisit quelle espèce occupe chaque niche : c'est l'équivalent de l'attribution des métiers.

**Règles**

- Chaque niche accueille une espèce compatible. Une Cavité, par exemple, peut loger une mésange, un écureuil ou une chouette.
- Réattribuer une niche prend une saison : l'espèce en place part, la nouvelle s'installe peu à peu. Ce frottement rend chaque choix important.
- La population de chaque espèce grandit vers le nombre de niches qui lui sont attribuées (croissance logistique, voir Équilibrage).
- Chaque individu mange une nourriture précise. Si elle manque, la population baisse de 2 % par jour et l'Équilibre chute.
- Les prédateurs suivent une vraie dynamique proies-prédateurs (décision du 25/11/2026).
- Les nouvelles espèces se débloquent par la recherche, puis arrivent grâce à un Appel payé en Chants.
- Au tout début, avant toute faune, le joueur clique sur « Murmurer » pour produire de la Sève à la main.

**L'Équilibre** mesure la biodiversité : c'est le nombre effectif d'espèces (plantes et animaux), calculé à partir de la part de chacune. Dix espèces à parts égales valent 10 ; une espèce écrasante fait tomber l'indice près de 1. Chaque point au-dessus de 1 donne +4 % à toute la production.

**Espèces du premier jeu (15)**

| Espèce           | Ère | Niche            | Mange             | Rôle                                                                              |
| ---------------- | --- | ---------------- | ----------------- | --------------------------------------------------------------------------------- |
| Ver de terre     | I   | Sol              | Litière           | Transforme la Litière en Humus                                                    |
| Fourmi           | II  | Sol              | Nectar            | Disperse les graines de fleurs (+2 % de Graines), aère le sol (+10 plafond d'Eau) |
| Abeille sauvage  | II  | Fleur            | Nectar            | Pollinise : multiplie la production de Graines                                    |
| Papillon         | II  | Fleur            | Nectar            | Pollinisation légère, compte double dans l'Équilibre                              |
| Mésange          | III | Fourré ou Cavité | Insectes          | Produit des Chants, limite les parasites                                          |
| Hérisson         | III | Abri au sol      | Insectes          | Limite les parasites, hiberne l'hiver                                             |
| Lapin            | III | Herbe            | Sève des herbes   | Proie ; surpâturage s'il est trop nombreux                                        |
| Renard           | III | Terrier          | Lapins            | Régule les herbivores                                                             |
| Pic épeiche      | IV  | Bois mort        | Insectes          | Crée de nouvelles Cavités, combat les scolytes                                    |
| Écureuil         | IV  | Cavité           | Graines           | Enterre des réserves : une part germe seule                                       |
| Geai des chênes  | IV  | Branche          | Graines           | Plante des chênes gratuits, ouvre l'expansion du territoire                       |
| Chevreuil        | IV  | Clairière        | Jeunes pousses    | Garde les clairières ouvertes, mais mange les semis                               |
| Luciole          | V   | Litière humide   | Rien              | Produit de la Lueur en été                                                        |
| Chouette hulotte | V   | Cavité           | Petits mammifères | Régule les rongeurs, produit Chants et Lueur                                      |
| Loup             | V   | Territoire       | Chevreuils        | Cascade trophique : gros bonus d'Équilibre                                        |

Cerf, chauve-souris et lynx sont gardés pour les versions suivantes.

## Structures : les plantations

Les bâtiments sont des plantations. Leur prix est multiplié par 1,15 à chaque exemplaire, et les arbres ne produisent qu'une fois adultes.

**Stades de croissance.** Une plantation commence en semis : il boit de l'Eau, ne produit rien et peut être mangé par les herbivores. Il devient jeune (50 % de production), puis adulte (100 %), puis vieux. Un vieux arbre produit aussi de la Litière, du Bois mort et des Cavités. Au bout de sa vie, il tombe : il laisse du Bois mort et une clairière où l'on peut replanter. La croissance s'arrête en hiver. Le rythme lent des arbres est confirmé (décision du 25/11/2026).

**Canopée.** Les couronnes des arbres couvrent le sol. La canopée est la part du terrain couverte, plafonnée à 95 %. Herbes et fleurs produisent × (1 − canopée) ; mousses et champignons × (0,3 + canopée). Fermer la forêt étouffe donc la prairie qui l'a fait naître : c'est le principal arbitrage du milieu de partie.

| Plantation       | Ère | Coût de base                | Effet (adulte)                                                                       | Temps jusqu'à l'âge adulte | Niches                      |
| ---------------- | --- | --------------------------- | ------------------------------------------------------------------------------------ | -------------------------- | --------------------------- |
| Herbes folles    | I   | 10 Sève                     | +0,2 Sève/s, boit 0,05 Eau/s                                                         | 10 jours                   | 1 Herbe                     |
| Mousse           | I   | 15 Sève                     | +50 plafond d'Eau, +0,05 Eau/s (rosée)                                               | Immédiat                   | —                           |
| Lichen           | I   | 25 Sève                     | +0,01 Humus/s, +0,012 Spores/s, +20 stockage de Spores                               | Immédiat                   | —                           |
| Trèfle           | I   | 40 Sève, 5 Humus            | +5 % de Sève pour toutes les plantes, +0,01 Azote/s (voir Azote)                     | 20 jours                   | 1 Sol                       |
| Fleurs sauvages  | II  | 60 Sève, 10 Graines         | +0,1 Nectar/s, +0,02 Graines/s                                                       | 1 saison                   | 2 Fleur                     |
| Mare forestière  | II  | 100 Humus, 50 Graines       | +500 plafond d'Eau, +0,2 Eau/s (ruissellement)                                       | Immédiat                   | —                           |
| Ronces           | III | 80 Graines, 20 Humus        | +0,05 Baies/s, protègent les semis voisins                                           | 1 saison                   | 1 Fourré, 1 Abri au sol     |
| Talus            | III | 100 Humus                   | +200 plafond d'Humus                                                                 | Immédiat                   | 2 Terrier                   |
| Noisetier        | III | 150 Graines, 50 Humus       | +0,08 Baies/s, +0,03 Graines/s, +0,025 Spores/s, +40 stockage de Spores (mycorhizes) | 2 saisons                  | 2 Fourré                    |
| Bouleau          | IV  | 300 Graines, 100 Humus      | +0,3 Sève/s, Litière, couronne 1                                                     | 2 saisons                  | 1 Branche                   |
| Pin              | IV  | 400 Graines, 80 Humus       | +0,05 Résine/s, couronne 1,5, litière acide (−1 % d'Humus)                           | 3 saisons                  | 1 Branche                   |
| Champignons      | IV  | 20 Bois mort, 50 Humus      | +0,1 Spores/s, multiplié par l'ombre                                                 | Immédiat                   | —                           |
| Souche creuse    | IV  | 30 Bois mort                | +200 plafond de Graines                                                              | Immédiat                   | 1 Cavité                    |
| Tas de bois mort | IV  | 40 Bois mort                | +0,05 Insectes/s                                                                     | Immédiat                   | 1 Abri au sol, 1 Bois mort  |
| Chêne            | V   | 1 500 Graines, 400 Humus    | +1 Sève/s, beaucoup de Litière, couronne 4                                           | 3 ans                      | 2 Branche, 2 Cavité (vieux) |
| Hêtre            | V   | 1 200 Graines, 500 Humus    | Couronne 5 (ombre forte), +10 % de Spores                                            | 2 ans                      | 1 Branche                   |
| Arbre-mère       | V   | Un vieux chêne + 200 Spores | +2 % à chaque arbre relié par le mycélium, +Lueur                                    | Immédiat (prix × 1,25)     | —                           |
| Clairière sacrée | VI  | 500 Lueur, 200 Ambre        | +plafond de Lueur, ouvre les rituels avancés                                         | Immédiat                   | 1 Clairière                 |
| Vénérable        | VI  | Un chêne de 10 ans          | +1 Cerne par an, +Lueur                                                              | Immédiat                   | 3 Cavité                    |

Un jour de jeu dure 2 secondes : « 10 jours » font 20 secondes et « 3 ans » environ 40 minutes. Les chiffres sont des valeurs de départ à régler au simulateur.

**Règles précisées en v1.0 (équilibrage)**

- **La foudre n'anéantit jamais une sorte de plantation** : elle brûle toujours 1 à 3 plantations d'une même sorte, mais en laisse au moins une debout. Le 9 décembre, `sim:perks` a trouvé une forêt bloquée pour de bon (graine 7, Mémoire du lichen) : la foudre avait brûlé ses 2 seules Fleurs sauvages avant tout noisetier ; il ne restait aucune source de Graines, et 9,3 Graines pour une fleur à 10. La forêt est restée 47 h en Ère III ; un vrai joueur aurait été coincé de même, puisque le Feu demande l'Ère IV. La règle ne tire aucun nombre au hasard de plus : seules changent les parties où la foudre aurait détruit toute une sorte. Elle protège aussi le dernier vénérable ou le dernier arbre-mère d'une forêt : sur la première partie, 4 graines sur 8 changent, toutes plus rapides (Ère VI 20,0 h en moyenne au lieu de 20,6, Pyrophytie 40,1 h au lieu de 42,0 ; graine 1 : Ère VI à 17 h 49 au lieu de 18 h 48, Pyrophytie à 35 h 47 au lieu de 40 h 13). La cible de `sim:long` pour l'Ère VI passe donc de 18–24 h à 17–24 h.
- **La sécheresse n'anéantit jamais une sorte non plus** : une sorte qui n'a encore aucun adulte garde toujours son dernier semis. Le 12 décembre, `sim:windfalls` a trouvé une forêt bloquée en Ère III (graine 15) : la mousse achetée au début de l'été avait fait passer le stockage d'Eau de 100 à 505, l'Eau était tombée sous 20 % de ce stockage, et la sécheresse avait séché les 2 semis de fleurs payés avec les 25 Graines de la Floraison ; il restait 4 Graines pour une fleur à 10, et un vrai joueur aurait été coincé de même. Avec la règle, cette forêt atteint l'Ère VI à 19 h et Pyrophytie à 42 h 29. Elle ne tire aucun nombre au hasard de plus : la simulation de référence (graine 1, 8 h) est identique.
- **Sol fertile fait vieillir les chênes** (3 Graines dormantes au lieu de 1) : en plus de 50 Humus et 5 Lichens au départ, les chênes vieillissent au moins aussi vite qu'avec 250 Cendre (×1,5), et la moitié pendant une Épreuve, comme la Cendre. Ce plancher aide les premières parties, puis s'efface quand la Cendre dépasse 250 (vers le 3e Feu). Il vise ce qui freine la 2e partie : l'attente des vieux chênes, qui règle à la fois le premier arbre-mère, l'Ère VI et les vénérables qui donnent les Cernes. Acheté seul, il fait gagner 3,7 ± 0,5 h sur la 2e partie, 8 graines sur 8 (chaque partie jouée 4 fois, voir la mesure du 8 décembre ; 4,7 ± 0,6 h le 10 décembre, avec la règle de la foudre) ; en campagne, la 2e partie passe de 27,0 à 22,5 h en moyenne, son écart type de 4,9 à 2,2 h, et les parties 3 à 8 ne changent pas.
- **La Banque du sol garde des glands** : dès que le chêne peut être planté (Canopée), 5 semis de chêne germent, sauf en Monoculture (ils choisiraient l'essence unique, comme les Pins pyrophytes). Elle garde aussi ses 10 % de Graines au Feu : coupées au stockage de départ (150 Graines avec les Racines profondes), elles ne changent presque rien à la 2e partie (0,1 ± 1,3 h), mais lancent vite les parties courtes de fin de campagne (la forêt repart avec 150 Graines au lieu de 25) ; sans elles, les 6e à 8e parties duraient 0,3 à 0,8 h de plus. Achetée seule, elle ne changeait pas la 2e partie de façon mesurable le 8 décembre (0,4 ± 0,6 h, chaque partie jouée 4 fois), et la raccourcit de 1,3 ± 0,3 h le 10 décembre (7 graines sur 8, avec la règle de la foudre) ; en campagne, achetée après le 2e Feu, elle raccourcit la 3e partie de 1,2 ± 0,6 h (6 graines sur 8). Cela reste un petit avantage.
- **Chant ancestral et Graines ailées restent tels quels** : orientés vers les chênes (+50 % de Cernes ; tous les semis d'arbres ×2), ils gagnaient environ 2,2 et 1,2 h de plus que leur version actuelle sur la 2e partie, mais le joueur les achète à partir de la 3e partie, où les objectifs ne laissent plus de marge : avec les quatre changements, la 3e partie tombe à 15,6 h et la 4e à 13,2 h en moyenne. Avec Mémoire du lichen et Esprit précoce, ce sont des conforts de début de partie, qui abrègent la première heure de chaque forêt.
- **Les Graines dormantes gardées fertilisent** : chaque Graine dormante non dépensée ajoute 0,25 % à toute la production (aussi pendant une Épreuve) ; une graine dépensée ne compte plus. Sans cela, la Banque de graines (57 graines) était vidée au 3e Feu et chaque Feu suivant ajoutait une vingtaine de graines sans usage (115 après huit parties). Le modèle est celui des points de paragon de Kittens Game.
- **La Cendre à moitié pendant une Épreuve** : production et vieillissement des chênes ne comptent que la moitié de la Cendre. Avec toute la Cendre, une Épreuve au 4e Feu ne coûtait presque rien (×0,99 à ×1,18 jusqu'à la Pyrophytie) ; à moitié, elle coûte ×1,65 à ×1,76 (cible ×1,5 à ×2). Sans Cendre du tout, c'était ×3,8 à ×4,2 au 4e Feu, et presque aucune Épreuve n'atteignait la Pyrophytie en 48 h au 1er Feu.
- **Sécheresse éternelle** divise par 2 toute l'Eau gagnée, pas seulement la pluie : la pluie n'apporte que 0,5 Eau par seconde sur 5 à 6 dans une forêt de l'Ère IV, la mousse et les mares font le reste. Pluie seule divisée par 2, l'Épreuve allait aussi vite que la partie libre.
- **Sans prédateurs** : sans Renard ni Loup pour les tenir, les lapins s'étendent seuls à toutes les niches d'Herbe libres (en plus de celles qu'on leur donne). Le surpâturage devient réel au-delà de 75 % ; les Ronces protègent les semis. Avant, un joueur qui ne donnait pas plus de 75 % des prairies aux lapins ne voyait aucune différence.
- **Monoculture sans Pins pyrophytes** : un Feu qui lance la Monoculture ne laisse pas repousser les pins. Leurs semis choisissaient l'essence unique avant le joueur, et le pin interdit le chêne, donc la Pyrophytie. Le chêne n'arrive qu'avec la Canopée (Ère V) : tout miser sur lui demande assez de Cendre pour atteindre l'Ère V sans arbre ; sinon, on gagne l'Épreuve avec le bouleau ou le pin, et la partie finit par un Feu pauvre.
- **La Cendre nourrit le sol** : chaque point fait vieillir les chênes 0,2 % plus vite (×1,5 à 250 Cendre), en plus du +1 % de production. Sans elle, les parties suivantes plafonnaient vers 15 h : à la 5e partie, la forêt attendait 7 h que son premier chêne vieillisse, temps sur lequel la Cendre n'avait aucune prise. La première partie ne change pas.

**Règles précisées en v0.5 (les couches profondes)**

- **Esprit** (onglet ouvert par la Bioluminescence). Rituels payés en Lueur, à effet temporaire. **Appel de la pluie** : 100 Lueur, 10 jours de pluie. **Bénédiction des semis** : 150 Lueur, les semis poussent deux fois plus vite pendant une saison (100 jours ; l'hiver les arrête toujours). Chaque lancer dans la même année coûte ×1,25 ; les prix reviennent à la base au début de chaque année. Relancer un rituel en cours ajoute toute sa durée.
- **Ambre** : après la Mémoire des cernes, 0,5 % de la Résine stockée devient de l'Ambre chaque jour (stockage de base 1 000, comme les Cernes).
- **Clairière sacrée** (Ère VI, première structure ancienne) : 200 Lueur et 200 Ambre, ×1,25 par exemplaire ; +500 stockage de Lueur, 1 niche Clairière. Le design disait 500 Lueur, impossible à payer avec un stockage de 200. Elle ouvre la **Veille des anciens** (rituel de l'Esprit, 400 Lueur) : les chênes vieillissent deux fois plus vite pendant un an.
- **Mémoire** (onglet ouvert par la Mémoire des cernes), rituels payés en Cernes, ×1,25 à chaque usage sans retour à la base avant le Feu. **Saison rêvée** : 25 Cernes, 100 jours passent d'un coup (comme hors ligne). **Long été** : 15 Cernes, le prochain été dure 20 jours de plus (quand l'automne devrait commencer, le calendrier recule de 20 jours).
- **Pyrophytie** : 150 000 Spores et **1 000 Cernes** (au lieu de 500), soit tout le stockage de Cernes. La Clairière sacrée lève le plafond de Lueur qui bloquait les vénérables vers 7 ; avec 13 à 20 vénérables, les Cernes arrivent bien plus vite.
- **Échanges** (onglet ouvert par la Migration). Les migrateurs passent les 10 premiers jours du printemps et de l'automne ; tant qu'ils sont là, on paie chaque voisin autant de fois qu'on veut. **Rivière** : 50 Bois mort → 100 Azote (voir Azote). **Marais** : 100 Insectes → 1 Limon, +10 % de stockage d'Eau et d'Humus chacun, 5 au plus. **Montagne** : 500 Graines → 50 Minéraux (nouvelle ressource, stockage 1 000). **Village** : 100 Baies → 1 nichoir, une niche Cavité. Confiance : 30 au départ sur 100, +5 par échange ; à partir de 50, le voisin donne 25 % de plus. **Corridor écologique** : 2 000 Graines et 500 Humus, un voisin reste ouvert toute l'année. Le village perd 5 de confiance chaque année ; sous 20, il coupe un arbre adulte à la lisière chaque saison (jamais un arbre-mère ni un vénérable).
- **Territoire** (onglet ouvert par l'Essaimage, 80 000 Spores, après Migration et Mémoire des cernes). Trois terres à coloniser : Rivière, Marais, Montagne. La première coûte 500 Minéraux et 10 000 Graines, chaque terre colonisée rend la suivante ×1,25 plus chère. Chacune ajoute 25 de surface (la canopée se rouvre) et 3 niches pour son espèce. Une espèce par terre en v0.5 (le design en prévoit 3 ou 4, pour la v1.0) : **Castor** (Berge ; mange 0,5 Bois mort par jour ; +0,05 Eau/s, +50 stockage d'Eau), **Héron cendré** (Roselière ; 0,5 Insecte par jour ; un peu de Chants), **Chamois** (Éboulis ; 0,3 Sève par jour ; un peu d'Humus). Ils comptent dans l'Équilibre et dans les Graines dormantes.
- **Épreuves** (avantage **Feux contrôlés**, 10 Graines dormantes). Une Épreuve se lance à la place d'un Incendie ordinaire (les gains du Feu sont les mêmes) ; la forêt suivante pousse sous sa contrainte jusqu'au Feu suivant. Elle est réussie en atteignant l'Ère V : récompense permanente et 3 Graines dormantes, une seule fois par Épreuve. Contraintes et récompenses du tableau des Épreuves ; Monoculture : une fois une essence plantée (bouleau, pin, chêne, hêtre), les autres ne peuvent plus l'être.
- **Vieillissement des arbres** : chaque arbre tire sa durée de vie en devenant adulte, la moyenne de son essence ±20 % ; il vieillit à son terme (la Veille des anciens l'avance). Chêne : 40 ans en moyenne (entre 32 et 48), au lieu de 50 au hasard. Le hasard complet faisait varier l'Ère VI de 15 à 22 h selon la graine ; elle va maintenant de 19 à 23 h 30.
- **Nichoirs** : 10 au plus (comme le limon), sinon les Baies en trop finissaient en centaines de Cavités.
- **Esprit précoce** (10 Graines dormantes) : la Bioluminescence est acquise d'office en atteignant l'Ère III (lucioles et onglet Esprit en avance).

**Règles précisées en v0.4 (Ères V–VI et l'Incendie)**

- **Chêne** : 1 500 Graines et 400 Humus, adulte en 3 ans, couronne 4, +1 Sève/s ; vieux entre 32 et 48 ans (40 en moyenne depuis la v0.5, voir plus bas), puis 2 Cavités. **Hêtre** : couronne 5, +2 % de Spores pour toute la forêt par hêtre.
- **Arbre-mère** et **Chêne vénérable** remplacent chacun un vieux chêne. Arbre-mère : 200 Spores (×1,25 par exemplaire), +2 % pour chaque arbre, stocke 1 000 Spores. Vénérable : 50 Lueur (×1,25), 1 Cerne par an, 3 Cavités.
- **Clairières** : chaque arbre qui tombe ou brûle en ouvre une ; elles se referment de 1 % par jour, moins quand des chevreuils les broutent. Elles logent les chevreuils.
- **Territoire** : une niche de loup pour 20 arbres adultes. Les loups chassent chevreuils et lapins, comptent quatre fois dans l'Équilibre et protègent les semis (5 % par loup).
- **Chouette hulotte** (Cavité) : lapins, sinon insectes ; Chants et un peu de Lueur. **Luciole** (Litière humide, une par Mare) : Lueur l'été seulement.
- **Geais** : ils plantent aussi des chênes (0,0002 par jour), dès que les chênes sont débloqués ; **Glands lourds** double les semis plantés par les animaux. Ces semis ne prennent que sur le sol découvert : leur nombre est multiplié par la part de la surface hors des couronnes.
- **Coûts** : Arbres-mères 15 000 Spores, Cascade trophique 25 000, Bioluminescence 30 000, Mémoire des cernes 125 000 (au lieu de 60 000), Pyrophytie 150 000 Spores et 500 Cernes (1 000 depuis la v0.5). Arbres-mères et Mémoire doublent chacun le stockage de Spores.
- **Incendie** : possible dès l'Ère IV. Cendre = plancher((biomasse − 1 000) / 100), doublée avec la Pyrophytie ; chaque point donne +1 % à toute la production. Graines dormantes = espèces vivantes − 10. Tout le reste repart de zéro, calendrier compris.
- **Banque de graines** (9 avantages) : Sol fertile 1 (3 depuis la v1.0), Racines profondes 3 (×5 niveaux), Graines ailées 3, Banque du sol 3, Mémoire du lichen 5, Pins pyrophytes 5, Chant ancestral 5, Esprit précoce 10 et Feux contrôlés 10 (v0.5). Sol fertile et Mémoire du lichen s'appliquent dès l'achat, puis au début de chaque forêt.
- Esprit, Ambre, Clairière sacrée, Mémoire, Échanges, Territoire, Épreuves, Esprit précoce et Feux contrôlés : voir « Règles précisées en v0.5 ».

**Règles précisées en v0.3 (la forêt, Ère IV)**

- **Stades.** Un semis passé la moitié de sa croissance est _jeune_ et produit déjà 50 %. Les arbres (Bouleau, Pin) vieillissent au hasard : en moyenne 15 ans pour le bouleau (30 pour le pin) avant d'être vieux, puis 5 ans (10) avant de tomber. Un vieil arbre ajoute du Bois mort et une Cavité ; en tombant, il laisse 15 à 20 Bois mort.
- **Canopée.** Couronnes : Bouleau 1, Pin 1,5, sur une surface de 100. Plantes de soleil (Herbes, Trèfle, Fleurs) × (1 − canopée), plantes d'ombre (Mousse, Champignons) × (0,3 + canopée).
- **Mycorhizes.** Bouleau et Pin vivent avec des champignons : +0,01 Spore/s et +40 / +60 de stockage de Spores chacun. Les arbres et le Noisetier offrent aussi une niche de Sol.
- **Météo du jour.** Tirée au hasard (graine de la partie), un jour à l'avance. Durées : 2 à 10 jours, sauf Canicule 3 à 8, Gel tardif 1 à 3, Orage et Tempête 1 à 2. Le journal n'annonce que les menaces : Canicule, Gel tardif, Orage, Tempête.
- **Années de glandée.** Tous les 2 à 5 ans, tirées au hasard ; Graines × 3 toute l'année.
- **Sécheresse.** En été, Eau sous 20 % du stockage : plantes assoiffées à moitié, et 0,3 % des semis sèchent chaque jour. Comme la foudre, elle n'anéantit jamais une sorte : une sorte qui n'a encore aucun adulte garde toujours son dernier semis.
- **Tempêtes.** Chaque jour de tempête, 20 % des vieux arbres et 0,2 % des adultes tombent.
- **Scolytes.** Au moins 5 pins, 40 % des arbres ou plus, et sécheresse ou canicule : alerte au premier jour, épidémie au troisième, fin après 5 jours calmes. Chaque pin meurt avec 3 % de chance par jour d'épidémie, moins 5 % par pic épeiche et 50 % avec l'Écorce épaisse (90 % de protection au plus).
- **Foudre.** Les jours d'orage, 15 % de chance de frapper (−3 % par Mare, 80 % au plus) : 1 à 3 plantations vivantes d'une même sorte brûlent ; depuis la v1.0, au moins une de cette sorte reste debout.
- **Semis gratuits.** Chaque écureuil et chaque geai plante en moyenne 0,0005 Noisetier par jour (des réserves oubliées).
- **Champignons, Souche creuse, Tas de bois mort** coûtent 15, 20 et 25 Bois mort.
- **Le Bois mort** se décompose de 1 % par jour.
- **Adaptations** (Lignification) : Racines pivotantes, Feuilles cireuses, Bourgeons dormants, Floraison tardive (250 Nectar), Écorce épaisse, Mycorhizes profondes (après Mycorhizes), Chant territorial (100 Chants, car le stockage de Chants est de 100). Les Glands lourds attendent les chênes (Ère V).
- **Hors ligne** : simulé par pas de 5 jours de jeu.

**Règles précisées en v0.2 (faune et Ères II–III)**

- **Arrivées et croissance.** Une espèce débloquée vient dans les niches qu'on lui donne : chaque jour, de nouveaux individus remplissent 2 % de la place libre (1 à 3 % selon l'espèce), puis la population nourrie grandit vers ses niches (croissance logistique). Elle ne dépasse jamais ses niches.
- **Faim.** Une espèce qui manque de nourriture perd jusqu'à 2 % par jour, en proportion de ce qui manque. Mésange et Renard ont une nourriture de secours (Baies) qui couvre ce que la première ne couvre pas.
- **Niches reprises.** Les individus en trop partent à 3 % de l'excédent par jour : il faut environ une saison pour qu'une niche change vraiment d'espèce.
- **Prédation.** Chaque Renard mange 0,05 Lapin par jour, sans jamais prendre plus de 10 % des lapins par jour.
- **Hibernation.** Abeilles, papillons et hérissons dorment l'hiver : ils ne mangent pas, ne produisent pas et ne se reproduisent pas.
- **Appels.** 25 Chants font venir jusqu'à 5 individus d'un coup dans des niches libres déjà attribuées.
- **Pollinisation.** Chaque abeille nourrie ajoute +5 % aux Graines produites par les plantes, chaque papillon et chaque fourmi +2 %.
- **Équilibre.** Il compte à partir de la Chaîne alimentaire. Poids des plantes (biomasse par plante adulte) : Mousse 0,05, Lichen 0,02, Herbes et Trèfle 0,1, Fleurs 0,2, Ronces 1, Noisetier 3. Un animal compte dès qu'il y a au moins un individu ; le papillon compte double.
- **Surpâturage.** Quand les brouteurs (lapins) occupent plus de 75 % des niches d'Herbe, les semis poussent jusqu'à 2 fois moins vite ; chaque Ronce en protège 5 %.
- **Ravageurs.** Au-delà de la moitié du stockage d'Insectes, la Sève baisse, jusqu'à −20 % quand le stockage est plein. Mésanges et hérissons les tiennent en respect.
- **Saisons.** Litière ×0,5 / 0,5 / 3 / 0,5, Nectar ×1,5 / 1 / 0,25 / 0, Graines ×1 / 1 / 2 / 0, Baies ×0 / 1 / 2 / 0 (printemps, été, automne, hiver).
- **Stockage de départ** : Humus 150 (au lieu de 50), Litière, Graines, Baies, Insectes et Chants 100, Nectar 50.

**Règles précisées en v0.1**

- **Murmurer** donne +1 Sève par clic. C'est la seule source de Sève avant la première plante, donc ce qui lance la partie ; il devient vite négligeable. Piste à creuser : une capacité de l'Esprit pourrait le rendre utile plus tard.
- **Ordre d'apparition** : Herbes folles dès le départ, Mousse après 1 Herbes folles, Lichen après 2, Trèfle avec la Symbiose. Une ressource apparaît dès qu'elle existe ou qu'une plantation la produit.
- **Stockage de départ** : Eau 100, Sève 50, Humus 50, Spores 100. Chaque plantation adulte ajoute +5 de stockage de Sève.
- **Eau** : les plantes qui boivent (semis compris) ne produisent qu'au prorata de l'eau disponible quand le stock est vide. Le Lichen ne boit pas et travaille même l'hiver.
- **Saisons** : seule la Sève suit les multiplicateurs de saison en v0.1 ; les semis ne grandissent pas l'hiver.

## Le réseau mycélien : recherche et adaptations

La recherche se paie en Spores : 19 Découvertes ouvrent les ères, les espèces et les systèmes. Les Adaptations, équivalent de l'atelier, améliorent les chiffres contre des ressources variées.

Les premières Spores viennent du Lichen, qui est l'association d'un champignon et d'une algue. La recherche existe donc dès l'Ère I, lentement, puis s'accélère avec les champignons de l'Ère IV.

**Découvertes**

| Découverte         | Ère | Coût (Spores)          | Prérequis                     | Débloque                                                                     |
| ------------------ | --- | ---------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Symbiose           | I   | 10                     | —                             | Trèfle, Ver de terre, onglet Faune, Azote                                    |
| Enracinement       | I   | 25                     | Symbiose                      | Plafond de Sève × 2                                                          |
| Floraison          | I   | 60                     | Enracinement                  | **Ère II** : Fleurs sauvages, Nectar, Graines (+25 d'un coup), Fourmi        |
| Pollinisation      | II  | 150                    | Floraison                     | Abeille sauvage, Papillon                                                    |
| Dispersion         | II  | 250                    | Pollinisation                 | Mare forestière, stockage de Graines et de Spores × 2                        |
| Fructification     | II  | 400                    | Dispersion                    | **Ère III** : Ronces, Noisetier, Baies                                       |
| Chaîne alimentaire | III | 700                    | Fructification                | Mésange, Hérisson, Lapin, Équilibre (compte à partir d'ici), Appels          |
| Prédation          | III | 1 200                  | Chaîne alimentaire            | Talus, Renard                                                                |
| Lignification      | III | 2 000                  | Fructification                | **Ère IV** : Bouleau, Pin, onglet Adaptations                                |
| Décomposition      | IV  | 3 500                  | Lignification                 | Champignons, Bois mort, Pic épeiche                                          |
| Mycorhizes         | IV  | 6 000                  | Décomposition                 | Les arbres partagent leur Sève ; Spores × 2 ; semis d'arbres : −25 % d'Azote |
| Migration          | IV  | 5 000                  | Lignification                 | Onglet Échanges, Geai, Écureuil                                              |
| Canopée            | IV  | 9 000                  | Lignification                 | **Ère V** : Chêne, Hêtre, Chevreuil                                          |
| Arbres-mères       | V   | 15 000                 | Mycorhizes, Canopée           | Arbre-mère                                                                   |
| Cascade trophique  | V   | 25 000                 | Prédation, Canopée            | Chouette hulotte, Loup                                                       |
| Bioluminescence    | V   | 30 000                 | Mycorhizes                    | Luciole, Lueur, onglet Esprit                                                |
| Mémoire des cernes | V   | 125 000                | Arbres-mères                  | **Ère VI** : Cernes, Ambre, onglet Mémoire                                   |
| Essaimage          | VI  | 80 000                 | Migration, Mémoire des cernes | Onglet Territoire (biomes voisins)                                           |
| Pyrophytie         | VI  | 150 000 + 1 000 Cernes | Mémoire des cernes            | L'Incendie volontaire (prestige)                                             |

**Exemples d'Adaptations**

| Adaptation           | Coût                    | Effet                                    |
| -------------------- | ----------------------- | ---------------------------------------- |
| Racines pivotantes   | 300 Humus, 200 Sève     | +25 % de plafond d'Eau                   |
| Feuilles cireuses    | 100 Résine, 500 Graines | −30 % d'Eau bue en été                   |
| Bourgeons dormants   | 400 Graines, 50 Spores  | Production d'hiver × 2                   |
| Floraison tardive    | 300 Nectar              | Immunité au gel tardif                   |
| Écorce épaisse       | 200 Résine              | −50 % de dégâts des scolytes             |
| Glands lourds        | 2 000 Graines           | Les geais plantent deux fois plus        |
| Mycorhizes profondes | 1 000 Spores, 500 Humus | +1 % de Sève par arbre relié             |
| Chant territorial    | 500 Chants              | +25 % de Chants, Appels 20 % moins chers |

## Cycles : saisons, météo, années

Un jour dure 2 secondes, une saison 100 jours et une année 4 saisons, soit environ 13 minutes. Chaque saison change la production, et l'hiver met la forêt en dormance.

| Saison    | Sève   | Pluie       | Litière | Nectar | Particularités                                                                    |
| --------- | ------ | ----------- | ------- | ------ | --------------------------------------------------------------------------------- |
| Printemps | × 1,25 | × 1,25      | × 0,5   | × 1,5  | Naissances animales, floraison, arrivée des migrateurs                            |
| Été       | × 1,5  | × 0,6       | × 0,5   | × 1    | Croissance des arbres × 1,5, risque de sécheresse, lucioles                       |
| Automne   | × 0,75 | × 1,25      | × 3     | × 0,25 | Baies et Graines × 2, tempêtes, départ des migrateurs                             |
| Hiver     | × 0,1  | × 1 (neige) | × 0,5   | 0      | Croissance stoppée, hérissons en hibernation, les animaux vivent sur les réserves |

**Météo du jour.** Chaque jour tire une météo qui dure de 1 à 10 jours :

- **Pluie** : Eau × 2.
- **Brouillard** : Spores × 1,5.
- **Canicule** (été) : Sève × 1,2, Eau bue × 2.
- **Gel tardif** (printemps) : Nectar à 0 pendant l'épisode.
- **Orage** : Eau × 2 et risque de foudre (voir Menaces), parfois un orage fertile (voir Azote).
- **Tempête** (automne) : des vieux arbres tombent, ce qui donne Bois mort et clairières.

**Années de glandée.** Comme les vrais chênes, la forêt produit en masse tous les 2 à 5 ans, de façon synchronisée. Cette année-là, les Graines sont multipliées par 3. L'année suivante, les rongeurs explosent et les prédateurs aussi. C'est l'équivalent des cycles planétaires de Kittens Game.

**Événements à cliquer.** Des événements rares apparaissent dans le journal pendant 30 secondes (15 jours de jeu) : une graine portée par le vent (+50 % du stockage de Graines), un champignon rare (+10 % du stockage de Spores), un cerf blanc qui passe (+20 % du stockage de Lueur ; il se montre aussi dans la bande illustrée). Chaque jour de jeu, une chance sur 300 qu'il en apparaisse un (environ un toutes les 10 minutes), jamais deux à la fois, et seulement pour une ressource déjà découverte dont le stockage a de la place : un événement qui ne rapporterait rien ne vient pas. Le gain ne dépasse jamais ce que le stockage peut encore contenir (il peut se remplir pendant les 30 secondes). Leur tirage a sa propre suite de hasard : qu'il y en ait ou non ne change aucun autre tirage de la partie. L'orage fertile, qui ne vient que les jours d'orage, est décrit avec l'Azote. Ils récompensent le joueur attentif sans pénaliser celui qui laisse tourner le jeu : le joueur de référence du simulateur n'en attrape aucun, et celui qui les attrape tous ne doit pas atteindre Pyrophytie plus de 10 % plus tôt. Mesure du 12 décembre (`npm run sim:windfalls`, graines 1 à 16, première partie jusqu'à 54 h, le joueur simulé achetant d'abord de quoi donner de l'Eau quand ses plantes en manquent) : environ 215 événements attrapés, chaque graine atteint Pyrophytie avec les deux joueurs, 7,6 % plus tôt en moyenne pour le joueur attentif (médiane 5,4 %, de 7 % plus tard à 26 % plus tôt ; 39,5 h contre 36,3 h en moyenne), et l'Ère V 10,3 % plus tôt (médiane 8,9 %). La mesure précédente ne donnait que 1,3 % : sur plusieurs graines, le joueur attentif simulé restait des heures à court d'Eau, ce qui effaçait le gain.

## Ères de succession écologique

La partie suit la succession écologique réelle : six ères, chacune ouverte par une Découverte. La première partie complète vise environ 40 heures ; les suivantes vont beaucoup plus vite grâce à la Cendre.

| Ère                  | Temps visé   | Nouveautés                                        | S'ouvre avec                                     |
| -------------------- | ------------ | ------------------------------------------------- | ------------------------------------------------ |
| I — Friche           | 0 – 15 min   | Lichen, mousse, herbes · Eau, Sève, Humus         | Début de partie · onglets Forêt, Mycélium, Faune |
| II — Prairie fleurie | 15 min – 1 h | Fleurs, abeilles, papillons · Nectar, Graines     | Floraison · Appels en Chants                     |
| III — Lande          | 1 – 3 h      | Ronces, noisetiers, mésanges, renards · Baies     | Fructification · chaîne alimentaire et Équilibre |
| IV — Forêt pionnière | 3 – 8 h      | Bouleaux, pins, champignons · Bois mort, Résine   | Lignification · onglets Adaptations, Échanges    |
| V — Forêt mature     | 8 – 20 h     | Chênes, hêtres, arbres-mères, loups · Lueur       | Canopée · onglet Esprit                          |
| VI — Forêt ancienne  | 20 – 40 h    | Vénérables · Cernes, Ambre                        | Mémoire des cernes · onglets Mémoire, Territoire |
| Incendie (prestige)  | —            | Biomasse → Cendre · diversité → Graines dormantes | La cendre nourrit la friche suivante             |

Chaque ère ajoute des espèces, des ressources et au moins un onglet. Les trois couches tardives jouent le rôle de la religion, du temps et de l'espace de Kittens Game :

| Couche     | Ressource         | Rôle                                    | Exemples                                                                                         |
| ---------- | ----------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Esprit     | Lueur             | Rituels à effet temporaire ou permanent | Appel de la pluie : 10 jours de pluie. Bénédiction des semis : croissance × 2 pendant une saison |
| Mémoire    | Cernes            | Agir sur le temps                       | Saison rêvée : simule une saison d'avance. Long été : prolonge l'été de 20 jours                 |
| Territoire | Minéraux, Graines | Coloniser les biomes voisins            | Rivière, Marais, Montagne : chacun ajoute de la surface et 3 à 4 espèces propres                 |

## Menaces et voisins

Les menaces naissent de déséquilibres que le joueur peut prévenir. Les voisins se rencontrent par les migrateurs, qui ouvrent les échanges deux fois par an.

**Menaces**

| Menace      | Déclencheur                                                  | Effet                                                            | Parade                                                       | Revers utile                                                       |
| ----------- | ------------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ |
| Sécheresse  | Été et Eau sous 20 % du plafond                              | Production divisée par 2, semis qui meurent                      | Mousse, Mare, Feuilles cireuses                              | —                                                                  |
| Tempête     | Automne, aléatoire                                           | Des vieux arbres tombent                                         | Diversité des âges                                           | Bois mort et clairières                                            |
| Scolytes    | Pins au-dessus de 40 % des arbres, aggravé par la sécheresse | Épidémie : des pins meurent chaque jour                          | Pic épeiche, Mésange, Écorce épaisse                         | Bois mort                                                          |
| Surpâturage | Herbivores au-delà de leurs niches                           | Semis mangés, Équilibre en baisse                                | Renard, Loup, Ronces                                         | —                                                                  |
| Gel tardif  | Printemps, aléatoire                                         | Pas de Nectar pendant l'épisode                                  | Floraison tardive                                            | —                                                                  |
| Foudre      | Orage                                                        | Petit feu : quelques plantations brûlent, jamais toute une sorte | Mares, zones humides                                         | Un peu de Cendre pour la partie en cours ; l'orage fertile (Azote) |
| Sol saturé  | Azote au-dessus de 90 % du stockage                          | Lichens et mousses produisent moitié moins                       | Planter (les semis consomment l'Azote), la pluie qui lessive | —                                                                  |

La règle de design : une menace s'annonce toujours dans le journal un peu avant de frapper, pour laisser le temps de réagir.

**Voisins et échanges.** À partir de l'Ère IV, les migrateurs passent au printemps et à l'automne. Pendant 10 jours, le joueur peut échanger avec quatre voisins. Chaque échange fait monter la Confiance du voisin, qui améliore les taux et débloque des offres rares. Un Corridor écologique, équivalent des ambassades, garde un voisin accessible toute l'année.

| Voisin      | Espèces messagères      | Demande          | Donne                                                   |
| ----------- | ----------------------- | ---------------- | ------------------------------------------------------- |
| La Rivière  | Saumons, castors        | Bois mort        | Azote : les saumons apportent celui de la mer           |
| Le Marais   | Grenouilles, hérons     | Insectes         | Limon : plafonds d'Eau et d'Humus                       |
| La Montagne | Aigles, chamois         | Graines          | Minéraux : nécessaires aux structures anciennes         |
| Le Village  | Herboriste, charbonnier | Baies, Bois mort | Nichoirs (niches en plus), protection contre les coupes |

Le Village a une particularité : si sa Confiance tombe trop bas, il coupe des arbres à la lisière. C'est la seule menace qui vient d'un voisin.

## Prestige : l'Incendie

L'Incendie remet la forêt à zéro. Il convertit la biomasse en Cendre, qui donne +1 % de production par point et fait vieillir les chênes 0,2 % plus vite par point (la cendre enrichit le sol), et la biodiversité en Graines dormantes, qui achètent des avantages permanents.

**Quand.** Le feu volontaire est possible dès l'Ère IV, mais il ne devient rentable qu'en Ère VI. La Découverte Pyrophytie montre le gain avant de confirmer. La première fois, une courte séquence de texte raconte le feu, puis les premières pousses dans la cendre.

**Ce qui reste.** La Cendre, les Graines dormantes, les avantages achetés et le Carnet naturaliste (la collection des espèces déjà vues). Tout le reste disparaît.

La Cendre dépend de la biomasse B au moment du feu. Chaque plantation pèse un poids fixe : 0,1 pour une herbe, 10 pour un bouleau, 50 pour un chêne, 200 pour un vénérable.

```
Cendre = floor((B − 1 000) / 100)
```

Les Graines dormantes dépendent du nombre E d'espèces vivantes au moment du feu, plantes et animaux, plus les récompenses d'Épreuves R. Ce calcul pousse à brûler une forêt diverse plutôt qu'une forêt seulement grosse.

```
Graines dormantes = max(0, E − 10) + R
```

Par exemple, un premier feu en Ère VI avec B = 3 500 et 22 espèces donne 25 Cendre, 50 avec la Pyrophytie (+50 % de production), et 12 Graines dormantes.

**Banque de graines : avantages permanents**

| Avantage          | Coût (Graines dormantes) | Effet                                                                                                             |
| ----------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Sol fertile       | 3                        | 50 Humus et 5 Lichens au départ ; les chênes vieillissent au moins comme avec 250 Cendre                          |
| Racines profondes | 3, cumulable             | +10 % à tous les plafonds                                                                                         |
| Graines ailées    | 3                        | Les bouleaux deviennent adultes deux fois plus vite                                                               |
| Banque du sol     | 3                        | 10 % des Graines gardées, dans la limite du stockage ; 5 semis de chêne germent dès la Canopée (sauf Monoculture) |
| Mémoire du lichen | 5                        | Les 3 premières Découvertes sont acquises d'office                                                                |
| Pins pyrophytes   | 5                        | Après le feu, 20 % des pins repoussent (sauf Monoculture)                                                         |
| Chant ancestral   | 5                        | +25 % de Chants                                                                                                   |
| Esprit précoce    | 10                       | Onglet Esprit dès l'Ère III                                                                                       |
| Feux contrôlés    | 10                       | Débloque les Épreuves                                                                                             |

**Épreuves.** Ce sont des parties avec une contrainte, l'équivalent des défis de Kittens Game. On en réussit une en atteignant l'Ère V. Chacune donne une récompense permanente et 3 Graines dormantes.

| Épreuve              | Contrainte                                                               | Récompense permanente            |
| -------------------- | ------------------------------------------------------------------------ | -------------------------------- |
| Sécheresse éternelle | Eau × 0,5 (pluie, mousse, mares)                                         | +50 % d'Eau pour la Mousse       |
| Printemps silencieux | Aucun pollinisateur                                                      | +10 % de Graines pour les fleurs |
| Sol pauvre           | Humus et Azote × 0,5                                                     | +25 % pour les vers de terre     |
| Monoculture          | Une seule essence d'arbre                                                | Épidémies 50 % moins fortes      |
| Sans prédateurs      | Ni Renard ni Loup ; les lapins prennent toutes les niches d'Herbe libres | Surpâturage 25 % moins fort      |

Une couche de prestige au-dessus de l'Incendie, par exemple une Ère glaciaire qui remettrait la Cendre à zéro, reste à décider pour plus tard.

## Équilibrage et formules

Le jeu tourne à 5 ticks par seconde. Toute production est calculée par seconde, puis multipliée par la saison, la météo, l'Équilibre et la Cendre.

**Production** d'une ressource r, où n est le nombre de plantations adultes de chaque type, p leur production de base et A la somme des bonus additifs (adaptations, découvertes) :

```
P_r = (Σ_s n_s × p_{s,r}) × (1 + A_r) × M_saison × M_météo × M_équilibre × (1 + 0,01 × Cendre)
```

**Coût** du n-ième exemplaire : facteur f = 1,15 pour les plantations, 1,12 pour les stockages, 1,25 pour les structures anciennes.

```
Coût_n = Coût_0 × f^n
```

**Équilibre.** p_i est la part de l'espèce i. Les plantes comptent par biomasse, les animaux par population, et chaque groupe pèse pour moitié. D est le nombre effectif d'espèces (indice de Shannon, sous sa forme de Hill).

```
D = exp(−Σ_i p_i × ln p_i)        M_équilibre = 1 + 0,04 × (D − 1)
```

**Canopée** c, avec S la surface du terrain (100 au départ, agrandie par le Territoire) :

```
c = min(0,95 ; Σ couronnes / S)
```

**Population.** Chaque jour, une espèce de population N grandit vers K, le nombre de niches qui lui sont attribuées, à un taux g propre à l'espèce (par exemple 0,05 pour le lapin et 0,01 pour le loup). Si la nourriture manque, elle perd 2 % par jour.

```
N ← N + g × N × (1 − N / K)
```

**Progression hors ligne.** Au retour du joueur, le jeu simule le temps écoulé par pas d'un jour (2 secondes), jusqu'à 48 heures. Le résumé s'affiche dans le journal.

**Règles de rythme**

- Premier achat en moins de 10 secondes.
- Un nouveau déblocage toutes les 2 à 5 minutes pendant la première heure, puis toutes les 15 à 30 minutes.
- Jamais plus de 10 minutes sans décision à prendre pendant les 3 premières heures.
- Les durées visées par ère figurent dans le tableau des ères.

**Outillage.** Tous les chiffres vivent dans des fichiers de données, jamais dans le code. Un simulateur sans interface joue une stratégie simple (acheter ce qui est utile et le moins cher) et mesure le temps pour atteindre chaque ère. Il tourne à chaque modification pour repérer les ruptures de rythme.

**Parties enchaînées** (`npm run sim:runs`, en CI sans bloquer). Le joueur simulé joue plusieurs parties de suite : il brûle, dépense ses Graines dormantes dans l'ordre de `PERK_ORDER`, puis recommence. Trois règles pour décider du Feu : `pyrophytia` (dès la Pyrophytie), `rate` (la règle de référence : après la Pyrophytie, il brûle quand la Cendre que donnerait le Feu, rapportée à la durée de la partie, n'a pas progressé depuis 1 h de jeu) et `early` (la même règle, permise dès l'Ère IV). Une partie qui n'a pas brûlé à 48 h brûle d'office. Pour chaque partie : durée jusqu'au Feu, date de chaque ère et de la Pyrophytie, Cendre gagnée et cumulée, Graines dormantes, avantages achetés, espèces, biomasse, plus longue attente. Commande de référence : `npm run sim:runs -- --seeds=1,2,3,4,5,6,7,8 --runs=5 --rules=rate,early` (environ 45 min en CI, 22 min pour 4 graines) ; `--check=fichier.json` revérifie des résultats enregistrés sans rejouer.

_Mesure du 5 décembre 2026 (v0.5, graines 1 à 4), heure du Feu de chaque partie avec la règle `rate`_ : 1re 41 h 14 – 46 h 44, 2e 22 h 24 – 32 h 17, 3e 20 h 29 – 22 h 51, 4e 15 h 54 – 18 h 25, 5e 15 h 44 – 18 h 41 ; 120 à 135 h pour cinq parties, 432 à 476 Cendre au bout. Les neuf avantages sont achetés au 3e Feu, puis les Graines dormantes s'accumulent sans usage (environ 50 à la 5e partie). Cendre par heure de jeu sur les cinq parties : `rate` 3,5, `pyrophytia` 3,1 (des parties un peu plus courtes), `early` 0,6 (il brûle en Ère V pour 1 à 9 Cendre et ne s'accélère presque pas) : un Feu avant l'Ère VI ne paie pas, comme prévu.

**Objectifs des parties suivantes** (`sim/targets.ts`, règle `rate`). Les objectifs portent sur la **moyenne des graines 1 à 8** : une même partie varie de plusieurs heures d'une graine à l'autre, et pour moitié par pur hasard (voir la mesure du 6 décembre plus bas). Chaque graine n'a qu'un garde-fou contre une vraie casse : sa partie doit brûler, dans la fourchette élargie de 25 % de chaque côté.

| Mesure                       | Objectif                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------ |
| Feu de la 2e partie          | 16 à 28 h en moyenne (garde-fou par graine : 12 à 35 h)                        |
| Feu de la 3e partie          | 15 à 25 h en moyenne (11 h 15 à 31 h 15)                                       |
| Feu de la 4e partie          | 12 à 17 h en moyenne (9 h à 21 h 15)                                           |
| Feu de la 5e partie          | 10 à 13 h en moyenne (7 h 30 à 16 h 15)                                        |
| Chaque partie raccourcit     | jusqu'à la 5e, chaque partie dure en moyenne moins que la précédente           |
| Pas d'emballement            | dès la 3e partie, chaque partie dure en moyenne au moins 60 % de la précédente |
| Le Feu précoce reste perdant | la règle `early` donne moins de Cendre par heure que `rate`, graine par graine |

_Mesure du 6 décembre 2026 (v1.0 en cours, la Cendre nourrit le sol, graines 1 à 4, huit parties)._ Heure du Feu, règle `rate` : 1re 41 h 14 – 46 h 44, 2e 20 h 23 – 31 h 09, 3e 15 h 58 – 24 h 13, 4e 13 h 52 – 15 h 51, 5e 10 h 59 – 12 h 28, 6e 9 h 00 – 11 h 10, 7e 8 h 21 – 9 h 22, 8e 8 h 06 – 8 h 54 : les parties se stabilisent vers 8 à 9 h à partir de la 7e. 818 à 920 Cendre au bout de huit parties, et 115 à 117 Graines dormantes sans usage. La règle `early` brûle toutes les 7 à 10 h pour 36 à 48 Cendre en tout : toujours perdante.

_Mesure du 6 décembre 2026 (v1.0, Graines dormantes gardées, graines 1 à 4, huit parties, règle `rate`)._ Heure du Feu, sans le bonus → 0,25 % par graine → 0,5 % par graine : 6e partie 9 h 00 – 11 h 10 → 8,6 – 9,6 h → 8,4 – 9,8 h ; 8e partie 8 h 06 – 8 h 54 → 7,0 – 7,8 h → 6,8 – 7,9 h. Retenu : 0,25 %. Les deux valeurs raccourcissent presque autant la fin de campagne (l'attente des vieux chênes domine), mais 0,5 % fait sortir la graine 2 des cibles aux 4e et 5e parties ; à 0,25 %, seule sa 4e partie passe juste sous la cible (12,8 h pour 13 h). Les autres échecs des deux mesures viennent d'une 2e partie plus longue (jusqu'à 34,5 h) alors que le bonus n'y vaut qu'environ 1 % : la 2e partie varie de plusieurs heures au moindre changement, ses cibles sont fragiles.

_Mesure du 6 décembre 2026 (v1.0, Graines dormantes gardées, graines 1 à 8, huit parties, règle `rate`) : pourquoi la 2e partie est fragile._ Heure du Feu en moyenne (écart type entre graines) : 2e 27,0 h (4,9 h ; 20 h 24 – 34 h 30), 3e 18,1 h (2,0), 4e 14,3 h (1,1), 5e 11,7 h (0,7), 8e 7,5 h (0,4). Rejouée dans la même forêt, avec les mêmes achats, et le générateur décalé de 1 à 3 tirages au départ, la 2e partie atteint la Pyrophytie avec 1 h 45 à 7 h 15 d'écart selon la graine (écart type d'environ 2 h) : le moindre changement rebat la durée de vie de chaque chêne. Ce hasard fait à peu près la moitié de l'écart entre graines ; l'autre moitié vient de la forêt laissée par la 1re partie (la graine 2, avec 108 Cendre, est toujours la plus rapide). La règle `rate` ajoute encore 1 h à 6 h 18 entre la Pyrophytie et le Feu (graine 1 : Pyrophytie à 28 h 12, Feu à 34 h 30). Sur 4 graines, les objectifs graine par graine échouaient donc par hasard (4 échecs ici) ; sur la moyenne de 8 graines, aucun.

_Mesure du 12 décembre 2026 (le joueur simulé achète d'abord de quoi donner de l'Eau quand ses plantes en manquent, graines 1 à 8, cinq parties, règle `rate`)._ Heure du Feu en moyenne (écart type entre graines ; plus courte – plus longue) : 1re 41,1 h (1,2 ; 39,5 – 42,8), 2e 19,1 h (1,8 ; 17,6 – 23,1), 3e 15,9 h (1,2), 4e 13,4 h (1,3), 5e 10,9 h (1,1). Pyrophytie de la 1re partie entre 34,5 et 40,9 h (38,4 h en moyenne). Une bonne part de la fragilité de la 2e partie venait donc du joueur simulé : à court d'Eau, ses plantes produisaient à moitié pendant des heures. Elle passait sous sa cible de 20 à 32 h, et l'écart entre graines tombe de 4,9 à 1,8 h : la cible devient 16 à 28 h.

_Mesure du 12 décembre 2026 (Azote, étape 2 : les semis consomment l'Azote, la pluie le lessive, le joueur simulé répond au manque ; graines 1 à 8, cinq parties, règle `rate`)._ Heure du Feu en moyenne (écart type entre graines) : 1re 41,0 h (2,3), 2e 20,4 h (2,3), 3e 16,4 h (1,5), 4e 12,95 h (0,7), 5e 11,3 h (0,4). Pyrophytie de la 1re partie à 38,4 h en moyenne, comme avant ; Ère V à 7,3 h, Ère VI à 19,6 h (19,3 h avant). Graine par graine, les écarts avec la mesure précédente vont de −5 à +5 h et se compensent : l'Azote ne pèse presque pas sur le rythme. La 4e partie passe 3 minutes sous sa cible de 13 h, dans le bruit (−0,5 h ± 1,9 h par graine). Sur la graine 1, les semis manquent d'Azote 0,8 % du temps, surtout à l'Ère V quand les arbres se plantent en nombre ; avec des besoins doublés, 4,7 % du temps, et triplés, 10,9 %, la croissance moyenne des semis restant à 97 %. Le réglage (étape 5 de l'Azote) dira combien il doit contraindre.

_Mesure du 12 décembre 2026 (Azote, étape 5 : besoins des semis triplés ; stock vide, croissance à 25 % + 75 % × part servie ; graines 1 à 8, cinq parties, règle `rate`)._ Heure du Feu en moyenne (écart type entre graines) : 1re 44,0 h (0,8), 2e 18,8 h (1,2), 3e 15,4 h (0,6), 4e 12,8 h (0,9), 5e 10,9 h (0,9). Pyrophytie de la 1re partie à 41,4 h en moyenne, entre 40,4 et 42,9 h (36,0 à 42,9 h à l'étape 2) ; Ère V à 7,4 h, Ère VI à 20,1 h. Sur les graines 1 à 5, les semis manquent d'Azote 11 à 15 % du temps, surtout pendant les grandes plantations d'arbres (jusqu'à la moitié du temps vers 10 h, puis entre 20 et 30 h), et poussent en moyenne à 93 – 95 % de leur vitesse. L'Azote freine donc surtout les forêts rapides : la Pyrophytie recule de 3 h en moyenne, mais les graines se resserrent (écart type 2,4 → 0,9 h). La graine 5 atteint l'Ère V à 10,0 h sans avoir manqué d'Azote avant : c'est le hasard. Les parties suivantes bougent peu (Pyrophytie à 1 h près) ; la 4e passait 10 minutes sous sa cible de 13 h, comme à l'étape 2 : la cible devient 12 à 17 h. Le sol ne sature jamais chez le joueur simulé, qui remplit son stockage à 20 % en moyenne : la menace ne touche que le joueur qui entasse. Sur la graine 1, avec des besoins doublés (et 50 % de croissance stock vide), les semis manquaient d'Azote 5 % du temps, trop peu pour compter ; quadruplés, 22 % du temps, et près de la moitié entre 5 et 15 h. Événements à cliquer (`npm run sim:windfalls`, graines 1 à 8) : environ 500 attrapés par partie, orages fertiles compris, et la Pyrophytie 6,3 % plus tôt pour le joueur attentif (de 8,4 % plus tard à 14,9 % plus tôt), sous la limite de 10 %. Épreuves jusqu'à l'Ère V (`npm run sim:trials`, graines 1 à 4) : toutes gagnées ; le Sol pauvre, qui divise aussi l'Azote par 2, ralentit autant que les autres (×1,89 au 1er Feu, ×1,82 au 4e ; les autres de ×1,64 à ×2,04).

**Valeur des avantages** (`npm run sim:perks`). Pour chaque graine, la première partie est jouée une fois, jusqu'au moment où la règle `rate` brûlerait ; dans cette même forêt, chaque avantage seul est acheté juste avant le Feu (Banque du sol et Pins pyrophytes agissent au Feu), puis la deuxième partie est jouée jusqu'à la Pyrophytie ; la référence n'a aucun avantage (Racines profondes aux niveaux 1 et 5 ; Feux contrôlés n'agit pas sur une partie). Les heures gagnées sur la partie sans avantage, rapportées aux Graines dormantes dépensées, mesurent ce que vaut chaque avantage. Une partie varie de 2 à 3 h d'un tirage à l'autre, et tous les avantages sont comparés à la même référence : `--shifts=0,1,2,3` rejoue chaque partie, le générateur décalé de 0 à 3 tirages juste après le Feu, et compare les moyennes par graine ; le script donne aussi l'écart d'une partie de référence à sa moyenne. Comptez environ 40 min par décalage sur 4 cœurs : `--forests=dossier` garde les premières parties d'un appel à l'autre (à vider dès que le jeu change), `--merge=a.json,b.json` réunit les appels. La mesure de référence compte 4 décalages.

_Mesure du 5 décembre 2026 (v0.5, graines 1 à 8)._ Sans avantage, la deuxième partie atteint la Pyrophytie entre 29 h 41 et 36 h 01 (Ère V vers 3 h 45, Ère VI vers 17 h 35). Heures gagnées en moyenne (± erreur type), et par Graine dormante :

| Avantage              | Coût | Heures gagnées | Par Graine | Parties plus rapides |
| --------------------- | ---- | -------------- | ---------- | -------------------- |
| Racines profondes ×5  | 15   | 7,0 ± 0,8      | 0,46       | 8 sur 8              |
| Racines profondes (1) | 3    | 2,6 ± 1,7      | 0,87       | 5 sur 8              |
| Banque du sol         | 3    | 2,6 ± 1,3      | 0,88       | 6 sur 8              |
| Chant ancestral       | 5    | 1,5 ± 1,0      | 0,29       | 5 sur 8              |
| Mémoire du lichen     | 5    | 1,3 ± 1,0      | 0,27       | 5 sur 8              |
| Pins pyrophytes       | 5    | 0,7 ± 1,1      | 0,15       | 6 sur 8              |
| Esprit précoce        | 10   | 0,7 ± 1,2      | 0,07       | 5 sur 8              |
| Graines ailées        | 3    | 0,6 ± 1,4      | 0,21       | 5 sur 8              |
| Sol fertile           | 1    | 0,2 ± 1,1      | 0,21       | 4 sur 8              |

Seules les Racines profondes ×5 se distinguent nettement du hasard (la durée de vie des chênes fait varier une partie de ±5 h) : elles avancent l'Ère VI de 6 h, sans doute par les plafonds de Spores et de Cernes. Les avantages de début de partie gagnent au plus 25 minutes sur l'Ère V et presque rien au total, car la fin de partie suit le calendrier (voir le plafond ci-dessous). Esprit précoce est le moins rentable. Rééquilibrage à proposer avec le chantier du plafond.

_Mesure du 6 décembre 2026 (v1.0, la Cendre nourrit le sol, graines 1 à 8, avant le bonus des Graines gardées)._ Sans avantage, la Pyrophytie arrive entre 24 h 35 et 35 h 34. Heures gagnées : Racines profondes ×5 4,8 ± 0,8 (8 parties sur 8 plus rapides, 0,32 h par Graine) ; tous les autres entre −1,1 et +0,7, dans le bruit (Pins pyrophytes 0,7 ± 1,4, Sol fertile 0,3 ± 1,3, Banque du sol 0,1 ± 1,3, Racines profondes niveau 1 −0,1 ± 1,6, Graines ailées −0,3 ± 1,1, Esprit précoce −0,4 ± 1,7, Chant ancestral −0,5 ± 1,3, Mémoire du lichen −1,1 ± 0,9). Les Racines profondes ×5 gagnent moins qu'en v0.5 (7,0 h) : la Cendre raccourcit déjà l'attente des chênes. Les huit autres avantages restent sans effet mesurable sur la deuxième partie.

_Mesure du 8 décembre 2026 (v1.0, Sol fertile et Banque du sol revus, graines 1 à 8)._ Sans avantage, la Pyrophytie arrive entre 24 h 33 et 35 h 47. Heures gagnées sur cette référence : Racines profondes ×5 6,9 ± 1,3, Sol fertile 6,1 ± 0,9, Banque du sol 3,6 ± 1,3, Graines ailées 3,4 ± 1,1, Mémoire du lichen 3,4 ± 0,9, Racines profondes (1) 2,5 ± 1,6, Pins pyrophytes 2,4 ± 1,2, Chant ancestral 2,0 ± 0,9, Esprit précoce 1,8 ± 1,2. **La référence était malchanceuse** : rejouée 3 fois de plus par graine, le générateur décalé de 1 à 3 tirages après le Feu, elle arrive en moyenne à 28 h 10 au lieu de 30 h 22. Une partie seule varie de 2,7 h (écart type) d'un tirage à l'autre, et la référence étant la même pour tous, cet écart s'ajoute à chaque avantage : il faut retirer environ 2,2 h à chaque chiffre ci-dessus (les autres avantages retombent alors dans le bruit, comme le 6 décembre). Contre la moyenne des 4 références, chacun joué 4 fois : Sol fertile 3,7 ± 0,5 h (8 graines sur 8), Banque du sol 0,4 ± 0,6 h. Les mesures « avant / après » d'une seule partie par graine ne se comparent donc pas d'un jour à l'autre ; `sim:perks` gagnerait à rejouer chaque partie plusieurs fois.

_Campagnes du 8 décembre 2026 (v1.0, graines 1 à 8, huit parties)._ Heure du Feu en moyenne (écart type), règle `rate`, avant → après Sol fertile et Banque du sol : 2e 27,0 h (4,9) → 22,5 h (2,2 ; 19 h 18 – 25 h 27), 3e 18,1 → 17,2 h (1,1), 4e 14,3 → 14,1 h, 5e 11,7 → 12,1 h, 6e 9,5 → 9,7 h, 7e 8,6 → 8,5 h, 8e 7,5 → 7,4 h (7 h 12 – 7 h 42). Tous les objectifs passent, moyennes et garde-fous de chaque graine. 808 à 928 Cendre et 113 à 116 Graines dormantes sans usage au bout de huit parties. La règle `early` donne 31 à 49 Cendre en huit parties (0,44 à 0,69 Cendre par heure, contre 5,8 à 7,1 pour `rate`).

_Mesure du 10 décembre 2026 (v1.0, la foudre épargne la dernière plantation d'une sorte, graines 1 à 8, chaque partie jouée 4 fois)._ Sans avantage, la Pyrophytie arrive entre 26 h 30 et 30 h 37 (moyenne des 4 parties de chaque graine ; Ère V vers 3 h 37, Ère VI vers 15 h 50). Une partie de référence s'écarte encore de 2,6 h de la moyenne de sa graine (écart type). Heures gagnées en moyenne (± erreur type), et par Graine dormante :

| Avantage              | Coût | Heures gagnées | Par Graine | Parties plus rapides |
| --------------------- | ---- | -------------- | ---------- | -------------------- |
| Racines profondes ×5  | 15   | 5,2 ± 0,4      | 0,34       | 8 sur 8              |
| Sol fertile           | 3    | 4,7 ± 0,6      | 1,58       | 8 sur 8              |
| Racines profondes (1) | 3    | 1,9 ± 0,6      | 0,64       | 7 sur 8              |
| Graines ailées        | 3    | 1,4 ± 0,3      | 0,46       | 8 sur 8              |
| Banque du sol         | 3    | 1,3 ± 0,3      | 0,43       | 7 sur 8              |
| Mémoire du lichen     | 5    | 1,1 ± 0,5      | 0,22       | 7 sur 8              |
| Chant ancestral       | 5    | 0,7 ± 0,5      | 0,13       | 6 sur 8              |
| Esprit précoce        | 10   | 0,6 ± 0,4      | 0,06       | 6 sur 8              |
| Pins pyrophytes       | 5    | 0,4 ± 0,4      | 0,08       | 6 sur 8              |

Joué 4 fois, chaque avantage gagne quelque chose ; cinq gagnent plus de trois erreurs types. Sol fertile reste de loin le plus rentable (1,6 h par Graine), Esprit précoce et Pins pyrophytes les moins rentables. Les écarts avec le 8 décembre (Sol fertile 3,7 → 4,7 h, Banque du sol 0,4 → 1,3 h) restent dans l'erreur de mesure, et les premières parties ont changé pour 4 graines sur 8 : on ne peut pas les attribuer à la foudre.

_Campagnes du 10 décembre 2026 (v1.0, la foudre épargne la dernière plantation d'une sorte, graines 1 à 8, huit parties)._ Heure du Feu en moyenne (écart type), règle `rate` : 1re 42,2 h (3,7 ; 37 h 18 – 47 h 38, au lieu de 44,1 h), 2e 22,8 h (1,4 ; 20 h 32 – 25 h 02), 3e 17,9 h (1,1), 4e 14,3 h (0,8), 5e 11,8 h (0,7), 6e 9,7 h, 7e 8,4 h, 8e 7,5 h (7 h 12 – 7 h 44). Tous les objectifs passent, moyennes et garde-fous de chaque graine. 808 à 898 Cendre et 113 à 116 Graines dormantes sans usage au bout de huit parties. La règle `early` donne 36 à 49 Cendre en huit parties (0,50 à 0,67 Cendre par heure, contre 5,8 à 7,0 pour `rate`).

**Épreuves** (`npm run sim:trials`). Dans la même forêt sur le point de brûler, la partie suivante est jouée libre puis sous chaque Épreuve, jusqu'à l'Ère V. Deux moments : au 1er Feu (Feux contrôlés offert, le cas le plus dur) et au 4e (le joueur simulé achète Feux contrôlés après son 3e Feu). Le script vérifie que la contrainte tient (aucune espèce interdite, une seule essence en Monoculture) et que l'Épreuve est bien gagnée à l'Ère V.

_Mesure du 5 décembre 2026 (v0.5, graines 1 à 4)._ Les cinq Épreuves sont gagnées partout et leurs contraintes tiennent. Temps jusqu'à l'Ère V, rapporté à la partie libre (3 h – 4 h 50 au 1er Feu, 1 h 25 au 4e) :

| Épreuve              | Ère V, 1er Feu | Ère V, 4e Feu | Pyrophytie, 1er Feu     | Pyrophytie, 4e Feu |
| -------------------- | -------------- | ------------- | ----------------------- | ------------------ |
| Sécheresse éternelle | ×0,95          | ×1,01         | ×0,89                   | ×1,03              |
| Printemps silencieux | ×1,64          | ×1,17         | ×1,06                   | ×1,05              |
| Sol pauvre           | ×1,46          | ×1,12         | 3 sur 4 en 48 h (×1,13) | ×1,11              |
| Monoculture          | ×1,41          | ×1,10         | jamais (48 h)           | jamais (48 h)      |
| Sans prédateurs      | ×0,96          | ×1,00         | ×1,10                   | ×1,03              |

Au 4e Feu, moment où le joueur simulé lance sa première Épreuve, elles coûtent au plus 15 minutes. Sécheresse éternelle et Sans prédateurs ne contraignent rien, même au 1er Feu. **Monoculture** n'atteint jamais la Pyrophytie : la première essence plantée n'est pas le chêne, donc ni vénérable ni Cernes, et la partie ne peut finir que par un Feu pauvre. Au 4e Feu, les Pins pyrophytes imposent même le pin dès la première seconde (les semis comptent comme plantés). Corrigé en v1.0 (« Monoculture sans Pins pyrophytes »).

_Mesure du 6 décembre 2026 (v1.0, graines 1 à 4, jusqu'à la Pyrophytie, plafond 60 h)_, avec les règles v1.0 des Épreuves (Cendre à moitié, Eau × 0,5, lapins sans limite, pas de Pins pyrophytes en Monoculture). Partie libre : 24 h 35 – 35 h 34 au 1er Feu, 8 h 48 – 9 h 47 au 4e. Toutes les Épreuves sont gagnées, leurs contraintes tiennent.

| Épreuve              | Pyrophytie, 1er Feu | Pyrophytie, 4e Feu | Ère V, 1er Feu |
| -------------------- | ------------------- | ------------------ | -------------- |
| Sécheresse éternelle | ×1,20               | ×1,65              | 7 h 03         |
| Printemps silencieux | ×1,41               | ×1,67              | 12 h 23        |
| Sol pauvre           | ×1,50               | ×1,76              | 12 h 54        |
| Monoculture          | jamais (60 h)       | ×1,69              | 6 h 16         |
| Sans prédateurs      | ×1,26               | ×1,69              | 5 h 24         |

Au 4e Feu, une Épreuve demande environ 15 h au lieu de 9 h 30 : les cinq coûtent une trentaine d'heures, pour cinq récompenses et 15 Graines dormantes. L'écart vient surtout de la Cendre à moitié, et les Épreuves coûtent presque toutes pareil ; leurs contraintes se sentent dans la course à l'Ère V (partie libre : 3 h 47 au 1er Feu). Avec toute la Cendre, les nouvelles contraintes retardent l'Ère V (Sécheresse ×1,38, Sans prédateurs ×1,18 au 1er Feu) mais pas la Pyrophytie, réglée par l'attente du premier vieux chêne. En Monoculture au 1er Feu, le joueur simulé attend le chêne 3 h puis prend une autre essence : Épreuve gagnée, partie sans Pyrophytie.

_Mesure du 8 décembre 2026 (v1.0, avec le bonus des Graines gardées, Sol fertile et Banque du sol revus, graines 1 à 4, jusqu'à la Pyrophytie)._ Toutes les Épreuves sont gagnées, leurs contraintes tiennent. Au 1er Feu (seul Feux contrôlés est offert : ni plancher ni glands), partie libre 24 h 33 – 31 h 25 : Sécheresse éternelle ×1,20, Printemps silencieux ×1,24, Sol pauvre ×1,26, Sans prédateurs ×1,19, Monoculture sans Pyrophytie en 60 h. Au 4e Feu, partie libre 9 h 44 – 10 h 16 : Sécheresse éternelle ×1,43, Printemps silencieux ×1,48, Sol pauvre ×1,67, Monoculture ×1,58, Sans prédateurs ×1,50. Sur le code d'avant Sol fertile et Banque du sol (avec le bonus des Graines gardées), le 4e Feu donnait déjà ×1,49 à ×1,75 (partie libre 8 h 47 – 10 h 14) : l'essentiel de la baisse depuis le 6 décembre vient du bonus des Graines gardées, qui accélère plus l'Épreuve, à moitié de Cendre, que la partie libre. Le plancher de Sol fertile n'agit pas au 4e Feu (moitié de la Cendre, environ 190, au-dessus de 125). Une Épreuve dure toujours 13 à 19 h au 4e Feu ; deux passent juste sous la cible ×1,5, à revoir avec le chantier des Épreuves.

_Mesure du 10 décembre 2026 (v1.0, la foudre épargne la dernière plantation d'une sorte, graines 1 à 4, jusqu'à la Pyrophytie)._ Toutes les Épreuves sont gagnées, leurs contraintes tiennent. Au 1er Feu, partie libre 23 h 27 – 31 h 25 : Sécheresse éternelle ×1,22, Printemps silencieux ×1,30, Sol pauvre ×1,37, Sans prédateurs ×1,17, Monoculture toujours sans Pyrophytie en 60 h. Au 4e Feu, partie libre 8 h 46 – 10 h 07 : Sécheresse éternelle ×1,55, Printemps silencieux ×1,63, Sol pauvre ×1,75, Monoculture ×1,67, Sans prédateurs ×1,67 ; une Épreuve y dure 13 h 51 à 19 h 02. Au 4e Feu, les cinq sont maintenant dans la cible (×1,5 à ×2), mais chaque rapport repose sur 4 parties, et une partie varie de plusieurs heures d'un tirage à l'autre : ce n'est pas un réglage, le chantier des Épreuves reste ouvert.

**Le plafond des parties suivantes** (mesure de la v0.5) : dès la 4e partie, les parties ne raccourcissaient plus (15 h 44 – 18 h 41 à la 5e), alors que chaque Feu ajoutait environ 100 Cendre. La chronologie d'une 5e partie l'expliquait : Ère VI à 4 h 30, puis 7 h d'attente du premier vieux chêne, puis 1 000 Cernes en 3 h 30. Corrigé par « la Cendre nourrit le sol » (voir « Règles précisées en v1.0 »). Trois pistes ont été comparées au simulateur : 0,2 % par point de Cendre (retenue : 5e partie entre 10 h 59 et 12 h 28, chaque partie plus courte que la précédente), 0,4 % (trop fort : 5e partie sous 10 h, une partie à 48 % de la précédente), et un avantage à 5 niveaux (+15 % chacun, proche à la 5e partie mais plafonné une fois acheté).

## Interface et ambiance

L'interface garde la sobriété textuelle de Kittens Game : ressources à gauche, onglets au centre, journal à droite. Seule une bande illustrée, en haut, montre la forêt qui pousse.

**Les zones de l'écran**

- **Bandeau** : date (« Printemps, jour 34, an 3 »), météo, Équilibre et canopée en %, liens vers le wiki et les réglages.
- **Bande illustrée** : entre le bandeau et les colonnes, sur toute la largeur (120 px de haut, 80 px sur mobile), un ciel léger au-dessus d'un sol. Chaque plantation adulte y pose sa silhouette en SVG, dessinée en aplats, sur trois plans : au fond les arbres (bouleau, pin, chêne, hêtre, et plus grands l'arbre-mère et le chêne vénérable), au plus 12 par essence ; au milieu noisetier, ronces, talus, souche creuse, tas de bois mort, champignons et clairière sacrée, puis devant herbe, mousse, lichen, trèfle, fleurs sauvages et mare, au plus 20 par plante. Un jeune plant est une petite pousse, à la place de l'adulte qu'il deviendra. La place d'une silhouette ne dépend que de sa sorte et de son numéro, sans hasard : rien ne bouge d'une image à l'autre ni au rechargement, une nouvelle plantation ne déplace pas les autres, et la bande se vide avec la forêt au Feu. Pour que les silhouettes d'une même sorte ne se répètent pas, leur taille varie, une sur deux est dessinée en miroir, et un détail rare (la branche morte du chêne vénérable) n'apparaît que sur un tiers d'entre elles. Les couleurs suivent la saison (printemps vert tendre et fleurs claires, été vert profond, automne roux et orangé sauf le pin, hiver aux feuillus nus, sans fleurs ni champignons, au sol enneigé) et le thème clair ou sombre. Elle est décorative : ni texte ni chiffre de jeu. Une nouvelle plantation y apparaît en fondu (sauf si le système demande moins d'animations) ; la forêt déjà là au chargement s'affiche d'un coup. La météo du jour la colore aussi : la pluie voile le ciel et tombe en traits obliques, que la tempête couche et presse, l'orage assombrit tout et lance un éclair de loin en loin, le brouillard monte du sol, la canicule jaunit le ciel sous un soleil pâle, la gelée tardive bleuit le ciel et blanchit le sol et l'herbe. La pluie et l'éclair restent immobiles si le système demande moins d'animations. Les animaux de la forêt y vivent aussi, sauf les vers de terre et les fourmis, qui restent sous terre : un dès qu'une espèce compte un individu, puis un de plus chaque fois que sa population double, au plus 3 pour les grands (chevreuil, loup, castor, héron, chamois), 5 abeilles ou papillons, 8 lucioles et 4 pour les autres. Mammifères et héron se tiennent au sol parmi les arbustes, les oiseaux volent dans le ciel, abeilles et papillons au-dessus des fleurs, les lucioles dans l'air. Les dormeurs (abeille, papillon, hérisson) disparaissent l'hiver et les lucioles ne brillent qu'en été. Comme pour les plantations, la place d'un animal ne dépend que de son espèce et de son numéro. Les insectes volettent, les oiseaux planent, les lucioles s'allument et s'éteignent, sauf si le système demande moins d'animations. Pendant son événement, le cerf blanc se tient dans la bande, dans un halo de lumière.
- **Colonne des ressources** : valeur, plafond, taux par seconde et barre de remplissage. L'infobulle détaille chaque source et chaque multiplicateur, ce qui rend la profondeur lisible.
- **Onglet central** : boutons avec leur coût. Un coût qui dépasse le plafond s'affiche en rouge ; sinon, le bouton indique le temps restant avant de pouvoir payer.
- **Journal** : événements, menaces annoncées, événements à cliquer et textes d'ambiance.
- **Wiki** : une page à part (`wiki.html`), ouverte depuis le bandeau. Elle décrit ce qui est jouable (ères, ressources, plantations, découvertes, faune, niches, adaptations, saisons, météo, Équilibre, menaces) et lit ses chiffres dans les données du jeu.

**Onglets, révélés au fil de la partie**

| Onglet      | S'ouvre avec                     | Contenu                                 |
| ----------- | -------------------------------- | --------------------------------------- |
| Forêt       | Début de partie                  | Plantations, bouton Murmurer            |
| Mycélium    | Premières Spores                 | Découvertes                             |
| Faune       | Symbiose                         | Niches, espèces, Appels                 |
| Adaptations | Lignification                    | Améliorations                           |
| Échanges    | Migration                        | Voisins, Confiance, Corridors           |
| Esprit      | Bioluminescence                  | Rituels payés en Lueur                  |
| Mémoire     | Mémoire des cernes               | Couche du temps payée en Cernes         |
| Territoire  | Essaimage                        | Biomes voisins à coloniser              |
| Incendie    | Pyrophytie (aperçu dès l'Ère IV) | Gain prévu, Banque de graines, Épreuves |

**Réglages.** Un bouton du bandeau ouvre une fenêtre de réglages : langue, thème (celui du système, clair ou sombre), taille du texte (petite, normale, grande, très grande : de 90 à 130 %, les colonnes s'élargissent avec), nombres au format 1.2k et 3.4M (1,2 k et 3,4 M en français) ou en notation scientifique (1.2e3). Le thème et la taille s'appliquent tout de suite ; la langue et la notation rechargent la page, qui rouvre les réglages. Ils sont gardés dans le navigateur, à part de la sauvegarde, et le wiki les suit. La même fenêtre exporte la forêt en code texte (copié dans le presse-papiers quand le navigateur le permet), l'importe depuis un code, et recommence une forêt après confirmation ; les réglages restent. Raccourcis clavier, qu'on peut désactiver : 1 à 9 ouvrent les onglets affichés depuis la gauche (touches lues par leur place, pour les claviers AZERTY), M murmure (une fois par appui, une touche tenue ne répète pas), S ouvre les réglages, Échap les ferme. Ils se taisent pendant la saisie et derrière la fenêtre des réglages ; aucun ne déclenche le Feu ni un achat.

**Langues.** L'anglais d'abord, le français ensuite (décision du 25/11/2026). Le jeu s'ouvre dans la langue de l'adresse (`?lang=fr`), sinon dans la dernière choisie, sinon dans celle du navigateur, sinon en anglais.

**Ton des textes.** Phrases courtes, au présent, faits naturalistes vrais, pas d'humour forcé. Quelques lignes de journal pour donner le ton :

- « Une pluie fine. La mousse boit. »
- « Un geai enterre un gland à la lisière. Il l'oubliera. »
- « Les premiers coups de pic résonnent dans le bois mort. »
- « L'hiver tombe. La forêt retient son souffle. »

## Feuille de route

La première version jouable couvre l'Ère I en 15 minutes de jeu. Le prestige arrive en v0.4, et chaque version reste jouable de bout en bout.

**Choix techniques**

- TypeScript et Vite, avec un rendu DOM simple, sans framework lourd.
- Données de jeu dans des fichiers typés (ressources, plantations, découvertes, espèces), séparées du moteur.
- Boucle à pas fixe de 200 ms et un état unique, entièrement sérialisable.
- Sauvegarde automatique toutes les 30 secondes dans le navigateur, avec export et import en texte.
- Tests des formules avec Vitest et simulateur sans interface sous Node.
- Mise en ligne sur GitHub Pages.

**Versions**

1. **v0.0 — Le socle.** Outillage, moteur pur, sauvegarde versionnée, boucle temps réel, hors ligne, debug, CI. _Fait._
2. **v0.1 — Le noyau.** Ressources et plafonds, plantations à prix croissant, Murmurer, saisons, premières Découvertes. Terminée quand on joue 15 minutes jusqu'à la Floraison. _Fait : le joueur simulé l'atteint en 15 min 02._
3. **v0.2 — La prairie et la faune.** Mycélium, Fleurs et Graines, niches et espèces, nourriture, Équilibre. Ères II et III. Terminée quand on joue 3 heures sans blocage et que le simulateur tourne. _Fait : Ère II à 15 min, Ère III à 1 h 12, Ère IV à 2 h 50, jamais plus de 4 min 20 sans achat._
4. **v0.3 — La forêt.** Stades de croissance, canopée, bois mort, champignons, adaptations, météo et menaces. Ère IV. _Fait : Ère IV à 3 h, Canopée (porte de l'Ère V) à 7 h 12 pour le joueur simulé._
5. **v0.4 — Le feu.** L'essentiel des Ères V et VI, Incendie, Cendre, Graines dormantes. Terminée quand une boucle complète de prestige fonctionne. _Fait : Ère V à 7 h 12, Ère VI à 12 h 10, Pyrophytie à 20 h 26 ; un Feu en Ère IV rend la partie suivante plus rapide (testé en CI)._
   _v0.4.1 : une première partie de 40 h. Ère V à 7 h 04, Ère VI à 18 h 13, Pyrophytie à 37 h 42, 56 Cendre pour un Feu à 45 h (`npm run sim:long`, graine 1, en CI)._
6. **v0.5 — Les couches profondes.** Échanges, Esprit, Mémoire, Territoire, Épreuves. _Fait : Ère V à 7 h 05, Ère VI à 18 h 48, Pyrophytie à 40 h 13, 74 Cendre pour un Feu à 45 h (`npm run sim:long`, graine 1). Sur les graines 1 à 4 : Ère VI entre 18 h 48 et 23 h 30, Pyrophytie entre 40 h 13 et 44 h 01._
7. **v1.0 — La sortie.** Équilibrage complet au simulateur, bande illustrée, version française complète, Azote. _Fait : Ère V à 7 h 53, Ère VI à 21 h 57, Pyrophytie à 41 h 47, 98 Cendre pour un Feu à 45 h (`npm run sim:long`, graine 1). Sur les graines 1 à 8 : Pyrophytie entre 40 h 24 et 42 h 54, Feu de la 1re partie à 44 h en moyenne, puis 18,8 h, 15,4 h, 12,8 h et 10,9 h pour les quatre suivantes. Le français couvre tous les textes, le typage l'exige._

**Questions ouvertes**

- [x] Le nom « Sylve » convient-il ? Oui.
- [x] Le bouton Murmurer : +1 Sève par clic pour lancer la partie, négligeable ensuite (voir « Règles précisées en v0.1 »).
- [x] Prédation : vraie dynamique proies-prédateurs.
- [x] Langue : anglais d'abord, français ensuite.
- [ ] Faut-il une couche de prestige au-dessus de l'Incendie ? Quel en serait l'intérêt ?
- [x] Les parties suivantes doivent continuer à raccourcir : la Cendre fait vieillir les chênes plus vite (v1.0).
- [x] Les Graines dormantes n'ont plus d'usage après le 3e Feu : chaque graine gardée donne +0,25 % de production (v1.0). Une couche de prestige au-dessus reste pour plus tard.
- [x] Rythme lent des arbres : confirmé.
