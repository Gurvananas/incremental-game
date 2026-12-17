import type { MessageKey } from './en';

/** French texts: every key, as the type requires (the game is fully translated since v1.0). */
export const fr: Readonly<Record<MessageKey, string>> = {
  'game.title': 'Sylve',

  'era.label': 'Ère {numeral} · {name}',
  'era.1': 'Friche',
  'era.2': 'Prairie fleurie',
  'era.3': 'Lande',
  'era.4': 'Forêt pionnière',
  'era.5': 'Forêt mature',
  'era.6': 'Forêt ancienne',

  'season.spring': 'Printemps',
  'season.summer': 'Été',
  'season.autumn': 'Automne',
  'season.winter': 'Hiver',
  'calendar.date': '{season}, jour {day}, an {year}',

  'resource.water': 'Eau',
  'resource.sap': 'Sève',
  'resource.humus': 'Humus',
  'resource.nitrogen': 'Azote',
  'resource.spores': 'Spores',
  'resource.litter': 'Litière',
  'resource.nectar': 'Nectar',
  'resource.seeds': 'Graines',
  'resource.berries': 'Baies',
  'resource.insects': 'Insectes',
  'resource.songs': 'Chants',

  'panel.resources': 'Ressources',
  'panel.journal': 'Journal',
  'tab.forest': 'Forêt',
  'tab.mycelium': 'Mycélium',
  'tab.fauna': 'Faune',

  'action.murmur': 'Murmurer',
  'action.murmur.effect': '+{amount} {resource}',
  'action.murmur.desc': 'Murmurer à la terre nue. Quelque chose remue.',

  'plant.grass.name': 'Herbes folles',
  'plant.grass.desc': 'Poussent partout, boivent un peu et changent la lumière en Sève.',
  'plant.moss.name': 'Mousse',
  'plant.moss.desc': "Retient l'eau comme une éponge et recueille la rosée du matin.",
  'plant.lichen.name': 'Lichen',
  'plant.lichen.desc':
    'Un champignon et une algue qui ne font qu’un. Il change lentement la pierre en sol, et libère des spores.',
  'plant.clover.name': 'Trèfle',
  'plant.clover.desc':
    "Ses racines abritent des bactéries qui fixent l'azote de l'air : toutes les plantes poussent mieux.",
  'plant.flowers.name': 'Fleurs sauvages',
  'plant.flowers.desc':
    'Du nectar pour les pollinisateurs, des graines pour la génération suivante.',
  'plant.pond.name': 'Mare forestière',
  'plant.pond.desc': "Recueille le ruissellement de la pente et le garde jusqu'à l'été.",
  'plant.brambles.name': 'Ronces',
  'plant.brambles.desc':
    'Un abri épineux pour les oiseaux et les hérissons. Les brouteurs ne touchent plus aux semis.',
  'plant.bank.name': 'Talus',
  'plant.bank.desc': 'Un talus de terre où creuser des terriers.',
  'plant.hazel.name': 'Noisetier',
  'plant.hazel.desc':
    'Un arbuste des fourrés et des haies. Ses racines vivent avec des champignons : la truffe pousse sous le noisetier.',
  'plant.owned': '{count}',
  'plant.growing': '+{count} en croissance',

  'discovery.symbiosis.name': 'Symbiose',
  'discovery.symbiosis.desc': 'Les vivants s’en sortent mieux ensemble.',
  'discovery.rooting.name': 'Enracinement',
  'discovery.rooting.desc': 'Des racines qui vont plus loin retiennent davantage.',
  'discovery.flowering.name': 'Floraison',
  'discovery.flowering.desc': 'Les premières fleurs, et les premières graines.',
  'discovery.pollination.name': 'Pollinisation',
  'discovery.pollination.desc': "Les fleurs et les insectes, faits l'un pour l'autre.",
  'discovery.dispersal.name': 'Dispersion',
  'discovery.dispersal.desc': "Les graines voyagent avec le vent, l'eau, les poils.",
  'discovery.fruiting.name': 'Fructification',
  'discovery.fruiting.desc': 'Des arbustes qui portent des fruits, et nourrissent qui les mange.',
  'discovery.foodChain.name': 'Chaîne alimentaire',
  'discovery.foodChain.desc': 'Qui mange qui. La diversité tient toute la chaîne debout.',
  'discovery.predation.name': 'Prédation',
  'discovery.predation.desc': 'Les chasseurs tiennent les brouteurs en respect.',
  'discovery.lignification.name': 'Lignification',
  'discovery.lignification.desc': 'Des tiges qui deviennent bois, et montent vers la lumière.',
  'mycelium.intro':
    'Sous le lichen, des filaments de champignon relient le sol. Les Spores paient les découvertes.',
  'mycelium.done': 'Découvert',
  'mycelium.nothing': 'Plus rien à découvrir pour le moment.',

  'species.earthworm.name': 'Ver de terre',
  'species.earthworm.desc': 'Mange les feuilles mortes et les change en terre riche.',
  'species.ant.name': 'Fourmi',
  'species.ant.desc': "Emporte les graines des fleurs et ouvre le sol à l'eau.",
  'species.bee.name': 'Abeille sauvage',
  'species.bee.desc': 'Porte le pollen de fleur en fleur : bien plus de graines.',
  'species.butterfly.name': 'Papillon',
  'species.butterfly.desc':
    "Un pollinisateur léger, signe d'une prairie en bonne santé : compte double pour l'Équilibre.",
  'species.tit.name': 'Mésange bleue',
  'species.tit.desc':
    'Chasse les insectes dans les fourrés, mange des baies quand ils manquent. Elle chante.',
  'species.hedgehog.name': 'Hérisson',
  'species.hedgehog.desc': "Chasse les insectes la nuit, dort tout l'hiver.",
  'species.rabbit.name': 'Lapin',
  'species.rabbit.desc': "Broute l'herbe. Sans prédateurs, trop nombreux, ils mangent les semis.",
  'species.fox.name': 'Renard',
  'species.fox.desc': 'Chasse les lapins, et mange des baies quand ils manquent.',

  'niche.soil': 'Sol',
  'niche.grassland': 'Herbe',
  'niche.flower': 'Fleurs',
  'niche.thicket': 'Fourré',
  'niche.groundShelter': 'Abri au sol',
  'niche.burrow': 'Terrier',
  'fauna.intro':
    'Les plantations offrent des niches. Donne-les aux espèces de ton choix : chacune mange quelque chose et rend autre chose.',
  'fauna.niches': '{free} libres sur {total}',
  'fauna.population': '{count} / {capacity}',
  'fauna.hungry': 'affamés : nourris à {percent} %',
  'fauna.asleep': "endormis pour l'hiver",
  'fauna.more': 'Donner une niche',
  'fauna.less': 'Reprendre une niche',
  'fauna.call': 'Appeler +{count}',
  'fauna.callHint': "Fait venir quelques individus d'un coup.",

  'balance.label': 'Équilibre {value}',
  'balance.tooltip':
    "Nombre effectif d'espèces. Chaque point au-dessus de 1 ajoute 4 % à ce que produit le vivant : en ce moment +{percent} %.",

  'cost.wait': 'dans {duration}',
  'cost.overCap': 'il faut plus de stockage de {resource}',

  'effect.produces': '+{amount} {resource}/s',
  'effect.drinks': 'boit {amount} {resource}/s',
  'effect.storage': '+{amount} de stockage de {resource}',
  'effect.sapBonus': '+{percent} % de Sève pour chaque plante',
  'effect.growth': 'adulte en {days} jours',
  'effect.nitrogenToGrow': 'demande {amount} Azote pour pousser',
  'effect.treeSeedlingNitrogen': "les semis d'arbres demandent {percent} % d'Azote en moins",
  'effect.reveals': 'fait apparaître : {resource}',
  'effect.storageMultiplier': 'stockage de {resource} ×{factor}',
  'effect.unlocks': 'débloque {name}',
  'effect.era': 'ouvre l’Ère {numeral}',
  'effect.grants': "+{amount} {resource} d'un coup",
  'effect.balance': "révèle l'Équilibre",
  'effect.attracts': 'attire : {name}',
  'effect.ritual': 'rituel : {name}',
  'effect.niches': '{count} niche {niche}',
  'effect.seedBonus': '+{percent} % de Graines',
  'effect.grazingShield': 'protège les semis des brouteurs',
  'effect.eats': 'mange {amount} {food}/jour',
  'effect.hunts': 'chasse {amount} {prey}/jour',
  'effect.orEats': 'ou {amount} {food}/jour',
  'effect.hibernates': 'hiberne',

  'breakdown.rain': 'Pluie',
  'breakdown.plant': '{name} ×{count}',
  'breakdown.season': 'Saison : ×{factor}',
  'breakdown.sapBonus': 'Azote : ×{factor}',
  'breakdown.waterShortage': "Manque d'eau : plantes à {percent} %",
  'breakdown.decay': 'Pourriture',
  'breakdown.maturing': 'Maturation',
  'breakdown.rotting': 'Bois mort qui pourrit',
  'breakdown.droppings': 'Déjections ×{count}',
  'breakdown.seedlings': 'Semis en croissance ×{count}',
  'breakdown.saturated': 'Sol saturé : lichens et mousses ×{factor}',
  'breakdown.nitrogenShortage': "Manque d'azote : les semis poussent à {percent} %",
  'breakdown.fixation': 'Sol riche : le trèfle fixe ×{factor}',
  'breakdown.noDecomposition': 'Sécheresse : les décomposeurs ne libèrent rien',
  'breakdown.acidLitter': 'Litière acide des pins : décomposeurs ×{factor}',
  'breakdown.balance': 'Équilibre : ×{factor}',
  'breakdown.pests': 'Ravageurs : ×{factor}',
  'breakdown.seedBonus': 'Pollinisateurs : ×{factor}',

  'journal.newGame': 'La pluie tombe sur la terre nue. Quelque chose attend.',
  'journal.welcomeBack': 'Pendant ton absence, {duration} se sont écoulées dans la forêt.',
  'journal.loadError':
    'La sauvegarde est illisible. Elle a été mise de côté, et une nouvelle forêt commence.',
  'journal.tooNew':
    "Cette sauvegarde vient d'une version plus récente du jeu. Une nouvelle forêt commence.",
  'journal.imported': 'Sauvegarde importée.',
  'journal.season.spring': 'Le printemps revient. Tout recommence.',
  'journal.season.summer': "L'été. La pluie se fait rare.",
  'journal.season.autumn': "L'automne. La pluie revient.",
  'journal.season.winter': "L'hiver tombe. La forêt retient son souffle.",
  'journal.first.grass': "Les premiers brins d'herbe percent la terre nue.",
  'journal.first.moss': 'Une pluie fine. La mousse boit.',
  'journal.first.lichen': 'Le lichen gagne les pierres.',
  'journal.first.clover': 'Le trèfle prend racine et nourrit le sol.',
  'journal.first.flowers': "Les premières fleurs sauvages s'ouvrent. L'air sent le nectar.",
  'journal.first.pond': "L'eau s'amasse au bas de la pente. Une mare est née.",
  'journal.first.brambles': "Les ronces s'étendent, épineuses et emmêlées.",
  'journal.first.bank': "Un talus de terre s'élève au bord de la prairie.",
  'journal.first.hazel': 'Un noisetier prend racine. Sous lui, des champignons gagnent le sol.',
  'journal.arrival.earthworm': 'Les vers de terre travaillent le sol.',
  'journal.arrival.ant': 'Une piste de fourmis traverse la prairie.',
  'journal.arrival.bee': 'Des abeilles sauvages bourdonnent parmi les fleurs.',
  'journal.arrival.butterfly': 'Un papillon se pose sur une fleur.',
  'journal.arrival.tit': 'Une mésange bleue chante dans le fourré.',
  'journal.arrival.hedgehog': 'Un hérisson froisse les feuilles sous les ronces.',
  'journal.arrival.rabbit': "Des lapins broutent en bordure d'herbe.",
  'journal.arrival.fox': 'Un renard guette la prairie depuis son terrier.',
  'journal.unlocked': "{name} pourrait vivre ici : donne-lui des niches dans l'onglet Faune.",
  'journal.balance':
    'Chaque espèce compte désormais : plus la forêt est diverse, plus elle devient forte.',
  'journal.overgrazing': 'Trop de brouteurs : les semis se font manger.',
  'journal.pests': 'Les insectes pullulent sur les plantes. La Sève en souffre.',
  'journal.nitrogenShort': 'Le sol n’a plus d’azote. Les semis qui en demandent ralentissent.',
  'journal.richSoil':
    'Le sol s’enrichit en azote. Trop riche, il fera souffrir lichens et mousses.',
  'journal.saturated': 'Le sol est saturé d’azote : lichens et mousses dépérissent.',
  'journal.mycelium': 'Des filaments de champignon courent sous le lichen. Un réseau s’éveille.',
  'journal.discovery': 'Découverte : {name}.',
  'journal.drought': 'La terre est sèche. Les plantes assoiffées ralentissent.',
  'journal.era.2': "Les premières fleurs s'ouvrent : l'Ère II, la prairie fleurie, commence.",
  'journal.era.3': "Les arbustes portent des fruits : l'Ère III, la lande, commence.",
  'journal.era.4':
    "Les tiges deviennent bois : l'Ère IV, la forêt pionnière, commence. Ses arbres arrivent dans la prochaine version.",

  'resource.deadwood': 'Bois mort',
  'resource.resin': 'Résine',

  'plant.birch.name': 'Bouleau',
  'plant.birch.desc':
    'Un arbre pionnier rapide, à la couronne légère. Des champignons vivent sur ses racines.',
  'plant.pine.name': 'Pin',
  'plant.pine.desc': 'Un grand arbre résineux. Trop de pins attirent les scolytes.',
  'plant.fungi.name': 'Champignons',
  'plant.fungi.desc':
    "Ils décomposent le bois mort et remplissent le sol de spores. Ils aiment l'ombre.",
  'plant.hollowStump.name': 'Souche creuse',
  'plant.hollowStump.desc':
    "Une souche qui pourrit de l'intérieur : un garde-manger pour les graines, une cavité pour les animaux.",
  'plant.deadwoodPile.name': 'Tas de bois mort',
  'plant.deadwoodPile.desc':
    'Des bûches laissées à pourrir : des insectes, des abris, et du travail pour les pics.',
  'plant.old': '{count} vieux',

  'species.woodpecker.name': 'Pic épeiche',
  'species.woodpecker.desc':
    "Tambourine sur le bois mort pour les insectes et creuse des cavités que d'autres utiliseront.",
  'species.squirrel.name': 'Écureuil roux',
  'species.squirrel.desc': "Enterre des graines pour l'hiver et en oublie : elles germent.",
  'species.jay.name': 'Geai des chênes',
  'species.jay.desc':
    "Emporte des noisettes loin et les enterre : la forêt s'étend là où il les oublie.",
  'niche.branch': 'Branches',
  'niche.cavity': 'Cavité',
  'niche.deadwood': 'Bois mort',

  'discovery.decomposition.name': 'Décomposition',
  'discovery.decomposition.desc': 'Ce qui meurt nourrit ce qui vit.',
  'discovery.mycorrhizae.name': 'Mycorhizes',
  'discovery.mycorrhizae.desc': 'Racines et champignons reliés en un seul réseau sous la forêt.',
  'discovery.migration.name': 'Migration',
  'discovery.migration.desc': 'Des animaux qui voyagent, et emportent la forêt avec eux.',
  'discovery.canopy.name': 'Canopée',
  'discovery.canopy.desc': 'Les couronnes se rejoignent : la forêt fait sa propre ombre.',

  'tab.adaptations': 'Adaptations',
  'adaptations.intro': 'Des changements durables de toute la forêt, payés une fois.',
  'adaptations.done': 'Adoptées',
  'adaptation.taproots.name': 'Racines pivotantes',
  'adaptation.taproots.desc': "Des racines qui plongent loin et retiennent l'eau.",
  'adaptation.waxyLeaves.name': 'Feuilles cireuses',
  'adaptation.waxyLeaves.desc': "Un vernis sur les feuilles contre la chaleur de l'été.",
  'adaptation.dormantBuds.name': 'Bourgeons dormants',
  'adaptation.dormantBuds.desc': "Des bourgeons qui travaillent tout l'hiver.",
  'adaptation.lateBlooming.name': 'Floraison tardive',
  'adaptation.lateBlooming.desc': 'Des fleurs qui attendent la dernière gelée.',
  'adaptation.thickBark.name': 'Écorce épaisse',
  'adaptation.thickBark.desc': 'Une écorce trop dure pour les scolytes.',
  'adaptation.deepMycorrhizae.name': 'Mycorhizes profondes',
  'adaptation.deepMycorrhizae.desc': 'Chaque arbre partage sa sève par le réseau des champignons.',
  'adaptation.territorialSong.name': 'Chant territorial',
  'adaptation.territorialSong.desc':
    "Les oiseaux chantent plus fort, et d'autres répondent plus vite.",

  'weather.clear': 'Beau temps',
  'weather.rain': 'Pluie',
  'weather.fog': 'Brouillard',
  'weather.heatwave': 'Canicule',
  'weather.lateFrost': 'Gel tardif',
  'weather.thunderstorm': 'Orage',
  'weather.storm': 'Tempête',
  'canopy.label': 'Canopée {percent} %',
  'mast.label': 'Année de glandée',

  'effect.crown': 'couronne {amount}',
  'effect.sun': 'veut du soleil',
  'effect.shade': "aime l'ombre",
  'effect.lifespan': 'vieillit au bout de {years} ans environ',
  'effect.beetleShield': 'éloigne les scolytes',
  'effect.plantsSeedlings': 'plante : {name}',
  'effect.productionMultiplier': '{resource} ×{factor}',
  'effect.summerDrinking': 'les plantes boivent {percent} % de moins en été',
  'effect.winterSap': 'Sève ×{factor} en hiver',
  'effect.frostProof': 'les fleurs ignorent le gel tardif',
  'effect.sapPerTree': '+{percent} % de Sève par arbre adulte',
  'effect.callDiscount': 'Appels {percent} % moins chers',
  'breakdown.drought': 'Sécheresse : plantes assoiffées à moitié',
  'breakdown.mast': 'Année de glandée : ×{factor}',
  'breakdown.weather': '{weather} : ×{factor}',

  'journal.first.birch': "Un bouleau s'élève au-dessus des noisetiers.",
  'journal.first.pine': 'Un jeune pin sent la résine.',
  'journal.first.fungi': 'Des champignons sortent du bois mort après la pluie.',
  'journal.first.hollowStump': "Une vieille souche se creuse de l'intérieur.",
  'journal.first.deadwoodPile': "Des bûches s'entassent et pourrissent lentement.",
  'journal.arrival.woodpecker': 'Un pic tambourine sur le bois mort.',
  'journal.arrival.squirrel': "Un écureuil roux enterre une noisette, et s'enfuit.",
  'journal.arrival.jay': 'Un geai crie à la lisière des arbres.',
  'journal.era.5':
    "Les couronnes se rejoignent : l'Ère V, la forêt mature, commence. Ses chênes arrivent dans la prochaine version.",
  'journal.forecast.rain': "Les nuages s'amassent à l'ouest : pluie demain.",
  'journal.forecast.fog': "L'air devient humide : brouillard demain. Les spores adorent.",
  'journal.forecast.heatwave':
    'Le vent tourne au sud : une canicule arrive. Les plantes auront soif.',
  'journal.forecast.lateFrost': 'Le ciel se dégage au crépuscule : gel demain, gare aux fleurs.',
  'journal.forecast.thunderstorm':
    "L'air est lourd : un orage arrive. Les mares protègent de la foudre.",
  'journal.forecast.storm':
    'Le vent se lève : une tempête frappera demain. Les vieux arbres pourraient tomber.',
  'journal.forecast.clear': 'Le ciel se dégagera demain.',
  'journal.mast':
    "Année de glandée : arbustes et arbres fructifient ensemble. Graines ×3 toute l'année.",
  'journal.fell.age': 'Tombés de vieillesse : {name} ×{count}. Le bois mort couvre le sol.',
  'journal.fell.storm': 'La tempête a abattu {name} ×{count}.',
  'journal.fell.beetles': 'Les scolytes ont tué {name} ×{count}.',
  'journal.lightning': 'La foudre est tombée : {name} ×{count} ont brûlé.',
  'journal.beetles.risk':
    'La chaleur affaiblit les pins : les scolytes pourraient venir. Varie les essences, appelle les pics.',
  'journal.beetles.start': 'Les scolytes se répandent dans les pins !',
  'journal.beetles.end': "L'épidémie de scolytes est finie.",
  'journal.seedlingsLost': 'Sécheresse : {count} semis ont séché.',
  'journal.planted': '{species} a oublié une réserve : des semis de {name} germent ({count}).',
  'journal.soilBank':
    'Des glands gardés dans le sol depuis l’Incendie se réveillent : des semis de {name} germent ({count}).',

  'resource.glow': 'Lueur',
  'resource.rings': 'Cernes',
  'resource.amber': 'Ambre',
  'resource.minerals': 'Minéraux',

  'plant.oak.name': 'Chêne',
  'plant.oak.desc': 'Lent, large et vivant longtemps. Un seul chêne abrite tout un monde.',
  'plant.beech.name': 'Hêtre',
  'plant.beech.desc': "Sa couronne fait l'ombre la plus dense. Les champignons s'y plaisent.",
  'plant.motherTree.name': 'Arbre-mère',
  'plant.motherTree.desc':
    'Un vieux chêne au cœur du réseau des champignons : il nourrit les arbres autour de lui.',
  'plant.venerable.name': 'Chêne vénérable',
  'plant.venerable.desc':
    'Un chêne plus vieux que la mémoire. Chaque année ajoute un cerne, et la forêt se souvient.',
  'plant.sacredGrove.name': 'Clairière sacrée',
  'plant.sacredGrove.desc':
    'Une clairière que la forêt garde ouverte pour sa lumière. Les chevreuils y broutent ; la lueur s’y rassemble.',
  'plant.needsOld': 'il faut un {name} vieux',

  'species.roeDeer.name': 'Chevreuil',
  'species.roeDeer.desc': 'Broute les jeunes pousses des clairières et les garde ouvertes.',
  'species.tawnyOwl.name': 'Chouette hulotte',
  'species.tawnyOwl.desc': 'Chasse la nuit depuis les vieilles cavités. Son cri porte loin.',
  'species.wolf.name': 'Loup',
  'species.wolf.desc':
    'Chasse les chevreuils : les brouteurs se déplacent, et toute la forêt repousse. Une cascade trophique.',
  'species.firefly.name': 'Luciole',
  'species.firefly.desc': "Brille au-dessus de la litière humide, les nuits d'été.",
  'niche.wetLitter': 'Litière humide',
  'species.beaver.name': 'Castor',
  'species.beaver.desc': 'Ronge le bois mort pour bâtir des barrages qui retiennent la rivière.',
  'species.heron.name': 'Héron cendré',
  'species.heron.desc': 'Immobile dans les roseaux, puis il frappe.',
  'species.chamois.name': 'Chamois',
  'species.chamois.desc':
    'Broute les pentes ; ses crottes nourrissent le sol maigre de la montagne.',
  'niche.riverbank': 'Berge',
  'niche.reedbed': 'Roselière',
  'niche.scree': 'Éboulis',
  'niche.clearing': 'Clairière',
  'niche.territory': 'Territoire',

  'discovery.motherTrees.name': 'Arbres-mères',
  'discovery.motherTrees.desc':
    'Les plus vieux arbres nourrissent les jeunes par le réseau des champignons.',
  'discovery.trophicCascade.name': 'Cascade trophique',
  'discovery.trophicCascade.desc':
    'Faire revenir les chasseurs, et toute la chaîne se rééquilibre.',
  'discovery.bioluminescence.name': 'Bioluminescence',
  'discovery.bioluminescence.desc': 'Du vivant qui fait sa propre lumière.',
  'discovery.memory.name': 'Mémoire des cernes',
  'discovery.memory.desc':
    'Le bois garde un cerne pour chaque année : la forêt commence à se souvenir.',
  'discovery.swarming.name': 'Essaimage',
  'discovery.swarming.desc': 'De jeunes colonies quittent la forêt pour les terres alentour.',
  'discovery.pyrophytia.name': 'Pyrophytie',
  'discovery.pyrophytia.desc':
    "Des cônes qui ne s'ouvrent que dans le feu : la forêt est prête à brûler et à revenir.",
  'adaptation.heavyAcorns.name': 'Glands lourds',
  'adaptation.heavyAcorns.desc':
    "Des glands qui valent la peine d'être enterrés : les geais en plantent plus.",

  'effect.treeBonus': '+{percent} % pour chaque arbre',
  'effect.boosts': '+{percent} % de {resource} pour toute la forêt',
  'effect.fromOld': 'remplace un {name} vieux',
  'effect.keepsClearings': 'garde les clairières ouvertes',
  'effect.activeSeason': 'seulement en {season}',
  'effect.planting': 'les animaux plantent ×{factor} plus de semis',
  'effect.ashMultiplier': "l'Incendie donne ×{factor} de Cendre",
  'breakdown.ash': 'Cendre : ×{factor}',
  'breakdown.trees': 'Arbres-mères : ×{factor}',
  'ash.label': 'Cendre {value} (+{percent} %)',

  'tab.spirit': 'Esprit',
  'tab.exchanges': 'Échanges',
  'tab.territory': 'Territoire',
  'territory.intro':
    'La forêt peut s’étendre sur les terres voisines. Chacune ajoute du terrain sous le ciel et une espèce qui lui est propre.',
  'territory.colonize': 'Coloniser : {name}',
  'territory.done': 'Colonisé',
  'biome.effect': '+{surface} de surface · {niches}',
  'exchanges.intro':
    'Deux fois par an, les migrateurs relient la forêt à ses voisins. Chaque échange construit la confiance ; à partir de {from}, un voisin donne {percent} % de plus.',
  'exchanges.here': 'Les migrateurs sont là : encore {days} jours pour échanger.',
  'exchanges.away': 'Les migrateurs reviennent dans {days} jours.',
  'exchanges.silt': 'Limon : {amount} sur {max}',
  'exchanges.nestBoxes': 'Nichoirs : {amount} sur {max}',
  'exchange.trust': 'confiance {value}/{max}',
  'exchange.gift.nitrogen': '+{amount} Azote',
  'exchange.gift.silt':
    '{amount} limon : +{percent} % de stockage d’Eau et d’Humus chacun, {max} au plus',
  'exchange.gift.minerals': '+{amount} Minéraux',
  'exchange.gift.nestBoxes': '+{amount} nichoirs (niches Cavité), {max} au plus',
  'exchange.corridor': 'Corridor vers : {name}',
  'exchange.corridor.effect': 'le voisin reste ouvert toute l’année',
  'neighbor.river.name': 'Rivière',
  'neighbor.river.desc':
    'Saumons et castors. Le bois mort nourrit le ruisseau ; le ruisseau rend de l’azote.',
  'neighbor.marsh.name': 'Marais',
  'neighbor.marsh.desc': 'Grenouilles et hérons, affamés d’insectes. Ils paient en limon riche.',
  'neighbor.mountain.name': 'Montagne',
  'neighbor.mountain.desc':
    'Aigles et chamois. La montagne veut des graines et donne de la pierre.',
  'neighbor.village.name': 'Village',
  'neighbor.village.desc':
    'L’herboriste et le charbonnier. Ils posent des nichoirs, mais coupent des arbres quand ils n’ont plus confiance.',
  'spirit.intro':
    'La lumière de la forêt, recueillie par les lucioles et les vieux arbres, se dépense en rituels. Chacun change la forêt pour un temps.',
  'spirit.prices':
    'Un rituel coûte ×{factor} de plus à chaque fois qu’on le lance dans la même année. Les prix redescendent au début de chaque année.',
  'ritual.active': 'encore {days} jours',
  'ritual.effect.weather': '{weather} pendant {days} jours',
  'ritual.effect.growth': 'les semis poussent ×{factor} plus vite pendant {days} jours',
  'ritual.effect.ageing': '{name} : vieillissement ×{factor} pendant {days} jours',
  'ritual.effect.skip': '{days} jours passent d’un coup',
  'ritual.effect.summer': 'le prochain été dure {days} jours de plus',
  'ritual.pending': 'prochain été +{days} jours',
  'ritual.eldersVigil.name': 'Veille des anciens',
  'ritual.eldersVigil.desc': 'Une année de lumière versée sur les vieux chênes.',
  'ritual.dreamedSeason.name': 'Saison rêvée',
  'ritual.dreamedSeason.desc': 'La forêt rêve en avant, et se réveille une saison plus vieille.',
  'ritual.longSummer.name': 'Long été',
  'ritual.longSummer.desc': 'Les cernes se souviennent des longs étés, et la forêt en revit un.',
  'tab.memory': 'Mémoire',
  'memory.intro':
    'Chaque cerne est une année dont la forêt se souvient. Dépense-les pour plier le temps : une saison rêvée d’avance, un été qui dure.',
  'memory.prices':
    'Chaque usage coûte ×{factor} de plus que le précédent, pour toute la vie de la forêt.',
  'ritual.rainCall.name': 'Appel de la pluie',
  'ritual.rainCall.desc': 'La forêt expire, et les nuages s’amassent au-dessus d’elle.',
  'ritual.seedBlessing.name': 'Bénédiction des semis',
  'ritual.seedBlessing.desc': 'La lumière descend les racines jusqu’à chaque jeune plante.',
  'journal.ritual.rainCall': 'Les nuages s’amassent sur la canopée. Les premières gouttes tombent.',
  'journal.ritual.seedBlessing': 'Une lueur pâle court dans le sol. Les semis s’étirent.',
  'journal.ritual.eldersVigil':
    'Les lucioles se posent sur les vieux chênes. La forêt veille sur ses anciens.',
  'journal.ritual.dreamedSeason': 'La forêt rêve, et une saison entière passe en un souffle.',
  'journal.ritual.longSummer': 'Les vieux arbres se souviennent d’un été sans fin.',

  'tab.fire': 'Incendie',
  'fire.intro':
    "L'Incendie rase la forêt jusqu'à la terre nue. Ce qui brûle devient Cendre, qui fait pousser plus vite chaque forêt suivante, et la diversité laissée devient des graines dormantes.",
  'fire.locked':
    "L'Incendie devient possible en Ère IV. Il ne rapporte vraiment qu'une fois les chênes là.",
  'fire.biomass': 'Biomasse : {value}',
  'fire.species': 'Espèces vivantes : {count}',
  'fire.ash': 'Cendre : +{count} (+{percent} % de production dans chaque forêt suivante)',
  'fire.seeds': 'Graines dormantes : +{count}',
  'fire.button': 'Laisser brûler la forêt',
  'fire.confirm':
    'Toute la forêt va brûler. Tu gardes la Cendre, les graines dormantes et la banque de graines. Laisser brûler ?',
  'fire.legacy': 'Incendies : {fires} · Carnet naturaliste : {seen} espèces',
  'bank.title': 'Banque de graines',
  'bank.intro':
    'Graines dormantes : {count} (+{percent} % de production tant qu’elles sont gardées). Ces avantages sont gardés pour toujours.',
  'bank.level': 'niveau {level} sur {max}',
  'bank.cost': '{cost} graines dormantes',
  'perk.fertileSoil.name': 'Sol fertile',
  'perk.fertileSoil.desc':
    'Chaque forêt commence avec {humus} Humus et {lichens} Lichens, et les chênes vieillissent au moins aussi vite qu’avec {ash} Cendre (moitié moins pendant une Épreuve).',
  'perk.deepRoots.name': 'Racines profondes',
  'perk.deepRoots.desc': '+{percent} % à tous les stockages, par niveau.',
  'perk.wingedSeeds.name': 'Graines ailées',
  'perk.wingedSeeds.desc': 'Les bouleaux poussent {factor} fois plus vite.',
  'perk.soilBank.name': 'Banque du sol',
  'perk.soilBank.desc':
    'La forêt suivante garde {percent} % des Graines, dans la limite de son stockage. Dès que le {name} peut être planté, {count} semis germent de glands gardés dans le sol (pas en Monoculture).',
  'perk.lichenMemory.name': 'Mémoire du lichen',
  'perk.lichenMemory.desc': 'Les {count} premières découvertes sont acquises dès le départ.',
  'perk.pyrophyticPines.name': 'Pins pyrophytes',
  'perk.pyrophyticPines.desc':
    "Après l'Incendie, {percent} % des pins repoussent en semis (pas en Monoculture).",
  'perk.ancestralSong.name': 'Chant ancestral',
  'perk.ancestralSong.desc': '+{percent} % de Chants.',
  'perk.earlySpirit.name': 'Esprit précoce',
  'perk.earlySpirit.desc':
    '{discovery} est acquise d’office en Ère {numeral} : lucioles et onglet Esprit, en avance.',
  'perk.controlledFires.name': 'Feux contrôlés',
  'perk.controlledFires.desc': 'Ouvre les Épreuves : des forêts qui poussent sous une contrainte.',
  'trials.title': 'Épreuves',
  'trials.intro':
    'Une Épreuve est un Incendie dont la forêt suivante pousse sous une contrainte, et la Cendre n’y agit qu’à {ash} %. Atteindre l’Ère {numeral} malgré elle donne une récompense durable et {seeds} Graines dormantes.',
  'trials.reward': 'récompense : {reward}',
  'trials.confirm':
    'Toute la forêt va brûler, et la suivante poussera sous l’Épreuve « {name} ». La laisser brûler ?',
  'trials.current': 'Épreuve en cours : {name}. Atteins l’Ère {numeral} pour la réussir.',
  'trials.currentWon': 'Épreuve réussie : {name}. La contrainte dure jusqu’au prochain Incendie.',
  'trials.won': 'réussie',
  'trials.running': 'en cours',
  'trial.water': 'Eau ×{factor}',
  'trial.humus': 'Humus ×{factor}',
  'trial.nitrogen': 'Azote ×{factor}',
  'trial.banned': 'sans : {names}',
  'trial.singleTree': 'une seule essence d’arbre',
  'trial.wildGrazers': 'les brouteurs prennent toutes les niches d’Herbe libres',
  'trial.reward.plant': '+{percent} % de {resource} pour : {name}',
  'trial.reward.species': '+{percent} % pour : {name}',
  'trial.reward.beetles': 'scolytes {percent} % moins nuisibles',
  'trial.reward.overgrazing': 'surpâturage {percent} % moins fort',
  'trial.eternalDrought.name': 'Sécheresse éternelle',
  'trial.silentSpring.name': 'Printemps silencieux',
  'trial.poorSoil.name': 'Sol pauvre',
  'trial.monoculture.name': 'Monoculture',
  'trial.noPredators.name': 'Sans prédateurs',
  'journal.trialWon': 'La forêt a traversé l’Épreuve « {name} ». Elle s’en souviendra.',

  'journal.first.oak': 'Un chêne prend racine. Il a des siècles devant lui.',
  'journal.first.beech': 'Un hêtre étend son ombre dense.',
  'journal.first.motherTree':
    'Un vieux chêne devient arbre-mère : le réseau se rassemble autour de lui.',
  'journal.first.venerable': 'Un chêne devient vénérable. La forêt commence à se souvenir.',
  'journal.first.sacredGrove':
    'Une clairière sacrée s’ouvre parmi les chênes. La lueur s’y rassemble.',
  'journal.arrival.roeDeer': "Un chevreuil s'avance dans une clairière.",
  'journal.arrival.tawnyOwl': 'Au crépuscule, une chouette hulotte appelle depuis un vieux chêne.',
  'journal.arrival.wolf':
    'Un loup hurle. Les chevreuils se déplacent, et les clairières reverdissent.',
  'journal.arrival.firefly': "Des lucioles s'allument au-dessus de la mare.",
  'journal.arrival.beaver': 'Un castor traîne une branche jusqu’à la rivière. Un barrage commence.',
  'journal.arrival.heron': 'Un héron cendré se pose dans les roseaux sans un bruit.',
  'journal.arrival.chamois': 'Des chamois bondissent sur les éboulis au-dessus de la forêt.',
  'journal.biome': 'La forêt s’étend sur : {name}. Une terre nouvelle, des vies nouvelles.',
  'journal.era.6':
    "La forêt garde chaque année dans ses cernes : l'Ère VI, la forêt ancienne, commence.",
  'journal.fire':
    'La forêt brûle. Dans la cendre tiède, des pousses percent déjà : +{ash} Cendre, +{seeds} graines dormantes.',
  'journal.migrants.arrive':
    'Des migrateurs passent sur la forêt, porteurs de nouvelles des voisins.',
  'journal.migrants.leave': 'Les derniers migrateurs sont partis. Les voisins se taisent.',
  'journal.villageCut':
    'Des haches résonnent à la lisière : le village prend {count} {name}. Il n’a plus confiance en la forêt.',
  'windfall.gain': '+{amount} {resource}',
  'windfall.full': 'stockage de {resource} plein',
  'windfall.windSeed.name': 'Graine au vent',
  'windfall.windSeed.appears': 'Une graine ailée passe au-dessus de la forêt.',
  'windfall.windSeed.action': 'L’attraper',
  'windfall.windSeed.caught': 'La graine se pose parmi les autres : {gain}.',
  'windfall.windSeed.missed': 'La graine s’éloigne avec le vent.',
  'windfall.rareMushroom.name': 'Champignon rare',
  'windfall.rareMushroom.appears': 'Un champignon rare perce la mousse. Il ne durera pas.',
  'windfall.rareMushroom.action': 'Recueillir ses spores',
  'windfall.rareMushroom.caught': 'Ses spores se dispersent dans le sol : {gain}.',
  'windfall.rareMushroom.missed': 'Le champignon s’est flétri.',
  'windfall.whiteStag.name': 'Cerf blanc',
  'windfall.whiteStag.appears': 'Un cerf blanc sort d’entre les arbres.',
  'windfall.whiteStag.action': 'Le suivre',
  'windfall.whiteStag.caught': 'Le cerf regarde la forêt, puis s’en va : {gain}.',
  'windfall.whiteStag.missed': 'Le cerf blanc a disparu.',
  'windfall.fertileStorm.name': 'Orage fertile',
  'windfall.fertileStorm.appears': 'Un éclair déchire le ciel : il a fixé l’azote de l’air.',
  'windfall.fertileStorm.action': 'Le recueillir',
  'windfall.fertileStorm.caught': 'Le sol boit ce que l’éclair a donné : {gain}.',
  'windfall.fertileStorm.missed': 'La pluie en a lessivé l’essentiel ; un peu a gagné le sol.',
  'wiki.link': 'Wiki',
  'wiki.title': 'Wiki de Sylve',
  'wiki.intro':
    'Tout ce que contient la forêt dans la version {version}. Chaque chiffre de cette page vient directement du jeu.',
  'wiki.play': 'Jouer',
  'wiki.contents': 'Sommaire',
  'wiki.languages': 'Langue',
  'language.en': 'English',
  'language.fr': 'Français',

  'settings.open': 'Réglages',
  'settings.title': 'Réglages',
  'settings.close': 'Fermer',
  'settings.language': 'Langue',
  'settings.theme': 'Thème',
  'settings.theme.system': 'Système',
  'settings.theme.light': 'Clair',
  'settings.theme.dark': 'Sombre',
  'settings.textSize': 'Taille du texte',
  'settings.textSize.small': 'Petite',
  'settings.textSize.normal': 'Normale',
  'settings.textSize.large': 'Grande',
  'settings.textSize.larger': 'Très grande',
  'settings.notation': 'Nombres',
  'settings.notation.short': 'Abrégés ({example})',
  'settings.notation.scientific': 'Scientifiques ({example})',
  'settings.shortcuts': 'Raccourcis clavier',
  'settings.shortcuts.on': 'Activés',
  'settings.shortcuts.off': 'Désactivés',
  'settings.shortcuts.tabs': 'Ouvrir les onglets, depuis la gauche',
  'settings.shortcuts.settings': 'Ouvrir les réglages',
  'settings.shortcuts.close': 'Fermer les réglages',
  'settings.key.digits': '1 – 9',
  'settings.key.escape': 'Échap',
  'settings.note': 'Les réglages sont gardés dans ce navigateur, séparément de la forêt.',
  'settings.save': 'Sauvegarde',
  'settings.save.note':
    'La forêt se sauvegarde seule dans ce navigateur. Exporte-la pour en garder une copie, ou pour l’emporter dans un autre navigateur.',
  'settings.save.code': 'Code de sauvegarde',
  'settings.save.placeholder': 'Exporte pour obtenir un code, ou colles-en un ici puis importe-le.',
  'settings.save.export': 'Exporter',
  'settings.save.import': 'Importer',
  'settings.save.reset': 'Recommencer',
  'settings.save.exported': 'Copie ce code et garde-le en lieu sûr.',
  'settings.save.copied': 'Code copié. Garde-le en lieu sûr.',
  'settings.save.empty': 'Colle d’abord un code de sauvegarde.',
  'settings.save.unreadable': 'Ce code est illisible. Rien n’a changé.',
  'settings.save.tooNew': 'Ce code vient d’une version plus récente du jeu. Rien n’a changé.',
  'settings.save.resetConfirm':
    'Effacer cette forêt et recommencer ? Exporte-la d’abord si tu veux en garder une copie.',

  'wiki.section.start': 'Premiers pas',
  'wiki.section.eras': 'Ères',
  'wiki.section.resources': 'Ressources',
  'wiki.section.plants': 'Plantations',
  'wiki.section.discoveries': 'Découvertes',
  'wiki.section.fauna': 'Faune',
  'wiki.section.niches': 'Niches',
  'wiki.section.adaptations': 'Adaptations',
  'wiki.section.spirit': 'Esprit',
  'wiki.section.exchanges': 'Échanges',
  'wiki.section.territory': 'Territoire',
  'wiki.section.memory': 'Mémoire',
  'wiki.section.seasons': 'Temps et saisons',
  'wiki.section.weather': 'Météo',
  'wiki.section.windfalls': 'Événements rares',
  'wiki.section.nitrogen': 'Azote',
  'wiki.section.growth': 'Croissance, eau et lumière',
  'wiki.section.balance': 'Équilibre',
  'wiki.section.threats': 'Menaces',

  'wiki.head.tab': 'Onglet',
  'wiki.head.opens': 'S’ouvre',
  'wiki.head.holds': 'Contenu',
  'wiki.head.era': 'Ère',
  'wiki.head.opensWith': 'S’ouvre avec',
  'wiki.head.brings': 'Apporte',
  'wiki.head.niche': 'Niche',
  'wiki.head.offeredBy': 'Offerte par',
  'wiki.head.species': 'Espèces',
  'wiki.head.season': 'Saison',
  'wiki.head.rain': 'Pluie',
  'wiki.head.weather': 'Météo',
  'wiki.head.lasts': 'Durée',
  'wiki.head.effects': 'Effets',
  'wiki.head.windfall': 'Événement',
  'wiki.head.gives': 'Donne',
  'wiki.head.light': 'Lumière',
  'wiki.head.production': 'Production',
  'wiki.head.plants': 'Plantes',

  'wiki.fact.cost': 'Coût',
  'wiki.fact.available': 'Disponible',
  'wiki.fact.growth': 'Croissance',
  'wiki.fact.produces': 'Produit',
  'wiki.fact.drinks': 'Boit',
  'wiki.fact.storage': 'Stockage',
  'wiki.fact.niches': 'Niches',
  'wiki.fact.light': 'Lumière',
  'wiki.fact.oldAge': 'Vieillesse',
  'wiki.fact.balance': 'Équilibre',
  'wiki.fact.also': 'Aussi',
  'wiki.fact.requires': 'Demande',
  'wiki.fact.unlocks': 'Débloque',
  'wiki.fact.effects': 'Effets',
  'wiki.fact.wants': 'Demande',
  'wiki.fact.constraint': 'Contrainte',
  'wiki.fact.reward': 'Récompense',
  'wiki.fact.surface': 'Surface',
  'wiki.fact.species': 'Espèces',
  'wiki.fact.leadsTo': 'Mène à',
  'wiki.fact.niche': 'Vit dans',
  'wiki.fact.arrives': 'Arrive avec',
  'wiki.fact.eats': 'Mange',
  'wiki.fact.gives': 'Donne',
  'wiki.fact.life': 'Vie',
  'wiki.fact.baseStorage': 'Stockage de départ',
  'wiki.fact.madeBy': 'Produit par',
  'wiki.fact.takenBy': 'Consommé par',
  'wiki.fact.paysFor': 'Sert à payer',
  'wiki.fact.storageFrom': 'Plus de stockage',
  'wiki.fact.seasons': 'Saisons',
  'wiki.fact.loss': 'Perte',
  'wiki.fact.when': 'Quand',
  'wiki.fact.effect': 'Effet',
  'wiki.fact.counter': 'Parade',
  'wiki.fact.upside': 'Revers utile',

  'wiki.factor': '×{factor}',
  'wiki.percent': '{percent} %',
  'wiki.perSecond': '{amount} {resource}/s',
  'wiki.weight': 'pèse {weight} dans l’{balance}',
  'wiki.req.start': 'Dès le départ',
  'wiki.req.none': 'Rien',
  'wiki.req.plant': 'Après {plant} ×{count}',
  'wiki.req.discovery': 'Avec {discovery}',

  'wiki.start.p1':
    'Tu es l’esprit d’une forêt. Fais pousser une friche jusqu’aux bois : chaque ressource vient d’un être vivant, et en nourrit un autre.',
  'wiki.start.murmur':
    'Clique sur {murmur} : +{amount} {sap} à chaque fois, la seule Sève avant la première plante.',
  'wiki.start.grass':
    'Plante des {grass}. Adultes en {duration}, elles changent la lumière et l’eau en Sève.',
  'wiki.start.spores':
    'Le {lichen} libère des Spores, qui paient les découvertes. Chaque ère s’ouvre avec l’une d’elles.',
  'wiki.start.winter': 'Prépare l’hiver : la Sève tombe à ×{factor} et les semis ne poussent plus.',
  'wiki.start.tooltip':
    'Survole une ressource pour voir ce qui la produit, ce qui la consomme et ce qui la multiplie.',
  'wiki.tab.forest.holds': 'Plantations et {murmur}',
  'wiki.tab.mycelium.opens': 'Quand les {spores} apparaissent',
  'wiki.tab.fauna.holds': 'Espèces, {niches} et Appels',

  'wiki.eras.p1':
    'La forêt suit la vraie succession écologique. Chaque ère s’ouvre avec une découverte et apporte de nouvelles plantes et de nouveaux animaux.',
  'wiki.eras.later': 'Ses plantes et ses animaux arrivent dans une prochaine version.',

  'wiki.resources.p1':
    'Chaque ressource a un plafond de stockage : ce qui dépasse est perdu. Plantations, animaux et découvertes relèvent les plafonds. Une ressource apparaît dès que quelque chose la produit.',
  'wiki.resource.rain': 'Pluie',
  'wiki.resource.fallen': 'Arbres tombés',
  'wiki.resource.maturing': 'Maturation',
  'wiki.resource.rotting': 'Bois mort qui pourrit',
  'wiki.resource.droppings': 'Déjections des animaux',
  'wiki.resource.calls': 'Appels',
  'wiki.resource.rots': '{percent} % du stock se perd chaque jour',
  'wiki.season.factor': '{season} ×{factor}',
  'wiki.resource.water.desc': 'La pluie et la rosée. Toutes les plantes qui poussent en boivent.',
  'wiki.resource.sap.desc':
    'La lumière et l’eau changées en sucre : la première monnaie de la forêt.',
  'wiki.resource.humus.desc':
    'Une terre riche, faite par le lichen et les vers de terre. Les grandes plantes en ont besoin.',
  'wiki.resource.nitrogen.desc':
    'Ce qui manque le plus aux forêts tempérées. En terrain ouvert, le trèfle le fixe dans l’air ; sous une forêt fermée, il revient de la matière morte et des animaux.',
  'wiki.resource.litter.desc':
    'Feuilles mortes et tiges sèches, surtout en automne. Les vers de terre s’en nourrissent.',
  'wiki.resource.spores.desc':
    'Libérées par le lichen et les champignons du sol. Elles paient les découvertes.',
  'wiki.resource.nectar.desc': 'Fait par les fleurs, bu par les pollinisateurs et les fourmis.',
  'wiki.resource.seeds.desc':
    'La génération suivante, et la monnaie des plantations plus tardives.',
  'wiki.resource.berries.desc':
    'Fruits des ronces et des noisetiers, et nourriture de secours de bien des animaux. Elles pourrissent vite.',
  'wiki.resource.insects.desc':
    'Nourriture des oiseaux et des hérissons. Trop nombreux, ils deviennent des ravageurs.',
  'wiki.resource.songs.desc':
    'Le chant des oiseaux. Il paie les Appels qui font venir les animaux.',
  'wiki.resource.deadwood.desc':
    'Branches et troncs tombés : champignons, souches et tas de bois en sont faits.',
  'wiki.resource.resin.desc': 'La résine des pins. Elle paie certaines adaptations.',
  'wiki.resource.glow.desc':
    'La lumière des lucioles, des chouettes et des vieux arbres. Elle paie les chênes vénérables et les rituels de l’Esprit.',
  'wiki.resource.rings.desc':
    'Un cerne par an pour chaque chêne vénérable. La forêt se souvient : la Pyrophytie en a besoin.',
  'wiki.resource.amber.desc':
    'De la résine durcie par le temps. Elle paie les clairières sacrées, premières structures anciennes.',
  'wiki.resource.minerals.desc':
    'La pierre broyée par les torrents. Seule la montagne en échange, contre des Graines.',

  'wiki.plants.p1':
    'Les plantations sont les bâtiments de la forêt. Chacune coûte plus cher que la précédente, semis compris. Leur production s’entend par adulte et par seconde, avant saisons, météo et Équilibre.',
  'wiki.plant.costGrowth': '×{factor} par exemplaire possédé',
  'wiki.plant.nitrogen': 'consomme {amount} {nitrogen} en poussant',
  'wiki.plant.instant': 'Adulte tout de suite',
  'wiki.plant.growth': '{days} jours ({duration}) jusqu’à l’âge adulte',
  'wiki.plant.ageing': 'vieillit entre {min} et {max} ans (environ {duration})',
  'wiki.plant.falls': 'tombe environ {years} ans plus tard',
  'wiki.plant.whenOld': 'vieux : {effect}',
  'wiki.plant.fallen': 'laisse {amount} {resource} en tombant',
  'wiki.plant.grazingShield': 'protège de {percent} % du {threat}',
  'wiki.plant.acidLitter':
    'litière acide : −{percent} % d’{humus} pour toute la forêt, −{max} % au plus',

  'wiki.discoveries.p1':
    'Les découvertes se paient en {spores}, dans l’onglet Mycélium, une fois faites celles qu’elles demandent.',
  'wiki.discovery.era': 'ouvre l’{era}',
  'wiki.discovery.treeSeedlingNitrogen':
    'les semis d’arbres demandent {percent} % de {nitrogen} en moins',
  'wiki.discovery.reveals': 'fait apparaître : {resource}',
  'wiki.discovery.balance': 'active l’{balance}',

  'wiki.fauna.p1':
    'Les plantations adultes offrent des {niches}. Dans l’onglet Faune, donne-les aux espèces qui peuvent y vivre : des nouveaux venus arrivent, puis les animaux nourris se reproduisent jusqu’à remplir leurs niches.',
  'wiki.fauna.hunger':
    'Une espèce qui manque de nourriture perd jusqu’à {percent} % par jour, en proportion de ce qui manque. Une seconde nourriture ne couvre que ce que la première ne couvre pas.',
  'wiki.fauna.leaving':
    'Reprends des niches, et les animaux en trop s’en vont : {percent} % de l’excédent chaque jour, une saison environ en tout.',
  'wiki.fauna.shrink':
    'Si des plantations disparaissent, les espèces qui vivent dans leurs niches diminuent d’autant.',
  'wiki.fauna.predation':
    'Les prédateurs ne prennent jamais plus de {percent} % de leurs proies en un jour.',
  'wiki.fauna.hibernation':
    'Les espèces qui hibernent dorment tout l’hiver : elles ne mangent pas, ne donnent rien et ne se reproduisent pas.',
  'wiki.fauna.calls':
    'Un Appel coûte {cost} {songs} et fait venir jusqu’à {count} individus d’un coup dans les niches libres déjà données à l’espèce.',
  'wiki.species.seedBonus': '+{percent} % de {seeds} des plantes, par individu nourri',
  'wiki.species.makesNiches': 'crée {count} niche {niche} chacun',
  'wiki.species.beetles': 'chacun protège les pins des {threat} à {percent} %',
  'wiki.species.plants':
    'chacun plante un {plant} tous les {years} ans environ (réserves oubliées)',
  'wiki.species.births':
    'naissances : {percent} % par jour s’il est nourri, moins à mesure que les niches se remplissent',
  'wiki.species.arrivals':
    'nouveaux venus : {percent} % des niches libres par jour s’il est nourri',
  'wiki.species.hibernates': 'hiberne tout l’hiver',
  'wiki.species.grazer': 'brouteur : gare au {threat}',

  'wiki.niches.p1':
    'Chaque niche accueille un animal. Certaines niches ne viennent qu’avec les vieux arbres, ou sont faites par des animaux.',
  'wiki.niches.plant': '{source} ×{count}',
  'wiki.niches.old': '{source} ×{count}, vieux',
  'wiki.niches.made': '{source} ×{count} chacun',

  'wiki.spirit.p1':
    'Les rituels se paient en {glow} dans l’onglet Esprit. Chacun change la forêt pour quelques jours ou une saison entière, puis s’estompe.',
  'wiki.spirit.prices':
    'Un rituel coûte ×{factor} de plus à chaque fois qu’on le lance dans la même année ; les prix redescendent au début de chaque année. Relancer un rituel en cours ajoute toute sa durée. Les semis se reposent toujours l’hiver, bénis ou non (voir {growth}).',
  'wiki.exchanges.p1':
    'L’onglet Échanges s’ouvre avec {discovery}. Les migrateurs passent en ces saisons : {seasons}, pendant les {days} premiers jours de chacune. Tant qu’ils sont là, chaque voisin peut être payé autant de fois qu’on veut.',
  'wiki.exchanges.trust':
    'Chaque voisin commence à {start} de confiance sur {max}, et chaque échange ajoute {per}. À partir de {from}, un voisin donne {percent} % de plus.',
  'wiki.exchanges.corridor':
    'Un corridor écologique ({cost}) garde un voisin ouvert toute l’année.',
  'wiki.exchanges.village':
    'Le village oublie : sa confiance baisse de {loss} chaque année. Sous {below}, il coupe {cuts} arbre adulte à la lisière chaque saison (jamais un arbre-mère ni un vénérable).',
  'wiki.territory.p1':
    'L’onglet Territoire s’ouvre avec {discovery}. Chaque terre colonisée ajoute de la surface : les mêmes couronnes en couvrent moins, et la canopée se rouvre (voir {canopy}). Chacune loge aussi une espèce qui lui est propre.',
  'wiki.territory.cost':
    'La première terre coûte {cost} ; chaque terre colonisée rend la suivante ×{factor} plus chère.',
  'wiki.memory.p1':
    'L’onglet Mémoire s’ouvre avec {discovery}. Ses rituels se paient en {rings}, les mêmes que demande la Pyrophytie : chaque cerne dépensé ici retarde le Feu.',
  'wiki.memory.amber':
    'Dès que la forêt se souvient, {percent} de la {resin} stockée devient de l’{amber} chaque jour. Les pins entretiennent la résine.',
  'wiki.memory.prices':
    'Chaque usage coûte ×{factor} de plus que le précédent, et le prix ne redescend pas avant le Feu. Un long été commence quand l’automne devrait arriver : le calendrier revient en été.',
  'wiki.adaptations.p1':
    'Les adaptations sont des changements durables de toute la forêt, payés une fois dans l’onglet Adaptations.',
  'wiki.adaptation.frost': 'les fleurs ignorent le {threat}',
  'wiki.adaptation.beetles': 'les {threat} font {percent} % de dégâts en moins',

  'wiki.seasons.p1':
    'Un jour de jeu dure {day}. Une saison dure {days} jours ({season}) et une année compte {seasons} saisons ({year}).',
  'wiki.seasons.p2': 'Les saisons multiplient la pluie et ce que produisent les plantes :',
  'wiki.seasons.paused': 'Saison de dormance : {season}. Les semis n’y poussent pas.',
  'wiki.seasons.mast':
    'Tous les {min} à {max} ans, au hasard, vient une année de glandée : arbustes et arbres fructifient ensemble, {seeds} ×{factor} toute l’année.',
  'wiki.seasons.offline':
    'Quand le jeu est fermé, la forêt continue de vivre : jusqu’à {duration} sont rattrapées à ton retour.',

  'wiki.weather.p1':
    'Chaque jour a sa météo, tirée au hasard pour quelques jours. Le journal annonce la veille les météos menaçantes. Les chances sont celles de chaque nouvelle météo tirée dans la saison.',
  'wiki.nitrogen.p1':
    'L’{nitrogen} est ce qui manque le plus aux forêts tempérées. Il suit la succession : en terrain ouvert, les fixateurs d’azote ({fixers}) le prennent dans l’air ; sous une forêt fermée, il revient surtout de la matière morte et des animaux, comme dans une vraie vieille forêt.',
  'wiki.nitrogen.fixers':
    'Le trèfle vit avec des bactéries dans ses racines, qui fixent l’azote de l’air. Comme toute plante de soleil, il en fixe moins sous la canopée, et d’autant moins que le sol est riche : son débit est multiplié par la part du stockage encore vide, si bien qu’il ne le remplit jamais seul.',
  'wiki.nitrogen.decomposers':
    'Les décomposeurs ({decomposers}) libèrent l’azote de la matière morte, et chaque unité de {deadwood} qui pourrit en rend {amount}. Rien ne vient d’eux pendant une {drought}, car un sol sec ne décompose plus, et la litière acide des pins les freine comme l’Humus.',
  'wiki.list.or': ' ou ',
  'wiki.list.and': ' et ',
  'wiki.nitrogen.reveal':
    'Il apparaît avec {discovery} : avant, rien n’en produit ni n’en consomme.',
  'wiki.nitrogen.growth':
    'Les semis consomment de l’azote en poussant, réparti sur toute leur croissance : un arbre en demande bien plus qu’une fleur (voir chaque plante). Ils n’en prennent pas l’hiver, quand ils ne poussent pas. Tant qu’il y a du stock, chacun reçoit tout ce qu’il lui faut ; stock vide, ils se partagent ce qui arrive et poussent à {starved} % de leur vitesse, plus {rest} % selon leur part.',
  'wiki.nitrogen.mycorrhizae':
    'Avec {discovery}, les champignons apportent l’azote aux jeunes arbres qu’ils relient : les semis d’arbres en demandent {percent} % de moins.',
  'wiki.nitrogen.leaching':
    'La pluie lessive l’azote du sol : chaque jour de {weathers}, {percent} % du stock part avec l’eau.',
  'wiki.nitrogen.droppings':
    'Chaque autre animal en rend {amount} par an dans ses déjections. La {river} en échange aussi : les saumons qui remontent les rivières apportent l’azote de la mer. Et un {storm} en apporte parfois : l’éclair le fixe dans l’air.',
  'wiki.windfalls.p1':
    'De temps en temps, quelque chose de rare se produit dans la forêt et attend {wait} dans le journal : clique dessus pour l’attraper. Chaque jour de jeu, il y a {chance} de chances qu’il en vienne un quand aucun n’attend, soit environ un toutes les {every}. En manquer un ne coûte rien, et pendant que le jeu est fermé, ils passent sans qu’on les voie.',
  'wiki.windfalls.p2':
    'Chacun ne peut venir qu’une fois apparue la ressource qu’il donne, et tant que son stockage a de la place. Il donne une part de ce stockage, sans dépasser ce que le stockage peut encore contenir.',
  'wiki.windfalls.gives': '{percent} % du stockage de {resource}',
  'wiki.windfalls.missed': 'manqué, {percent} % en arrive quand même',
  'wiki.windfalls.weather':
    'Certains ne viennent qu’avec leur météo, à une place à eux : ils n’attendent pas les autres et ne les empêchent pas de venir. Chaque jour de {weather}, {chance} de chances d’un {name}. Manqué, il donne quand même {missed} % de ce qu’il aurait donné.',
  'wiki.weather.days': '{min} à {max} jours',
  'wiki.weather.rain': 'pluie ×{factor}',
  'wiki.weather.drinking': 'les plantes boivent ×{factor}',
  'wiki.weather.unless': 'sauf avec {adaptation}',
  'wiki.weather.threat': 'risque : {threat}',
  'wiki.weather.announced': 'annoncée la veille',
  'wiki.weather.none': 'rien de particulier',

  'wiki.growth.stages':
    'Une plantation commence en semis : elle boit, mais ne donne encore rien. Passé la moitié de sa croissance, elle est jeune et donne {percent} %, puis elle devient adulte.',
  'wiki.growth.trees':
    'Les arbres vieillissent au hasard, après bien des années. Un vieil arbre donne davantage (voir chaque arbre), puis tombe et laisse du {deadwood} derrière lui.',
  'wiki.growth.water':
    'La pluie apporte {amount} {water}/s, multipliée par la saison et la météo. Les plantes qui boivent, semis compris, se partagent ce qu’il y a : quand le stock est vide, elles ne produisent qu’en proportion de ce qui arrive. En été, gare à la {drought}.',
  'wiki.growth.canopy':
    'Les couronnes des arbres couvrent le sol. La canopée est la part du terrain sous les couronnes, pour un terrain de {surface} (plus avec le Territoire), et elle ne dépasse jamais {max} %.',
  'wiki.growth.formula': 'canopée = min({max} %, Σ couronnes ÷ {surface})',
  'wiki.growth.sun': 'Plantes de soleil',
  'wiki.growth.shade': 'Plantes d’ombre',
  'wiki.growth.sunFactor': '×(1 − canopée)',
  'wiki.growth.shadeFactor': '×({base} + canopée), ×1 au plus',
  'wiki.growth.tradeoff':
    'Fermer la forêt étouffe la prairie qui l’a fait naître : c’est le grand choix du milieu de partie.',

  'wiki.balance.p1':
    'L’Équilibre mesure la biodiversité : c’est le nombre effectif d’espèces. Dix espèces à parts égales valent 10 ; une espèce qui écrase toutes les autres le fait tomber près de 1.',
  'wiki.balance.p2':
    'Il compte dès la découverte {discovery}. Chaque point au-dessus de 1 ajoute {percent} % à tout ce que produit le vivant.',
  'wiki.balance.p3':
    'Les plantes comptent par biomasse, adultes seulement ; les animaux par population, dès un individu. Chaque groupe pèse pour moitié. Chaque plantation et chaque espèce plus haut indique son poids.',
  'wiki.balance.formula': 'D = exp(−Σ pᵢ × ln pᵢ)   →   production × (1 + {bonus} × (D − 1))',
  'wiki.balance.tip':
    'La monoculture rapporte vite, puis se paie : fais pousser beaucoup de sortes de plantes et donne des niches à beaucoup d’espèces.',

  'wiki.threats.p1':
    'Les menaces naissent des déséquilibres, et le journal les signale. Les menaces météo sont annoncées la veille. Chacune a sa parade.',
  'wiki.threat.drought.name': 'Sécheresse',
  'wiki.threat.storm.name': 'Chablis',
  'wiki.threat.beetles.name': 'Scolytes',
  'wiki.threat.lightning.name': 'Foudre',
  'wiki.threat.overgrazing.name': 'Surpâturage',
  'wiki.threat.pests.name': 'Ravageurs',
  'wiki.threat.saturation.name': 'Sol saturé',
  'wiki.threat.frost.name': 'Gel tardif',
  'wiki.threat.weatherDays': 'Météo : {weather}',
  'wiki.threat.shield': '{name} : −{percent} %',
  'wiki.threat.shieldEach': '{name} : −{percent} % chacun',
  'wiki.threat.predator': '{name} chasse les brouteurs',
  'wiki.threat.drought.when': 'En été, quand l’{water} passe sous {percent} % de son stockage',
  'wiki.threat.drought.effect':
    'les plantes assoiffées produisent ×{factor}, et {percent} % des semis sèchent chaque jour, mais une sorte qui n’a encore aucun adulte garde toujours son dernier semis',
  'wiki.threat.storm.effect':
    'chaque jour de tempête, un vieil arbre tombe avec {old} % de chance, un arbre adulte avec {adult} %',
  'wiki.threat.storm.counter': 'des arbres d’âges variés',
  'wiki.threat.storm.upside': 'du {deadwood}, et la canopée se rouvre',
  'wiki.threat.beetles.when':
    'Au moins {pine} ×{count}, soit {percent} % des arbres ou plus, pendant une {drought} ou une {heatwave}',
  'wiki.threat.beetles.warning':
    'une alerte le premier jour, une épidémie si cela dure {days} jours de suite',
  'wiki.threat.beetles.deaths':
    'chaque jour d’épidémie, chaque pin meurt avec {percent} % de chance',
  'wiki.threat.beetles.end': 'fin après {days} jours calmes',
  'wiki.threat.beetles.max': '−{percent} % au plus en tout',
  'wiki.threat.beetles.mix': 'mélanger les essences',
  'wiki.threat.lightning.effect':
    '{percent} % de chance par jour : 1 à {max} plantations d’une même sorte brûlent, mais au moins {spared} de cette sorte reste toujours debout',
  'wiki.threat.lightning.counter':
    'chaque {pond} réduit le risque de {percent} %, −{max} % au plus',
  'wiki.threat.overgrazing.when': 'Les brouteurs occupent plus de {percent} % des niches {niche}',
  'wiki.threat.overgrazing.effect':
    'les semis poussent moins vite, jusqu’à ×{factor} quand les niches sont pleines',
  'wiki.threat.saturation.when': '{nitrogen} au-dessus de {percent} % de son stockage',
  'wiki.threat.saturation.effect':
    '{plants} produisent ×{factor} : l’excès d’azote les tue, ce qui en fait des indicateurs de pollution',
  'wiki.threat.saturation.warning': 'le journal prévient dès {percent} %',
  'wiki.threat.saturation.counter':
    'planter, puisque les semis le consomment en poussant, et laisser la pluie le lessiver (voir {nitrogen})',
  'wiki.threat.pests.when': '{insects} au-dessus de {percent} % de leur stockage',
  'wiki.threat.pests.effect': 'la {sap} baisse, jusqu’à −{percent} % quand le stockage est plein',

  'wiki.section.fire': "L'Incendie",
  'wiki.tab.fire.opens': 'En {era}',
  'wiki.tab.fire.holds': '{fire} et la banque de graines',
  'wiki.head.plantation': 'Plantation',
  'wiki.head.biomass': 'Biomasse',
  'wiki.fact.levels': 'Niveaux',
  'wiki.fire.p1':
    "L'Incendie brûle toute la forêt jusqu'à la terre nue, et une nouvelle commence. Il est possible dès {era}, mais ne rapporte vraiment qu'une fois la forêt bien lourde : chênes, hêtres, vénérables.",
  'wiki.fire.ash':
    'Ce qui brûle devient Cendre : chaque point ajoute {bonus} % à toute la production, dans chaque forêt suivante, pour toujours. Découvertes qui la multiplient : {boosters}.',
  'wiki.fire.ashFormula': 'Cendre = plancher((biomasse − {threshold}) / {per})',
  'wiki.fire.ageing':
    'La Cendre nourrit aussi le sol : chaque point fait vieillir ces arbres {bonus} % plus vite : {trees}. Les forêts suivantes atteignent leurs vénérables plus tôt, Feu après Feu.',
  'wiki.fire.seeds':
    "La diversité devient des graines dormantes : une par espèce vivante au-delà de {threshold}. Une plante compte dès qu'elle a un adulte, un animal dès qu'il a au moins un individu.",
  'wiki.fire.trials':
    'Avec {perk}, un Incendie peut lancer une Épreuve : la forêt suivante pousse sous une contrainte jusqu’au prochain Feu. La Cendre n’y agit qu’à {ash} %. Atteindre {era} malgré elle réussit l’Épreuve pour de bon : une récompense durable et {seeds} Graines dormantes.',
  'wiki.fire.kept':
    "Ce qui survit à l'Incendie : la Cendre, les graines dormantes, la banque de graines et le carnet naturaliste. Tout le reste brûle : plantations, animaux, découvertes, adaptations et ressources, et le calendrier repart de zéro. Biomasse de chaque plantation vivante :",
  'wiki.fire.bank':
    "La banque de graines vend des avantages contre des graines dormantes. Ils sont gardés pour toujours. Chaque graine dormante gardée sans la dépenser ajoute {bonus} % à toute la production. Les coups de pouce de départ (sol fertile, mémoire du lichen) s'appliquent dès l'achat, puis au début de chaque forêt.",

  'debug.title': 'Debug',
  'debug.speed': 'Vitesse',
  'debug.skipSeason': 'Sauter une saison',
  'debug.fill': 'Remplir les ressources',
  'debug.windfall': 'Événement rare',
  'debug.weather': 'Météo suivante',
};
