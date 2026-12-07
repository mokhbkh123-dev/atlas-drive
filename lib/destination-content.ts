import type { Locale } from "@/i18n/config";

export const DESTINATION_PILLARS = [
  { id: "surf", share: 40 },
  { id: "agadir", share: 25 },
  { id: "marrakech", share: 20 },
  { id: "morocco", share: 15 },
] as const;

export type DestinationPillar = (typeof DESTINATION_PILLARS)[number]["id"];

export const SURF_SPOT_SLUGS = [
  "taghazout",
  "imsouane",
  "sidi-kaouki",
  "tamraght",
  "anza",
  "aourir",
  "tamri",
] as const;

export const DISCOVERY_SLUGS = [
  "essaouira",
  "casablanca",
  "rabat",
  "tanger",
  "chefchaouen",
  "fes",
  "meknes",
  "ouarzazate",
  "merzouga",
  "dakhla",
  "tetouan",
] as const;

export const DESTINATION_SLUGS = [
  ...SURF_SPOT_SLUGS,
  "agadir",
  "marrakech",
  ...DISCOVERY_SLUGS,
] as const;

export type DestinationSlug = (typeof DESTINATION_SLUGS)[number];

export type DestinationSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type DestinationContent = {
  slug: DestinationSlug;
  pillar: DestinationPillar;
  name: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  image: string | null;
  imageAlt: string;
  heroTitle: string;
  heroText: string;
  intro: string;
  facts: { label: string; value: string }[];
  highlights: { title: string; text: string }[];
  sections: DestinationSection[];
  tips: string[];
  nearby: DestinationSlug[];
  keywords: string[];
  recommendedCategory: "Berline" | "Utility";
  photoCredit?: {
    author: string;
    authorUrl?: string;
    license: string;
    licenseUrl: string;
    sourceUrl: string;
    changes: string;
  };
};

const credits = {
  taghazout: {
    author: "Heather Cowper",
    authorUrl: "https://www.heatheronhertravels.com/",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Panorama_beach_at_Taghazout.jpg",
    changes: "recadrage et compression",
  },
  imsouane: {
    author: "Mounir Neddi",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Imsouane_beach_Morocco_12.jpg",
    changes: "recadrage et compression",
  },
  "sidi-kaouki": {
    author: "Goldfinchshuffle",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Beach,_Sidi_Kaouki,_Morocco.jpg",
    changes: "recadrage et compression",
  },
  tamraght: {
    author: "Roy Egloff",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:MA.SS.Tamraght_1404_16x9-R_6K.jpg",
    changes: "recadrage et compression",
  },
  anza: {
    author: "Ulises Icardi",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mezquita_en_Anza_(entre_Agadir_y_Aourir).jpg",
    changes: "recadrage et compression",
  },
  aourir: {
    author: "Ulises Icardi",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Playa_Roches_du_Diable_(Aourir).jpg",
    changes: "recadrage et compression",
  },
  tamri: {
    author: "karel291",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tamri,_Morocco_-_panoramio_(3).jpg",
    changes: "recadrage et compression",
  },
} satisfies Record<(typeof SURF_SPOT_SLUGS)[number], DestinationContent["photoCredit"]>;

const cityCredits = {
  casablanca: {
    author: "Dahbi fatima zahrae",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Hassan_II_Mosque_and_Its_Minaret_in_Casablanca,_Morocco_2.jpg",
    changes: "recadrage et compression",
  },
  rabat: {
    author: "Davide Cesare Veniani",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Rabat,_Chellah_minaret_2.jpg",
    changes: "recadrage et compression",
  },
  meknes: {
    author: "Hiroki Ogawa",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bab_Mansour_Gate_Meknes_Morocco_-_panoramio.jpg",
    changes: "recadrage et compression",
  },
  dakhla: {
    author: "Nomadz",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kitesurf-Dakhla-Morocco_(4).JPG",
    changes: "recadrage et compression",
  },
  tetouan: {
    author: "Ideophagous",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tetouan_city_from_the_Old_Medina.jpg",
    changes: "recadrage et compression",
  },
} satisfies Partial<Record<DestinationSlug, DestinationContent["photoCredit"]>>;

const fr: Record<DestinationSlug, DestinationContent> = {
  taghazout: {
    slug: "taghazout",
    pillar: "surf",
    name: "Taghazout",
    tagline: "Le cœur du surf marocain",
    seoTitle: "Location voiture à Taghazout | Nombre Cars",
    seoDescription:
      "Préparez votre séjour surf à Taghazout : spots, saisons, accès depuis Agadir et conseils pour choisir une voiture adaptée au transport de vos planches.",
    image: "/destinations/taghazout.jpg",
    imageAlt: "Plage de Taghazout, surfeurs dans l'eau et rochers de l'Atlantique",
    heroTitle: "Taghazout, base idéale pour un road trip surf",
    heroText:
      "Un village de pêcheurs, une droite célèbre et une côte qui permet d'enchaîner plusieurs spots. Louez à Agadir, puis organisez vos sessions sans dépendre d'un programme de transfert.",
    intro:
      "Taghazout est l'une des adresses les plus connues du surf au Maroc. Le point break conviendra surtout aux surfeurs à l'aise, tandis que les plages et les spots voisins offrent des options différentes selon la houle, le vent et votre niveau.",
    facts: [
      { label: "Accès", value: "Au nord d'Agadir, par la route côtière" },
      { label: "Ambiance", value: "Village de surf, cafés et hébergements" },
      { label: "À prévoir", value: "Conditions variables et matériel confirmé" },
    ],
    highlights: [
      { title: "Un spot emblématique", text: "La droite de Taghazout attire les surfeurs expérimentés quand les conditions s'alignent." },
      { title: "Plusieurs vagues", text: "Beach breaks et spots voisins permettent d'adapter la session au niveau de chacun." },
      { title: "Une base mobile", text: "La voiture facilite les départs tôt, les changements de spot et les journées vers Imsouane ou Tamraght." },
    ],
    sections: [
      {
        title: "Choisir sa vague à Taghazout",
        paragraphs: [
          "L'automne, l'hiver et le printemps apportent généralement les houles les plus régulières. L'été est plus calme et peut convenir aux longboards ou aux débutants lorsque les bancs de sable sont favorables.",
          "Le niveau requis dépend du spot et du jour. Un débutant ne doit pas se lancer sur une droite ou un reef break simplement parce qu'un groupe y surf : demandez conseil à une école locale et observez les courants.",
        ],
        bullets: ["Vérifiez la marée et le vent avant de partir", "Repérez les zones de baignade et les rookies", "Évitez de surfer au milieu des embarcations de pêche"],
      },
      {
        title: "Venir en voiture depuis Agadir",
        paragraphs: [
          "La route côtière relie Agadir à Taghazout. Un départ matinal permet de trouver plus facilement à se garer et de profiter des meilleures conditions. Les temps de trajet varient avec la circulation et le point de départ.",
          "Avant de réserver, confirmez le modèle, le nombre de places, le volume du coffre et l'éventuelle compatibilité avec vos planches. Aucun porte-planches ou accessoire surf n'est inclus par défaut.",
        ],
      },
    ],
    tips: ["Prévoyez une combinaison adaptée à la saison", "Gardez de l'eau et protégez le matériel du soleil", "Confirmez votre hébergement et vos cours séparément"],
    nearby: ["tamraght", "aourir", "imsouane", "agadir"],
    keywords: ["location voiture Taghazout", "Taghazout car rental", "Morocco surf car rental", "location voiture surf Maroc"],
    recommendedCategory: "Utility",
    photoCredit: credits.taghazout,
  },
  imsouane: {
    slug: "imsouane",
    pillar: "surf",
    name: "Imsouane",
    tagline: "La baie et sa longue droite",
    seoTitle: "Imsouane car rental | Surf stay & car hire",
    seoDescription:
      "Plan a surf stay in Imsouane: the bay, its long right-hand point, seasons, nearby villages and practical car-rental advice from Agadir.",
    image: "/destinations/imsouane.jpg",
    imageAlt: "Baie d'Imsouane, plage de sable et falaises de l'Atlantique",
    heroTitle: "Imsouane, ralentir entre deux sessions",
    heroText:
      "Une baie ouverte, un village tranquille et une vague réputée pour sa longueur. La voiture permet de combiner surf, balades côtières et découverte de la route vers Taghazout.",
    intro:
      "Imsouane est appréciée pour son atmosphère plus posée et pour la longue droite qui porte sa réputation. La baie offre aussi des options plus accessibles, mais la sécurité dépend toujours de la houle, des rochers et du niveau du surfeur.",
    facts: [
      { label: "Accès", value: "Au nord de Taghazout, par la route côtière" },
      { label: "Vague phare", value: "Droite longue, selon les conditions" },
      { label: "Rythme", value: "Séjour calme et itinéraires côtiers" },
    ],
    highlights: [
      { title: "La longue droite", text: "Un spot réputé lorsqu'une houle régulière traverse la baie." },
      { title: "La plage", text: "Un cadre agréable pour marcher, observer les surfeurs et organiser sa journée." },
      { title: "Les environs", text: "Tamri, Taghazout et la côte nord se découvrent facilement avec une voiture." },
    ],
    sections: [
      {
        title: "Surf et niveau à Imsouane",
        paragraphs: [
          "La droite demande de savoir lire la vague, gérer sa vitesse et partager la ligne. Les débutants doivent privilégier les conseils d'une école et les zones adaptées au jour présent.",
          "Les mois de fin d'automne, d'hiver et de printemps sont souvent les plus intéressants pour les houles atlantiques. Vérifiez toujours les prévisions locales et les avertissements de baignade.",
        ],
        bullets: ["Étudiez les rochers et les courants", "Surfez dans votre capacité, pas dans celle du groupe", "Faites confirmer les cours et camps par leurs organisateurs"],
      },
      {
        title: "Itinéraire et transport du matériel",
        paragraphs: [
          "Depuis Agadir, reliez Taghazout puis continuez vers Imsouane. Prévoyez une marge pour les arrêts et les conditions de route. Pour plusieurs planches ou un groupe, comparez les véhicules utilitaires publiés selon leur coffre et leur nombre de places.",
          "La disponibilité d'un porte-planches, de sangles ou d'un coffre de toit doit faire l'objet d'une confirmation écrite. Nombre Cars ne présente pas ces accessoires comme inclus.",
        ],
      },
    ],
    tips: ["Réservez tôt votre hébergement en haute saison", "Protégez votre planche pendant le trajet", "Gardez une journée tampon pour changer de spot"],
    nearby: ["taghazout", "tamri", "aourir", "agadir"],
    keywords: ["Imsouane car rental", "location voiture Imsouane", "car rental for surfers Morocco", "Morocco surf road trip"],
    recommendedCategory: "Utility",
    photoCredit: credits.imsouane,
  },
  tamraght: {
    slug: "tamraght",
    pillar: "surf",
    name: "Tamraght",
    tagline: "Des beach breaks à portée d'Agadir",
    seoTitle: "Tamraght car hire | Beach breaks & surf trips",
    seoDescription:
      "Discover Tamraght beach breaks, the best seasons for beginners and intermediates, and how to plan a flexible car rental from Agadir.",
    image: "/destinations/tamraght.jpg",
    imageAlt: "Panorama de Tamraght et de sa côte atlantique",
    heroTitle: "Tamraght, le surf sans longs trajets",
    heroText:
      "Entre Agadir et Taghazout, Tamraght permet de varier les plages et de rester proche des services de la ville. Une bonne base pour tester plusieurs conditions de surf.",
    intro:
      "Tamraght regroupe plusieurs plages et beach breaks. Les vagues peuvent convenir aux débutants certains jours et aux surfeurs intermédiaires lorsque la houle se creuse. Le choix du spot doit se faire sur place, avec les conseils locaux.",
    facts: [
      { label: "Accès", value: "Sur l'axe côtier Agadir–Taghazout" },
      { label: "Type de spot", value: "Beach breaks et options locales" },
      { label: "Profil", value: "Débutants à intermédiaires selon le jour" },
    ],
    highlights: [
      { title: "Des plages variées", text: "Plusieurs accès permettent de chercher une option moins chargée." },
      { title: "Proche d'Agadir", text: "Idéal pour une session matinale ou une excursion à la journée." },
      { title: "Un territoire à explorer", text: "Taghazout, Aourir et Anza complètent facilement le programme." },
    ],
    sections: [
      {
        title: "Repérer le bon beach break",
        paragraphs: [
          "Observez la forme des vagues, les bancs de sable et les courants avant d'entrer dans l'eau. Une plage n'est pas automatiquement sûre pour un débutant : la profondeur et le shore break changent avec la marée.",
          "Les surf camps et écoles de la région peuvent organiser du matériel et des cours, mais leurs offres sont indépendantes de la location de voiture.",
        ],
        bullets: ["Choisissez une zone surveillée", "Évitez les vagues qui déferlent directement sur le sable sec", "Demandez un point de sortie clair avant la session"],
      },
      {
        title: "Louer une voiture pour Tamraght",
        paragraphs: [
          "Une berline peut suffire pour une personne et peu de matériel. Pour plusieurs surfeurs ou plusieurs planches, comparez les places et le coffre des véhicules réellement publiés.",
          "Confirmez le lieu et l'heure de départ avec l'agence. Une prise en charge à l'aéroport ou une restitution dans une autre ville n'est jamais automatique.",
        ],
      },
    ],
    tips: ["Prévoyez un sac étanche pour les documents", "Ne laissez pas les planches visibles dans la voiture", "Consultez les prévisions avant chaque déplacement"],
    nearby: ["taghazout", "aourir", "anza", "agadir"],
    keywords: ["Tamraght car hire", "location voiture Tamraght", "Agadir surf car rental", "location voiture surf Maroc"],
    recommendedCategory: "Berline",
    photoCredit: credits.tamraght,
  },
  anza: {
    slug: "anza",
    pillar: "surf",
    name: "Anza",
    tagline: "La plage au sud d'Agadir",
    seoTitle: "Anza surf guide | Car rental from Agadir",
    seoDescription:
      "Anza surf guide: beach breaks, beginner advice, seasonal conditions and a flexible car rental base in Agadir for sessions south of the city.",
    image: "/destinations/anza.jpg",
    imageAlt: "Anza, entre Agadir et Aourir, avec son minaret et les collines environnantes",
    heroTitle: "Anza, une session près de la ville",
    heroText:
      "Au sud d'Agadir, Anza offre un accès simple à l'Atlantique. Les conditions changent vite : privilégiez une voiture pour suivre la houle plutôt que de rester sur une seule plage.",
    intro:
      "Anza est une option pratique pour les surfeurs basés à Agadir. Les beach breaks peuvent être accessibles par petits créneaux, mais l'exposition au vent et aux courants impose de rester prudent.",
    facts: [
      { label: "Accès", value: "Au sud d'Agadir, vers Aourir" },
      { label: "Type de spot", value: "Beach break exposé" },
      { label: "Bon usage", value: "Sessions souples et repérage local" },
    ],
    highlights: [
      { title: "Proche d'Agadir", text: "Une solution pour les séjours en ville ou les départs en fin de journée." },
      { title: "Des conditions changeantes", text: "La houle, le vent et les courants doivent être lus sur place." },
      { title: "Une côte à explorer", text: "Aourir, Tamraght et Taghazout élargissent le choix des sessions." },
    ],
    sections: [
      {
        title: "Anza pour les débutants",
        paragraphs: [
          "Une petite houle peut créer une zone d'apprentissage, mais ce n'est pas une garantie. Faites-vous encadrer par un moniteur et choisissez une plage surveillée. Ne vous aventurez pas sur les rochers par manque de place.",
          "Le vent peut rendre la baignade inconfortable même lorsque les vagues semblent belles depuis la route.",
        ],
      },
      {
        title: "Organiser la journée",
        paragraphs: [
          "Partez d'Agadir avec de l'eau, de la crème solaire et une tenue de rechange. Gardez votre matériel à l'abri des regards et vérifiez que rien ne gêne la visibilité du conducteur.",
        ],
      },
    ],
    tips: ["Consultez les avertissements de baignade", "Évitez les rochers quand la mer est forte", "Prévoyez une alternative à l'intérieur des terres"],
    nearby: ["aourir", "tamraght", "agadir"],
    keywords: ["Anza surf guide", "Agadir surf car rental", "location voiture surf Maroc"],
    recommendedCategory: "Berline",
    photoCredit: credits.anza,
  },
  aourir: {
    slug: "aourir",
    pillar: "surf",
    name: "Aourir",
    tagline: "Un spot tranquille sur la côte",
    seoTitle: "Aourir surf guide | Morocco surf car rental",
    seoDescription:
      "Explore Aourir near Agadir: beach-break basics, nearby surf villages and practical advice for renting a car for a flexible Morocco surf trip.",
    image: "/destinations/aourir.jpg",
    imageAlt: "Côte rocheuse d'Aourir et falaises de l'Atlantique",
    heroTitle: "Aourir, changer de rythme",
    heroText:
      "Une côte rocheuse, un village et plusieurs spots à proximité. Aourir convient bien à un séjour itinérant entre Agadir et Taghazout.",
    intro:
      "Aourir permet de découvrir une ambiance locale et de s'éloigner des journées les plus chargées. Les beach breaks et les zones rocheuses demandent une lecture attentive des conditions.",
    facts: [
      { label: "Accès", value: "Au nord d'Agadir, avant Tamraght" },
      { label: "Cadre", value: "Village, falaises et plages" },
      { label: "À combiner", value: "Anza, Tamraght et Taghazout" },
    ],
    highlights: [
      { title: "Une ambiance locale", text: "Un bon point de départ pour observer la vie de la côte." },
      { title: "Des paysages rocheux", text: "Les falaises et les rochers ajoutent au décor, mais exigent de la prudence." },
      { title: "Des spots voisins", text: "La voiture facilite les changements de plage selon le vent et la houle." },
    ],
    sections: [
      {
        title: "Surfer à Aourir",
        paragraphs: [
          "Les plages peuvent offrir des vagues accessibles lorsque les bancs de sable sont bien formés. Les rochers et les courants latéraux doivent être repérés avant d'entrer dans l'eau.",
          "Pour un premier séjour, demandez à une école ou à un moniteur local de vous orienter vers une zone adaptée à votre niveau.",
        ],
      },
      {
        title: "Se déplacer sur la côte",
        paragraphs: [
          "La route côtière est pratique pour relier Aourir à Agadir et aux villages du nord. Les horaires de circulation, les travaux et la météo peuvent modifier les temps de trajet.",
        ],
      },
    ],
    tips: ["Ne surfez pas seul dans une zone inconnue", "Respectez les riverains et les accès privés", "Confirmez les dimensions du coffre avant de louer"],
    nearby: ["anza", "tamraght", "taghazout", "agadir"],
    keywords: ["Aourir surf guide", "Morocco surf car rental", "rent a car for surfing Morocco"],
    recommendedCategory: "Berline",
    photoCredit: credits.aourir,
  },
  tamri: {
    slug: "tamri",
    pillar: "surf",
    name: "Tamri",
    tagline: "La côte sauvage vers Imsouane",
    seoTitle: "Tamri surf guide | Road trip between Agadir & Imsouane",
    seoDescription:
      "Plan a coastal stop in Tamri: beach-break guidance, road-trip logistics and car-rental tips for surfers travelling between Agadir and Imsouane.",
    image: "/destinations/tamri.jpg",
    imageAlt: "Plage de Tamri, vagues de l'Atlantique et dunes",
    heroTitle: "Tamri, la pause sur la route du nord",
    heroText:
      "Une longue plage et une côte sauvage entre Taghazout et Imsouane. Tamri est une étape utile pour qui préfère varier les spots plutôt que rester dans un seul village.",
    intro:
      "Tamri attire les surfeurs en quête d'espace et de beach breaks. La plage est exposée et les conditions peuvent changer rapidement ; les prévisions générales ne remplacent pas une lecture locale.",
    facts: [
      { label: "Accès", value: "Sur la route côtière vers Imsouane" },
      { label: "Type de spot", value: "Long beach break" },
      { label: "Rythme", value: "Étape calme et itinéraire côtier" },
    ],
    highlights: [
      { title: "Une longue plage", text: "Un cadre ouvert pour marcher et chercher une zone moins fréquentée." },
      { title: "Une étape de road trip", text: "Tamri se combine naturellement avec Taghazout et Imsouane." },
      { title: "Un spot saisonnier", text: "Les houles d'automne, d'hiver et de printemps sont souvent plus régulières." },
    ],
    sections: [
      {
        title: "Conditions et sécurité à Tamri",
        paragraphs: [
          "La plage est longue, mais cela ne signifie pas que toutes les zones sont sûres. Repérez les courants, les rochers et les départs de vagues avant de vous mettre à l'eau.",
          "Un débutant gagnera à être accompagné et à choisir une journée de petite houle. Les surfeurs expérimentés doivent aussi respecter les règles de priorité et les usages locaux.",
        ],
      },
      {
        title: "Un arrêt entre deux spots",
        paragraphs: [
          "Gardez votre programme souple : une journée à Tamri peut se transformer en session à Imsouane ou Taghazout si les conditions sont meilleures. Prévoyez de l'eau, un repas et du temps pour le trajet.",
        ],
      },
    ],
    tips: ["Vérifiez le vent côtier", "Ne laissez pas le matériel dans une voiture surchauffée", "Prévoyez une sauvegarde si la plage est fermée"],
    nearby: ["imsouane", "taghazout", "agadir"],
    keywords: ["Tamri surf guide", "Morocco surf road trip", "Imsouane car rental"],
    recommendedCategory: "Berline",
    photoCredit: credits.tamri,
  },
  "sidi-kaouki": {
    slug: "sidi-kaouki",
    pillar: "surf",
    name: "Sidi Kaouki",
    tagline: "Une droite face à l'Atlantique",
    seoTitle: "Location voiture Sidi Kaouki | Surf près d'Essaouira | Nombre Cars",
    seoDescription:
      "Préparez une location de voiture pour Sidi Kaouki : droite surf, village côtier, accès depuis Essaouira et conseils pour organiser votre séjour.",
    image: "/destinations/sidi-kaouki.jpg",
    imageAlt: "Plage de Sidi Kaouki, ancien fortin sur la côte et vagues de l'Atlantique",
    heroTitle: "Sidi Kaouki, le surf au nord d'Essaouira",
    heroText:
      "Un village de pêcheurs, une plage ouverte et une droite réputée. La voiture permet de combiner surf, côte et découverte d'Essaouira sans programme fixe.",
    intro:
      "Sidi Kaouki attire les surfeurs pour sa droite et son ambiance côtière. Les conditions dépendent de la houle, du vent et des rochers ; choisissez la zone adaptée à votre niveau avec les conseils locaux.",
    facts: [
      { label: "Accès", value: "Au nord d'Essaouira, par la route côtière" },
      { label: "Vague phare", value: "Droite de Sidi Kaouki, selon la houle" },
      { label: "À prévoir", value: "Vent, rochers et matériel confirmé" },
    ],
    highlights: [
      { title: "La droite", text: "Un spot connu des surfeurs lorsque la houle traverse correctement la côte." },
      { title: "Le village", text: "Un cadre simple pour ralentir entre deux sessions et observer la vie du littoral." },
      { title: "Essaouira à proximité", text: "La voiture facilite l'alternance entre océan, médina et pauses sur la route." },
    ],
    sections: [
      {
        title: "Surfer à Sidi Kaouki",
        paragraphs: [
          "La droite demande de savoir lire la vague et partager la ligne. Les débutants doivent demander conseil à une école et choisir une zone adaptée aux conditions du jour.",
          "Les rochers et le vent peuvent modifier la sécurité comme le plaisir de la session. Consultez les prévisions locales et ne supposez jamais qu'une plage est sûre parce qu'elle est fréquentée.",
        ],
        bullets: ["Repérer les courants et les rochers", "Confirmer son niveau avant de prendre la droite", "Garder une alternative si le vent est fort"],
      },
      {
        title: "Organiser le trajet",
        paragraphs: [
          "Depuis Essaouira, suivez la route côtière vers le nord et laissez une marge pour les arrêts. Depuis Agadir, prévoyez une étape plus longue et vérifiez l'état de la route avant le départ.",
          "Avant de louer, comparez les véhicules publiés selon le nombre de places et le coffre. Les accessoires de transport des planches ne sont pas inclus par défaut.",
        ],
      },
    ],
    tips: ["Protégez les planches pendant le trajet", "Évitez de conduire fatigué après une session", "Confirmez hébergement et cours séparément"],
    nearby: ["essaouira", "tamri", "imsouane", "agadir"],
    keywords: ["location voiture Sidi Kaouki", "Sidi Kaouki car rental", "location voiture surf Essaouira", "Essaouira surf car rental"],
    recommendedCategory: "Utility",
    photoCredit: credits["sidi-kaouki"],
  },
  agadir: {
    slug: "agadir",
    pillar: "agadir",
    name: "Agadir",
    tagline: "La porte du Souss et de la côte surf",
    seoTitle: "Location voiture Agadir & aéroport Al Massira | Nombre Cars",
    seoDescription:
      "Découvrez Agadir, son aéroport Al Massira, la corniche, la marina et les excursions du Souss. Préparez votre location de voiture et vos liaisons vers les spots de surf.",
    image: "/destinations/agadir.jpg",
    imageAlt: "Plage et corniche d'Agadir au crépuscule",
    heroTitle: "Agadir, entre ville et océan",
    heroText:
      "Une baie urbaine, des plages accessibles et un arrière-pays qui mène aux montagnes, aux vallées et aux villages de la côte surf. Agadir est la base pratique d'un voyage itinérant.",
    intro:
      "Agadir concentre les services essentiels pour commencer un séjour : hébergement, restaurants, commerces et liaisons avec l'aéroport international Al Massira. La ville permet aussi de rejoindre rapidement les plages et villages de la côte.",
    facts: [
      { label: "Aéroport", value: "Agadir Al Massira, à confirmer selon votre vol" },
      { label: "En ville", value: "Plage, corniche, marina et Souk El Had" },
      { label: "Autour", value: "Côte surf, Paradise Valley et routes de l'Atlas" },
    ],
    highlights: [
      { title: "La baie", text: "Une promenade animée et une plage longue pour se détendre entre deux excursions." },
      { title: "Agadir Oufella", text: "Un point de vue sur la ville, la baie et les environs." },
      { title: "Le Souss", text: "Taroudant, Tiznit, Tafraout et les vallées offrent des itinéraires variés." },
    ],
    sections: [
      {
        title: "Que faire à Agadir",
        paragraphs: [
          "Commencez par la plage et la corniche, puis traversez la ville vers la marina. Le Souk El Had permet de découvrir l'artisanat et les produits locaux ; comparez les prix et gardez une attitude respectueuse lors des prises de vue.",
          "La montée vers Agadir Oufella offre une vue panoramique. Vérifiez les horaires et l'état des accès sur place.",
        ],
        bullets: ["Marina et balade au bord de l'eau", "Souk El Had et artisanat", "Agadir Oufella", "Plage et restaurants de bord de mer"],
      },
      {
        title: "Excursions et road trips autour d'Agadir",
        paragraphs: [
          "Crocoparc convient à une sortie famille. Paradise Valley demande de vérifier les conditions météo et les recommandations locales, notamment après de fortes pluies. Vers l'intérieur, Taroudant, Tiznit et Tafraout se découvrent sur plusieurs jours.",
          "Pour la côte surf, reliez Aourir, Tamraght, Taghazout, Tamri et Imsouane. Gardez une marge dans votre programme et évitez de conduire fatigué après une session matinale.",
        ],
      },
      {
        title: "Location de voiture et aéroport Al Massira",
        paragraphs: [
          "Indiquez votre numéro de vol et demandez une confirmation pour la prise en charge à l'aéroport. Le service, les horaires et les frais éventuels doivent être validés par l'agence avant le voyage.",
          "Pour un séjour surf, vérifiez le coffre, le nombre de places et les accessoires réellement disponibles. Une location longue durée permet souvent de combiner ville, plages et excursions sans changer d'hébergement.",
        ],
      },
    ],
    tips: ["Réservez tôt pendant les vacances et les grandes compétitions", "Demandez une confirmation écrite pour l'aéroport", "Ne présumez pas qu'une restitution ailleurs est possible"],
    nearby: ["anza", "aourir", "tamraght", "taghazout", "tamri", "imsouane", "marrakech"],
    keywords: ["location voiture Agadir", "Agadir airport car rental", "Agadir surf car rental", "aéroport Agadir Al Massira"],
    recommendedCategory: "Berline",
  },
  marrakech: {
    slug: "marrakech",
    pillar: "marrakech",
    name: "Marrakech",
    tagline: "La Ville Rouge et les portes de l'Atlas",
    seoTitle: "Location voiture Marrakech & aéroport Ménara | Nombre Cars",
    seoDescription:
      "Préparez un séjour à Marrakech : médina, Jemaa el-Fna, Majorelle, Bahia, Agafay, Ourika, Imlil et Ouzoud, avec des conseils de location à l'aéroport Ménara.",
    image: "/destinations/marrakech.jpg",
    imageAlt: "Marrakech et paysage de la Ville Rouge",
    heroTitle: "Marrakech, de la médina aux montagnes",
    heroText:
      "Une ville de palais, de souks et de jardins, entourée de vallées et de paysages de l'Atlas. La voiture est utile pour les excursions, tandis que la médina se découvre souvent à pied.",
    intro:
      "Marrakech est une étape culturelle et un point de départ pour l'Atlas. L'aéroport Ménara relie la ville aux vols internationaux ; la location de voiture permet d'ajouter Agafay, l'Ourika, Imlil ou Ouzoud à un séjour urbain.",
    facts: [
      { label: "Aéroport", value: "Marrakech Ménara, prise en charge à confirmer" },
      { label: "En ville", value: "Médina, Jemaa el-Fna, Bahia et Majorelle" },
      { label: "À l'extérieur", value: "Agafay, Ourika, Imlil, Ouzoud et Atlas" },
    ],
    highlights: [
      { title: "La médina", text: "Des souks, des riads et des monuments qui demandent du temps et un peu d'organisation." },
      { title: "Les jardins", text: "Jardin Majorelle et Palais Bahia complètent la découverte de la ville." },
      { title: "L'Atlas", text: "Plusieurs vallées se prêtent à des excursions à la journée ou à un road trip." },
    ],
    sections: [
      {
        title: "Découvrir Marrakech",
        paragraphs: [
          "Jemaa el-Fna est un lieu vivant à fréquenter à différents moments de la journée. Dans la médina, perdez le repère des voitures et prévoyez des chaussures confortables. Pour Jardin Majorelle, vérifiez les billets et les horaires officiels avant votre visite.",
          "Le Palais Bahia et les autres monuments se visitent selon leurs horaires propres. Gardez de l'eau et prévoyez une pause pendant les heures les plus chaudes.",
        ],
        bullets: ["Jemaa el-Fna", "Médina et souks", "Jardin Majorelle", "Palais Bahia"],
      },
      {
        title: "Agafay, Ourika, Imlil, Ouzoud et Atlas",
        paragraphs: [
          "Le désert d'Agafay offre un paysage minéral proche de la ville. La vallée de l'Ourika est accessible pour une sortie à la journée, tandis qu'Imlil sert de point de départ vers les hautes vallées. Ouzoud demande davantage d'organisation et une journée complète.",
          "En montagne, la météo, la neige et l'état des routes peuvent modifier un itinéraire. Demandez conseil à des professionnels locaux et ne forcez pas le passage d'un col avec une voiture inadaptée.",
        ],
      },
      {
        title: "Marrakech–Agadir : choisir son itinéraire",
        paragraphs: [
          "La route par Essaouira privilégie la côte et permet de terminer sur les spots d'Agadir. Le passage par le Tizi n'Tichka mène vers Ouarzazate et le sud. Ce sont deux voyages différents : prévoyez une ou plusieurs nuits et vérifiez l'état des routes.",
          "Une voiture adaptée au groupe et aux bagages est préférable à un véhicule trop petit. La location aller simple, si elle est possible, doit être confirmée à l'avance.",
        ],
      },
      {
        title: "Aéroport Ménara et prise en charge",
        paragraphs: [
          "Précisez votre vol et demandez le point de rendez-vous exact. Les parkings, files d'attente et règles de circulation de l'aéroport peuvent compliquer la récupération du véhicule.",
        ],
      },
    ],
    tips: ["Dans la médina, garez dans un parking identifié", "Réservez les visites populaires à l'avance", "En montagne, conservez de l'eau et une couche chaude"],
    nearby: ["agadir", "essaouira", "ouarzazate", "fes"],
    keywords: ["location voiture Marrakech", "Marrakech airport car rental", "Marrakech Agadir road trip", "aéroport Ménara"],
    recommendedCategory: "Berline",
  },
  essaouira: {
    slug: "essaouira",
    pillar: "morocco",
    name: "Essaouira",
    tagline: "Remparts, vent et océan",
    seoTitle: "Essaouira travel guide | Car rental options in Morocco",
    seoDescription:
      "A practical Essaouira guide: medina, ramparts, port, beaches and advice for including the city in an Agadir or Marrakech road trip.",
    image: "/destinations/essaouira.jpg",
    imageAlt: "Remparts et port de pêche d'Essaouira au bord de l'Atlantique",
    heroTitle: "Essaouira, la ville du vent",
    heroText:
      "Une médina fortifiée, un port actif et une côte exposée. Essaouira se prête à un séjour court ou à une étape côtière entre Marrakech et Agadir.",
    intro:
      "Essaouira est connue pour ses remparts, son artisanat et son ambiance atlantique. Le vent peut être fort, même lorsque la ville semble chaude : prévoyez une couche et vérifiez les activités nautiques sur place.",
    facts: [
      { label: "Depuis Marrakech", value: "Route côtière à organiser à l'avance" },
      { label: "À voir", value: "Médina, remparts, port et plage" },
      { label: "Conseil", value: "Prévoir une couche contre le vent" },
    ],
    highlights: [
      { title: "La médina", text: "Des ruelles, des ateliers et un patrimoine à découvrir à pied." },
      { title: "Le port", text: "Un lieu vivant où observer l'arrivée des bateaux et le marché aux poissons." },
      { title: "La côte", text: "Les plages et les dunes offrent des paysages ouverts sur l'Atlantique." },
    ],
    sections: [
      {
        title: "L'essentiel d'Essaouira",
        paragraphs: ["Promenez-vous sur les remparts, traversez la médina et rejoignez le port. Les horaires du marché et des commerces varient : restez flexible et respectez les personnes qui travaillent."],
        bullets: ["Remparts", "Médina et artisanat", "Port et poissonnerie", "Plage"],
      },
    ],
    tips: ["Le vent peut être soutenu toute l'année", "Garez à l'extérieur de la médina", "Confirmez votre itinéraire et vos nuits avant de partir"],
    nearby: ["marrakech", "agadir"],
    keywords: ["Essaouira travel guide", "Essaouira road trip", "Marrakech Essaouira car rental"],
    recommendedCategory: "Berline",
  },
  casablanca: {
    slug: "casablanca",
    pillar: "morocco",
    name: "Casablanca",
    tagline: "Architecture et façade atlantique",
    seoTitle: "Casablanca travel guide | Morocco car rental",
    seoDescription:
      "Discover Casablanca: Hassan II Mosque, the corniche, Art Deco architecture and practical advice for a stop on a Morocco road trip.",
    image: "/destinations/casablanca.jpg",
    imageAlt: "Casablanca, façade atlantique du Maroc",
    photoCredit: cityCredits.casablanca,
    heroTitle: "Casablanca, la métropole atlantique",
    heroText:
      "Une ville d'architecture, de commerce et de front de mer. Elle se découvre facilement comme une étape entre l'aéroport et le nord ou le sud du Maroc.",
    intro:
      "Casablanca mêle grands boulevards, quartiers historiques et projets contemporains. La mosquée Hassan II est le monument le plus connu ; vérifiez les conditions de visite avant de vous déplacer.",
    facts: [
      { label: "À voir", value: "Hassan II, corniche et architecture" },
      { label: "Transport", value: "Location à organiser selon votre itinéraire" },
      { label: "Agence locale", value: "Aucune présence Nombre Cars annoncée ici" },
    ],
    highlights: [
      { title: "Hassan II", text: "Une mosquée emblématique dont les visites sont encadrées." },
      { title: "La corniche", text: "Un front de mer animé pour une promenade ou un repas." },
      { title: "L'architecture", text: "Des quartiers qui racontent différentes périodes de la ville." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Prévoyez une journée pour la mosquée, le centre et la corniche. La circulation peut être dense : utilisez les parkings et laissez du temps entre les visites."], bullets: ["Mosquée Hassan II", "Corniche", "Centre-ville", "Quartiers Art Déco"] },
    ],
    tips: ["Vérifiez les horaires de visite", "Évitez les heures de pointe", "Ne présumez pas d'une prise en charge Nombre Cars sur place"],
    nearby: ["rabat", "marrakech"],
    keywords: ["Casablanca travel guide", "Morocco car rental", "Casablanca road trip"],
    recommendedCategory: "Berline",
  },
  rabat: {
    slug: "rabat",
    pillar: "morocco",
    name: "Rabat",
    tagline: "Patrimoine atlantique",
    seoTitle: "Rabat travel guide | Morocco road trip",
    seoDescription:
      "Plan a Rabat stop: medina, Hassan Tower, Mausoleum, Chellah and Atlantic coast, with practical car-rental and driving advice.",
    image: "/destinations/rabat.jpg",
    imageAlt: "Rabat et son patrimoine atlantique",
    photoCredit: cityCredits.rabat,
    heroTitle: "Rabat, une capitale à taille humaine",
    heroText:
      "Des monuments historiques, une médina et une côte atlantique. Rabat se combine facilement avec Casablanca ou Tanger.",
    intro:
      "Rabat offre une découverte plus compacte que les grandes métropoles. Les sites officiels ont des horaires et des règles de visite distincts : préparez votre journée avant de partir.",
    facts: [
      { label: "À voir", value: "Médina, Chellah, Hassan et côte" },
      { label: "À combiner", value: "Casablanca ou Tanger" },
      { label: "Agence locale", value: "Aucune présence Nombre Cars annoncée ici" },
    ],
    highlights: [
      { title: "La médina", text: "Un centre historique à parcourir à pied." },
      { title: "Le patrimoine", text: "La tour Hassan, le mausolée et Chellah racontent l'histoire de la ville." },
      { title: "L'Atlantique", text: "Les côtes de Rabat et Salé offrent une pause en plein air." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Répartissez les visites entre la médina, les monuments et le front de mer. Respectez les horaires de prière et les zones de circulation autour des sites."], bullets: ["Médina", "Tour Hassan", "Mausolée", "Chellah", "Côte atlantique"] },
    ],
    tips: ["Prévoyez des chaussures de marche", "Vérifiez les horaires officiels", "Confirmez les conditions de votre location avant un long trajet"],
    nearby: ["casablanca", "tanger"],
    keywords: ["Rabat travel guide", "Rabat road trip", "Morocco car rental"],
    recommendedCategory: "Berline",
  },
  tanger: {
    slug: "tanger",
    pillar: "morocco",
    name: "Tanger",
    tagline: "La porte du détroit",
    seoTitle: "Tanger travel guide | Car hire in northern Morocco",
    seoDescription:
      "Discover Tangier: medina, Kasbah, Cap Spartel, Asilah and practical advice for a northern Morocco road trip.",
    image: "/destinations/tanger.jpg",
    imageAlt: "Tanger et côte du détroit de Gibraltar",
    heroTitle: "Tanger, entre deux mers",
    heroText:
      "Une médina ouverte sur le détroit, une kasbah et des côtes qui mènent vers Asilah ou Chefchaouen.",
    intro:
      "Tanger est une porte d'entrée pratique pour le nord du Maroc. La ville se découvre à pied, tandis que les excursions vers le Cap Spartel, Asilah ou le Rif demandent une organisation routière.",
    facts: [
      { label: "À voir", value: "Médina, kasbah, détroit et Cap Spartel" },
      { label: "À combiner", value: "Asilah, Chefchaouen ou Rabat" },
      { label: "Conseil", value: "Vérifiez les formalités de votre véhicule" },
    ],
    highlights: [
      { title: "La médina", text: "Des ruelles et des terrasses avec vue sur le détroit." },
      { title: "Le Cap Spartel", text: "Un paysage de falaises et de phare à la rencontre des eaux." },
      { title: "Le Rif", text: "Chefchaouen et les montagnes du Nord prolongent le voyage." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Explorez la médina et la kasbah, puis ajoutez le Cap Spartel ou Asilah selon la météo. Si vous arrivez d'Europe avec votre propre véhicule, renseignez-vous sur les formalités douanières."], bullets: ["Médina", "Kasbah", "Cap Spartel", "Asilah"] },
    ],
    tips: ["Garez à l'écart des ruelles étroites", "Prévoyez du temps pour les traversées", "Vérifiez les documents et assurances pour un véhicule étranger"],
    nearby: ["chefchaouen", "rabat"],
    keywords: ["Tanger travel guide", "Tangier car hire", "northern Morocco road trip"],
    recommendedCategory: "Berline",
  },
  chefchaouen: {
    slug: "chefchaouen",
    pillar: "morocco",
    name: "Chefchaouen",
    tagline: "La perle bleue du Rif",
    seoTitle: "Chefchaouen travel guide | Morocco car rental",
    seoDescription:
      "Visit Chefchaouen: blue medina, Kasbah, Rif viewpoints and driving advice for a northern Morocco road trip.",
    image: "/destinations/chefchaouen.jpg",
    imageAlt: "Rues bleues de Chefchaouen dans le Rif",
    heroTitle: "Chefchaouen, le bleu du Rif",
    heroText:
      "Une médina aux tons bleus, une kasbah et des routes de montagne. La voiture facilite l'accès, mais la ville se découvre à pied.",
    intro:
      "Chefchaouen est appréciée pour ses ruelles et son cadre montagneux. Les routes d'accès comportent des virages et peuvent être lentes : ne planifiez pas une étape trop serrée.",
    facts: [
      { label: "À voir", value: "Médina, kasbah et points de vue" },
      { label: "Route", value: "Virages et relief du Rif" },
      { label: "Conseil", value: "Éviter les trajets de nuit" },
    ],
    highlights: [
      { title: "La médina bleue", text: "Un labyrinthe de ruelles, de places et d'artisanat." },
      { title: "La kasbah", text: "Un jardin et un point de vue sur la ville." },
      { title: "Le Rif", text: "Les environs ajoutent des paysages et des villages à explorer." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Consacrez au moins une journée à la médina et à la kasbah. Pour les points de vue, demandez un itinéraire actuel et respectez les propriétés privées."], bullets: ["Médina", "Kasbah", "Artisanat", "Points de vue du Rif"] },
    ],
    tips: ["Conduisez prudemment dans les virages", "Prévoyez une couche fraîche", "Évitez de dormir loin après une longue route"],
    nearby: ["tanger", "fes"],
    keywords: ["Chefchaouen travel guide", "Chefchaouen car rental", "Rif road trip"],
    recommendedCategory: "Berline",
  },
  fes: {
    slug: "fes",
    pillar: "morocco",
    name: "Fès",
    tagline: "La mémoire des médinas",
    seoTitle: "Fès travel guide | Morocco car rental",
    seoDescription:
      "Explore Fes: medina, tanneries, madrasas and practical advice for driving, parking and planning a cultural road trip.",
    image: "/destinations/fes.jpg",
    imageAlt: "Fès et son patrimoine historique",
    heroTitle: "Fès, l'art de se perdre dans la médina",
    heroText:
      "Une ville d'artisanat, de savoir-faire et d'histoire. La voiture reste utile autour de la médina, mais les ruelles se parcourent à pied.",
    intro:
      "Fès est réputée pour sa médina et ses traditions artisanales. Les tanneries et les monuments se visitent selon des règles précises : choisissez un guide ou préparez votre visite à l'avance.",
    facts: [
      { label: "À voir", value: "Médina, tanneries et médersas" },
      { label: "Stationnement", value: "À prévoir à l'extérieur de la médina" },
      { label: "À combiner", value: "Meknès ou le nord du Maroc" },
    ],
    highlights: [
      { title: "La médina", text: "Un réseau dense de ruelles, d'ateliers et de places." },
      { title: "Le savoir-faire", text: "Artisanat, cuisine et traditions vivantes." },
      { title: "Les monuments", text: "Médersas et tanneries complètent la découverte." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Engagez un guide agréé si vous souhaitez comprendre les lieux et éviter les démarcheurs. Les tanneries peuvent avoir une odeur forte et les visites se font souvent depuis des terrasses."], bullets: ["Médina", "Tanneries", "Médersas", "Artisanat"] },
    ],
    tips: ["Garez dans un parking identifié", "Prévoyez de petites coupures", "Ne photographiez pas les personnes sans accord"],
    nearby: ["meknes", "chefchaouen", "rabat"],
    keywords: ["Fes travel guide", "Fes car rental", "Morocco medina road trip"],
    recommendedCategory: "Berline",
  },
  meknes: {
    slug: "meknes",
    pillar: "morocco",
    name: "Meknès",
    tagline: "Une étape impériale",
    seoTitle: "Meknès travel guide | Imperial cities road trip",
    seoDescription:
      "Discover Meknes: medina, imperial monuments, Volubilis and practical advice for a stop between Fes and Rabat.",
    image: "/destinations/meknes.jpg",
    imageAlt: "Meknès, ville impériale du Maroc",
    photoCredit: cityCredits.meknes,
    heroTitle: "Meknès, la ville impériale voisine",
    heroText:
      "Une médina, des monuments et un accès pratique au site romain de Volubilis. Une étape intéressante entre Fès et Rabat.",
    intro:
      "Meknès se visite plus facilement que Fès pour une courte étape. Les sites archéologiques de Volubilis demandent de vérifier les horaires et les conditions d'accès.",
    facts: [
      { label: "À voir", value: "Médina, monuments et Volubilis" },
      { label: "À combiner", value: "Fès et Rabat" },
      { label: "Agence locale", value: "Aucune présence Nombre Cars annoncée ici" },
    ],
    highlights: [
      { title: "La médina", text: "Un centre historique animé et plus compact." },
      { title: "Le patrimoine impérial", text: "Des portes, places et monuments qui structurent la ville." },
      { title: "Volubilis", text: "Un site archéologique romain à proximité." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Consacrez une demi-journée à la ville et une matinée à Volubilis si les horaires le permettent. Emportez de l'eau et une protection solaire."], bullets: ["Médina", "Place Lahdim", "Volubilis", "Portes monumentales"] },
    ],
    tips: ["Vérifiez les horaires de Volubilis", "Prévoyez une protection solaire", "Gardez votre itinéraire flexible"],
    nearby: ["fes", "rabat"],
    keywords: ["Meknes travel guide", "Volubilis road trip", "Morocco imperial cities"],
    recommendedCategory: "Berline",
  },
  ouarzazate: {
    slug: "ouarzazate",
    pillar: "morocco",
    name: "Ouarzazate",
    tagline: "Kasbahs et porte du désert",
    seoTitle: "Ouarzazate travel guide | Morocco road trip car",
    seoDescription:
      "Plan an Ouarzazate stop: kasbahs, film studios, Draa Valley and driving advice for the Tizi n'Tichka and Sahara routes.",
    image: "/destinations/ouarzazate.jpg",
    imageAlt: "Ouarzazate et paysage de kasbahs",
    heroTitle: "Ouarzazate, la porte des kasbahs",
    heroText:
      "Une ville de cinéma et de terre ocre, au carrefour des routes de Marrakech, du Draâ et du Sahara.",
    intro:
      "Ouarzazate sert souvent de base aux itinéraires du sud. Les studios, les kasbahs et la vallée du Draâ se découvrent avec une voiture, mais les longs trajets demandent une bonne préparation.",
    facts: [
      { label: "Depuis Marrakech", value: "Passage du Tizi n'Tichka" },
      { label: "À voir", value: "Kasbahs, studios et Draâ" },
      { label: "Route", value: "À vérifier selon météo et saison" },
    ],
    highlights: [
      { title: "Les kasbahs", text: "Une architecture de terre et un patrimoine saharien." },
      { title: "Le cinéma", text: "Des studios qui ont accueilli de nombreuses productions." },
      { title: "Le Draâ", text: "Une vallée qui mène vers les oasis et les routes du Sud." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Visitez la ville et les environs sans multiplier les longs déplacements le même jour. Pour le Tizi n'Tichka, vérifiez la météo et l'état de la route avant le départ."], bullets: ["Kasbahs", "Studios", "Vallée du Draâ", "Tizi n'Tichka"] },
    ],
    tips: ["Évitez de conduire de nuit", "Vérifiez les passages de montagne", "Prévoyez eau et réservoir avant les longues étapes"],
    nearby: ["marrakech", "merzouga"],
    keywords: ["Ouarzazate travel guide", "Ouarzazate car rental", "Tizi n'Tichka road trip"],
    recommendedCategory: "Utility",
  },
  merzouga: {
    slug: "merzouga",
    pillar: "morocco",
    name: "Merzouga",
    tagline: "Les dunes de Erg Chebbi",
    seoTitle: "Merzouga & Sahara travel guide | Morocco road trip",
    seoDescription:
      "Plan a Merzouga and Erg Chebbi trip: dunes, desert logistics, road conditions and practical advice for choosing a suitable rental car.",
    image: "/destinations/sahara.jpg",
    imageAlt: "Dunes du Sahara près de Merzouga",
    heroTitle: "Merzouga, au bord des dunes",
    heroText:
      "Les grandes dunes de l'Erg Chebbi et une région de pistes, d'oasis et de longs trajets. Une destination qui se prépare, pas une sortie improvisée.",
    intro:
      "Merzouga se trouve sur les routes du Sud-Est. Les excursions dans les dunes se font généralement avec des guides locaux et des véhicules adaptés ; une voiture de tourisme n'est pas automatiquement un 4x4 de piste.",
    facts: [
      { label: "Paysage", value: "Dunes de l'Erg Chebbi" },
      { label: "Accès", value: "Longue route via les villes du Sud" },
      { label: "Conseil", value: "Guide local pour les pistes" },
    ],
    highlights: [
      { title: "Les dunes", text: "Un paysage emblématique à découvrir au lever ou au coucher du soleil." },
      { title: "Les oasis", text: "Des villages et des palmeraies qui rythment la route." },
      { title: "Le désert", text: "Des excursions à réserver avec des organisateurs locaux." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Prévoyez plusieurs étapes et confirmez votre hébergement. Les températures varient fortement entre le jour et la nuit, et les distances entre les services peuvent être importantes."], bullets: ["Erg Chebbi", "Palmeraies", "Excursions guidées", "Routes du Sud"] },
    ],
    tips: ["Ne prenez pas une piste sans guide", "Vérifiez l'assurance et les restrictions du véhicule", "Emportez de l'eau et une couche chaude"],
    nearby: ["ouarzazate", "marrakech"],
    keywords: ["Merzouga travel guide", "Sahara road trip", "Morocco desert car rental"],
    recommendedCategory: "Utility",
  },
  dakhla: {
    slug: "dakhla",
    pillar: "morocco",
    name: "Dakhla",
    tagline: "La lagune atlantique",
    seoTitle: "Dakhla travel guide | Southern Morocco road trip",
    seoDescription:
      "Discover Dakhla: lagoon, water sports, desert landscapes and long-distance driving advice for a trip to southern Morocco.",
    image: "/destinations/dakhla.jpg",
    imageAlt: "Lagune et paysage de Dakhla",
    photoCredit: cityCredits.dakhla,
    heroTitle: "Dakhla, la lagune et le désert",
    heroText:
      "Une péninsule entre océan et lagune, connue pour les sports nautiques. Le voyage demande une planification longue distance.",
    intro:
      "Dakhla se visite dans le cadre d'un itinéraire du Sud. Les activités nautiques dépendent du vent et des opérateurs locaux ; la location de voiture doit tenir compte des distances et des services disponibles.",
    facts: [
      { label: "À voir", value: "Lagune, océan et paysages désertiques" },
      { label: "Route", value: "Longue distance à sécuriser" },
      { label: "Agence locale", value: "Aucune présence Nombre Cars annoncée ici" },
    ],
    highlights: [
      { title: "La lagune", text: "Un cadre apprécié pour les sports nautiques." },
      { title: "La péninsule", text: "Des paysages entre sable, eau et vent." },
      { title: "Le voyage", text: "Une destination à intégrer à un road trip organisé." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Réservez vos étapes et vérifiez les services sur votre trajet. Les activités de kitesurf et de windsurf se réservent auprès d'opérateurs locaux, séparément de la voiture."], bullets: ["Lagune", "Plages", "Sports nautiques", "Paysages du désert"] },
    ],
    tips: ["Prévoyez de l'eau et des réserves", "Évitez les étapes trop longues", "Confirmez l'assurance pour tout l'itinéraire"],
    nearby: ["agadir", "marrakech"],
    keywords: ["Dakhla travel guide", "southern Morocco road trip", "Dakhla car rental"],
    recommendedCategory: "Utility",
  },
  tetouan: {
    slug: "tetouan",
    pillar: "morocco",
    name: "Tétouan",
    tagline: "Médina and Rif coastline",
    seoTitle: "Tétouan travel guide | Northern Morocco car rental",
    seoDescription:
      "Visit Tetouan: medina, craftsmanship, Mediterranean coast and practical advice for a northern Morocco itinerary.",
    image: "/destinations/tetouan.jpg",
    imageAlt: "Tétouan et côte nord du Maroc",
    photoCredit: cityCredits.tetouan,
    heroTitle: "Tétouan, entre médina et Méditerranée",
    heroText:
      "Une ville d'artisanat proche de la côte méditerranéenne. Elle se combine avec Tanger, Chefchaouen ou Asilah.",
    intro:
      "Tétouan est connue pour sa médina et ses traditions artisanales. Le littoral tout proche permet d'ajouter une étape balnéaire à un voyage dans le Nord.",
    facts: [
      { label: "À voir", value: "Médina, artisanat et côte" },
      { label: "À combiner", value: "Tanger, Chefchaouen ou Asilah" },
      { label: "Agence locale", value: "Aucune présence Nombre Cars annoncée ici" },
    ],
    highlights: [
      { title: "La médina", text: "Un centre historique à parcourir à pied." },
      { title: "L'artisanat", text: "Des savoir-faire et des ateliers à découvrir avec respect." },
      { title: "La Méditerranée", text: "Les plages voisines offrent une pause côtière." },
    ],
    sections: [
      { title: "Les essentiels", paragraphs: ["Consacrez une journée à la médina et ajoutez le littoral si la météo est favorable. Les temps de trajet vers Tanger ou Chefchaouen varient avec la circulation."], bullets: ["Médina", "Artisanat", "Côte méditerranéenne", "Environs du Rif"] },
    ],
    tips: ["Prévoyez des chaussures de marche", "Respectez les ateliers", "Vérifiez la météo avant la plage"],
    nearby: ["tanger", "chefchaouen"],
    keywords: ["Tetouan travel guide", "northern Morocco road trip", "Tetouan car rental"],
    recommendedCategory: "Berline",
  },
};

const en: Record<DestinationSlug, DestinationContent> = {
  taghazout: {
    slug: "taghazout", pillar: "surf", name: "Taghazout", tagline: "Morocco's surfing heart",
    seoTitle: "Taghazout car rental | Surf trip with Nombre Cars",
    seoDescription: "Plan a Taghazout surf trip: breaks, seasons, access from Agadir and practical car-rental advice for transporting your boards.",
    image: "/destinations/taghazout.jpg", imageAlt: "Taghazout beach with surfers and Atlantic rocks",
    heroTitle: "Taghazout, a base for your Morocco surf road trip",
    heroText: "A fishing village, a famous right-hand point and a coast made for chasing several breaks. Rent in Agadir and shape your sessions without a fixed transfer schedule.",
    intro: "Taghazout is one of Morocco's best-known surf destinations. Its point break mainly suits confident surfers, while nearby beaches and breaks offer different options according to swell, wind and ability.",
    facts: [{ label: "Access", value: "North of Agadir on the coastal road" }, { label: "Vibe", value: "Surf village, cafés and stays" }, { label: "Plan for", value: "Variable conditions and confirmed equipment" }],
    highlights: [{ title: "An iconic break", text: "Taghazout Point draws experienced surfers when the conditions line up." }, { title: "More than one wave", text: "Beach breaks and nearby spots make it easier to match the session to your level." }, { title: "A mobile base", text: "A car supports early starts, spot changes and days toward Imsouane or Tamraght." }],
    sections: [
      { title: "Choosing a wave in Taghazout", paragraphs: ["Autumn, winter and spring generally bring the most consistent Atlantic swells. Summer is quieter and can suit longboards or beginners when the sandbanks shape a friendly wave.", "The required level depends on the break and the day. Beginners should not enter a point or reef break just because a group is surfing: ask a local school and read the currents."], bullets: ["Check tide and wind", "Learn to identify the impact zone", "Keep clear of fishing boats"] },
      { title: "Driving up from Agadir", paragraphs: ["The coastal road links Agadir and Taghazout. An early start helps with parking and better conditions. Journey times change with traffic and your starting point.", "Before booking, confirm the model, seats, boot space and board compatibility. Roof racks and surf accessories are not included by default."] },
    ],
    tips: ["Bring a wetsuit suited to the season", "Protect boards from the sun", "Book accommodation and lessons separately"],
    nearby: ["tamraght", "aourir", "imsouane", "agadir"],
    keywords: ["Taghazout car rental", "location voiture Taghazout", "Morocco surf car rental", "car rental for surfers Morocco"], recommendedCategory: "Utility", photoCredit: credits.taghazout,
  },
  imsouane: {
    slug: "imsouane", pillar: "surf", name: "Imsouane", tagline: "The bay and its long right",
    seoTitle: "Imsouane car rental | Surf stay & car hire",
    seoDescription: "Plan an Imsouane surf stay: the bay, long right-hand point, seasons, nearby villages and car-rental advice from Agadir.",
    image: "/destinations/imsouane.jpg", imageAlt: "Imsouane Bay, sandy beach and Atlantic cliffs",
    heroTitle: "Imsouane, slow down between sessions", heroText: "An open bay, a quiet village and a wave known for its length. A car connects surfing, coastal walks and the road north to Taghazout.",
    intro: "Imsouane is valued for its relaxed atmosphere and long right-hand point. The bay also offers easier options, but safety still depends on swell, rocks and surfer ability.",
    facts: [{ label: "Access", value: "North of Taghazout on the coast road" }, { label: "Signature wave", value: "Long right when the swell allows" }, { label: "Pace", value: "Quiet stay and coastal exploring" }],
    highlights: [{ title: "The long right", text: "A celebrated break when a regular swell crosses the bay." }, { title: "The beach", text: "A pleasant place to walk, watch surfers and plan the day." }, { title: "The surroundings", text: "Tamri, Taghazout and the northern coast are easy to combine." }],
    sections: [
      { title: "Surfing and ability in Imsouane", paragraphs: ["The point requires wave reading, speed control and a clear place in the line-up. Beginners should follow a school's advice and use the area suited to the day's conditions.", "Late autumn, winter and spring are often best for Atlantic swells. Always check local forecasts and bathing warnings."], bullets: ["Study the rocks and currents", "Surf within your ability", "Confirm lessons and camps with their organisers"] },
      { title: "Route and board transport", paragraphs: ["From Agadir, continue through Taghazout to Imsouane. Leave time for stops and changing road conditions. For several boards or a group, compare the published Utility vehicles by boot space and seat count.", "Roof racks, straps or roof boxes require written confirmation. Nombre Cars does not advertise these accessories as included."] },
    ],
    tips: ["Book early in high season", "Protect your board in transit", "Keep a weather-flex day"], nearby: ["taghazout", "tamri", "aourir", "agadir"], keywords: ["Imsouane car rental", "location voiture Imsouane", "car rental for surfers Morocco", "Morocco surf road trip"], recommendedCategory: "Utility", photoCredit: credits.imsouane,
  },
  tamraght: {
    slug: "tamraght", pillar: "surf", name: "Tamraght", tagline: "Beach breaks near Agadir",
    seoTitle: "Tamraght car hire | Beach breaks & surf trips",
    seoDescription: "Discover Tamraght beach breaks, seasons for beginners and intermediates, and flexible car rental from Agadir.",
    image: "/destinations/tamraght.jpg", imageAlt: "Panorama of Tamraght and its Atlantic coast",
    heroTitle: "Tamraght, surf without a long drive", heroText: "Between Agadir and Taghazout, Tamraght lets you vary beaches and stay close to city services. A useful base for trying several surf conditions.",
    intro: "Tamraght includes several beaches and beach breaks. Waves may suit beginners on some days and intermediates when the swell steepens. Choose the break on site with local advice.",
    facts: [{ label: "Access", value: "Agadir–Taghazout coastal route" }, { label: "Break type", value: "Beach breaks and local options" }, { label: "Profile", value: "Beginner to intermediate, depending on the day" }],
    highlights: [{ title: "Varied beaches", text: "Several access points help you look for a quieter option." }, { title: "Close to Agadir", text: "Useful for a morning session or a day excursion." }, { title: "More to explore", text: "Taghazout, Aourir and Anza complete the programme." }],
    sections: [
      { title: "Read the beach break", paragraphs: ["Watch wave shape, sandbanks and currents before entering. A beach is not automatically beginner-friendly: depth and shore break change with the tide.", "Local surf camps and schools may provide lessons and equipment, but their offers are separate from car rental."], bullets: ["Choose a supervised area", "Avoid waves dumping onto dry sand", "Agree a clear exit before surfing"] },
      { title: "Renting for Tamraght", paragraphs: ["A Berline may be enough for one surfer with little gear. For several people or boards, compare the seats and boot space of the vehicles actually published.", "Confirm the collection point and time. Airport delivery or one-way return is never automatic."] },
    ],
    tips: ["Keep documents in a dry bag", "Do not leave boards visible in the car", "Check the forecast before each drive"], nearby: ["taghazout", "aourir", "anza", "agadir"], keywords: ["Tamraght car hire", "location voiture Tamraght", "Agadir surf car rental", "location voiture surf Maroc"], recommendedCategory: "Berline", photoCredit: credits.tamraght,
  },
  anza: {
    slug: "anza", pillar: "surf", name: "Anza", tagline: "The beach south of Agadir",
    seoTitle: "Anza surf guide | Car rental from Agadir",
    seoDescription: "Anza surf guide: beach breaks, beginner advice, seasonal conditions and a flexible Agadir car-rental base.",
    image: "/destinations/anza.jpg", imageAlt: "Anza between Agadir and Aourir, with its minaret and hills",
    heroTitle: "Anza, a session close to town", heroText: "South of Agadir, Anza offers straightforward Atlantic access. Conditions change quickly, so a car helps you follow the swell instead of staying on one beach.",
    intro: "Anza is practical for surfers staying in Agadir. Beach breaks can be accessible in small windows, but exposure to wind and currents calls for caution.",
    facts: [{ label: "Access", value: "South of Agadir toward Aourir" }, { label: "Break type", value: "Exposed beach break" }, { label: "Best use", value: "Flexible sessions and local scouting" }],
    highlights: [{ title: "Near Agadir", text: "Useful for city stays or late-day sessions." }, { title: "Changing conditions", text: "Read swell, wind and currents on site." }, { title: "A coast to explore", text: "Aourir, Tamraght and Taghazout widen the choice." }],
    sections: [
      { title: "Anza for beginners", paragraphs: ["A small swell can create a learning zone, but there is no guarantee. Go with an instructor and choose a supervised beach. Do not move onto rocks simply because the beach is crowded.", "Wind can make bathing uncomfortable even when the waves look good from the road."] },
      { title: "Plan the day", paragraphs: ["Leave Agadir with water, sunscreen and dry clothes. Keep gear out of sight and make sure nothing blocks the driver's view."] },
    ],
    tips: ["Check bathing warnings", "Avoid rocks when the sea is strong", "Keep an inland backup plan"], nearby: ["aourir", "tamraght", "agadir"], keywords: ["Anza surf guide", "Agadir surf car rental", "location voiture surf Maroc"], recommendedCategory: "Berline", photoCredit: credits.anza,
  },
  aourir: {
    slug: "aourir", pillar: "surf", name: "Aourir", tagline: "A quieter spot on the coast",
    seoTitle: "Aourir surf guide | Morocco surf car rental",
    seoDescription: "Explore Aourir near Agadir: beach-break basics, nearby surf villages and flexible car-rental advice.",
    image: "/destinations/aourir.jpg", imageAlt: "Rocky Aourir coast and Atlantic cliffs",
    heroTitle: "Aourir, change the pace", heroText: "A rocky coast, a village and several nearby breaks. Aourir works well for an itinerant stay between Agadir and Taghazout.",
    intro: "Aourir offers a local atmosphere and a change from the busiest days. Its beaches and rocky areas need a careful reading of conditions.",
    facts: [{ label: "Access", value: "North of Agadir before Tamraght" }, { label: "Setting", value: "Village, cliffs and beaches" }, { label: "Combine with", value: "Anza, Tamraght and Taghazout" }],
    highlights: [{ title: "Local atmosphere", text: "A good base for observing everyday coastal life." }, { title: "Rocky scenery", text: "Cliffs and rocks add character but demand caution." }, { title: "Nearby breaks", text: "A car makes it easier to change beach with wind and swell." }],
    sections: [
      { title: "Surfing in Aourir", paragraphs: ["Beaches can offer approachable waves when the sandbanks are well formed. Identify rocks and alongshore currents before entering the water.", "On a first visit, ask a school or instructor for an area suited to your level."] },
      { title: "Moving along the coast", paragraphs: ["The coast road links Aourir with Agadir and the villages to the north. Traffic, roadworks and weather can change journey times."] },
    ],
    tips: ["Do not surf an unfamiliar area alone", "Respect residents and private access", "Confirm boot dimensions before renting"], nearby: ["anza", "tamraght", "taghazout", "agadir"], keywords: ["Aourir surf guide", "Morocco surf car rental", "rent a car for surfing Morocco"], recommendedCategory: "Berline", photoCredit: credits.aourir,
  },
  tamri: {
    slug: "tamri", pillar: "surf", name: "Tamri", tagline: "Wild coast toward Imsouane",
    seoTitle: "Tamri surf guide | Agadir–Imsouane road trip",
    seoDescription: "Plan a Tamri stop: beach-break guidance, road-trip logistics and car-rental tips between Agadir and Imsouane.",
    image: "/destinations/tamri.jpg", imageAlt: "Tamri beach, Atlantic waves and dunes",
    heroTitle: "Tamri, a pause on the northern road", heroText: "A long beach and a wild coast between Taghazout and Imsouane. Tamri suits travellers who want to vary spots rather than stay in one village.",
    intro: "Tamri attracts surfers looking for space and beach breaks. The beach is exposed and conditions can shift quickly; general forecasts do not replace local observation.",
    facts: [{ label: "Access", value: "Coastal road toward Imsouane" }, { label: "Break type", value: "Long beach break" }, { label: "Pace", value: "Quiet stop on a coastal itinerary" }],
    highlights: [{ title: "A long beach", text: "An open setting for walking and finding a quieter zone." }, { title: "A road-trip stop", text: "Combine Tamri naturally with Taghazout and Imsouane." }, { title: "A seasonal break", text: "Autumn, winter and spring swells are often more regular." }],
    sections: [
      { title: "Conditions and safety", paragraphs: ["The beach is long, but not every zone is safe. Identify currents, rocks and wave take-off points before entering.", "Beginners should go with support and choose a small-swell day. Experienced surfers must also respect line-up rules and local use."] },
      { title: "A stop between breaks", paragraphs: ["Keep the plan flexible: a Tamri day can become an Imsouane or Taghazout session if conditions are better. Bring water, food and travel time."] },
    ],
    tips: ["Check coastal wind", "Do not leave boards in an overheated car", "Keep a backup if the beach is closed"], nearby: ["imsouane", "taghazout", "agadir"], keywords: ["Tamri surf guide", "Morocco surf road trip", "Imsouane car rental"], recommendedCategory: "Berline", photoCredit: credits.tamri,
  },
  "sidi-kaouki": {
    slug: "sidi-kaouki", pillar: "surf", name: "Sidi Kaouki", tagline: "A right-hand break on the Atlantic",
    seoTitle: "Sidi Kaouki car rental | Surf near Essaouira | Nombre Cars",
    seoDescription: "Plan car rental for Sidi Kaouki: its right-hand surf break, coastal village, access from Essaouira and practical advice for your stay.",
    image: "/destinations/sidi-kaouki.jpg", imageAlt: "Sidi Kaouki beach, old coastal fort and Atlantic waves",
    heroTitle: "Sidi Kaouki, surf north of Essaouira", heroText: "A fishing village, an open beach and a celebrated right-hand break. A car connects surf, coast and Essaouira without a fixed schedule.",
    intro: "Sidi Kaouki draws surfers for its right-hand break and coastal atmosphere. Conditions depend on swell, wind and rocks; choose the area suited to your ability with local advice.",
    facts: [{ label: "Access", value: "North of Essaouira on the coastal road" }, { label: "Signature wave", value: "Sidi Kaouki right, when the swell allows" }, { label: "Plan for", value: "Wind, rocks and confirmed equipment" }],
    highlights: [{ title: "The right", text: "A well-known break when the swell lines up across the coast." }, { title: "The village", text: "A simple setting for slowing down between sessions and watching coastal life." }, { title: "Nearby Essaouira", text: "A car makes it easy to alternate ocean time, medina walks and stops along the road." }],
    sections: [
      { title: "Surfing in Sidi Kaouki", paragraphs: ["The right-hand break requires wave reading and a clear place in the line-up. Beginners should ask a school and choose an area suited to the day's conditions.", "Rocks and wind can change both safety and enjoyment. Check local forecasts and never assume a busy beach is safe."], bullets: ["Identify currents and rocks", "Confirm your ability before taking the right", "Keep an alternative for strong wind"] },
      { title: "Planning the drive", paragraphs: ["From Essaouira, follow the coastal road north and leave time for stops. From Agadir, allow a longer stage and check road conditions before setting out.", "Before renting, compare the published cars by seats and boot space. Board-transport accessories are not included by default."] },
    ],
    tips: ["Protect boards in transit", "Avoid driving tired after surfing", "Confirm accommodation and lessons separately"], nearby: ["essaouira", "tamri", "imsouane", "agadir"], keywords: ["Sidi Kaouki car rental", "location voiture Sidi Kaouki", "Essaouira surf car rental", "location voiture surf Essaouira"], recommendedCategory: "Utility", photoCredit: credits["sidi-kaouki"],
  },
  agadir: {
    slug: "agadir", pillar: "agadir", name: "Agadir", tagline: "Gateway to the Souss and surf coast",
    seoTitle: "Agadir & Al Massira airport car rental | Nombre Cars",
    seoDescription: "Discover Agadir, Al Massira Airport, the corniche, marina and Souss excursions. Plan your car rental and links to surf spots.",
    image: "/destinations/agadir.jpg", imageAlt: "Agadir beach and corniche at dusk", heroTitle: "Agadir, between city and ocean", heroText: "An urban bay, accessible beaches and a hinterland leading to mountains, valleys and surf villages. Agadir is a practical base for an itinerant trip.",
    intro: "Agadir concentrates the services needed to start a stay: accommodation, restaurants, shops and links to Al Massira International Airport. The city also puts the coast's beaches and villages within reach.",
    facts: [{ label: "Airport", value: "Agadir Al Massira; confirm for your flight" }, { label: "In town", value: "Beach, corniche, marina and Souk El Had" }, { label: "Beyond", value: "Surf coast, Paradise Valley and Atlas routes" }],
    highlights: [{ title: "The bay", text: "A lively promenade and long beach for relaxing between excursions." }, { title: "Agadir Oufella", text: "A viewpoint over the city, bay and surroundings." }, { title: "The Souss", text: "Taroudant, Tiznit, Tafraout and valleys offer varied routes." }],
    sections: [
      { title: "What to do in Agadir", paragraphs: ["Start with the beach and corniche, then cross toward the marina. Souk El Had introduces local craft and produce; compare prices and ask before photographing people.", "The climb to Agadir Oufella offers a panorama. Check opening hours and access locally."], bullets: ["Marina and waterfront", "Souk El Had and crafts", "Agadir Oufella", "Beach and seafront restaurants"] },
      { title: "Excursions around Agadir", paragraphs: ["Crocoparc suits a family outing. Paradise Valley requires weather checks and local advice, especially after heavy rain. Taroudant, Tiznit and Tafraout reward a multi-day route inland.", "For the surf coast, connect Aourir, Tamraght, Taghazout, Tamri and Imsouane. Keep a margin in the plan and avoid driving tired after a morning session."] },
      { title: "Car rental and Al Massira Airport", paragraphs: ["Give your flight number and request written confirmation of airport collection. Service, hours and any fees must be agreed with the agency before travel.", "For a surf stay, check boot space, seats and accessories actually available. A longer rental can combine city, beaches and excursions without repeated bookings."] },
    ],
    tips: ["Book early during holidays and major competitions", "Get airport arrangements in writing", "Do not assume one-way return is possible"], nearby: ["anza", "aourir", "tamraght", "taghazout", "tamri", "imsouane", "marrakech"], keywords: ["Agadir car rental", "Agadir airport car rental", "Agadir surf car rental", "Agadir Al Massira airport"], recommendedCategory: "Berline",
  },
  marrakech: {
    slug: "marrakech", pillar: "marrakech", name: "Marrakech", tagline: "The Red City and Atlas gateway",
    seoTitle: "Marrakech & Ménara airport car rental | Nombre Cars",
    seoDescription: "Plan Marrakech: medina, Jemaa el-Fna, Majorelle, Bahia, Agafay, Ourika, Imlil and Ouzoud, with Ménara Airport rental advice.",
    image: "/destinations/marrakech.jpg", imageAlt: "Marrakech and the Red City landscape", heroTitle: "Marrakech, from medina to mountains", heroText: "A city of palaces, souks and gardens surrounded by Atlas valleys. A car helps with excursions while the medina is often best on foot.",
    intro: "Marrakech is both a cultural stop and a gateway to the Atlas. Ménara Airport connects the city to international flights; a rental car makes it easier to add Agafay, Ourika, Imlil or Ouzoud.",
    facts: [{ label: "Airport", value: "Marrakech Ménara; confirm collection" }, { label: "In town", value: "Medina, Jemaa el-Fna, Bahia and Majorelle" }, { label: "Beyond", value: "Agafay, Ourika, Imlil, Ouzoud and Atlas" }],
    highlights: [{ title: "The medina", text: "Souks, riads and monuments that reward time and planning." }, { title: "The gardens", text: "Jardin Majorelle and Palais Bahia complete the city visit." }, { title: "The Atlas", text: "Several valleys suit day trips or a longer road journey." }],
    sections: [
      { title: "Discover Marrakech", paragraphs: ["Jemaa el-Fna changes through the day. In the medina, leave the car behind and wear comfortable shoes. Check official tickets and hours for Jardin Majorelle.", "Palais Bahia and other monuments follow their own schedules. Carry water and rest during the hottest hours."], bullets: ["Jemaa el-Fna", "Medina and souks", "Jardin Majorelle", "Palais Bahia"] },
      { title: "Agafay, Ourika, Imlil, Ouzoud and Atlas", paragraphs: ["Agafay offers a mineral desert landscape near the city. Ourika works for a day trip, while Imlil is a gateway to higher valleys. Ouzoud needs more organisation and a full day.", "Mountain weather, snow and road conditions can change a route. Ask local professionals and never force a pass in an unsuitable car."] },
      { title: "Marrakech to Agadir: choose your route", paragraphs: ["The Essaouira route favours the coast and finishes near Agadir's surf spots. The Tizi n'Tichka leads toward Ouarzazate and the south. These are different journeys: allow one or more nights and check roads.", "Choose a car that fits the group and luggage. One-way rental, if available, must be confirmed in advance."] },
      { title: "Ménara Airport and collection", paragraphs: ["Share your flight and ask for the exact meeting point. Airport traffic, parking and driving rules can make collection slower than expected."] },
    ],
    tips: ["Use identified parking outside the medina", "Book popular visits ahead", "Carry water and a warm layer in the mountains"], nearby: ["agadir", "essaouira", "ouarzazate", "fes"], keywords: ["Marrakech car rental", "Marrakech airport car rental", "Marrakech Agadir road trip", "Ménara airport"], recommendedCategory: "Berline",
  },
  essaouira: {
    slug: "essaouira", pillar: "morocco", name: "Essaouira", tagline: "Ramparts, wind and ocean",
    seoTitle: "Essaouira travel guide | Morocco car rental", seoDescription: "A practical Essaouira guide: medina, ramparts, port, beaches and advice for an Agadir or Marrakech road trip.",
    image: "/destinations/essaouira.jpg", imageAlt: "Essaouira ramparts and fishing port on the Atlantic", heroTitle: "Essaouira, the city of wind", heroText: "A fortified medina, a working port and an exposed coast. Essaouira suits a short stay or a coastal stop between Marrakech and Agadir.",
    intro: "Essaouira is known for ramparts, craftsmanship and an Atlantic atmosphere. Wind can be strong even when the city feels warm: bring a layer and check water-sport conditions locally.",
    facts: [{ label: "From Marrakech", value: "Plan the coastal journey ahead" }, { label: "See", value: "Medina, ramparts, port and beach" }, { label: "Tip", value: "Bring a layer for the wind" }],
    highlights: [{ title: "The medina", text: "Lanes, workshops and heritage best explored on foot." }, { title: "The port", text: "Watch boats arrive and the fish market at work." }, { title: "The coast", text: "Beaches and dunes open onto the Atlantic." }],
    sections: [{ title: "Essaouira essentials", paragraphs: ["Walk the ramparts, cross the medina and continue to the port. Market and shop hours vary: stay flexible and respect people working."], bullets: ["Ramparts", "Medina and crafts", "Port and fish market", "Beach"] }],
    tips: ["Wind can be strong year-round", "Park outside the medina", "Confirm the route and overnight stops"], nearby: ["marrakech", "agadir"], keywords: ["Essaouira travel guide", "Essaouira road trip", "Marrakech Essaouira car rental"], recommendedCategory: "Berline",
  },
  casablanca: {
    slug: "casablanca", pillar: "morocco", name: "Casablanca", tagline: "Architecture and Atlantic frontage", seoTitle: "Casablanca travel guide | Morocco car rental", seoDescription: "Discover Casablanca: Hassan II Mosque, corniche, Art Deco architecture and advice for a Morocco road-trip stop.",
    image: "/destinations/casablanca.jpg", imageAlt: "Casablanca, Morocco's Atlantic metropolis", photoCredit: cityCredits.casablanca, heroTitle: "Casablanca, the Atlantic metropolis", heroText: "A city of architecture, commerce and waterfront. Easy to include between the airport and northern or southern Morocco.", intro: "Casablanca mixes grand boulevards, historic districts and contemporary projects. Hassan II Mosque is the landmark; check visiting conditions before travelling.",
    facts: [{ label: "See", value: "Hassan II, corniche and architecture" }, { label: "Transport", value: "Arrange rental around your itinerary" }, { label: "Local branch", value: "No Nombre Cars location advertised here" }],
    highlights: [{ title: "Hassan II", text: "An emblematic mosque with guided visits." }, { title: "The corniche", text: "A lively waterfront for a walk or meal." }, { title: "Architecture", text: "Districts from different periods of the city." }],
    sections: [{ title: "Essentials", paragraphs: ["Allow a day for the mosque, centre and corniche. Traffic can be dense: use parking and leave time between visits."], bullets: ["Hassan II Mosque", "Corniche", "City centre", "Art Deco districts"] }],
    tips: ["Check visiting hours", "Avoid rush hour", "Do not assume Nombre Cars collection here"], nearby: ["rabat", "marrakech"], keywords: ["Casablanca travel guide", "Morocco car rental", "Casablanca road trip"], recommendedCategory: "Berline",
  },
  rabat: {
    slug: "rabat", pillar: "morocco", name: "Rabat", tagline: "Atlantic heritage", seoTitle: "Rabat travel guide | Morocco road trip", seoDescription: "Plan a Rabat stop: medina, Hassan Tower, Mausoleum, Chellah and Atlantic coast, with practical driving advice.",
    image: "/destinations/rabat.jpg", imageAlt: "Rabat and its Atlantic heritage", photoCredit: cityCredits.rabat, heroTitle: "Rabat, a capital at human scale", heroText: "Historic monuments, a medina and Atlantic coast. Easy to combine with Casablanca or Tangier.", intro: "Rabat offers a compact discovery. Official sites have separate hours and visiting rules: plan the day before setting out.",
    facts: [{ label: "See", value: "Medina, Chellah, Hassan and coast" }, { label: "Combine", value: "Casablanca or Tangier" }, { label: "Local branch", value: "No Nombre Cars location advertised here" }],
    highlights: [{ title: "The medina", text: "A historic centre to explore on foot." }, { title: "Heritage", text: "Hassan Tower, the Mausoleum and Chellah tell the city's story." }, { title: "The Atlantic", text: "Rabat and Salé coastlines offer an outdoor pause." }],
    sections: [{ title: "Essentials", paragraphs: ["Split the day between medina, monuments and waterfront. Respect prayer times and traffic restrictions around sites."], bullets: ["Medina", "Hassan Tower", "Mausoleum", "Chellah", "Atlantic coast"] }],
    tips: ["Wear walking shoes", "Check official hours", "Confirm rental terms before a long drive"], nearby: ["casablanca", "tanger"], keywords: ["Rabat travel guide", "Rabat road trip", "Morocco car rental"], recommendedCategory: "Berline",
  },
  tanger: {
    slug: "tanger", pillar: "morocco", name: "Tangier", tagline: "Gateway to the strait", seoTitle: "Tangier travel guide | Northern Morocco car hire", seoDescription: "Discover Tangier: medina, Kasbah, Cap Spartel, Asilah and advice for a northern Morocco road trip.",
    image: "/destinations/tanger.jpg", imageAlt: "Tangier and the Strait of Gibraltar coast", heroTitle: "Tangier, between two seas", heroText: "A medina above the strait, a Kasbah and coasts leading toward Asilah or Chefchaouen.", intro: "Tangier is a practical gateway to northern Morocco. Explore the city on foot and plan road excursions to Cap Spartel, Asilah or the Rif.",
    facts: [{ label: "See", value: "Medina, Kasbah, strait and Cap Spartel" }, { label: "Combine", value: "Asilah, Chefchaouen or Rabat" }, { label: "Tip", value: "Check vehicle paperwork if arriving abroad" }],
    highlights: [{ title: "The medina", text: "Lanes and terraces facing the strait." }, { title: "Cap Spartel", text: "Cliffs and lighthouse where waters meet." }, { title: "The Rif", text: "Chefchaouen and northern mountains extend the journey." }],
    sections: [{ title: "Essentials", paragraphs: ["Explore the medina and Kasbah, then add Cap Spartel or Asilah according to weather. If bringing a foreign vehicle, check customs requirements."], bullets: ["Medina", "Kasbah", "Cap Spartel", "Asilah"] }],
    tips: ["Park away from narrow lanes", "Allow time for crossings", "Check documents and insurance for a foreign vehicle"], nearby: ["chefchaouen", "rabat"], keywords: ["Tangier travel guide", "Tangier car hire", "northern Morocco road trip"], recommendedCategory: "Berline",
  },
  chefchaouen: {
    slug: "chefchaouen", pillar: "morocco", name: "Chefchaouen", tagline: "The blue pearl of the Rif", seoTitle: "Chefchaouen travel guide | Morocco car rental", seoDescription: "Visit Chefchaouen: blue medina, Kasbah, Rif viewpoints and driving advice for northern Morocco.",
    image: "/destinations/chefchaouen.jpg", imageAlt: "Blue lanes of Chefchaouen in the Rif", heroTitle: "Chefchaouen, the blue of the Rif", heroText: "A blue medina, a Kasbah and mountain roads. A car helps with access while the town itself is best on foot.", intro: "Chefchaouen is valued for its lanes and mountain setting. Access roads have bends and can be slow: avoid an over-tight itinerary.",
    facts: [{ label: "See", value: "Medina, Kasbah and viewpoints" }, { label: "Road", value: "Bends and Rif terrain" }, { label: "Tip", value: "Avoid night driving" }],
    highlights: [{ title: "The blue medina", text: "A maze of lanes, squares and craft shops." }, { title: "The Kasbah", text: "A garden and a view over town." }, { title: "The Rif", text: "Surrounding landscapes and villages reward exploration." }],
    sections: [{ title: "Essentials", paragraphs: ["Allow at least a day for the medina and Kasbah. Ask for a current route to viewpoints and respect private property."], bullets: ["Medina", "Kasbah", "Crafts", "Rif viewpoints"] }],
    tips: ["Drive carefully on bends", "Bring a cool-weather layer", "Do not drive tired after a long route"], nearby: ["tanger", "fes"], keywords: ["Chefchaouen travel guide", "Chefchaouen car rental", "Rif road trip"], recommendedCategory: "Berline",
  },
  fes: {
    slug: "fes", pillar: "morocco", name: "Fes", tagline: "Memory of the medinas", seoTitle: "Fes travel guide | Morocco car rental", seoDescription: "Explore Fes: medina, tanneries, madrasas and practical advice for driving, parking and a cultural road trip.",
    image: "/destinations/fes.jpg", imageAlt: "Fes and its historic heritage", heroTitle: "Fes, the art of getting lost in the medina", heroText: "A city of craft, knowledge and history. A car remains useful outside the medina, but its lanes are made for walking.", intro: "Fes is known for its medina and craft traditions. Tanneries and monuments have specific visiting rules: use a guide or prepare the visit ahead.",
    facts: [{ label: "See", value: "Medina, tanneries and madrasas" }, { label: "Parking", value: "Plan outside the medina" }, { label: "Combine", value: "Meknes or northern Morocco" }],
    highlights: [{ title: "The medina", text: "A dense network of lanes, workshops and squares." }, { title: "Craft", text: "Living traditions, food and workshops." }, { title: "Monuments", text: "Madrasas and tanneries complete the visit." }],
    sections: [{ title: "Essentials", paragraphs: ["Use a licensed guide if you want context and help avoiding persistent touts. Tanneries have a strong smell and are often viewed from terraces."], bullets: ["Medina", "Tanneries", "Madrasas", "Crafts"] }],
    tips: ["Use identified parking", "Carry small change", "Ask permission before photographing people"], nearby: ["meknes", "chefchaouen", "rabat"], keywords: ["Fes travel guide", "Fes car rental", "Morocco medina road trip"], recommendedCategory: "Berline",
  },
  meknes: {
    slug: "meknes", pillar: "morocco", name: "Meknes", tagline: "An imperial stop", seoTitle: "Meknes travel guide | Imperial cities road trip", seoDescription: "Discover Meknes: medina, imperial monuments, Volubilis and advice for a stop between Fes and Rabat.",
    image: "/destinations/meknes.jpg", imageAlt: "Meknes, imperial city of Morocco", photoCredit: cityCredits.meknes, heroTitle: "Meknes, the neighbouring imperial city", heroText: "A medina, monuments and practical access to Roman Volubilis. A useful stop between Fes and Rabat.", intro: "Meknes is easier than Fes for a short stop. Archaeological sites such as Volubilis require a check of opening hours and access.",
    facts: [{ label: "See", value: "Medina, monuments and Volubilis" }, { label: "Combine", value: "Fes and Rabat" }, { label: "Local branch", value: "No Nombre Cars location advertised here" }],
    highlights: [{ title: "The medina", text: "A lively, more compact historic centre." }, { title: "Imperial heritage", text: "Gates, squares and monuments shape the city." }, { title: "Volubilis", text: "A nearby Roman archaeological site." }],
    sections: [{ title: "Essentials", paragraphs: ["Give half a day to town and a morning to Volubilis if hours allow. Bring water and sun protection."], bullets: ["Medina", "Lahdim Square", "Volubilis", "Monumental gates"] }],
    tips: ["Check Volubilis hours", "Bring sun protection", "Keep the itinerary flexible"], nearby: ["fes", "rabat"], keywords: ["Meknes travel guide", "Volubilis road trip", "Morocco imperial cities"], recommendedCategory: "Berline",
  },
  ouarzazate: {
    slug: "ouarzazate", pillar: "morocco", name: "Ouarzazate", tagline: "Kasbahs and desert gateway", seoTitle: "Ouarzazate travel guide | Morocco road-trip car", seoDescription: "Plan Ouarzazate: kasbahs, film studios, Draa Valley and driving advice for Tizi n'Tichka and Sahara routes.",
    image: "/destinations/ouarzazate.jpg", imageAlt: "Ouarzazate and its kasbah landscape", heroTitle: "Ouarzazate, gateway to the kasbahs", heroText: "A city of cinema and ochre earth at the crossroads of Marrakech, the Draa and the Sahara.", intro: "Ouarzazate is a base for southern itineraries. Studios, kasbahs and the Draa Valley work well with a car, but long drives need preparation.",
    facts: [{ label: "From Marrakech", value: "Cross the Tizi n'Tichka" }, { label: "See", value: "Kasbahs, studios and Draa" }, { label: "Road", value: "Check by weather and season" }],
    highlights: [{ title: "Kasbahs", text: "Earthen architecture and Saharan heritage." }, { title: "Cinema", text: "Studios used by many film productions." }, { title: "The Draa", text: "A valley leading toward oases and southern routes." }],
    sections: [{ title: "Essentials", paragraphs: ["Visit town and nearby sites without stacking several long drives into one day. Check weather and road status before crossing Tizi n'Tichka."], bullets: ["Kasbahs", "Studios", "Draa Valley", "Tizi n'Tichka"] }],
    tips: ["Avoid night driving", "Check mountain passes", "Fill water and fuel before long stages"], nearby: ["marrakech", "merzouga"], keywords: ["Ouarzazate travel guide", "Ouarzazate car rental", "Tizi n'Tichka road trip"], recommendedCategory: "Utility",
  },
  merzouga: {
    slug: "merzouga", pillar: "morocco", name: "Merzouga", tagline: "The dunes of Erg Chebbi", seoTitle: "Merzouga & Sahara travel guide | Morocco road trip", seoDescription: "Plan Merzouga and Erg Chebbi: dunes, desert logistics, road conditions and advice for a suitable rental car.",
    image: "/destinations/sahara.jpg", imageAlt: "Sahara dunes near Merzouga", heroTitle: "Merzouga, beside the dunes", heroText: "The great dunes of Erg Chebbi and a region of tracks, oases and long drives. A destination to prepare, not improvise.", intro: "Merzouga lies on south-eastern routes. Dune excursions usually use local guides and suitable vehicles; a touring car is not automatically a 4x4 for tracks.",
    facts: [{ label: "Landscape", value: "Erg Chebbi dunes" }, { label: "Access", value: "Long route through southern towns" }, { label: "Tip", value: "Use a local guide for tracks" }],
    highlights: [{ title: "The dunes", text: "An iconic landscape at sunrise or sunset." }, { title: "The oases", text: "Villages and palm groves punctuate the route." }, { title: "The desert", text: "Excursions to book with local organisers." }],
    sections: [{ title: "Essentials", paragraphs: ["Plan several stages and confirm accommodation. Temperatures vary widely between day and night, and services can be far apart."], bullets: ["Erg Chebbi", "Palm groves", "Guided excursions", "Southern roads"] }],
    tips: ["Do not enter tracks without a guide", "Check insurance and vehicle restrictions", "Bring water and a warm layer"], nearby: ["ouarzazate", "marrakech"], keywords: ["Merzouga travel guide", "Sahara road trip", "Morocco desert car rental"], recommendedCategory: "Utility",
  },
  dakhla: {
    slug: "dakhla", pillar: "morocco", name: "Dakhla", tagline: "The Atlantic lagoon", seoTitle: "Dakhla travel guide | Southern Morocco road trip", seoDescription: "Discover Dakhla: lagoon, water sports, desert landscapes and long-distance driving advice for southern Morocco.",
    image: "/destinations/dakhla.jpg", imageAlt: "Dakhla lagoon and landscape", photoCredit: cityCredits.dakhla, heroTitle: "Dakhla, lagoon and desert", heroText: "A peninsula between ocean and lagoon, known for water sports. The journey requires long-distance planning.", intro: "Dakhla belongs in a southern itinerary. Water activities depend on wind and local operators; car rental must account for distance and available services.",
    facts: [{ label: "See", value: "Lagoon, ocean and desert scenery" }, { label: "Road", value: "Secure a long-distance plan" }, { label: "Local branch", value: "No Nombre Cars location advertised here" }],
    highlights: [{ title: "The lagoon", text: "A setting popular for water sports." }, { title: "The peninsula", text: "Landscapes of sand, water and wind." }, { title: "The journey", text: "Best included in an organised road trip." }],
    sections: [{ title: "Essentials", paragraphs: ["Book stages and check services along the route. Kitesurfing and windsurfing are arranged with local operators, separately from the car."], bullets: ["Lagoon", "Beaches", "Water sports", "Desert scenery"] }],
    tips: ["Carry water and reserves", "Avoid overly long stages", "Confirm insurance for the full route"], nearby: ["agadir", "marrakech"], keywords: ["Dakhla travel guide", "southern Morocco road trip", "Dakhla car rental"], recommendedCategory: "Utility",
  },
  tetouan: {
    slug: "tetouan", pillar: "morocco", name: "Tetouan", tagline: "Medina and Rif coastline", seoTitle: "Tetouan travel guide | Northern Morocco car rental", seoDescription: "Visit Tetouan: medina, craftsmanship, Mediterranean coast and advice for a northern Morocco itinerary.",
    image: "/destinations/tetouan.jpg", imageAlt: "Tetouan and northern Morocco coast", photoCredit: cityCredits.tetouan, heroTitle: "Tetouan, between medina and Mediterranean", heroText: "A craft city near the Mediterranean coast. Combine it with Tangier, Chefchaouen or Asilah.", intro: "Tetouan is known for its medina and craft traditions. The nearby coast adds a seaside stop to a northern journey.",
    facts: [{ label: "See", value: "Medina, crafts and coast" }, { label: "Combine", value: "Tangier, Chefchaouen or Asilah" }, { label: "Local branch", value: "No Nombre Cars location advertised here" }],
    highlights: [{ title: "The medina", text: "A historic centre best explored on foot." }, { title: "Craft", text: "Discover workshops respectfully." }, { title: "The Mediterranean", text: "Nearby beaches offer a coastal pause." }],
    sections: [{ title: "Essentials", paragraphs: ["Allow a day for the medina and add the coast in good weather. Journey times toward Tangier or Chefchaouen vary with traffic."], bullets: ["Medina", "Crafts", "Mediterranean coast", "Rif surroundings"] }],
    tips: ["Wear walking shoes", "Respect workshops", "Check weather before the beach"], nearby: ["tanger", "chefchaouen"], keywords: ["Tetouan travel guide", "northern Morocco road trip", "Tetouan car rental"], recommendedCategory: "Berline",
  },
};

const ar: Record<DestinationSlug, DestinationContent> = {
  taghazout: { slug: "taghazout", pillar: "surf", name: "تغازوت", tagline: "قلب ركوب الأمواج في المغرب", seoTitle: "كراء سيارات تغازوت | Nombre Cars", seoDescription: "خطّطوا لرحلة ركوب أمواج في تغازوت: النقاط والمواسم والوصول من أكادير ونصائح لاختيار سيارة تنقل ألواحكم.", image: "/destinations/taghazout.jpg", imageAlt: "شاطئ تغازوت وممارسون ركوب الأمواج وصخور الأطلسي", heroTitle: "تغازوت، قاعدة مثالية لرحلة surf", heroText: "قرية صيد، موجة يمينية شهيرة وساحل يسمح بتجربة عدة نقاط. اكرُوا من أكادير ونظّموا جلساتكم دون جدول نقل ثابت.", intro: "تغازوت من أشهر وجهات ركوب الأمواج. النقطة تناسب المتمرّسين أساسًا، بينما توفر الشواطئ القريبة خيارات حسب الموج والرياح والمستوى.", facts: [{ label: "الوصول", value: "شمال أكادير عبر الطريق الساحلي" }, { label: "الأجواء", value: "قرية surf ومقاهٍ وإقامة" }, { label: "تحضير", value: "ظروف متغيرة وتجهيزات مؤكدة" }], highlights: [{ title: "نقطة شهيرة", text: "موجة تغازوت اليمنى تجذب المتمرّسين عند توفر الظروف." }, { title: "عدة أمواج", text: "الشواطئ والنقاط القريبة تناسب مستويات مختلفة." }, { title: "قاعدة متنقلة", text: "السيارة تسهّل الخروج المبكر وتغيير النقاط." }], sections: [{ title: "اختيار الموج في تغازوت", paragraphs: ["الخريف والشتاء والربيع هي الأفضل عادة لأمواج الأطلسي. الصيف أهدأ وقد يناسب الألواح الطويلة والمبتدئين عند تشكل بنوك رملية مناسبة.", "المستوى يعتمد على النقطة واليوم. لا يدخل المبتدئ نقطة أو صخور لمجرد وجود مجموعة؛ اطلبوا نصيحة مدرسة محلية واقرأوا التيارات."], bullets: ["تحققوا من المد والرياح", "تعرفوا على منطقة الاصطدام", "ابتعدوا عن قوارب الصيد"] }, { title: "القيادة من أكادير", paragraphs: ["يربط الطريق الساحلي أكادير بتغازوت. الخروج المبكر يسهّل الوقوف والظروف. تتغير مدة الرحلة حسب حركة المرور ونقطة الانطلاق.", "قبل الحجز أكّدوا الموديل والمقاعد وحجم الصندوق وتوافق الألواح. حاملات الألواح والإكسسوارات غير مشمولة تلقائيًا."] }], tips: ["أحضروا بدلة مناسبة للموسم", "احموا الألواح من الشمس", "احجزوا الإقامة والدروس منفصلة"], nearby: ["tamraght", "aourir", "imsouane", "agadir"], keywords: ["كراء سيارات تغازوت", "Taghazout car rental", "location voiture surf Maroc"], recommendedCategory: "Utility", photoCredit: credits.taghazout },
  imsouane: { slug: "imsouane", pillar: "surf", name: "إمسوان", tagline: "الخليج وموجته الطويلة", seoTitle: "كراء سيارات إمسوان | إقامة لركوب الأمواج", seoDescription: "خطّطوا لإقامة surf في إمسوان: الخليج والموجة اليمنى الطويلة والمواسم والقرى القريبة ونصائح كراء السيارة من أكادير.", image: "/destinations/imsouane.jpg", imageAlt: "خليج إمسوان وشاطئ رملي ومنحدرات الأطلسي", heroTitle: "إمسوان، تهدّؤوا بين الجلسات", heroText: "خليج مفتوح وقرية هادئة وموجة معروفة بطولها. السيارة تربط الأمواج والمشي الساحلي والطريق شمالًا إلى تغازوت.", intro: "إمسوان مشهورة بأجواءها الهادئة ونقطتها اليمنى الطويلة. الخليج يقدم خيارات أسهل، لكن السلامة تعتمد على الموج والصخور والمستوى.", facts: [{ label: "الوصول", value: "شمال تغازوت على الطريق الساحلي" }, { label: "الموجة", value: "يمنى طويلة حسب الظروف" }, { label: "الإيقاع", value: "إقامة هادئة واستكشاف الساحل" }], highlights: [{ title: "الموجة الطويلة", text: "نقطة مشهورة عند عبور swell منتظم للخليج." }, { title: "الشاطئ", text: "مكان جميل للمشي ومراقبة الممارسين." }, { title: "المحيط", text: "تمري وتغازوت والساحل الشمالي." }], sections: [{ title: "ركوب الأمواج والمستوى", paragraphs: ["النقطة تتطلب قراءة الموج والتحكم في السرعة ووضوح المسار. المبتدئون يتبعون إرشادات المدرسة.", "أواخر الخريف والشتاء والربيع غالبًا الأفضل. تحققوا دائمًا من التوقعات المحلية والتحذيرات."], bullets: ["درسوا الصخور والتيارات", "لا تتجاوزوا مستواكم", "أكّدوا الدروس والمخيمات"] }, { title: "المسار ونقل الألواح", paragraphs: ["من أكادير تابعوا عبر تغازوت إلى إمسوان. اتركوا وقتًا للتوقف وظروف الطريق. لعدة ألواح أو مجموعة قارنوا سيارات Utility المنشورة حسب حجم الصندوق وعدد المقاعد.", "حامل السطح والأحزمة وصندوق السطح تتطلب تأكيدًا كتابيًا؛ Nombre Cars لا يعلنها كمشمولة."] }], tips: ["احجزوا مبكرًا في الموسم", "احموا اللوح أثناء النقل", "اتركوا يومًا مرنًا"], nearby: ["taghazout", "tamri", "aourir", "agadir"], keywords: ["كراء سيارات إمسوان", "Imsouane car rental", "Morocco surf road trip"], recommendedCategory: "Utility", photoCredit: credits.imsouane },
  tamraght: { slug: "tamraght", pillar: "surf", name: "تامراغت", tagline: "أمواج شاطئية قرب أكادير", seoTitle: "كراء سيارات تمراغت | رحلات surf", seoDescription: "اكتشفوا أمواج تمراغت الشاطئية ومواسم المبتدئين والمتوسطين ونصائح كراء مرن من أكادير.", image: "/destinations/tamraght.jpg", imageAlt: "بانوراما تمراغت وساحلها الأطلسي", heroTitle: "تمراغت، surf دون قيادة طويلة", heroText: "بين أكادير وتغازوت، تتيح تمراغت التنوع بين الشواطئ والبقاء قريبين من خدمات المدينة.", intro: "تمراغت تضم عدة شواطئ ونقاط رملية. قد تناسب الموجات المبتدئين بعض الأيام والمتوسطين عندما تزداد حدتها.", facts: [{ label: "الوصول", value: "المحور الساحلي أكادير–تغازوت" }, { label: "النوع", value: "أمواج شاطئية" }, { label: "المستوى", value: "مبتدئ إلى متوسط حسب اليوم" }], highlights: [{ title: "شواطئ متنوعة", text: "عدة منافذ تساعد على إيجاد خيار أهدأ." }, { title: "قرب أكادير", text: "مناسبة لجلسة صباحية أو رحلة يوم." }, { title: "استكشاف", text: "تغازوت وأورير وأنزا تكمل البرنامج." }], sections: [{ title: "قراءة الموج الشاطئي", paragraphs: ["راقبوا شكل الموج وبنوك الرمل والتيارات. الشاطئ ليس آمنًا تلقائيًا؛ العمق يتغير مع المد.", "المخيمات والمدارس تقدم دروسًا وتجهيزات بشكل مستقل عن كراء السيارة."], bullets: ["اختاروا منطقة مراقبة", "تجنبوا الأمواج على الرمل الجاف", "حددوا مخرجًا واضحًا"] }, { title: "كراء سيارة لتمراغت", paragraphs: ["Berline قد تكفي شخصًا واحدًا بمعدات قليلة. لعدة أشخاص أو ألواح قارنوا المقاعد والصندوق.", "أكّدوا نقطة الاستلام وموعدها. التسليم في المطار أو الإرجاع أحادي الاتجاه ليس تلقائيًا."] }], tips: ["ضعوا الوثائق في كيس مقاوم للماء", "لا تتركوا الألواح ظاهرة", "تحققوا من التوقعات"], nearby: ["taghazout", "aourir", "anza", "agadir"], keywords: ["كراء سيارات تمراغت", "Tamraght car hire", "Agadir surf car rental"], recommendedCategory: "Berline", photoCredit: credits.tamraght },
  anza: { slug: "anza", pillar: "surf", name: "أنزا", tagline: "الشاطئ جنوب أكادير", seoTitle: "دليل surf في أنزا | كراء من أكادير", seoDescription: "دليل أنزا: الأمواج الشاطئية ونصائح المبتدئين والظروف الموسمية وقاعدة كراء مرنة في أكادير.", image: "/destinations/anza.jpg", imageAlt: "أنزا بين أكادير وأورير ومئذنتها والتلال", heroTitle: "أنزا، جلسة قرب المدينة", heroText: "جنوب أكادير، وصول سهل للأطلسي. الظروف سريعة التغير، والسيارة تساعد على متابعة الموج.", intro: "أنزا عملية لمن يقيم في أكادير. الأمواج الرملية قد تكون مناسبة أحيانًا، لكن الرياح والتيارات تتطلب الحذر.", facts: [{ label: "الوصول", value: "جنوب أكادير نحو أورير" }, { label: "النوع", value: "موجة رملية مكشوفة" }, { label: "الاستخدام", value: "جلسات مرنة واستطلاع محلي" }], highlights: [{ title: "قرب أكادير", text: "مناسبة للإقامة الحضرية أو جلسة مسائية." }, { title: "ظروف متغيرة", text: "اقرأوا الموج والرياح والتيارات." }, { title: "ساحل للاستكشاف", text: "أورير وتمراغت وتغازوت." }], sections: [{ title: "أنزا للمبتدئين", paragraphs: ["الموجة الصغيرة قد تنشئ منطقة تعلم، لكنها ليست ضمانًا. اذهبوا مع مدرّب واختاروا شاطئًا مراقبًا.", "الرياح قد تجعل السباحة غير مريحة حتى لو بدت الموجات جميلة."] }, { title: "تنظيم اليوم", paragraphs: ["خرجوا بالماء وكريم الشمس وملابس جافة. احموا المعدات ولا تعيقوا رؤية السائق."] }], tips: ["تحققوا من تحذيرات السباحة", "تجنبوا الصخور عند قوة البحر", "خططوا لبديل داخل البلاد"], nearby: ["aourir", "tamraght", "agadir"], keywords: ["Anza surf guide", "Agadir surf car rental", "location voiture surf Maroc"], recommendedCategory: "Berline", photoCredit: credits.anza },
  aourir: { slug: "aourir", pillar: "surf", name: "أورير", tagline: "نقطة هادئة على الساحل", seoTitle: "دليل surf في أورير | كراء سيارات المغرب", seoDescription: "استكشفوا أورير قرب أكادير: أساسيات الأمواج والقرى القريبة ونصائح كراء مرن لرحلة surf.", image: "/destinations/aourir.jpg", imageAlt: "ساحل أورير الصخري ومنحدرات الأطلسي", heroTitle: "أورير، غيّروا الإيقاع", heroText: "ساحل صخري وقرية وعدة نقاط قريبة. أورير مناسبة لإقامة متحركة بين أكادير وتغازوت.", intro: "أورير تقدم أجواء محلية وتغييرًا عن الأيام المزدحمة. الشواطئ والمناطق الصخرية تحتاج قراءة دقيقة للظروف.", facts: [{ label: "الوصول", value: "شمال أكادير قبل تمراغت" }, { label: "المكان", value: "قرية ومنحدرات وشواطئ" }, { label: "اجمعوا مع", value: "أنزا وتمراغت وتغازوت" }], highlights: [{ title: "أجواء محلية", text: "قاعدة جيدة لمراقبة الحياة الساحلية." }, { title: "مناظر صخرية", text: "المنحدرات جميلة لكنها تتطلب الحذر." }, { title: "نقاط قريبة", text: "السيارة تسهّل تغيير الشاطئ." }], sections: [{ title: "ركوب الأمواج في أورير", paragraphs: ["الشواطئ قد توفر موجات سهلة عند تشكل بنوك رملية. حددوا الصخور والتيارات قبل الدخول.", "في الزيارة الأولى اطلبوا منطقة تناسب مستواكم."] }, { title: "التنقل على الساحل", paragraphs: ["الطريق الساحلي يربط أورير بأكادير والقرى الشمالية. المرور والأشغال والطقس تغير المدة."] }], tips: ["لا تركبوا وحدكم في منطقة مجهولة", "احترموا السكان والممرات الخاصة", "أكّدوا أبعاد الصندوق"], nearby: ["anza", "tamraght", "taghazout", "agadir"], keywords: ["Aourir surf guide", "Morocco surf car rental", "rent a car for surfing Morocco"], recommendedCategory: "Berline", photoCredit: credits.aourir },
  tamri: { slug: "tamri", pillar: "surf", name: "تمري", tagline: "الساحل البري نحو إمسوان", seoTitle: "دليل surf في تمري | طريق أكادير–إمسوان", seoDescription: "خططوا لمحطة في تمري: إرشادات الأمواج ولوجستيك الرحلة ونصائح كراء بين أكادير وإمسوان.", image: "/destinations/tamri.jpg", imageAlt: "شاطئ تمري وأمواج الأطلسي والكثبان", heroTitle: "تمري، محطة على الطريق الشمالي", heroText: "شاطئ طويل وساحل بري بين تغازوت وإمسوان. تمري تناسب من يفضل تنويع النقاط.", intro: "تمري تجذب من يبحث عن مساحة وأمواج رملية. الشاطئ مكشوف والظروف سريعة التغير؛ التوقعات العامة لا تغني عن المراقبة المحلية.", facts: [{ label: "الوصول", value: "الطريق الساحلي نحو إمسوان" }, { label: "النوع", value: "موجة رملية طويلة" }, { label: "الإيقاع", value: "محطة هادئة في رحلة ساحلية" }], highlights: [{ title: "شاطئ طويل", text: "مكان مفتوح للمشي وإيجاد منطقة أهدأ." }, { title: "محطة road trip", text: "اجمعوها مع تغازوت وإمسوان." }, { title: "نقطة موسمية", text: "أمواج الخريف والشتاء والربيع أكثر انتظامًا." }], sections: [{ title: "الظروف والسلامة", paragraphs: ["الشاطئ طويل لكن ليس كل مكان آمنًا. حددوا التيارات والصخور ونقاط انطلاق الموج.", "المبتدئ يحتاج دعمًا ويومًا بموجة صغيرة. المتمرّسون يحترمون أولوية الموج واستخدامات locals."] }, { title: "محطة بين نقطتين", paragraphs: ["ابقوا البرنامج مرنًا: يوم تمري قد يتحول إلى إمسوان أو تغازوت. أحضروا ماءً وطعامًا ووقتًا للتنقل."] }], tips: ["تحققوا من الرياح الساحلية", "لا تتركوا الألواح في سيارة شديدة السخونة", "خططوا لبديل عند الإغلاق"], nearby: ["imsouane", "taghazout", "agadir"], keywords: ["Tamri surf guide", "Morocco surf road trip", "Imsouane car rental"], recommendedCategory: "Berline", photoCredit: credits.tamri },
  "sidi-kaouki": { slug: "sidi-kaouki", pillar: "surf", name: "سيدي كاوكي", tagline: "موجة يمنى على الأطلسي", seoTitle: "كراء سيارات سيدي كاوكي | surf قرب الصويرة", seoDescription: "خطّطوا كراء سيارة لسيدي كاوكي: الموجة اليمنى والقرية الساحلية والوصول من الصويرة ونصائح عملية لإقامتكم.", image: "/destinations/sidi-kaouki.jpg", imageAlt: "شاطئ سيدي كاوكي وحصن قديم على الساحل وأمواج الأطلسي", heroTitle: "سيدي كاوكي، surf شمال الصويرة", heroText: "قرية صيد وشاطئ مفتوح وموجة يمنى مشهورة. السيارة تربط الأمواج والساحل والصويرة دون جدول ثابت.", intro: "تجذب سيدي كاوكي ممارسي الأمواج بموجتها اليمنى وأجوائها الساحلية. تختلف الظروف حسب الموج والرياح والصخور؛ اختاروا منطقة تناسب مستواكم بنصيحة محلية.", facts: [{ label: "الوصول", value: "شمال الصويرة عبر الطريق الساحلي" }, { label: "الموجة", value: "يمنى سيدي كاوكي حسب الموج" }, { label: "تحضير", value: "رياح وصخور وتجهيزات مؤكدة" }], highlights: [{ title: "اليمنى", text: "نقطة معروفة عندما يصل الموج بصورة مناسبة." }, { title: "القرية", text: "إيقاع بسيط بين الجلسات ومشاهدة الحياة الساحلية." }, { title: "الصويرة", text: "السيارة تسهّل الجمع بين المحيط والمدينة القديمة والتوقف في الطريق." }], sections: [{ title: "ركوب الأمواج في سيدي كاوكي", paragraphs: ["الموجة اليمنى تتطلب قراءة الموج ووضوح المسار. المبتدئون يستشيرون مدرسة ويختارون منطقة تناسب ظروف اليوم.", "الصخور والرياح تؤثران في السلامة والمتعة. راجعوا التوقعات المحلية ولا تفترضوا أن الشاطئ آمن لمجرد ازدحامه."], bullets: ["حددوا التيارات والصخور", "أكدوا مستواكم قبل اليمنى", "احتفظوا ببديل عند قوة الرياح"] }, { title: "تنظيم الطريق", paragraphs: ["من الصويرة تابعوا الطريق الساحلي شمالًا واتركوا وقتًا للتوقف. من أكادير الخطوة أطول؛ تحققوا من حالة الطريق.", "قبل الكراء قارنوا السيارات المنشورة حسب المقاعد والصندوق. إكسسوارات نقل الألواح غير مشمولة تلقائيًا."] }], tips: ["احموا الألواح أثناء النقل", "تجنبوا القيادة المتعبة بعد الجلسة", "أكدوا الإقامة والدروس منفصلة"], nearby: ["essaouira", "tamri", "imsouane", "agadir"], keywords: ["كراء سيارات سيدي كاوكي", "Sidi Kaouki car rental", "كراء surf الصويرة", "Essaouira surf car rental"], recommendedCategory: "Utility", photoCredit: credits["sidi-kaouki"] },
  agadir: { slug: "agadir", pillar: "agadir", name: "أكادير", tagline: "بوابة سوس والساحل surf", seoTitle: "كراء سيارات أكادير ومطار المسيرة | Nombre Cars", seoDescription: "اكتشفوا أكادير ومطار المسيرة والكورنيش والمارينا ورحلات سوس. خطّطوا كراء السيارة والوصول إلى نقاط surf.", image: "/destinations/agadir.jpg", imageAlt: "شاطئ وكورنيش أكادير عند الغروب", heroTitle: "أكادير، بين المدينة والمحيط", heroText: "خليج حضري وشواطئ سهلة الوصول وخلفية جبلية تقود إلى الوديان والقرى Surf. قاعدة عملية لرحلة متحركة.", intro: "أكادير تجمع الخدمات الأساسية: إقامة ومطاعم ومتاجر وروابط بمطار المسيرة. كما تقرب شواطئ الساحل وقرىه.", facts: [{ label: "المطار", value: "أكادير المسيرة؛ أكّدوا حسب الرحلة" }, { label: "في المدينة", value: "الشاطئ والكورنيش والمارينا وسوق الحد" }, { label: "الخارج", value: "ساحل surf ووادي الجنة وطرق الأطلس" }], highlights: [{ title: "الخليج", text: "كورنيش حيوي وشاطئ طويل للاسترخاء." }, { title: "أكادير أوفلا", text: "إطلالة على المدينة والخليج." }, { title: "سوس", text: "تارودانت وتيزنيت وتافراوت والوديان." }], sections: [{ title: "ماذا تفعلون في أكادير", paragraphs: ["ابدؤوا بالشاطئ والكورنيش ثم اتجهوا إلى المارينا. سوق الحد يعرض المنتجات والحرف؛ قارنوا الأسعار واطلبوا الإذن قبل التصوير.", "الصعود إلى أوفلا يمنح إطلالة؛ تحققوا من الأوقات والوصول."], bullets: ["المارينا", "سوق الحد", "أكادير أوفلا", "الشاطئ والمطاعم"] }, { title: "رحلات حول أكادير", paragraphs: ["كروكوبارك مناسب للعائلة. وادي الجنة يتطلب مراجعة الطقس والنصائح المحلية خاصة بعد الأمطار الغزيرة. تارودانت وتيزنيت وتافراوت تحتاج عدة أيام.", "للساحل اربطوا أورير وتمراغت وتغازوت وتمري وإمسوان. اتركوا هامشًا وتجنبوا القيادة المتعبة بعد الجلسة."] }, { title: "كراء السيارة ومطار المسيرة", paragraphs: ["أدخلوا رقم الرحلة واطلبوا تأكيدًا كتابيًا للاستلام من المطار. الخدمة والأوقات والرسوم تحددها الوكالة.", "للإقامة Surf تحققوا من الصندوق والمقاعد والإكسسوارات المتاحة فعلًا. الكراء الطويل يجمع المدينة والشواطئ والرحلات."] }], tips: ["احجزوا مبكرًا في المواسم", "أكّدوا ترتيبات المطار كتابيًا", "لا تفترضوا الإرجاع في مدينة أخرى"], nearby: ["anza", "aourir", "tamraght", "taghazout", "tamri", "imsouane", "marrakech"], keywords: ["كراء سيارات أكادير", "Agadir airport car rental", "Agadir surf car rental", "مطار المسيرة"], recommendedCategory: "Berline" },
  marrakech: { slug: "marrakech", pillar: "marrakech", name: "مراكش", tagline: "المدينة الحمراء وبوابة الأطلس", seoTitle: "كراء سيارات مراكش ومطار المنارة | Nombre Cars", seoDescription: "خططوا لزيارة مراكش: المدينة القديمة وجامع الفنا وماجوريل والباهيا وأكافاي وأوريكا وإمليل وأوزود.", image: "/destinations/marrakech.jpg", imageAlt: "مراكش ومنظر المدينة الحمراء", heroTitle: "مراكش، من المدينة القديمة إلى الجبال", heroText: "مدينة قصور وأسواق وحدائق تحيط بها وديان الأطلس. السيارة مفيدة للرحلات، والمدينة القديمة تُكتشف مشيًا.", intro: "مراكش وجهة ثقافية وبوابة الأطلس. مطار المنارة يربطها بالعالم؛ كراء السيارة يسهل إضافة أكافاي وأوريكا وإمليل وأوزود.", facts: [{ label: "المطار", value: "مراكش المنارة؛ أكّدوا الاستلام" }, { label: "في المدينة", value: "المدينة وجامع الفنا والباهيا وماجوريل" }, { label: "الخارج", value: "أكافاي وأوريكا وإمليل وأوزود والأطلس" }], highlights: [{ title: "المدينة القديمة", text: "أسواق ورياضات ومعالم تحتاج وقتًا وتنظيمًا." }, { title: "الحدائق", text: "ماجوريل والباهيا تكملان الزيارة." }, { title: "الأطلس", text: "عدة وديان لرحلات يوم أو road trip." }], sections: [{ title: "اكتشاف مراكش", paragraphs: ["جامع الفنا يتغير خلال اليوم. في المدينة القديمة اتركوا السيارة وارتدوا حذاءً مريحًا. تحققوا من تذاكر وأوقات ماجوريل.", "الباهيا والمعالم لها أوقاتها. أحضروا ماءً واستراحوا في الحر."], bullets: ["جامع الفنا", "المدينة والأسواق", "حديقة ماجوريل", "قصر الباهيا"] }, { title: "أكافاي وأوريكا وإمليل وأوزود والأطلس", paragraphs: ["أكافاي مشهد صحراوي معدني قريب. أوريكا مناسبة ليوم، وإمليل نقطة انطلاق للوديان العليا. أوزود يحتاج تنظيمًا ويومًا كاملًا.", "الطقس والثلوج وحالة الطرق تغير المسار. استشيروا محليين ولا تجبروا ممرًا بسيارة غير مناسبة."] }, { title: "من مراكش إلى أكادير", paragraphs: ["طريق الصويرة يفضل الساحل وينتهي قرب نقاط أكادير. تيزي نتيشكا يقود نحو ورزازات والجنوب. الرحلتان مختلفتان؛ اتركوا ليلة أو أكثر وتحققوا من الطرق.", "اختاروا سيارة تناسب المجموعة والأمتعة. الكراء أحادي الاتجاه إن توفر يحتاج تأكيدًا."] }, { title: "مطار المنارة", paragraphs: ["شاركوا الرحلة واطلبوا نقطة اللقاء الدقيقة. ازدحام المطار قد يبطئ الاستلام."] }], tips: ["استخدموا موقفًا محددًا خارج المدينة", "احجزوا الزيارات الشهيرة", "أحضروا ماءً وطبقة دافئة في الجبال"], nearby: ["agadir", "essaouira", "ouarzazate", "fes"], keywords: ["كراء سيارات مراكش", "Marrakech airport car rental", "رحلة مراكش أكادير", "مطار المنارة"], recommendedCategory: "Berline" },
  essaouira: { slug: "essaouira", pillar: "morocco", name: "الصويرة", tagline: "أسوار وريح ومحيط", seoTitle: "دليل الصويرة | كراء سيارات المغرب", seoDescription: "دليل عملي للصويرة: المدينة والأسوار والميناء والشواطئ ونصائح لرحلة بين أكادير ومراكش.", image: "/destinations/essaouira.jpg", imageAlt: "أسوار وميناء الصويرة على الأطلسي", heroTitle: "الصويرة، مدينة الريح", heroText: "مدينة محصنة وميناء نشط وساحل مكشوف. مناسبة لإقامة قصيرة أو محطة بين مراكش وأكادير.", intro: "الصويرة معروفة بالأسوار والحرف والأجواء الأطلسية. الرياح قوية أحيانًا؛ أحضروا طبقة وتحققوا من الأنشطة المائية.", facts: [{ label: "من مراكش", value: "خططوا للطريق الساحلي" }, { label: "زيارة", value: "المدينة والأسوار والميناء والشاطئ" }, { label: "نصيحة", value: "أحضروا طبقة للريح" }], highlights: [{ title: "المدينة", text: "أزقة وورشات وتراث تُكتشف مشيًا." }, { title: "الميناء", text: "شاهدوا وصول القوارب وسوق السمك." }, { title: "الساحل", text: "شواطئ وكثبان مفتوحة." }], sections: [{ title: "أساسيات الصويرة", paragraphs: ["امشوا على الأسوار واعبروا المدينة ثم تابعوا إلى الميناء. الأوقات متغيرة؛ احترموا العاملين."], bullets: ["الأسوار", "المدينة والحرف", "الميناء", "الشاطئ"] }], tips: ["الرياح قوية طوال السنة تقريبًا", "وقفوا خارج المدينة", "أكّدوا المسار والمبيت"], nearby: ["marrakech", "agadir"], keywords: ["Essaouira travel guide", "كراء سيارات الصويرة", "رحلة مراكش الصويرة"], recommendedCategory: "Berline" },
  casablanca: { slug: "casablanca", pillar: "morocco", name: "الدار البيضاء", tagline: "عمارة وواجهة أطلسية", seoTitle: "دليل الدار البيضاء | كراء سيارات المغرب", seoDescription: "اكتشفوا الدار البيضاء: مسجد الحسن الثاني والكورنيش والعمارة ونصائح محطة road trip.", image: "/destinations/casablanca.jpg", imageAlt: "الدار البيضاء على الأطلسي", photoCredit: cityCredits.casablanca, heroTitle: "الدار البيضاء، العاصمة الاقتصادية الأطلسية", heroText: "مدينة عمارة وتجارة وواجهة بحرية. سهلة الإدراج بين المطار وشمال أو جنوب المغرب.", intro: "الدار البيضاء تجمع الشوارع والأحياء التاريخية والمشاريع الحديثة. مسجد الحسن الثاني أشهر معالمها؛ تحققوا من شروط الزيارة.", facts: [{ label: "زيارة", value: "الحسن الثاني والكورنيش والعمارة" }, { label: "النقل", value: "نظموا الكراء حسب المسار" }, { label: "فرع محلي", value: "لا يوجد فرع Nombre Cars معلن هنا" }], highlights: [{ title: "الحسن الثاني", text: "مسجد شهير بزيارات منظمة." }, { title: "الكورنيش", text: "واجهة حية للمشي أو الطعام." }, { title: "العمارة", text: "أحياء من فترات مختلفة." }], sections: [{ title: "الأساسيات", paragraphs: ["خصصوا يومًا للمسجد والمركز والكورنيش. حركة المرور كثيفة؛ استخدموا مواقف واتركوا وقتًا."], bullets: ["مسجد الحسن الثاني", "الكورنيش", "المركز", "أحياء آرت ديكو"] }], tips: ["تحققوا من أوقات الزيارة", "تجنبوا ساعات الذروة", "لا تفترضوا استلام Nombre Cars هنا"], nearby: ["rabat", "marrakech"], keywords: ["Casablanca travel guide", "كراء سيارات المغرب", "رحلة الدار البيضاء"], recommendedCategory: "Berline" },
  rabat: { slug: "rabat", pillar: "morocco", name: "الرباط", tagline: "تراث أطلسي", seoTitle: "دليل الرباط | رحلة في المغرب", seoDescription: "خططوا لمحطة الرباط: المدينة وبرج Hassan والضريح وشالة والساحل الأطلسي.", image: "/destinations/rabat.jpg", imageAlt: "الرباط وتراثها الأطلسي", photoCredit: cityCredits.rabat, heroTitle: "الرباط، عاصمة بمقياس إنساني", heroText: "معالم تاريخية ومدينة قديمة وساحل أطلسي. سهلة الجمع مع الدار البيضاء أو طنجة.", intro: "الرباط وجهة مدمجة. المواقع الرسمية لها أوقات وقواعد مختلفة؛ نظموا اليوم مسبقًا.", facts: [{ label: "زيارة", value: "المدينة وشلة وHassan والساحل" }, { label: "اجمعوا مع", value: "الدار البيضاء أو طنجة" }, { label: "فرع محلي", value: "لا يوجد فرع Nombre Cars معلن هنا" }], highlights: [{ title: "المدينة القديمة", text: "مركز تاريخي يُكتشف مشيًا." }, { title: "التراث", text: "برج حسن والضريح وشالة." }, { title: "الأطلسي", text: "سواحل الرباط وسلا." }], sections: [{ title: "الأساسيات", paragraphs: ["قسّموا اليوم بين المدينة والمعالم والواجهة البحرية. احترموا أوقات الصلاة وحركة المرور."], bullets: ["المدينة القديمة", "برج حسن", "الضريح", "شالة", "الساحل"] }], tips: ["ارتدوا حذاء مشي", "تحققوا من الأوقات", "أكّدوا شروط الكراء"], nearby: ["casablanca", "tanger"], keywords: ["Rabat travel guide", "دليل الرباط", "كراء سيارات المغرب"], recommendedCategory: "Berline" },
  tanger: { slug: "tanger", pillar: "morocco", name: "طنجة", tagline: "بوابة المضيق", seoTitle: "دليل طنجة | كراء شمال المغرب", seoDescription: "اكتشفوا طنجة: المدينة والقبضة ورأس سبارتيل وأصيلة ونصائح رحلة شمال المغرب.", image: "/destinations/tanger.jpg", imageAlt: "طنجة وساحل مضيق جبل طارق", heroTitle: "طنجة، بين بحرين", heroText: "مدينة قديمة فوق المضيق وقبضة وسواحل تقود إلى أصيلة أو شفشاون.", intro: "طنجة بوابة عملية لشمال المغرب. اكتشفوها مشيًا ونظموا رحلات رأس سبارتيل وأصيلة والريف.", facts: [{ label: "زيارة", value: "المدينة والقبضة والمضيق ورأس سبارتيل" }, { label: "اجمعوا مع", value: "أصيلة أو شفشاون أو الرباط" }, { label: "نصيحة", value: "تحققوا من وثائق السيارة" }], highlights: [{ title: "المدينة القديمة", text: "أزقة وتراسات على المضيق." }, { title: "رأس سبارتيل", text: "منحدرات وفنار." }, { title: "الريف", text: "شفشاون والجبال الشمالية." }], sections: [{ title: "الأساسيات", paragraphs: ["اكتشفوا المدينة والقبضة ثم أضيفوا رأس سبارتيل أو أصيلة حسب الطقس. إذا جئتم بسيارة أجنبية تحققوا من الجمارك."], bullets: ["المدينة القديمة", "القبضة", "رأس سبارتيل", "أصيلة"] }], tips: ["وقفوا بعيدًا عن الأزقة", "اتركوا وقتًا للمعابر", "تحققوا من الوثائق والتأمين"], nearby: ["chefchaouen", "rabat"], keywords: ["Tangier travel guide", "كراء سيارات طنجة", "رحلة شمال المغرب"], recommendedCategory: "Berline" },
  chefchaouen: { slug: "chefchaouen", pillar: "morocco", name: "شفشاون", tagline: "لؤلؤة الريف الزرقاء", seoTitle: "دليل شفشاون | كراء سيارات المغرب", seoDescription: "زيارة شفشاون: المدينة الزرقاء والقبضة وإطلالات الريف ونصائح القيادة.", image: "/destinations/chefchaouen.jpg", imageAlt: "أزقة شفشاون الزرقاء في الريف", heroTitle: "شفشاون، أزرق الريف", heroText: "مدينة زرقاء وقبضة وطرق جبلية. السيارة تسهّل الوصول والمدينة تُكتشف مشيًا.", intro: "شفشاون معروفة بأزقيتها وجبالها. طرق الوصول منعطفة وقد تكون بطيئة؛ لا تكثفوا البرنامج.", facts: [{ label: "زيارة", value: "المدينة والقبضة والإطلالات" }, { label: "الطريق", value: "منعطفات وتضاريس الريف" }, { label: "نصيحة", value: "تجنبوا القيادة ليلًا" }], highlights: [{ title: "المدينة الزرقاء", text: "متاهة أزقة وساحات وحرف." }, { title: "القبضة", text: "حديقة وإطلالة على المدينة." }, { title: "الريف", text: "مناظر وقرى محيطة." }], sections: [{ title: "الأساسيات", paragraphs: ["خصصوا يومًا للمدينة والقبضة. اطلبوا مسارًا حاليًا للإطلالات واحترموا الممتلكات الخاصة."], bullets: ["المدينة القديمة", "القبضة", "الحرف", "إطلالات الريف"] }], tips: ["قدوا بحذر في المنعطفات", "أحضروا طبقة باردة", "تجنبوا القيادة المتعبة"], nearby: ["tanger", "fes"], keywords: ["Chefchaouen travel guide", "كراء سيارات شفشاون", "رحلة الريف"], recommendedCategory: "Berline" },
  fes: { slug: "fes", pillar: "morocco", name: "فاس", tagline: "ذاكرة المدن القديمة", seoTitle: "دليل فاس | كراء سيارات المغرب", seoDescription: "استكشفوا فاس: المدينة والدباغين والمدارس ونصائح القيادة والمواقف.", image: "/destinations/fes.jpg", imageAlt: "فاس وتراثها التاريخي", heroTitle: "فاس، متعة الضياع في المدينة القديمة", heroText: "مدينة الحرف والمعرفة والتاريخ. السيارة مفيدة خارج المدينة والأزقة للمشي.", intro: "فاس معروفة بالمدينة والحرف. الدباغين والمعالم لها قواعد زيارة؛ استعينوا بمرشد أو حضّروا مسبقًا.", facts: [{ label: "زيارة", value: "المدينة والدباغين والمدارس" }, { label: "الوقوف", value: "خططوا خارج المدينة" }, { label: "اجمعوا مع", value: "مكناس أو شمال المغرب" }], highlights: [{ title: "المدينة القديمة", text: "شبكة كثيفة من الأزقة والورشات." }, { title: "الحرف", text: "تقاليد حية ومطبخ وورشات." }, { title: "المعالم", text: "مدارس ودباغين." }], sections: [{ title: "الأساسيات", paragraphs: ["استعينوا بمرشد مرخص إن أردتم شرح الأماكن وتجنب الإلحاح. الدباغين قوية الرائحة وتُشاهد من الشرفات."], bullets: ["المدينة القديمة", "الدباغين", "المدارس", "الحرف"] }], tips: ["استخدموا موقفًا محددًا", "أحضروا نقودًا صغيرة", "اطلبوا الإذن قبل تصوير الأشخاص"], nearby: ["meknes", "chefchaouen", "rabat"], keywords: ["Fes travel guide", "كراء سيارات فاس", "رحلة المدن القديمة"], recommendedCategory: "Berline" },
  meknes: { slug: "meknes", pillar: "morocco", name: "مكناس", tagline: "محطة إمبراطورية", seoTitle: "دليل مكناس | رحلة المدن الإمبراطورية", seoDescription: "اكتشفوا مكناس: المدينة والمعالم الإمبراطورية ووليلي ونصائح محطة بين فاس والرباط.", image: "/destinations/meknes.jpg", imageAlt: "مكناس المدينة الإمبراطورية", photoCredit: cityCredits.meknes, heroTitle: "مكناس، المدينة الإمبراطورية المجاورة", heroText: "مدينة ومعالم ووصول عملي إلى وليلي الرومانية. محطة بين فاس والرباط.", intro: "مكناس أسهل من فاس لمحطة قصيرة. المواقع الأثرية مثل وليلي تتطلب التحقق من الأوقات.", facts: [{ label: "زيارة", value: "المدينة والمعالم ووليلي" }, { label: "اجمعوا مع", value: "فاس والرباط" }, { label: "فرع محلي", value: "لا يوجد فرع Nombre Cars معلن هنا" }], highlights: [{ title: "المدينة القديمة", text: "مركز تاريخي حي وأكثر إحكاما." }, { title: "التراث الإمبراطوري", text: "أبواب وساحات ومعالم." }, { title: "وليلي", text: "موقع أثري روماني قريب." }], sections: [{ title: "الأساسيات", paragraphs: ["خصصوا نصف يوم للمدينة وصباحًا لوليلي إن سمحت الأوقات. أحضروا ماءً وحماية شمسية."], bullets: ["المدينة القديمة", "ساحة الهديم", "وليلي", "الأبواب"] }], tips: ["تحققوا من أوقات وليلي", "أحضروا حماية شمسية", "ابقوا مرنين"], nearby: ["fes", "rabat"], keywords: ["Meknes travel guide", "رحلة وليلي", "المدن الإمبراطورية"], recommendedCategory: "Berline" },
  ouarzazate: { slug: "ouarzazate", pillar: "morocco", name: "ورزازات", tagline: "قصبات وبوابة الصحراء", seoTitle: "دليل ورزازات | سيارة لرحلة المغرب", seoDescription: "خططوا لورزازات: قصبات واستوديوهات ووادي درعة ونصائح تيزي نتيشكا والصحراء.", image: "/destinations/ouarzazate.jpg", imageAlt: "ورزازات ومنظر القصبات", heroTitle: "ورزازات، بوابة القصبات", heroText: "مدينة سينما وأرض طينية عند تقاطع مراكش ودرعة والصحراء.", intro: "ورزازات قاعدة للرحلات الجنوبية. الاستوديوهات والقصبات ودرعة مناسبة بالسيارة، لكن المسافات تحتاج تحضيرًا.", facts: [{ label: "من مراكش", value: "عبور تيزي نتيشكا" }, { label: "زيارة", value: "قصبات واستوديوهات ودرعة" }, { label: "الطريق", value: "تحققوا حسب الطقس" }], highlights: [{ title: "القصبات", text: "عمارة طينية وتراث صحراوي." }, { title: "السينما", text: "استوديوهات لعدة إنتاجات." }, { title: "درعة", text: "وادٍ يقود إلى الواحات." }], sections: [{ title: "الأساسيات", paragraphs: ["زوروا المدينة والمواقع دون تكديس قيادات طويلة. تحققوا من الطقس والطريق قبل تيزي نتيشكا."], bullets: ["قصبات", "استوديوهات", "وادي درعة", "تيزي نتيشكا"] }], tips: ["تجنبوا القيادة ليلًا", "تحققوا من الممرات", "املؤوا الماء والوقود"], nearby: ["marrakech", "merzouga"], keywords: ["Ouarzazate travel guide", "كراء سيارات ورزازات", "رحلة تيزي نتيشكا"], recommendedCategory: "Utility" },
  merzouga: { slug: "merzouga", pillar: "morocco", name: "مرزوقة", tagline: "كثبان إرغ شيبي", seoTitle: "دليل مرزوقة والصحراء | رحلة المغرب", seoDescription: "خططوا لمرزوقة وإرغ شيبي: الكثبان واللوجستيك وحالة الطرق ونصائح اختيار السيارة.", image: "/destinations/sahara.jpg", imageAlt: "كثبان الصحراء قرب مرزوقة", heroTitle: "مرزوقة، بجانب الكثبان", heroText: "كثبان إرغ شيبي ومنطقة مسارات وواحات ومسافات طويلة. وجهة تحتاج تحضيرًا.", intro: "مرزوقة على طرق الجنوب الشرقي. الرحلات داخل الكثبان تتم عادة بمرشدين محليين وسيارات مناسبة؛ سيارة السياحة ليست سيارة دفع رباعي تلقائيًا.", facts: [{ label: "المنظر", value: "كثبان إرغ شيبي" }, { label: "الوصول", value: "طريق طويل عبر مدن الجنوب" }, { label: "نصيحة", value: "مرشد محلي للمسارات" }], highlights: [{ title: "الكثبان", text: "مشهد عند الشروق أو الغروب." }, { title: "الواحات", text: "قرى ونخيل على الطريق." }, { title: "الصحراء", text: "رحلات مع منظمين محليين." }], sections: [{ title: "الأساسيات", paragraphs: ["خططوا عدة مراحل وأكّدوا الإقامة. الحرارة تختلف كثيرًا بين النهار والليل والخدمات متباعدة."], bullets: ["إرغ شيبي", "النخيل", "رحلات مرشدة", "طرق الجنوب"] }], tips: ["لا تدخلوا مسارًا دون مرشد", "تحققوا من التأمين والقيود", "أحضروا ماءً وطبقة دافئة"], nearby: ["ouarzazate", "marrakech"], keywords: ["Merzouga travel guide", "رحلة الصحراء", "كراء سيارات مرزوقة"], recommendedCategory: "Utility" },
  dakhla: { slug: "dakhla", pillar: "morocco", name: "الداخلة", tagline: "بحيرة الأطلسي", seoTitle: "دليل الداخلة | رحلة جنوب المغرب", seoDescription: "اكتشفوا الداخلة: البحيرة والرياضات المائية والمناظر الصحراوية ونصائح القيادة لمسافات طويلة.", image: "/destinations/dakhla.jpg", imageAlt: "بحيرة الداخلة ومناظرها", photoCredit: cityCredits.dakhla, heroTitle: "الداخلة، البحيرة والصحراء", heroText: "شبه جزيرة بين المحيط والبحيرة معروفة بالرياضات المائية. الرحلة تحتاج تخطيطًا طويل المدى.", intro: "الداخلة ضمن رحلة الجنوب. الأنشطة تعتمد على الرياح والمنظمين المحليين؛ الكراء يراعي المسافات والخدمات.", facts: [{ label: "زيارة", value: "البحيرة والمحيط والمناظر الصحراوية" }, { label: "الطريق", value: "خططوا لرحلة طويلة آمنة" }, { label: "فرع محلي", value: "لا يوجد فرع Nombre Cars معلن هنا" }], highlights: [{ title: "البحيرة", text: "مكان شهير للرياضات المائية." }, { title: "شبه الجزيرة", text: "رمال وماء ورياح." }, { title: "الرحلة", text: "ضمن road trip منظم." }], sections: [{ title: "الأساسيات", paragraphs: ["احجزوا المراحل وتحققوا من الخدمات. الكايت سيرف والويند سيرف مع منظمين محليين منفصلين عن السيارة."], bullets: ["البحيرة", "الشواطئ", "الرياضات المائية", "الصحراء"] }], tips: ["أحضروا ماءً ومؤنًا", "تجنبوا المراحل الطويلة", "أكّدوا التأمين للمسار"], nearby: ["agadir", "marrakech"], keywords: ["Dakhla travel guide", "رحلة جنوب المغرب", "كراء سيارات الداخلة"], recommendedCategory: "Utility" },
  tetouan: { slug: "tetouan", pillar: "morocco", name: "تطوان", tagline: "مدينة قديمة وساحل الريف", seoTitle: "دليل تطوان | كراء شمال المغرب", seoDescription: "زيارة تطوان: المدينة والحرف والساحل المتوسطي ونصائح رحلة شمال المغرب.", image: "/destinations/tetouan.jpg", imageAlt: "تطوان وساحل شمال المغرب", photoCredit: cityCredits.tetouan, heroTitle: "تطوان، بين المدينة والمتوسط", heroText: "مدينة حرف قرب البحر المتوسط. اجمعوها مع طنجة أو شفشاون أو أصيلة.", intro: "تطوان معروفة بالمدينة والحرف. الساحل القريب يضيف محطة بحرية.", facts: [{ label: "زيارة", value: "المدينة والحرف والساحل" }, { label: "اجمعوا مع", value: "طنجة أو شفشاون أو أصيلة" }, { label: "فرع محلي", value: "لا يوجد فرع Nombre Cars معلن هنا" }], highlights: [{ title: "المدينة القديمة", text: "مركز تاريخي للمشي." }, { title: "الحرف", text: "اكتشفوا الورشات باحترام." }, { title: "المتوسط", text: "شواطئ قريبة." }], sections: [{ title: "الأساسيات", paragraphs: ["خصصوا يومًا للمدينة وأضيفوا الساحل عند 좋 الطقس. مدة الطريق تتغير حسب المرور."], bullets: ["المدينة القديمة", "الحرف", "الساحل", "محيط الريف"] }], tips: ["ارتدوا حذاء مشي", "احترموا الورشات", "تحققوا من الطقس"], nearby: ["tanger", "chefchaouen"], keywords: ["Tetouan travel guide", "رحلة شمال المغرب", "كراء سيارات تطوان"], recommendedCategory: "Berline" },
};

export const DESTINATIONS: Record<Locale, Record<DestinationSlug, DestinationContent>> = { fr, en, ar };

export const DESTINATION_ALIASES: Partial<Record<string, DestinationSlug>> = { sahara: "merzouga" };

export function getDestination(lang: Locale, slug: string): DestinationContent | null {
  const canonical = DESTINATION_ALIASES[slug];
  if (canonical) return DESTINATIONS[lang][canonical] ?? null;
  return DESTINATION_SLUGS.includes(slug as DestinationSlug)
    ? DESTINATIONS[lang][slug as DestinationSlug] ?? null
    : null;
}

export function destinationsForPillar(
  lang: Locale,
  pillar: DestinationPillar
): DestinationContent[] {
  return Object.values(DESTINATIONS[lang]).filter(
    (destination) => destination.pillar === pillar
  );
}
