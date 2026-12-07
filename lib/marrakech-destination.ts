import type { Locale } from "@/i18n/config";
import type { TourismDestinationViewData } from "@/lib/tourism-destination";

export type MarrakechPhotoCredit = {
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  changes: string;
};

export const MARRAKECH_IMAGES = {
  hero: "/destinations/marrakech/hero.webp",
  intro: "/destinations/marrakech/intro.webp",
  jemaaElFna: "/destinations/marrakech/jemaa-el-fna.webp",
  koutoubia: "/destinations/marrakech/koutoubia.webp",
  bahia: "/destinations/marrakech/bahia.webp",
  majorelle: "/destinations/marrakech/majorelle.webp",
  atlas: "/destinations/marrakech/atlas.webp",
  ourika: "/destinations/marrakech/ourika.webp",
  imlil: "/destinations/marrakech/imlil.webp",
  oukaimeden: "/destinations/marrakech/ouka-imeden.webp",
  souk: "/destinations/marrakech/souk.webp",
  fleetDokker: "/destinations/marrakech/fleet-dokker.webp",
} as const;

export type MarrakechImageKey = keyof typeof MARRAKECH_IMAGES;

export const MARRAKECH_MEDIA = {
  hero: {
    src: MARRAKECH_IMAGES.hero,
    credit: {
      title: "Coucher de soleil sur la place Jamaa El Fna",
      author: "MoroccanPixels",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Coucher_de_soleil_sur_la_place_Jamaa_El_Fna.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  intro: {
    src: MARRAKECH_IMAGES.intro,
    credit: {
      title: "Medina of Marrakech (Nov. 2008)",
      author: "oblisameehan",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Medina_of_Marrakech_(Nov._2008).jpg",
      changes: "recadrage et compression WebP",
    },
  },
  jemaaElFna: {
    src: MARRAKECH_IMAGES.jemaaElFna,
    credit: {
      title: "Jemaa el-Fnaa Marrakech at sunset",
      author: "Herokk",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jemaa_el-Fnaa_Marrakech_at_sunset.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  koutoubia: {
    src: MARRAKECH_IMAGES.koutoubia,
    credit: {
      title: "Mosquée de la Koutoubia - marakesh",
      author: "Baca12",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Mosqu%C3%A9e_de_la_Koutoubia_-_marakesh.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  bahia: {
    src: MARRAKECH_IMAGES.bahia,
    credit: {
      title: "Bahia Palace large court",
      author: "Val Traveler",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bahia_Palace_large_court.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  majorelle: {
    src: MARRAKECH_IMAGES.majorelle,
    credit: {
      title: "Garten Majorelle Marrakesch",
      author: "Herbert wie",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Garten_Majorelle_Marrakesch.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  atlas: {
    src: MARRAKECH_IMAGES.atlas,
    credit: {
      title: "High Atlas Mountains Taroudant Marrakesh",
      author: "Ayman Abdelilah",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:High_Atlas_Mountains_Taroudant_Marrakesh.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  ourika: {
    src: MARRAKECH_IMAGES.ourika,
    credit: {
      title: "Ourika Valley, Marrakech",
      author: "Zahra IMEHLI",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ourika_Valley_,Marrakech.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  imlil: {
    src: MARRAKECH_IMAGES.imlil,
    credit: {
      title: "Imlil village, High Atlas Mountains",
      author: "Mounir Neddi",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Imlil_village,_High_Atlas_Mountains.jpg",
      changes: "recadrage et compression WebP",
    },
  },
  oukaimeden: {
    src: MARRAKECH_IMAGES.oukaimeden,
    credit: {
      title: "One of the scenic locations of the Oukaimeden village",
      author: "MED.BENALLA",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:One_of_the_scenic_locations_of_the_Oukaimeden_village.JPG",
      changes: "recadrage et compression WebP",
    },
  },
  souk: {
    src: MARRAKECH_IMAGES.souk,
    credit: {
      title: "Oriental hanging lanterns. Souk Haddadine, Marrakech Medina",
      author: "Petar Milošević",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Oriental_hanging_lanterns._Souk_Haddadine,_Marrakech_Medina_(%D8%B3%D9%88%D9%82_%D8%A7%D9%84%D8%AD%D8%AF%D8%A7%D8%AF%D9%8A%D9%86_%D9%85%D8%B1%D8%A7%D9%83%D8%B4).jpg",
      changes: "recadrage et compression WebP",
    },
  },
} as const satisfies Record<string, { src: string; credit: MarrakechPhotoCredit }>;

export type MarrakechGuide = TourismDestinationViewData & {
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
};

const photoCredits = Object.values(MARRAKECH_MEDIA).map(({ credit }) => credit);

const fr: MarrakechGuide = {
  seoTitle: "Location de voiture Marrakech et guide voyage | Nombre Cars",
  seoDescription:
    "Réservez une voiture à Marrakech avec Nombre Cars et découvrez la médina, Jemaa el-Fna, la Koutoubia, les jardins, l’Ourika et les montagnes de l’Atlas.",
  keywords: [
    "location de voiture Marrakech",
    "car rental Marrakech",
    "guide touristique Marrakech",
    "road trip Marrakech",
    "Marrakech Agadir en voiture",
    "road trip montagnes de l’Atlas",
  ],
  hero: {
    eyebrow: "Destinations du Maroc",
    titleLead: "Marrakech : de la médina",
    titleHighlight: "aux montagnes de l’Atlas",
    text: "Découvrez les souks traditionnels, les monuments historiques et les paysages exceptionnels de Marrakech et de ses environs. Explorez la région à votre rythme avec Nombre Cars.",
    image: {
      src: MARRAKECH_IMAGES.hero,
      alt: "Panorama de Marrakech au coucher du soleil avec la Koutoubia et les animations de Jemaa el-Fna",
    },
  },
  features: [
    { icon: "landmark", title: "Ville historique", text: "Patrimoine et culture." },
    { icon: "mountain", title: "Proximité de l’Atlas", text: "Excursions et nature." },
    { icon: "road", title: "Idéale pour les road trips", text: "Paysages variés." },
    { icon: "sun", title: "Climat ensoleillé", text: "Une destination agréable." },
  ],
  intro: {
    title: "Découvrir Marrakech",
    paragraphs: [
      "Marrakech est l’une des destinations les plus fascinantes du Maroc. Entre ses souks animés, ses monuments historiques, ses jardins et son architecture traditionnelle, la ville offre une expérience culturelle unique. Elle constitue également un excellent point de départ pour découvrir les montagnes de l’Atlas et les villages environnants.",
    ],
    image: {
      src: MARRAKECH_IMAGES.intro,
      alt: "Remparts et architecture traditionnelle de la médina de Marrakech",
    },
    imageCaption: "L’architecture traditionnelle de Marrakech.",
  },
  sights: {
    title: "Les incontournables de Marrakech",
    items: [
      {
        id: "jemaa-el-fna",
        name: "Jemaa el-Fna",
        description: "Le cœur animé de Marrakech, entre traditions, gastronomie et culture populaire.",
        image: {
          src: MARRAKECH_IMAGES.jemaaElFna,
          alt: "Sculptures et étals de Jemaa el-Fna au coucher du soleil",
        },
        sourceUrl: "https://ich.unesco.org/en/RL/cultural-space-of-jemaa-el-fna-square-00014",
      },
      {
        id: "koutoubia",
        name: "Mosquée Koutoubia",
        description: "Un monument emblématique de la ville rouge et de son patrimoine architectural.",
        image: {
          src: MARRAKECH_IMAGES.koutoubia,
          alt: "Minaret de la mosquée Koutoubia et jardins environnants",
        },
        sourceUrl: "https://visitmarrakech.com/en/listing/a-week-in-marrakech/",
      },
      {
        id: "bahia",
        name: "Palais Bahia",
        description: "Un magnifique exemple de l’architecture et de l’artisanat marocains.",
        image: {
          src: MARRAKECH_IMAGES.bahia,
          alt: "Cour ornée du palais Bahia avec ses arcades et sa fontaine",
        },
        sourceUrl: "https://visitmarrakech.com/en/listing/bahia-palace/",
      },
      {
        id: "majorelle",
        name: "Jardin Majorelle",
        description: "Un jardin remarquable, célèbre pour ses couleurs et sa végétation.",
        image: {
          src: MARRAKECH_IMAGES.majorelle,
          alt: "Jardin Majorelle et ses plantes luxuriantes autour d’une architecture bleue",
        },
        sourceUrl: "https://www.jardinmajorelle.com/en/",
      },
    ],
  },
  excursions: {
    title: "Excursions au départ de Marrakech",
    description: "Explorez les vallées verdoyantes et les villages de montagne autour de Marrakech, en adaptant chaque trajet à la météo et à l’état des routes.",
    items: [
      {
        id: "ourika",
        name: "Vallée de l’Ourika",
        description: "Une vallée naturelle avec des paysages verdoyants et des villages traditionnels.",
        image: {
          src: MARRAKECH_IMAGES.ourika,
          alt: "Vallée de l’Ourika verdoyante au pied des montagnes",
        },
        sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys",
      },
      {
        id: "imlil",
        name: "Imlil",
        description: "Un village de montagne idéal pour découvrir le Haut Atlas et pratiquer la randonnée.",
        image: {
          src: MARRAKECH_IMAGES.imlil,
          alt: "Village d’Imlil entouré des sommets du Haut Atlas",
        },
        sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys",
      },
      {
        id: "ouka-imeden",
        name: "Oukaïmeden",
        description: "Une destination de montagne offrant des paysages spectaculaires et des activités hivernales selon les conditions.",
        image: {
          src: MARRAKECH_IMAGES.oukaimeden,
          alt: "Paysage de montagne à Oukaïmeden dans le Haut Atlas",
        },
        sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys",
      },
    ],
  },
  booking: {
    title: "Réservez votre voiture pour Marrakech",
    text: "Un véhicule de notre flotte, marqué disponible. Les dates, le point de remise et le tarif final sont confirmés par l’agence.",
    cta: "Réserver maintenant",
    secondaryCta: "Voir les véhicules",
    note: "La disponibilité affichée ne garantit pas vos dates. Confirmez votre demande directement avec l’agence.",
    unavailableTitle: "Véhicule à confirmer",
    unavailableText: "Aucun véhicule publié avec une photographie vérifiée n’est actuellement marqué disponible. Consultez la flotte ou contactez l’agence.",
  },
  articles: {
    title: "À lire avant de partir",
    items: [
      {
        title: "Guide touristique de Marrakech",
        href: "#visites",
        image: { src: MARRAKECH_IMAGES.koutoubia, alt: "Aperçu du guide touristique de Marrakech avec la Koutoubia" },
      },
      {
        title: "Les souks traditionnels de Marrakech",
        href: "#jemaa-el-fna",
        image: { src: MARRAKECH_IMAGES.souk, alt: "Étals et ruelles animées d’un souk traditionnel de Marrakech" },
      },
      {
        title: "Road trip dans les montagnes de l’Atlas",
        href: "#excursions",
        image: { src: MARRAKECH_IMAGES.atlas, alt: "Route et paysages de montagne dans l’Atlas" },
      },
    ],
  },
  advice: {
    title: "Conseils pratiques pour votre voyage à Marrakech",
    items: [
      { icon: "car", title: "Choisir un véhicule adapté", text: "Pour la ville comme pour l’Atlas, choisissez une voiture adaptée à vos passagers, à vos bagages et à votre itinéraire." },
      { icon: "calendar", title: "Réserver à l’avance", text: "Confirmez vos dates et votre point de remise avec l’agence avant de fixer votre itinéraire." },
      { icon: "camera", title: "Découvrir les paysages et les monuments", text: "Prévoyez du temps pour les visites et les routes. De Marrakech à Agadir, gardez des étapes flexibles." },
      { icon: "navigation", title: "Utiliser un GPS pour les excursions", text: "Téléchargez la zone hors connexion et vérifiez la météo ainsi que l’état des routes avant de partir." },
    ],
  },
  credits: {
    title: "Crédits photographiques",
    note: "Photographies recadrées et compressées en WebP. Les licences indiquées s’appliquent aux adaptations.",
    items: photoCredits,
  },
};

const en: MarrakechGuide = {
  seoTitle: "Marrakech car rental and travel guide | Nombre Cars",
  seoDescription: "Rent a car in Marrakech with Nombre Cars and discover the medina, Jemaa el-Fna, Koutoubia, the gardens, Ourika Valley and the Atlas Mountains.",
  keywords: ["car rental Marrakech", "Marrakech travel guide", "Marrakech road trip", "Marrakech to Agadir by car", "Atlas Mountains road trip", "location de voiture Marrakech"],
  hero: {
    eyebrow: "Morocco destinations",
    titleLead: "Marrakech: from the medina",
    titleHighlight: "to the Atlas Mountains",
    text: "Discover traditional souks, historic monuments and the exceptional landscapes of Marrakech and its surroundings. Explore the region at your own pace with Nombre Cars.",
    image: { src: MARRAKECH_IMAGES.hero, alt: "Marrakech panorama at sunset with Koutoubia and the atmosphere of Jemaa el-Fna" },
  },
  features: [
    { icon: "landmark", title: "Historic city", text: "Heritage and culture." },
    { icon: "mountain", title: "Close to the Atlas", text: "Excursions and nature." },
    { icon: "road", title: "Ideal for road trips", text: "Varied landscapes." },
    { icon: "sun", title: "Sunny climate", text: "A pleasant destination." },
  ],
  intro: {
    title: "Discover Marrakech",
    paragraphs: ["Marrakech is one of Morocco’s most fascinating destinations. Its lively souks, historic monuments, gardens and traditional architecture create a unique cultural experience. It is also an excellent starting point for discovering the Atlas Mountains and the surrounding villages."],
    image: { src: MARRAKECH_IMAGES.intro, alt: "Ramparts and traditional architecture in the medina of Marrakech" },
    imageCaption: "Marrakech’s traditional architecture.",
  },
  sights: {
    title: "Marrakech highlights",
    items: [
      { id: "jemaa-el-fna", name: "Jemaa el-Fna", description: "The lively heart of Marrakech, where traditions, food and popular culture meet.", image: { src: MARRAKECH_IMAGES.jemaaElFna, alt: "Jemaa el-Fna stalls and evening atmosphere at sunset" }, sourceUrl: "https://ich.unesco.org/en/RL/cultural-space-of-jemaa-el-fna-square-00014" },
      { id: "koutoubia", name: "Koutoubia Mosque", description: "An iconic monument of the Red City and its architectural heritage.", image: { src: MARRAKECH_IMAGES.koutoubia, alt: "Koutoubia Mosque minaret and surrounding gardens" }, sourceUrl: "https://visitmarrakech.com/en/listing/a-week-in-marrakech/" },
      { id: "bahia", name: "Bahia Palace", description: "A magnificent example of Moroccan architecture and craftsmanship.", image: { src: MARRAKECH_IMAGES.bahia, alt: "Decorated Bahia Palace courtyard with arcades and a fountain" }, sourceUrl: "https://visitmarrakech.com/en/listing/bahia-palace/" },
      { id: "majorelle", name: "Jardin Majorelle", description: "A remarkable garden known for its colours and lush planting.", image: { src: MARRAKECH_IMAGES.majorelle, alt: "Jardin Majorelle planting around blue architecture" }, sourceUrl: "https://www.jardinmajorelle.com/en/" },
    ],
  },
  excursions: {
    title: "Day trips from Marrakech",
    description: "Explore green valleys and mountain villages around Marrakech, adapting every journey to the weather and road conditions.",
    items: [
      { id: "ourika", name: "Ourika Valley", description: "A natural valley with green landscapes and traditional villages.", image: { src: MARRAKECH_IMAGES.ourika, alt: "Green Ourika Valley below the surrounding mountains" }, sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys" },
      { id: "imlil", name: "Imlil", description: "A mountain village ideal for discovering the High Atlas and going hiking.", image: { src: MARRAKECH_IMAGES.imlil, alt: "Imlil village surrounded by High Atlas peaks" }, sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys" },
      { id: "ouka-imeden", name: "Oukaïmeden", description: "A mountain destination with spectacular landscapes and winter activities when conditions allow.", image: { src: MARRAKECH_IMAGES.oukaimeden, alt: "Mountain landscape in Oukaïmeden in the High Atlas" }, sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys" },
    ],
  },
  booking: {
    title: "Book your car for Marrakech",
    text: "A vehicle from our fleet, marked available. Dates, collection point and final rate are confirmed by the agency.",
    cta: "Book now",
    secondaryCta: "View vehicles",
    note: "The availability shown does not guarantee your dates. Confirm your request directly with the agency.",
    unavailableTitle: "Vehicle to confirm",
    unavailableText: "No published vehicle with a verified photograph is currently marked available. Browse the fleet or contact the agency.",
  },
  articles: {
    title: "Read before you go",
    items: [
      { title: "Marrakech travel guide", href: "#visites", image: { src: MARRAKECH_IMAGES.koutoubia, alt: "Marrakech travel guide preview with Koutoubia" } },
      { title: "Marrakech’s traditional souks", href: "#jemaa-el-fna", image: { src: MARRAKECH_IMAGES.souk, alt: "Colourful stalls in a traditional Marrakech souk" } },
      { title: "Atlas Mountains road trip", href: "#excursions", image: { src: MARRAKECH_IMAGES.atlas, alt: "Road and mountain landscapes in the Atlas" } },
    ],
  },
  advice: {
    title: "Practical advice for Marrakech",
    items: [
      { icon: "car", title: "Choose the right vehicle", text: "For the city and the Atlas, match the car to your passengers, luggage and itinerary." },
      { icon: "calendar", title: "Book in advance", text: "Confirm your dates and collection point with the agency before finalising your itinerary." },
      { icon: "camera", title: "Explore landscapes and monuments", text: "Allow time for visits and driving. From Marrakech to Agadir, keep your stops flexible." },
      { icon: "navigation", title: "Use GPS for excursions", text: "Download the area for offline use and check the weather and roads before setting out." },
    ],
  },
  credits: { title: "Photo credits", note: "Photographs cropped and compressed as WebP. The listed licences apply to the adaptations.", items: photoCredits },
};

const ar: MarrakechGuide = {
  seoTitle: "كراء سيارات مراكش ودليل السفر | Nombre Cars",
  seoDescription: "احجزوا سيارة في مراكش مع Nombre Cars واكتشفوا المدينة القديمة وجامع الفنا والكوتوبية والحدائق ووادي أوريكا وجبال الأطلس.",
  keywords: ["كراء سيارات مراكش", "دليل مراكش السياحي", "رحلة مراكش بالأطلس", "مراكش إلى أكادير بالسيارة", "رحلة برية في جبال الأطلس", "location de voiture Marrakech"],
  hero: {
    eyebrow: "وجهات المغرب",
    titleLead: "مراكش: من المدينة القديمة",
    titleHighlight: "إلى جبال الأطلس",
    text: "اكتشفوا الأسواق التقليدية والمعالم التاريخية والمناظر الاستثنائية لمراكش وضواحيها. استكشفوا المنطقة بإيقاعكم مع Nombre Cars.",
    image: { src: MARRAKECH_IMAGES.hero, alt: "بانوراما مراكش عند الغروب مع الكوتوبية وأجواء جامع الفنا" },
  },
  features: [
    { icon: "landmark", title: "مدينة تاريخية", text: "تراث وثقافة." },
    { icon: "mountain", title: "قريب من الأطلس", text: "رحلات وطبيعة." },
    { icon: "road", title: "مثالية للرحلات البرية", text: "مناظر متنوعة." },
    { icon: "sun", title: "مناخ مشمس", text: "وجهة ممتعة." },
  ],
  intro: {
    title: "اكتشفوا مراكش",
    paragraphs: ["مراكش من أجمل الوجهات السياحية في المغرب. فبين أسواقها النابضة بالحياة ومعالمها التاريخية وحدائقها وعمارتها التقليدية، تقدم المدينة تجربة ثقافية فريدة. كما أنها نقطة انطلاق ممتازة لاكتشاف جبال الأطلس والقرى المحيطة بها."],
    image: { src: MARRAKECH_IMAGES.intro, alt: "أسوار وعمارة تقليدية في المدينة القديمة بمراكش" },
    imageCaption: "العمارة التقليدية في مراكش.",
  },
  sights: {
    title: "أبرز المعالم السياحية في مراكش",
    items: [
      { id: "jemaa-el-fna", name: "ساحة جامع الفنا", description: "قلب مراكش النابض بالحياة، بين التقاليد والمأكولات والثقافة الشعبية.", image: { src: MARRAKECH_IMAGES.jemaaElFna, alt: "أجواء ساحة جامع الفنا وأكشاكها عند الغروب" }, sourceUrl: "https://ich.unesco.org/en/RL/cultural-space-of-jemaa-el-fna-square-00014" },
      { id: "koutoubia", name: "مسجد الكوتوبية", description: "معلم بارز للمدينة الحمراء وتراثها المعماري.", image: { src: MARRAKECH_IMAGES.koutoubia, alt: "مئذنة مسجد الكوتوبية والحدائق المحيطة بها" }, sourceUrl: "https://visitmarrakech.com/en/listing/a-week-in-marrakech/" },
      { id: "bahia", name: "قصر الباهية", description: "مثال رائع على العمارة والحرف المغربية.", image: { src: MARRAKECH_IMAGES.bahia, alt: "فناء قصر الباهية المزخرف بأقواسه ونافورته" }, sourceUrl: "https://visitmarrakech.com/en/listing/bahia-palace/" },
      { id: "majorelle", name: "حديقة ماجوريل", description: "حديقة مميزة تشتهر بألوانها ونباتاتها.", image: { src: MARRAKECH_IMAGES.majorelle, alt: "نباتات حديقة ماجوريل حول عمارة زرقاء" }, sourceUrl: "https://www.jardinmajorelle.com/en/" },
    ],
  },
  excursions: {
    title: "رحلات انطلاقة من مراكش",
    description: "استكشفوا الوديان الخضراء وقرى الجبال حول مراكش، مع تكييف كل رحلة حسب الطقس وحالة الطرق.",
    items: [
      { id: "ourika", name: "وادي أوريكا", description: "وادٍ طبيعي بمناظر خضراء وقرى تقليدية.", image: { src: MARRAKECH_IMAGES.ourika, alt: "وادي أوريكا الأخضر أسفل الجبال المحيطة" }, sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys" },
      { id: "imlil", name: "إمليل", description: "قرية جبلية مثالية لاكتشاف الأطلس الكبير وممارسة المشي.", image: { src: MARRAKECH_IMAGES.imlil, alt: "قرية إمليل محاطة بقمم الأطلس الكبير" }, sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys" },
      { id: "ouka-imeden", name: "أوكايمدن", description: "وجهة جبلية تقدم مناظر خلابة وأنشطة شتوية حسب الظروف.", image: { src: MARRAKECH_IMAGES.oukaimeden, alt: "منظر جبلي في أوكايمدن بالأطلس الكبير" }, sourceUrl: "https://www.visitmorocco.com/en/blog/adventure-valleys" },
    ],
  },
  booking: {
    title: "احجزوا سيارتكم لمراكش",
    text: "سيارة من أسطولنا مصنّفة متاحة. تؤكد الوكالة التواريخ ونقطة الاستلام والتعريفة النهائية.",
    cta: "احجزوا الآن",
    secondaryCta: "شاهدوا السيارات",
    note: "التوفر المعروض لا يضمن تواريخكم. أكّدوا طلبكم مباشرة مع الوكالة.",
    unavailableTitle: "السيارة تحتاج تأكيدًا",
    unavailableText: "لا توجد حاليًا سيارة منشورة بصورة موثّقة ومصنّفة متاحة. راجعوا السيارات أو تواصلوا مع الوكالة.",
  },
  articles: {
    title: "مقالات ذات صلة",
    items: [
      { title: "الدليل السياحي لمراكش", href: "#visites", image: { src: MARRAKECH_IMAGES.koutoubia, alt: "لمحة من الدليل السياحي لمراكش مع الكوتوبية" } },
      { title: "أسواق مراكش التقليدية", href: "#jemaa-el-fna", image: { src: MARRAKECH_IMAGES.souk, alt: "أكشاك ملونة في سوق تقليدي بمراكش" } },
      { title: "رحلة برية إلى جبال الأطلس", href: "#excursions", image: { src: MARRAKECH_IMAGES.atlas, alt: "طريق ومناظر جبلية في الأطلس" } },
    ],
  },
  advice: {
    title: "نصائح عملية لرحلتكم إلى مراكش",
    items: [
      { icon: "car", title: "اختيار سيارة مناسبة", text: "للمدينة والأطلس، اختاروا سيارة تناسب عدد الركاب والأمتعة ومسار رحلتكم." },
      { icon: "calendar", title: "الحجز مسبقًا", text: "أكّدوا التواريخ ونقطة الاستلام مع الوكالة قبل تثبيت مسار رحلتكم." },
      { icon: "camera", title: "اكتشاف المناظر والمعالم", text: "خصصوا وقتًا للزيارات والطرق. في رحلة مراكش إلى أكادير، اتركوا مرونة للمحطات." },
      { icon: "navigation", title: "استخدام GPS للرحلات", text: "نزّلوا المنطقة للاستخدام دون اتصال، وتحققوا من الطقس وحالة الطرق قبل الانطلاق." },
    ],
  },
  credits: { title: "مصادر الصور", note: "صور تم قصها وضغطها بصيغة WebP. التراخيص المذكورة تنطبق على النسخ المعدّلة.", items: photoCredits },
};

export const MARRAKECH_GUIDE: Record<Locale, MarrakechGuide> = { fr, en, ar };

export const MARRAKECH_BOOKING_LABELS: Record<
  Locale,
  { year: string; airConditioning: string; seats: string; vehiclePhoto: string }
> = {
  fr: {
    year: "Modèle",
    airConditioning: "Climatisation",
    seats: "places",
    vehiclePhoto: "de la flotte Nombre Cars",
  },
  en: {
    year: "Model",
    airConditioning: "Air conditioning",
    seats: "seats",
    vehiclePhoto: "from the Nombre Cars fleet",
  },
  ar: {
    year: "موديل",
    airConditioning: "مكيّف",
    seats: "مقاعد",
    vehiclePhoto: "من أسطول Nombre Cars",
  },
};
