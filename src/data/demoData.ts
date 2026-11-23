export type AgeGroup = '3-5 ans' | '6-8 ans' | '9-12 ans';

export interface PourquoiAnswer {
  shortAnswer: string;
  metaphor: string;
  followUpTip: string;
}

export interface PourquoiPreset {
  id: string;
  question: string;
  category: string;
  answersByAge: Record<AgeGroup, PourquoiAnswer>;
}

export interface InteractiveStoryPreset {
  id: string;
  label: string;
  childName: string;
  companion: string;
  dayEvent: string;
  duration: '3 min' | '5 min';
  title: string;
  part1: string;
  choiceA: string;
  choiceB: string;
  endingA: {
    part2: string;
    goodnightWhisper: string;
  };
  endingB: {
    part2: string;
    goodnightWhisper: string;
  };
}

export interface AntiCriseResult {
  calmingBreath: string;
  challengeTitle: string;
  challengeScript: string;
  roleplayTitle: string;
  roleplayScript: string;
  whyItWorks: string;
}

export interface AntiCrisePreset {
  id: string;
  situation: string;
  shortLabel: string;
  contextTag: string;
  result: AntiCriseResult;
}

// 5 Questions "Pourquoi ?" pré-intégrées (avec adaptation par tranche d'âge)
export const POURQUOI_PRESETS: PourquoiPreset[] = [
  {
    id: 'ciel-bleu',
    question: 'Pourquoi le ciel est bleu ?',
    category: 'Nature & Sciences',
    answersByAge: {
      '3-5 ans': {
        shortAnswer:
          "La lumière du soleil a toutes les couleurs de l'arc-en-ciel cachées dedans. Quand elle traverse l'air au-dessus de nous, c'est la couleur bleue qui adore rebondir partout dans le ciel !",
        metaphor:
          "C'est comme si le soleil lançait plein de balles de toutes les couleurs, mais que seules les petites balles bleues sautaient comme des trampolines sur les gouttes d'air.",
        followUpTip:
          'S’il redemande « Et pourquoi ? », propose-lui de chercher ensemble 3 objets bleus dans la pièce avant de regarder par la fenêtre.',
      },
      '6-8 ans': {
        shortAnswer:
          "La lumière du soleil semble blanche, mais elle contient toutes les couleurs de l'arc-en-ciel. En entrant dans l'atmosphère de la Terre, la couleur bleue se disperse dans tous les sens beaucoup plus que le rouge ou le jaune.",
        metaphor:
          "Imagine une grande passoire magique dans le ciel : les couleurs rouges passent tout droit, tandis que le bleu s'éparpille en millions de petites étincelles au-dessus de nos têtes.",
        followUpTip:
          'Demande-lui : « À ton avis, pourquoi le ciel devient orange le soir au coucher du soleil ? » (Parce que la lumière voyage plus longtemps dans l’air !)',
      },
      '9-12 ans': {
        shortAnswer:
          "La lumière blanche du Soleil est composée d'ondes de différentes longueurs. Les ondes bleues sont très courtes et nerveuses : elles percutent les molécules de gaz de notre atmosphère et ricochant dans toutes les directions (c'est la diffusion de Rayleigh).",
        metaphor:
          "Dans une foule dense, un adulte à grandes enjambées (le rouge) trace tout droit, alors qu'un petit chien plein d'énergie (le bleu) rebondit entre toutes les jambes et se fait voir partout.",
        followUpTip:
          'Tu peux rebondir en lui demandant : « Sur la Lune, où il n’y a pas d’atmosphère, de quelle couleur est le ciel même en plein jour ? » (Tout noir !)',
      },
    },
  },
  {
    id: 'impots',
    question: "C'est quoi les impôts ?",
    category: 'Vie quotidienne',
    answersByAge: {
      '3-5 ans': {
        shortAnswer:
          "Les impôts, c'est une grande tirelire que tous les grands remplissent ensemble pour payer ce qui sert à tout le monde : ton école, les camions de pompiers et les toboggans du parc.",
        metaphor:
          "C'est comme quand chacun apporte un ingrédient à la fête de l'école pour faire un immense gâteau que tout le monde peut partager.",
        followUpTip:
          'S’il redemande « Et pourquoi ? », demande-lui : « Si tu devais construire un nouveau parc dans la rue, qu’est-ce que tu mettrais dedans avec la tirelire commune ? »',
      },
      '6-8 ans': {
        shortAnswer:
          "Les impôts sont une part de l'argent que les adultes gagnent ou dépensent et qu'ils mettent dans une caisse commune du pays. Cet argent permet de payer les professeurs, les hôpitaux, les routes et l'éclairage des rues.",
        metaphor:
          "Imagine une cabane géante construite avec tous tes amis : si chacun donne deux planches et trois clous, tout le monde profite d'un château incroyable qu'aucun enfant n'aurait pu bâtir tout seul.",
        followUpTip:
          'Faites le jeu du détective : citez ensemble 3 choses gratuites que vous avez utilisées aujourd’hui grâce aux impôts (trottoir, école, bibliothèque).',
      },
      '9-12 ans': {
        shortAnswer:
          "Les impôts et les taxes sont la contribution financière des citoyens et des entreprises au budget de l'État et des communes. Ils financent les services publics (éducation, santé, sécurité, transports) et aident les personnes qui traversent des difficultés.",
        metaphor:
          "C'est l'abonnement collectif d'un pays : au lieu que chaque famille doive payer un péage devant son trottoir ou embaucher son propre pompier privé, on mutualise les coûts selon les moyens de chacun.",
        followUpTip:
          'S’il creuse encore : « Si tu étais maire de notre ville avec un budget de 100 jetons, combien en mettrais-tu pour le sport, les écoles et la nature ? »',
      },
    },
  },
  {
    id: 'mourir',
    question: 'Pourquoi les gens meurent ?',
    category: 'Émotions & Grandes questions',
    answersByAge: {
      '3-5 ans': {
        shortAnswer:
          "Tout ce qui est vivant dans la nature naît, grandit, vit longtemps et finit un jour par s'arrêter quand son corps est très, très fatigué, le plus souvent quand on est très vieux. Mais l'amour qu'on a dans le cœur, lui, ne s'arrête jamais.",
        metaphor:
          "C'est comme une jolie fleur du jardin ou une feuille d'automne : elle brille, elle danse au soleil, puis elle se repose pour laisser la place aux nouvelles petites pousses.",
        followUpTip:
          'Rassure-le toujours physiquement (un câlin) : souvent, un petit qui pose cette question veut surtout vérifier que ses parents sont en bonne santé et là pour s’occuper de lui.',
      },
      '6-8 ans': {
        shortAnswer:
          "La mort fait partie du cycle naturel de la vie pour les plantes, les animaux et les humains. Après une très longue vie, le corps s'use et le cœur s'arrête de battre. C'est normal de trouver cela triste ou impressionnant, mais les souvenirs et l'amour restent bien vivants en nous.",
        metaphor:
          "C'est comme un beau livre d'histoire : même quand on arrive à la dernière page, l'histoire existe toujours dans notre tête et on peut se la raconter quand on veut.",
        followUpTip:
          'Demande-lui doucement : « Qu’est-ce qui t’a fait penser à cette question aujourd’hui ? » pour écouter ce qui le préoccupe vraiment.',
      },
      '9-12 ans': {
        shortAnswer:
          "Biologiquement, nos cellules se renouvellent pendant des dizaines d'années, puis finissent par vieillir. C'est aussi ce cycle des générations qui permet à la Terre d'accueillir de nouveaux enfants, de nouvelles idées et de rendre chaque moment de la vie précieux.",
        metaphor:
          "Imagine une course de relais : chaque coureur donne le meilleur de lui-même sur sa portion de piste, puis transmet le témoin à la génération suivante sous forme de souvenirs, de valeurs et d'amour.",
        followUpTip:
          'Demande-lui : « Selon toi, qu’est-ce qui fait qu’une personne continue de vivre dans la mémoire de ceux qui l’aiment ? »',
      },
    },
  },
  {
    id: 'lune-suit',
    question: 'Pourquoi la Lune nous suit quand on roule en voiture ?',
    category: 'Nature & Sciences',
    answersByAge: {
      '3-5 ans': {
        shortAnswer:
          "La Lune est tellement loin et tellement grande dans le ciel qu'on la voit toujours au même endroit, pendant que les arbres et les maisons tout près défilent très vite à côté de la vitre !",
        metaphor:
          "Elle joue à la veilleuse géante qui veille sur notre voiture du début jusqu'à la fin du voyage.",
        followUpTip:
          'Propose-lui de cacher la Lune avec son pouce en fermant un œil, puis d’ouvrir l’autre œil pour la voir « sauter » !',
      },
      '6-8 ans': {
        shortAnswer:
          "C'est une illusion d'optique ! Les arbres au bord de la route sont tout proches, donc on les dépasse en une seconde. Mais la Lune est à près de 400 000 kilomètres : même quand la voiture avance, notre angle de vue vers elle ne change presque pas.",
        metaphor:
          "Quand tu marches dans ta chambre, ta table de nuit passe vite derrière toi, mais la grande montagne qu'on voit au loin par la fenêtre semble rester immobile à côté de toi.",
        followUpTip:
          'S’il redemande « Et pourquoi ? », demande-lui si la Lune continue de nous voir si on tourne à gauche au prochain carrefour.',
      },
      '9-12 ans': {
        shortAnswer:
          "Ce phénomène s'appelle la parallaxe. Plus un objet est proche de ton œil, plus sa position apparente change vite quand tu te déplaces. Comme la Lune est située à 384 400 km, un trajet de quelques kilomètres en voiture ne modifie quasiment pas son angle dans ton champ visuel : ton cerveau en déduit qu'elle avance avec nous.",
        metaphor:
          "C'est exactement l'astuce utilisée dans les jeux vidéo en 2D (le scrolling parallaxe) : l'herbe au premier plan défile à toute vitesse alors que le décor de montagnes au fond bouge à peine.",
        followUpTip:
          'Astuce d’observation : « Regarde un lampadaire à 10 mètres, une colline à 2 km et la Lune : lequel défile le plus vite ? »',
      },
    },
  },
  {
    id: 'dormir',
    question: 'Pourquoi on est obligé de dormir la nuit ?',
    category: 'Corps & Sommeil',
    answersByAge: {
      '3-5 ans': {
        shortAnswer:
          "Quand tu dors, ton corps fabrique de la magie pour te faire grandir et ton cerveau range tous les beaux souvenirs de ta journée dans des petits tiroirs tout propres !",
        metaphor:
          "Ton corps est comme une petite voiture électrique ou une lampe magique : la nuit, il se branche sous la couette pour recharger ses batteries à fond.",
        followUpTip:
          'Murmure-lui : « À ton avis, quel joli souvenir d’aujourd’hui ton cerveau va ranger sur l’étagère des rêves ce soir ? »',
      },
      '6-8 ans': {
        shortAnswer:
          "La nuit, pendant que tu te reposes, ton cerveau trie tout ce que tu as appris à l'école et en jouant, répare tes muscles et libère l'hormone qui te fait grandir de quelques millimètres !",
        metaphor:
          "Imagine une bibliothèque après une grande fête : la nuit, une petite équipe de lutins silencieux vient remettre chaque livre sur la bonne étagère pour que tout soit prêt demain matin.",
        followUpTip:
          'Demande-lui en chuchotant : « Quel super-pouvoir aimerais-tu essayer dans ton rêve cette nuit ? »',
      },
      '9-12 ans': {
        shortAnswer:
          "Le sommeil est un atelier de maintenance ultra-actif : ton cerveau consolide ta mémoire à long terme, nettoie les toxines accumulées pendant la journée et ton hypophyse sécrète l'hormone de croissance et renforce ton système immunitaire.",
        metaphor:
          "C'est comme la mise à jour nocturne d'un ordinateur : tant que l'écran reste allumé avec 50 applications ouvertes, il chauffe et ralentit ; il faut le mode veille pour installer les nouvelles compétences.",
        followUpTip:
          'Partage ce fait étonnant : « Savais-tu que les dauphins endorment seulement une moitié de leur cerveau à la fois pour continuer à remonter respirer ? »',
      },
    },
  },
];

// 2 Histoires du soir interactives pré-intégrées (Mode Démo Hors-Ligne)
export const STORY_PRESETS: InteractiveStoryPreset[] = [
  {
    id: 'foret-lucioles',
    label: 'Léo & Plume : Le sentier des lucioles',
    childName: 'Léo',
    companion: 'son petit ours Plume',
    dayEvent: 'le grand château de feuilles au parc',
    duration: '3 min',
    title: 'Léo, Plume et le Vallon des Lucioles Dorées',
    part1:
      "Ce soir-là, alors que le ciel prenait une douce couleur de myrtille, Léo serrait contre lui son petit ours Plume. Après avoir construit un grand château de feuilles au parc pendant la journée, une brise tiède souleva doucement le rideau de la chambre.\n\nSur le rebord de la fenêtre, un minuscule tapis de mousse veloutée les attendait. En posant le pied dessus, Léo et Plume glissèrent sans bruit jusqu'à une clairière paisible où l'air sentait le miel chaud et la camomille.\n\nAu milieu du chemin, deux lueurs douces apparurent dans le silence du soir...",
    choiceA: 'Ouvrir la petite porte en écorce qui brille doucement',
    choiceB: 'Suivre le petit hérisson endormi sur le sentier de mousse',
    endingA: {
      part2:
        "Léo poussa délicatement la petite porte en écorce. Derrière elle se cachait la bibliothèque des nuages endormis : des centaines de coussins moelleux flottaient lentement au rythme d'une pluie d'étoiles silencieuse.\n\nPlume s'installa au creux d'un nuage couleur d'ambre et poussa un long bâillement tout doux. Léo sentit ses paupières devenir délicieusement lourdes, bercé par le murmure régulier du vent dans les branches.",
      goodnightWhisper:
        'Ferme doucement les yeux comme Plume, respire lentement... la forêt veille sur tes rêves. Bonne nuit.',
    },
    endingB: {
      part2:
        "Léo et Plume suivirent à petits pas feutrés le petit hérisson. Celui-ci les guida jusqu'au bord d'un ruisseau d'eau tiède où flottaient des nénuphars lumineux qui servaient de veilleuses aux poissons endormis.\n\nLe petit hérisson se roula en boule dans un nid de feuilles sèches en soupirant d'aise. En l'écoutant respirer si calmement, Léo et Plume sentirent une douce chaleur envelopper leurs épaules jusqu'au bout des orteils.",
      goodnightWhisper:
        'Tout est calme, tout est doux. Laisse ton souffle ralentir comme l’eau du ruisseau... très belle nuit.',
    },
  },
  {
    id: 'train-nuages',
    label: 'Mila & Biscotte : Le petit train des étoiles',
    childName: 'Mila',
    companion: 'son lapin Biscotte aux longues oreilles',
    dayEvent: 'le dessin de fusée multicolore',
    duration: '5 min',
    title: 'Mila, Biscotte et le Train de Velours Nocturne',
    part1:
      "La maison tout entière commençait à s'endormir. Mila caressait les longues oreilles toutes douces de son lapin Biscotte en repensant au grand dessin de fusée multicolore qu'elle avait colorié dans l'après-midi.\n\nTout à coup, un tintement cristallin, léger comme une clochette de neige, résonna près de son oreiller. C'était le Train de Velours Nocturne, une petite locomotive couleur crème qui avançait sur des rails de nuages sans faire le moindre bruit.\n\nLe contrôleur, un vieux hibou aux lunettes dorées, salua poliment Mila et Biscotte avant de leur proposer deux wagons spéciaux pour la nuit...",
    choiceA: 'Monter dans le wagon-planétarium aux coussins géants',
    choiceB: 'Explorer le wagon-jardin où chantent les grillons doux',
    endingA: {
      part2:
        "Mila et Biscotte s'enfoncèrent dans les coussins géants du wagon-planétarium. Au plafond de verre, les constellations dessinaient lentement des animaux de lumière qui saluaient la petite fille d'un clignement d'étoile.\n\nLe balancement régulier du train sur les nuages faisait « chouk-chouk... chouk-chouk... » de plus en plus lentement. Biscotte posa sa patte sur la main de Mila et ferma les yeux avec un petit soupir de bonheur.",
      goodnightWhisper:
        'Le train des nuages ralentit jusqu’à ton lit... laisse tes paupières se fermer, fais de merveilleux rêves.',
    },
    endingB: {
      part2:
        "Dans le wagon-jardin, l'herbe était tiède comme une couverture sortie du sèche-linge. Des fleurs de lune s'ouvraient lentement en diffusant un parfum léger de vanille et de fleur d'oranger pendant qu'un grillon jouait une berceuse toute lente.\n\nBiscotte blottit son museau contre l'épaule de Mila. À chaque note de la berceuse, le corps de Mila devenait plus lourd, plus détendu et parfaitement en sécurité sous la grande voûte étoilée.",
      goodnightWhisper:
        'Écoute le silence apaisant de la nuit... tu es bien au chaud, tout va bien. Bonne nuit.',
    },
  },
];

// 4 Scénarios "Anti-Crises" par le jeu pré-intégrés (Mode Démo Hors-Ligne)
export const ANTICRISE_PRESETS: AntiCrisePreset[] = [
  {
    id: 'brossage-dents',
    situation: 'Ne veut pas se brosser les dents',
    shortLabel: 'Refuse de se brosser les dents',
    contextTag: 'Routine du soir',
    result: {
      calmingBreath:
        'Inspire 3 secondes par le nez : ton calme est contagieux, transforme la salle de bain en terrain de jeu.',
      challengeTitle: 'Le Scanner à Micro-Monstres de Menus',
      challengeScript:
        'Prends la brosse à dents comme un détecteur spatial : « Bip-bip-bip ! Mon radar détecte un bout de purée invisible caché derrière la dent du fond à gauche ! Ouvre grand, j’ai exactement 20 secondes pour l’attraper avant qu’il ne construise sa cabane ! »',
      roleplayTitle: 'La Brosse à Dents qui a oublié sa route',
      roleplayScript:
        'Fais parler la brosse à dents avec une petite voix rigolote en la posant (doucement) sur ton front ou sur son oreille : « Mais... c’est pas les dents ici, c’est une oreille ! Vite, guide-moi vers les vraies dents ! »',
      whyItWorks:
        'Le rire fait chuter instantanément le cortisol (hormone du stress) et redonne à l’enfant le sentiment de contrôler l’action.',
    },
  },
  {
    id: 'aller-au-lit',
    situation: "Refuse d'aller au lit",
    shortLabel: "Refuse d'aller au lit",
    contextTag: 'Coucher',
    result: {
      calmingBreath:
        'Baisse ta voix d’un ton et ralentis tes gestes : plus tu parles bas, plus l’enfant baisse sa garde.',
      challengeTitle: 'Le Transport Express en Mode Colis Précieux',
      challengeScript:
        'Annonce à voix basse : « Attention, livraison spéciale d’un colis ultra-fragile jusqu’au lit ! Est-ce que tu choisis la livraison "Tapis Volant", "Marche au Ralenti d’Astronaute" ou "Petit Train attaché à mes épaules" ? »',
      roleplayTitle: 'Le Lit qui refuse qu’on dorme dedans',
      roleplayScript:
        'Fais parler l’oreiller ou la couette : « Oh non, pitié, pas d’enfant sur moi ce soir, je veux rester tout plat et tout froid ! Ne te glisse surtout pas sous ma couette ! »',
      whyItWorks:
        'Offrir un choix de déplacement ou utiliser la psychologie inversée ludique contourne l’opposition frontale du « Non ! ».',
    },
  },
  {
    id: 'habiller-matin',
    situation: "Ne veut pas s'habiller",
    shortLabel: "Ne veut pas s'habiller",
    contextTag: 'Rush du matin',
    result: {
      calmingBreath:
        'Relâche tes épaules : 30 secondes de jeu font gagner 10 minutes de négociation tendue.',
      challengeTitle: 'Le Défi Yeux Fermés du Magicien',
      challengeScript:
        'Cache-toi les yeux avec les mains : « Je parie que tu es incapable d’enfiler ton pantalon avant que je compte jusqu’à 12 les yeux fermés ! Attention, si j’ouvre les yeux et que tes pieds dépassent, je fais la statue surprise ! 1... 2... 3... »',
      roleplayTitle: 'Le Pull Glouton qui a faim de bras',
      roleplayScript:
        'Fais bouger les manches du pull comme une marionnette affamée : « Miam miam, j’ai trop faim d’un bras droit bien chaud ! Où est passé ce bras ? Rooooh, il m’a échappé ! »',
      whyItWorks:
        'Le défi ludique active le circuit de la récompense et de la fierté autonome au lieu du rapport de force.',
    },
  },
  {
    id: 'colere-magasin',
    situation: 'Colère au magasin',
    shortLabel: 'Colère ou frustration au magasin',
    contextTag: 'Sorties & Courses',
    result: {
      calmingBreath:
        'Oublie le regard des passants : connecte-toi uniquement à ton enfant en te mettant à sa hauteur.',
      challengeTitle: 'La Photo Magique dans le Carnet des Envies',
      challengeScript:
        'Sors ton téléphone ou fais un cadre avec tes doigts : « Wouah, tu l’adores vraiment ce jouet ! Viens, on le prend en photo (ou on l’enregistre dans la Liste Magique des Anniversaires) et tu me dis quelle note sur 10 d’étoiles tu lui donnes ! »',
      roleplayTitle: 'La Mission Agent Secret du Rayon',
      roleplayScript:
        'Chuchote en mode complice : « Chuuut, mission urgente Agent Secret : j’ai besoin d’un expert capable de trouver les 3 bananes les plus courbées du magasin en moins de 25 secondes. Top chrono ! »',
      whyItWorks:
        'Valider son désir (« Tu l’aimes fort, on le note ») apaise la frustration d’être incompris, puis la mission redirige son attention.',
    },
  },
];
