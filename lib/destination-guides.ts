import type { Locale } from "@/i18n/config";
import type { DestinationPillar, DestinationSlug } from "@/lib/destination-content";

export const DESTINATION_INDEX_TEXT: Record<Locale, Record<DestinationSlug, string>> = {
  fr: {
    taghazout:
      "Village de pêcheurs, vague mythique et criques sauvages : Taghazout suit les marées.",
    imsouane:
      "Baie paisible, longue droite et falaises dorées : Imsouane charme surfeurs et randonneurs.",
    tamraght:
      "Près d’Agadir, Tamraght alterne plages de sable et vagues variées sous un ciel atlantique.",
    anza:
      "Au sud d’Agadir, Anza : plage sauvage et vagues exposées, à explorer avec prudence.",
    aourir:
      "Derrière les rochers d’Aourir : plages tranquilles, ambiance de village et grands espaces.",
    tamri:
      "Entre Taghazout et Imsouane, Tamri déroule une longue plage sauvage pour les surfeurs.",
    "sidi-kaouki":
      "Au nord d’Essaouira, Sidi Kaouki marie plage sauvage, village de pêcheurs et droite réputée.",
    agadir:
      "Longue plage, marina et portes du Souss : Agadir mène du surf aux montagnes et aux oasis.",
    marrakech:
      "Des souks aux contreforts de l’Atlas, Marrakech mêle palais, jardins et paysages ocre.",
    essaouira:
      "Remparts, médina artisanale et port de pêche : Essaouira, entre architecture et vent libre.",
    casablanca:
      "Casablanca, de la mosquée Hassan II à l’Art déco, face à l’Atlantique.",
    rabat:
      "Médina, tour Hassan et jardins : Rabat, capitale paisible ouverte sur l’Atlantique.",
    tanger:
      "Sur le détroit de Gibraltar, Tanger envoûte entre médina, Kasbah et falaises de Cap Spartel.",
    chefchaouen:
      "Dans le Rif, Chefchaouen invite à flâner dans ses ruelles bleues avant les belvédères.",
    fes: "Fès se découvre à pied entre médinas, ateliers, médersas et parfums d’épices.",
    meknes:
      "Meknès allie médina et monuments grandioses, non loin des ruines romaines de Volubilis.",
    ouarzazate:
      "Kasbahs d’argile, studios et route du Draa : Ouarzazate ouvre les paysages du Sud.",
    merzouga: "Face à l’Erg Chebbi, Merzouga promet silence, oasis et lumière au cœur du Sahara.",
    dakhla:
      "Entre océan et lagune, Dakhla dévoile une péninsule de vents, d’eaux turquoise et de désert.",
    tetouan:
      "Près de la Méditerranée, Tétouan déroule médina vivante et ateliers d’artisanat du Rif.",
  },
  en: {
    taghazout:
      "A fishing village, an iconic wave and wild coves: Taghazout follows the tide.",
    imsouane:
      "A peaceful bay, a long right and golden cliffs: Imsouane charms surfers and walkers.",
    tamraght:
      "Near Agadir, Tamraght alternates sandy beaches and varied waves beneath Atlantic skies.",
    anza: "South of Agadir, Anza pairs an authentic beach with exposed waves and a wild shore.",
    aourir:
      "Beyond Aourir's rocks: quiet beaches, village life and wide-open Atlantic landscapes.",
    tamri:
      "Between Taghazout and Imsouane, Tamri is a long, wild beach made for Atlantic surf.",
    "sidi-kaouki":
      "North of Essaouira, Sidi Kaouki pairs a wild beach and fishing village with a famed right.",
    agadir:
      "A long beach, marina and gateway to the Souss: Agadir leads from surf to mountains and oases.",
    marrakech:
      "From souks to the Atlas foothills, Marrakech blends palaces, gardens and ochre landscapes.",
    essaouira:
      "Ramparts, a craft-filled medina and fishing port: Essaouira, shaped by architecture and wind.",
    casablanca:
      "From Hassan II Mosque to Art Deco, Casablanca tells a modern story facing the Atlantic.",
    rabat: "Medina, Hassan Tower and gardens: Rabat is a peaceful capital open to the Atlantic.",
    tanger:
      "On the Strait of Gibraltar, Tangier enchants with its medina, Kasbah and Cap Spartel cliffs.",
    chefchaouen:
      "In the Rif, Chefchaouen invites a wander through blue lanes before heading to mountain views.",
    fes: "Fes rewards a walk through medinas, workshops, madrasas and spice-scented lanes.",
    meknes: "Meknes pairs a lively medina with monumental heritage, near Roman Volubilis.",
    ouarzazate:
      "Earthen kasbahs, film studios and the Draa road: Ouarzazate opens southern landscapes.",
    merzouga:
      "Facing Erg Chebbi, Merzouga offers silence, oases and changing light in the Sahara.",
    dakhla:
      "Between ocean and lagoon, Dakhla is a wild peninsula of wind, turquoise water and desert.",
    tetouan:
      "Near the Mediterranean, Tetouan unfolds a living medina and Rif craft workshops.",
  },
  ar: {
    taghazout:
      "قرية صيادين، موجة أسطورية وخلجان برية: تغازوت تعيش على إيقاع المد، بين ركوب الأمواج والمشي على ساحل الأطلسي.",
    imsouane: "خليج هادئ وموجة يمنى طويلة ومنحدرات ذهبية: إمسوان تسحر محبي الأمواج وعشاق الساحل البري.",
    tamraght: "قرب أكادير، تجمع تمراغت بين شواطئ رملية وأمواج لمستويات مختلفة، في مشهد أطلسي مضيء.",
    anza: "جنوب أكادير، يكشف أنزا شاطئًا أصيلًا وأمواجًا مكشوفة وساحلًا بريًا يستحق الاستكشاف حسب الظروف.",
    aourir: "خلف صخور أورير تختبئ شواطئ هادئة وأجواء قرية، بين جلسات surf ومناظر الأطلسي.",
    tamri: "بين تغازوت وإمسوان، يمتد تمري بشاطئه الطويل البري، محطة طبيعية لعشاق surf أمام أمواج الأطلسي.",
    "sidi-kaouki": "شمال الصويرة، تجمع سيدي كاوكي شاطئًا بريًا وقرية صيادين وموجة يمنى مشهورة في مشهد أطلسي بري.",
    agadir:
      "شاطئ طويل ومارينا نابضة بالحياة وبوابة سوس: أكادير تجمع بين الحياة الأطلسية والرحلات نحو الأمواج والجبال والواحات.",
    marrakech:
      "من أسواق المدينة القديمة إلى سفوح الأطلس، تجمع مراكش القصور والحدائق والمناظر الطينية لرحلة لا تُنسى.",
    essaouira:
      "أسوار ومدينة قديمة مليئة بالحرف وميناء للصيد: تأسر الصويرة بعمارتها الأطلسية وأجوائها الحرة التي تحركها الرياح.",
    casablanca:
      "بين مسجد الحسن الثاني وواجهات الآرت ديكو، تروي الدار البيضاء حكاية مغرب عصري منفتح على الأطلسي والحياة الحضرية.",
    rabat: "مدينة قديمة وبرج حسن وحدائق تاريخية: يكشف الرباط عاصمة هادئة يلتقي فيها التراث مع الانفتاح الأطلسي.",
    tanger: "على مضيق جبل طارق، تفتن طنجة بمدينتها القديمة والقبضة ومنحدرات رأس سبارتيل، والمتوسط في الخلفية.",
    chefchaouen:
      "تسكن شفشاون بين جبال الريف، وتدعوكم للتجول في أزقتها الزرقاء قبل الصعود إلى إطلالات جبلية.",
    fes: "عاصمة الحرف، تُكتشف فاس مشيًا في مدنها القديمة، بين الورشات والمدارس وعبير التوابل.",
    meknes: "بوابة المدن الإمبراطورية، تجمع مكناس مدينة قديمة نابضة ومعالم مهيبة، مع وليلي الرومانية على مقربة.",
    ouarzazate: "قصبات طينية واستوديوهات سينما وطريق درعة: تفتح ورزازات أبواب مناظر جنوب المغرب.",
    merzouga: "أمام كثبان إرغ شيبي، تمنحكم مرزوقة الهدوء والواحات والضوء المتغير في قلب الصحراء المغربية.",
    dakhla:
      "بين المحيط والبحيرة، تكشف الداخلة شبه جزيرة برية تصوغ فيها الرياح والمياه الفيروزية والصحراء أفقًا فريدًا.",
    tetouan: "قرب المتوسط، تعرض تطوان مدينة قديمة حية وورشات حرفية متجذرة في جبال الريف.",
  },
};

export type DestinationUi = {
  pillarNav: string;
  pillarDescriptions: Record<DestinationPillar, string>;
  hubEyebrow: string;
  hubTitle: string;
  hubText: string;
  allocationTitle: string;
  allocationText: string;
  surfCta: string;
  explore: string;
  essentials: string;
  highlights: string;
  practicalTips: string;
  nearby: string;
  vehicleTitle: string;
  vehicleText: string;
  vehicleCta: string;
  equipmentNotice: string;
  agencyNotice: string;
  photoCredit: string;
  changes: string;
  backToDestinations: string;
  guideLabel: string;
  surfIntroTitle: string;
  surfPracticalTitle: string;
  faqTitle: string;
  editorialTitle: string;
  editorialText: string;
  contentCount: string;
  formatLabel: string;
  channelLabel: string;
  mediaNotice: string;
  indexMetaTitle: string;
  indexMetaDescription: string;
  indexEyebrow: string;
  indexTitle: string;
  indexText: string;
  surfBadge: string;
  recommendedTitle: string;
  allCars: string;
  book: string;
  aourirName: string;
  priceNotice: string;
};

export const DESTINATION_UI: Record<Locale, DestinationUi> = {
  fr: {
    pillarNav: "Quatre regards sur le Maroc",
    pillarDescriptions: {
      surf: "40 % de notre ligne éditoriale : itinéraires côtiers, spots et logistique surf depuis Agadir.",
      agadir: "25 % : la ville, le Souss et les excursions à organiser autour d'Agadir.",
      marrakech: "20 % : médina, jardins et portes de l'Atlas, avec des conseils de route réalistes.",
      morocco: "15 % : étapes culturelles et road trips dans les autres régions, avec une logistique de location à vérifier.",
    },
    hubEyebrow: "Guides & inspiration",
    hubTitle: "Choisissez votre prochain chapitre",
    hubText: "La côte surf ouvre le voyage : Taghazout, Imsouane et les villages entre les deux. Agadir sert de base pratique ; Marrakech et le reste du Maroc prolongent la découverte.",
    allocationTitle: "Une ligne éditoriale, quatre priorités",
    allocationText: "Répartition prévue : surf 40 %, Agadir 25 %, Marrakech 20 %, découverte du Maroc 15 %. Cette allocation guide nos sujets, pas la disponibilité des véhicules ou des services.",
    surfCta: "Voir le guide surf",
    explore: "Explorer",
    essentials: "L'essentiel",
    highlights: "Les temps forts",
    practicalTips: "À savoir avant de partir",
    nearby: "À combiner avec",
    vehicleTitle: "La voiture, selon votre voyage",
    vehicleText: "La flotte publiée comprend uniquement des berlines et utilitaires diesel. Confirmez le modèle, les places et le coffre ; aucun SUV ni boîte automatique n'est publié.",
    vehicleCta: "Comparer les véhicules publiés",
    equipmentNotice: "Aucun porte-planches, sangles ou coffre de toit surf n'est confirmé. Faites valider par écrit tout accessoire avant de compter dessus.",
    agencyNotice: "Les départs et retours se organisent avec l'agence. Aucune prise en charge aéroport, restitution dans une autre ville ou agence dans une autre ville n'est confirmée par défaut.",
    photoCredit: "Crédit photo",
    changes: "Modifications",
    backToDestinations: "Retour aux destinations",
    guideLabel: "Guide",
    surfIntroTitle: "Organiser votre séjour surf",
    surfPracticalTitle: "Saisons, niveaux et logistique",
    faqTitle: "Questions fréquentes",
    editorialTitle: "Le prochain sujet",
    editorialText: "Vingt idées forment une rotation éditoriale : huit surf, cinq Agadir, quatre Marrakech et trois découverte du Maroc. Cette liste planifie des contenus ; elle ne certifie pas leur publication.",
    contentCount: "20 sujets par rotation",
    formatLabel: "Format",
    channelLabel: "Canal",
    mediaNotice: "Les dimensions et les briefs ci-dessous servent à préparer les imports. Ils ne prouvent pas qu'un visuel existe ; vérifiez les droits, la source et l'exactitude avant publication.",
    indexMetaTitle: "Location voiture Agadir et surf au Maroc | Nombre Cars",
    indexMetaDescription:
      "Comparez Agadir, Marrakech, Taghazout, Imsouane, Sidi Kaouki et les plus belles destinations du Maroc, puis choisissez une voiture dans la flotte publiée de Nombre Cars.",
    indexEyebrow: "Destinations & inspiration",
    indexTitle: "Votre prochain road trip commence ici",
    indexText:
      "D'Agadir à la côte surf, découvrez les destinations à parcourir avec une voiture de location. Les départs, retours et disponibilités sont confirmés avec l'agence.",
    surfBadge: "Destination Surf",
    recommendedTitle: "Véhicules recommandés",
    allCars: "Voir tous les véhicules",
    book: "Réserver",
    aourirName: "Aourir – Banana Beach",
    priceNotice:
      "Tarifs du catalogue public, par jour et selon la devise sélectionnée. Le modèle, la disponibilité et les conditions finales sont confirmés par l'agence.",
  },
  en: {
    pillarNav: "Four ways into Morocco",
    pillarDescriptions: {
      surf: "40% of our editorial plan: coastal routes, breaks and surf logistics from Agadir.",
      agadir: "25%: the city, the Souss and excursions to organise around Agadir.",
      marrakech: "20%: medina, gardens and Atlas gateways, with realistic road advice.",
      morocco: "15%: cultural stops and road trips in other regions, with rental logistics to verify.",
    },
    hubEyebrow: "Guides & inspiration",
    hubTitle: "Choose your next chapter",
    hubText: "The surf coast opens the journey: Taghazout, Imsouane and the villages between them. Agadir is a practical base; Marrakech and the rest of Morocco extend the discovery.",
    allocationTitle: "One editorial plan, four priorities",
    allocationText: "Planned allocation: surf 40%, Agadir 25%, Marrakech 20%, Discover Morocco 15%. It guides our topics, not vehicle or service availability.",
    surfCta: "Read the surf guide",
    explore: "Explore",
    essentials: "The essentials",
    highlights: "Highlights",
    practicalTips: "Before you go",
    nearby: "Combine with",
    vehicleTitle: "The car that fits your journey",
    vehicleText: "The published fleet includes diesel Berline and Utility vehicles only. Confirm the model, seats and boot; no SUV or automatic is published.",
    vehicleCta: "Compare published vehicles",
    equipmentNotice: "No surfboard rack, straps or roof box is confirmed. Get written confirmation for any accessory before relying on it.",
    agencyNotice: "Collection and return must be arranged with the agency. Airport collection, return in another city and a presence in another city are never automatic.",
    photoCredit: "Photo credit",
    changes: "Changes",
    backToDestinations: "Back to destinations",
    guideLabel: "Guide",
    surfIntroTitle: "Plan your surf stay",
    surfPracticalTitle: "Seasons, ability and logistics",
    faqTitle: "Frequently asked questions",
    editorialTitle: "The next story",
    editorialText: "Twenty ideas form the editorial rotation: eight surf, five Agadir, four Marrakech and three Discover Morocco. This is a planning list, not proof that content is published.",
    contentCount: "20 topics per rotation",
    formatLabel: "Format",
    channelLabel: "Channel",
    mediaNotice: "The dimensions and briefs below prepare future imports. They do not prove that an asset exists; check rights, source and accuracy before publication.",
    indexMetaTitle: "Morocco car rental: Agadir, surf & road trips | Nombre Cars",
    indexMetaDescription:
      "Explore Agadir, Marrakech, Taghazout, Imsouane, Sidi Kaouki and Morocco's top destinations, then choose a car from Nombre Cars' published rental fleet.",
    indexEyebrow: "Destinations & inspiration",
    indexTitle: "Your next road trip starts here",
    indexText:
      "From Agadir to the surf coast, discover destinations made for a rental-car journey. Collection, return and availability are confirmed with the agency.",
    surfBadge: "Surf destination",
    recommendedTitle: "Recommended vehicles",
    allCars: "View all vehicles",
    book: "Book",
    aourirName: "Aourir – Banana Beach",
    priceNotice:
      "Published catalogue prices per day in your selected currency. The model, availability and final conditions are confirmed by the agency.",
  },
  ar: {
    pillarNav: "أربعة مداخل لاكتشاف المغرب",
    pillarDescriptions: {
      surf: "40% من خطتنا التحريرية: مسارات ساحلية ونقاط ركوب أمواج وتنظيم الرحلات من أكادير.",
      agadir: "25%: المدينة وسوس والرحلات التي يمكن تنظيمها حول أكادير.",
      marrakech: "20%: المدينة القديمة والحدائق ومداخل الأطلس، مع نصائح طريق واقعية.",
      morocco: "15%: محطات ثقافية ورحلات برية في مناطق أخرى، مع ضرورة التحقق من لوجستيك الكراء.",
    },
    hubEyebrow: "أدلة وإلهام",
    hubTitle: "اختاروا الفصل القادم من رحلتكم",
    hubText: "ساحل ركوب الأمواج يفتح الباب: تغازوت وإمسوان والقرى بينهما. أكادير قاعدة عملية، ومراكش وبقية المغرب يوسّعون الاكتشاف.",
    allocationTitle: "خطة تحريرية بأولويات أربع",
    allocationText: "التوزيع المخطط: ركوب الأمواج 40%، أكادير 25%، مراكش 20%، واكتشاف المغرب 15%. هذا التوزيع يوجّه الموضوعات، ولا يحدد توفر السيارات أو الخدمات.",
    surfCta: "اقرؤوا دليل ركوب الأمواج",
    explore: "استكشفوا",
    essentials: "الأساسيات",
    highlights: "أبرز المحطات",
    practicalTips: "قبل الانطلاق",
    nearby: "يمكن الجمع مع",
    vehicleTitle: "السيارة التي تناسب رحلتكم",
    vehicleText: "تشمل السيارات المنشورة سيارات Berline وUtility تعمل بالديزل فقط. أكّدوا الموديل والمقاعد والصندوق؛ لا توجد سيارة SUV أو ناقل أوتوماتيكي منشور.",
    vehicleCta: "قارنوا السيارات المنشورة",
    equipmentNotice: "لا يوجد حامل ألواح أو أحزمة أو صندوق سطح مؤكد. اطلبوا تأكيدًا كتابيًا لأي إكسسوار قبل الاعتماد عليه.",
    agencyNotice: "يجب تنظيم الاستلام والإعادة مع الوكالة. الاستلام من المطار أو الإعادة في مدينة أخرى أو وجود وكالة في مدينة أخرى ليس أمرًا تلقائيًا.",
    photoCredit: "مصدر الصورة",
    changes: "التعديلات",
    backToDestinations: "العودة إلى الوجهات",
    guideLabel: "دليل",
    surfIntroTitle: "نظّموا إقامة ركوب الأمواج",
    surfPracticalTitle: "المواسم والمستويات والتنظيم",
    faqTitle: "أسئلة شائعة",
    editorialTitle: "الموضوع القادم",
    editorialText: "عشرون فكرة تشكّل دورة تحريرية: ثمانية لركوب الأمواج، وخمسة لأكادير، وأربعة لمراكش، وثلاثة لاكتشاف المغرب. هذه قائمة تخطيط، وليست دليلًا على النشر.",
    contentCount: "20 موضوعًا في كل دورة",
    formatLabel: "الصيغة",
    channelLabel: "القناة",
    mediaNotice: "الأبعاد والموجزات أدناه تساعد على تحضير الاستيراد لاحقًا. لا تثبت وجود أي صورة؛ تحققوا من الحقوق والمصدر والدقة قبل النشر.",
    indexMetaTitle: "كراء سيارات أكادير وساحل المغرب | Nombre Cars",
    indexMetaDescription:
      "قارنوا أكادير ومراكش وتغازوت وإمسوان وسيدي كاوكي وأجمل وجهات المغرب، ثم اختاروا سيارة من أسطول Nombre Cars المنشور.",
    indexEyebrow: "وجهات وإلهام",
    indexTitle: "رحلتكم البرية القادمة تبدأ هنا",
    indexText:
      "من أكادير إلى ساحل ركوب الأمواج، اكتشفوا الوجهات التي تُكتشف بالسيارة. يؤكد الوكالة الاستلام والإعادة والتوفر.",
    surfBadge: "وجهة surf",
    recommendedTitle: "سيارات مقترحة",
    allCars: "جميع السيارات",
    book: "احجزوا",
    aourirName: "أورير – Banana Beach",
    priceNotice:
      "أسعار الكتالوج المنشورة لليوم الواحد حسب العملة المختارة. يؤكد الوكالة الموديل والتوفر والشروط النهائية.",
  },
};

export type SurfItineraryStop = { day: string; title: string; text: string };

export type SurfItinerary = {
  days: 7 | 10 | 14;
  title: string;
  summary: string;
  stops: SurfItineraryStop[];
};

export type SurfGuideSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type SurfGuideContent = {
  seoTitle: string;
  seoDescription: string;
  heroTitle: string;
  heroText: string;
  intro: string;
  facts: { label: string; value: string }[];
  sections: SurfGuideSection[];
  itineraries: SurfItinerary[];
  faqs: { question: string; answer: string }[];
  keywords: string[];
};

const surfKeywords = [
  "Morocco surf car rental",
  "Car rental for surfers Morocco",
  "Taghazout car rental",
  "Agadir surf car rental",
  "Imsouane car rental",
  "Tamraght car hire",
  "Morocco surf road trip",
  "Agadir airport to Taghazout",
  "Rent a car for surfing Morocco",
  "Location voiture surf Maroc",
  "Location voiture Taghazout",
  "Location voiture Imsouane",
];

export const SURF_GUIDE: Record<Locale, SurfGuideContent> = {
  fr: {
    seoTitle: "Location voiture surf Maroc : Agadir, Taghazout et Imsouane | Nombre Cars",
    seoDescription: "Préparez votre road trip surf au Maroc : aéroport d'Agadir, route côtière, saisons, niveaux, itinéraires de 7, 10 ou 14 jours et transport réel des planches.",
    heroTitle: "Le surf d'abord, la route ensuite",
    heroText: "Pour louer à Taghazout, Agadir ou Imsouane, la logique reste la même : partir d'Agadir et garder assez de marge pour changer de spot. La prise en charge à l'aéroport Al Massira doit être confirmée.",
    intro: "Un séjour surf au Maroc ne se résume pas à une voiture et une planche. Il faut choisir une base, lire les conditions chaque matin, réserver les cours ou le camp séparément et vérifier ce que le véhicule peut réellement transporter. Ce guide privilégie les programmes souples plutôt que les promesses de vagues ou de temps de trajet.",
    facts: [
      { label: "Base pratique", value: "Agadir, avec chaque trajet organisé depuis le point de départ confirmé" },
      { label: "Route côtière", value: "Agadir → Anza → Aourir → Tamraght → Taghazout → Tamri → Imsouane" },
      { label: "Durées proposées", value: "7, 10 ou 14 jours, avec des journées tampons" },
      { label: "Saisons", value: "Automne, hiver et printemps souvent favorables ; aucune saison n'est garantie" },
      { label: "Cours et séjour", value: "Surf camps, écoles et nuits réservés indépendamment" },
      { label: "Véhicule publié", value: "Berline ou utilitaire diesel, selon la disponibilité confirmée" },
    ],
    sections: [
      {
        title: "Partir d'Agadir, sans supposer le transfert",
        paragraphs: [
          "Agadir Al Massira est le point d'arrivée logique pour beaucoup de voyageurs, mais une prise en charge à l'aéroport n'est pas un service confirmé par défaut. Donnez votre numéro de vol et demandez une confirmation écrite du point de rendez-vous, des horaires et des frais éventuels.",
          "Prévoyez une marge après l'arrivée et ne construisez pas votre première session sur une heure de remise des clés supposée. Une restitution à Marrakech, à Imsouane ou dans une autre ville doit aussi faire l'objet d'un accord préalable ; l'aller simple n'est jamais présenté comme disponible.",
        ],
        bullets: [
          "Numéro de vol et téléphone communiqués à l'agence",
          "Point de rendez-vous et horaires confirmés par écrit",
          "Heure de restitution et lieu de retour vérifiés",
          "Plan de secours si le vol arrive en dehors des horaires convenus",
        ],
      },
      {
        title: "La route Agadir–Imsouane, étape par étape",
        paragraphs: [
          "L'itinéraire de référence relie Agadir, Anza, Aourir, Tamraght, Taghazout, Tamri et Imsouane. Il ne s'agit pas d'une course : chaque étape permet d'observer les conditions et de choisir une plage différente sans multiplier les changements d'hôtel.",
          "Les noms de villages sont des repères, pas une garantie de conditions. Une journée peut commencer à Anza et se terminer à Aourir si le vent tourne, à condition de rester reposé et de respecter les règles de circulation et de stationnement.",
        ],
        bullets: [
          "Anza : une option au sud d'Agadir, exposée au vent et aux courants",
          "Aourir : un village entre plages et côte rocheuse, à lire avec prudence",
          "Tamraght : plusieurs beach breaks pour chercher une option adaptée au jour",
          "Taghazout : un spot emblématique, avec une droite qui n'est pas automatiquement adaptée aux débutants",
          "Tamri : une longue côte exposée entre Taghazout et Imsouane",
          "Imsouane : une baie et une longue droite, selon la houle et le niveau",
          "Agadir : services, repos et organisation du retour du véhicule",
        ],
      },
      {
        title: "Choisir sa saison sans promesse",
        paragraphs: [
          "L'automne, l'hiver et le printemps apportent généralement les houles atlantiques les plus régulières. L'été est souvent plus calme, avec des vagues plus petites et davantage de vent selon les journées. Ces tendances ne remplacent jamais une prévision marine locale.",
          "La marée, le banc de sable, le vent et la météo peuvent transformer une session. Gardez une journée de réserve dans chaque itinéraire et acceptez de marcher, de vous reposer ou de découvrir la ville plutôt que de poursuivre une vague à tout prix.",
        ],
      },
      {
        title: "Débutant ou expérimenté : changer de spot, pas de niveau",
        paragraphs: [
          "Un débutant gagne à rester près d'une zone encadrée et à faire évaluer sa progression par un moniteur. Les beach breaks d'Anza, Aourir ou Tamraght peuvent offrir des options accessibles certains jours, mais aucun spot n'est sûr par nature.",
          "Un surfeur expérimenté peut explorer les points de Taghazout et d'Imsouane lorsque les conditions le permettent. Il doit malgré tout lire les rochers, les courants et la ligne de départ, puis respecter la priorité et les usages locaux. Ne surfez jamais seul dans une zone inconnue.",
        ],
        bullets: [
          "Débutant : cours, supervision et petite houle avant tout",
          "Intermédiaire : choisir le beach break avec un conseil local",
          "Expérimenté : évaluer le point break sur place, sans pression du groupe",
          "Tous niveaux : consulter les avertissements de baignade et rester dans ses capacités",
        ],
      },
      {
        title: "Cours, surf camps et nuits : des réservations séparées",
        paragraphs: [
          "Les surf camps, écoles et hébergements de la côte proposent leurs propres prestations. Une réservation de voiture ne comprend ni cours, ni planche, ni chambre, ni transfert vers un camp. Faites confirmer chaque élément directement auprès de l'organisateur.",
          "Avant de payer, demandez ce qui est inclus : niveau d'enseignement, taille et nombre des planches, combinaison, repas, transferts et conditions d'annulation. Si vous changez de spot, vérifiez que votre hébergement accepte le nouveau programme.",
        ],
      },
      {
        title: "Voiture et planches : vérifier avant de charger",
        paragraphs: [
          "La flotte publiée se limite aujourd'hui à des berlines et utilitaires diesel. Aucun SUV ni boîte automatique n'est publié. Le choix doit donc porter sur le modèle exact proposé, le nombre de places, le volume du coffre et la longueur des planches, et non sur une catégorie imaginée.",
          "Aucun porte-planches, coffre de toit ou système de fixation surf n'est confirmé. Demandez les dimensions utiles et une autorisation écrite avant d'ajouter un accessoire. Dans le coffre, protégez les planches, évitez de bloquer la visibilité et ne laissez pas de matériel visible dans une voiture stationnée.",
        ],
        bullets: [
          "Modèle et motorisation confirmés avant la réservation",
          "Places assises et dimensions du coffre vérifiées",
          "Nombre, longueur et épaisseur des planches communiqués",
          "Accessoires de toit validés par écrit, sans hypothèse",
          "Sac étanche pour documents, clés et matériel humide",
        ],
      },
      {
        title: "Conduire souple et rester reposé",
        paragraphs: [
          "Les temps de conduite varient avec le point de départ, la circulation, les travaux et la météo. Ce guide ne donne donc pas de durée exacte : prévoyez une marge, faites une pause et évitez de conduire fatigué après une session matinale.",
          "Garez dans un espace identifié, sans obstruer les accès des habitants ni les passages. Emportez de l'eau, vérifiez le carburant avant les étapes les plus isolées et privilégiez la conduite de jour, surtout sur les routes de montagne ou de nuit.",
        ],
      },
      {
        title: "7, 10 ou 14 jours : construire, puis lâcher prise",
        paragraphs: [
          "Les programmes ci-dessous sont des trames, pas des horaires imposés. Sept jours offrent une première boucle côtière ; dix jours ajoutent du temps autour de Taghazout et d'Imsouane ; quatorze jours permettent davantage de repos et de journées météo.",
          "Vous pouvez remplacer une session par une journée à Agadir ou réserver une extension vers Marrakech. Dans ce dernier cas, prévoyez une vraie étape et confirmez la logistique de retour ; ne transformez pas un trajet long en ajout de dernière minute.",
        ],
      },
      {
        title: "Avant le départ : la liste courte",
        paragraphs: [
          "Une bonne préparation tient en quelques confirmations. Gardez-les dans un dossier accessible hors ligne et partagez votre itinéraire avec une personne de confiance.",
        ],
        bullets: [
          "Contrat de location, assurance et restrictions d'usage",
          "Confirmation du lieu et de l'heure de départ et de retour",
          "Prévisions marine et avertissements de baignade",
          "Hébergements et surf camps confirmés séparément",
          "Cours et matériel vérifiés auprès de leur organisateur",
          "Journée tampon et solution de repli en cas de météo défavorable",
        ],
      },
    ],
    itineraries: [
      {
        days: 7,
        title: "7 jours : première boucle surf",
        summary: "Une semaine pour relier Agadir à Imsouane, avec une journée flexible et sans horaires de conduite imposés.",
        stops: [
          { day: "Jour 1", title: "Arrivée à Agadir", text: "Confirmez la remise du véhicule, installez-vous et reposez-vous. Vérifiez les prévisions sans programmer de session si le vol ou la circulation ont perturbé la journée." },
          { day: "Jour 2", title: "Anza", text: "Repérez la plage et les conditions avec un moniteur si vous débutez. Gardez Aourir comme alternative et revenez avant la fatigue." },
          { day: "Jour 3", title: "Aourir et Tamraght", text: "Comparez les beach breaks et choisissez une zone adaptée à votre niveau. Ne changez pas de spot uniquement parce qu'un groupe y va." },
          { day: "Jour 4", title: "Taghazout", text: "Explorez le village et les plages voisines. La droite de Taghazout est réservée aux surfeurs capables de lire ce type de vague." },
          { day: "Jour 5", title: "Tamri", text: "Faites une étape souple sur la route du nord. Si le vent ou la houle ne convient pas, reposez-vous ou revenez vers un spot déjà repéré." },
          { day: "Jour 6", title: "Imsouane", text: "Découvrez la baie et évaluez la longue droite avec un avis local. Les débutants privilégient une zone encadrée." },
          { day: "Jour 7", title: "Retour vers Agadir", text: "Laissez une marge pour les arrêts et la circulation, puis restituez la voiture au lieu et à l'heure confirmés." },
        ],
      },
      {
        days: 10,
        title: "10 jours : approfondir la côte",
        summary: "Deux bases principales et davantage de temps pour les conditions, sans multiplier les hôtels.",
        stops: [
          { day: "Jour 1", title: "Agadir", text: "Installation, vérification du véhicule et du matériel. Ne prévoyez pas de longue session après le vol." },
          { day: "Jour 2", title: "Agadir et préparation", text: "Repos, courses et première lecture des prévisions marine. Confirmez les cours ou le surf camp réservé séparément." },
          { day: "Jour 3", title: "Anza", text: "Première journée de repérage au sud d'Agadir, avec une zone adaptée au niveau et un retour avant la nuit." },
          { day: "Jour 4", title: "Aourir", text: "Explorez les plages et la côte rocheuse avec prudence. Gardez du temps pour observer les courants." },
          { day: "Jour 5", title: "Tamraght", text: "Choisissez parmi les beach breaks selon le vent et la marée, avec un conseil local si nécessaire." },
          { day: "Jour 6", title: "Taghazout", text: "Journée autour du village et de ses spots. Les débutants restent sur les options encadrées." },
          { day: "Jour 7", title: "Taghazout, journée souple", text: "Rejouez la session préférée ou prenez un jour de repos si les conditions ou la fatigue l'exigent." },
          { day: "Jour 8", title: "Tamri", text: "Remontez la côte sans objectif de session imposé. Utilisez cette étape comme journée météo si nécessaire." },
          { day: "Jour 9", title: "Imsouane", text: "Profitez de la baie et faites évaluer la droite par un professionnel local avant de vous engager." },
          { day: "Jour 10", title: "Agadir et retour", text: "Revenez avec une marge, faites le plein selon le contrat et restituez le véhicule au point convenu." },
        ],
      },
      {
        days: 14,
        title: "14 jours : rythme et jours de réserve",
        summary: "Un séjour plus lent, avec du repos et deux journées tampons pour la météo ou les envies du groupe.",
        stops: [
          { day: "Jour 1", title: "Agadir", text: "Récupérez le véhicule au point confirmé, installez-vous et gardez la journée légère." },
          { day: "Jour 2", title: "Anza", text: "Première session prudente avec observation des courants et des zones de baignade." },
          { day: "Jour 3", title: "Aourir", text: "Alternez plages et temps de repos. Respectez les accès locaux et ne surfez pas une zone inconnue seul." },
          { day: "Jour 4", title: "Tamraght", text: "Comparez les beach breaks et choisissez une option adaptée au groupe." },
          { day: "Jour 5", title: "Taghazout", text: "Découvrez le village et les spots voisins. La droite emblématique demande de l'expérience." },
          { day: "Jour 6", title: "Taghazout", text: "Deuxième journée sans changer d'hôtel : profitez d'une meilleure fenêtre ou reposez-vous." },
          { day: "Jour 7", title: "Tamri", text: "Étape côtière flexible entre Taghazout et Imsouane, avec une alternative si la plage est exposée." },
          { day: "Jour 8", title: "Imsouane", text: "Explorez la baie et observez la longue droite avant de décider de votre session." },
          { day: "Jour 9", title: "Imsouane", text: "Journée calme ou nouvelle session selon les conditions et la fatigue." },
          { day: "Jour 10", title: "Journée météo", text: "Réservez ce jour à un spot déjà repéré, à une marche côtière ou au repos, sans forcer le programme." },
          { day: "Jour 11", title: "Journée tampon", text: "Gardez cette journée libre pour un changement d'hébergement, une annulation ou une condition plus favorable." },
          { day: "Jour 12", title: "Retour vers Taghazout", text: "Redescendez la côte sans ajouter de session tardive. Prévoyez une marge pour le stationnement et la circulation." },
          { day: "Jour 13", title: "Tamraght et Aourir", text: "Derniers repérages sur le chemin d'Agadir, ou journée de repos si le groupe préfère ralentir." },
          { day: "Jour 14", title: "Agadir", text: "Rendez le véhicule au lieu convenu et laissez une marge avant votre vol ou votre prochain déplacement." },
        ],
      },
    ],
    faqs: [
      {
        question: "Faut-il louer une voiture pour un séjour surf au Maroc ?",
        answer: "Une voiture aide à varier les spots, à transporter le groupe et à garder des horaires souples depuis Agadir. Elle n'est pas indispensable si vous restez dans un seul surf camp avec des transferts organisés. Vérifiez alors les horaires et les limites de ces transferts auprès du camp.",
      },
      {
        question: "Peut-on récupérer la voiture à l'aéroport Agadir Al Massira ?",
        answer: "Cela doit être demandé et confirmé par écrit. Précisez votre vol, le point de rendez-vous, les horaires et les frais éventuels. La prise en charge aéroport n'est ni automatique ni garantie dans ce guide.",
      },
      {
        question: "Quel véhicule convient pour transporter des planches ?",
        answer: "La flotte publiée comprend des berlines et utilitaires diesel uniquement. Comparez le modèle exact, les places et le coffre avec le nombre et la longueur de vos planches. Aucun SUV, boîte automatique, porte-planches ou coffre de toit surf n'est annoncé comme disponible.",
      },
      {
        question: "Peut-on rendre la voiture à Marrakech après un séjour surf ?",
        answer: "Ne le présumez pas. La restitution dans une autre ville et l'aller simple doivent être validés avant le voyage, avec les conditions et frais éventuels. Sinon, organisez le retour au point convenu depuis le début.",
      },
      {
        question: "Quelle est la meilleure saison pour surfer près d'Agadir ?",
        answer: "L'automne, l'hiver et le printemps apportent souvent des houles plus régulières ; l'été peut être plus calme. Ce n'est pas une garantie : consultez les prévisions marine, la marée, le vent et les avertissements locaux.",
      },
      {
        question: "Les surf camps et le matériel sont-ils inclus avec la voiture ?",
        answer: "Non. Les écoles, surf camps, chambres, planches, combinaisons et transferts sont des prestations indépendantes. Confirmez chaque réservation et chaque équipement directement avec l'organisateur.",
      },
    ],
    keywords: surfKeywords,
  },
  en: {
    seoTitle: "Morocco surf car rental: Agadir, Taghazout & Imsouane | Nombre Cars",
    seoDescription: "Plan a Morocco surf road trip from Agadir to Taghazout and Imsouane, with an Agadir airport to Taghazout checklist and honest car-rental guidance.",
    heroTitle: "Surf first, the road second",
    heroText: "Imsouane car rental and Tamraght car hire begin with the same question: which confirmed vehicle fits your group and boards? Start from Agadir, keep a weather buffer and confirm any Al Massira Airport collection.",
    intro: "A Morocco surf car rental is only one part of a successful stay. You still need a base, a daily reading of conditions, separately booked lessons or a camp, and a clear view of what the vehicle can actually carry. This guide favours flexible programmes over promises of perfect waves or fixed driving times.",
    facts: [
      { label: "Practical base", value: "Agadir, with every route arranged from the confirmed starting point" },
      { label: "Coastal route", value: "Agadir → Anza → Aourir → Tamraght → Taghazout → Tamri → Imsouane" },
      { label: "Suggested lengths", value: "7, 10 or 14 days, with buffer days" },
      { label: "Seasons", value: "Autumn, winter and spring often favourable; no season is guaranteed" },
      { label: "Lessons and stay", value: "Surf camps, schools and nights booked independently" },
      { label: "Published vehicle", value: "Diesel Berline or Utility, subject to confirmed availability" },
    ],
    sections: [
      {
        title: "Start in Agadir without assuming the transfer",
        paragraphs: [
          "Agadir Al Massira is the logical arrival point for many travellers, but airport collection is not confirmed by default. Share your flight number and request written confirmation of the meeting point, hours and any fees.",
          "Leave a margin after arrival and do not build your first session around an assumed key-handover time. A return in Marrakech, Imsouane or another city also needs prior agreement; one-way rental is never presented here as available.",
        ],
        bullets: [
          "Flight number and contact details sent to the agency",
          "Meeting point and hours confirmed in writing",
          "Return time and location checked",
          "Backup plan if the flight arrives outside agreed hours",
        ],
      },
      {
        title: "The Agadir–Imsouane route, stop by stop",
        paragraphs: [
          "The reference route links Agadir, Anza, Aourir, Tamraght, Taghazout, Tamri and Imsouane. It is not a race: each stop lets you read conditions and choose another beach without changing hotel every day.",
          "Village names are landmarks, not a guarantee of surf. A day may begin in Anza and end in Aourir if the wind changes, provided you stay rested and respect traffic and parking rules.",
        ],
        bullets: [
          "Anza: an option south of Agadir, exposed to wind and currents",
          "Aourir: a village between beaches and rocky coast, requiring careful reading",
          "Tamraght: several beach breaks to look for an option suited to the day",
          "Taghazout: an iconic break, with a right that is not automatically beginner-friendly",
          "Tamri: a long exposed coast between Taghazout and Imsouane",
          "Imsouane: a bay and a long right, depending on swell and ability",
          "Agadir: services, rest and vehicle return",
        ],
      },
      {
        title: "Choose a season without a promise",
        paragraphs: [
          "Autumn, winter and spring generally bring the most regular Atlantic swells. Summer is often quieter, with smaller waves and more wind on some days. These patterns never replace a local marine forecast.",
          "Tide, sandbanks, wind and weather can change a session. Keep a reserve day in every itinerary and accept walking, resting or exploring town instead of chasing a wave at any cost.",
        ],
      },
      {
        title: "Beginner or experienced: change the break, not your level",
        paragraphs: [
          "Beginners should stay near a supervised area and have progress assessed by an instructor. Beach breaks at Anza, Aourir or Tamraght can offer accessible options on some days, but no spot is safe by nature.",
          "Experienced surfers can explore the points at Taghazout and Imsouane when conditions allow. They must still read rocks, currents and the take-off zone, then respect priority and local use. Never surf an unfamiliar area alone.",
        ],
        bullets: [
          "Beginner: lessons, supervision and small swell first",
          "Intermediate: choose the beach break with local advice",
          "Experienced: assess the point on site, without group pressure",
          "Every level: check bathing warnings and stay within your ability",
        ],
      },
      {
        title: "Lessons, surf camps and nights: separate bookings",
        paragraphs: [
          "Coastal surf camps, schools and accommodation providers sell their own services. A car booking does not include lessons, a board, a room or a camp transfer. Confirm each element directly with the organiser.",
          "Before paying, ask what is included: teaching level, board size and number, wetsuit, meals, transfers and cancellation terms. If you change spots, check that your accommodation accepts the new plan.",
        ],
      },
      {
        title: "Car and boards: check before loading",
        paragraphs: [
          "The published fleet is limited to diesel Berline and Utility vehicles. No SUV or automatic is published. Choose against the exact model, seats, boot space and board length, not an imagined category.",
          "No surfboard rack, roof box or fixing system is confirmed. Ask for useful dimensions and written permission before adding an accessory. In the boot, protect boards, keep the driver's view clear and never leave equipment visible in a parked car.",
        ],
        bullets: [
          "Model and fuel type confirmed before booking",
          "Seats and boot dimensions checked",
          "Board number, length and thickness shared",
          "Roof accessories confirmed in writing, never assumed",
          "Dry bag for documents, keys and wet equipment",
        ],
      },
      {
        title: "Drive flexibly and stay rested",
        paragraphs: [
          "Driving time changes with the starting point, traffic, roadworks and weather. This guide gives no exact duration: leave a margin, stop and avoid driving tired after a morning session.",
          "Park in identified spaces without blocking residents or access routes. Carry water, check fuel before isolated stages and prefer daylight driving, especially on mountain roads or after dark.",
        ],
      },
      {
        title: "7, 10 or 14 days: build the plan, then let it breathe",
        paragraphs: [
          "The programmes below are frameworks, not fixed schedules. Seven days create a first coastal loop; ten add time around Taghazout and Imsouane; fourteen allow more rest and weather days.",
          "Replace a session with a day in Agadir or add an extension to Marrakech. In that case, allow a real travel stage and confirm the return logistics; never turn a long journey into a last-minute extra.",
        ],
      },
      {
        title: "Before departure: the short checklist",
        paragraphs: [
          "Good preparation comes down to a few confirmations. Keep them in an offline folder and share your itinerary with someone you trust.",
        ],
        bullets: [
          "Rental agreement, insurance and use restrictions",
          "Confirmed collection and return place and time",
          "Marine forecast and bathing warnings",
          "Accommodation and surf camps confirmed separately",
          "Lessons and equipment checked with their organiser",
          "Buffer day and bad-weather fallback",
        ],
      },
    ],
    itineraries: [
      {
        days: 7,
        title: "7 days: a first surf loop",
        summary: "One week from Agadir to Imsouane, with a flexible day and no imposed driving schedule.",
        stops: [
          { day: "Day 1", title: "Arrive in Agadir", text: "Confirm vehicle handover, settle in and rest. Check forecasts without scheduling a session if the flight or traffic disrupted the day." },
          { day: "Day 2", title: "Anza", text: "Read the beach and conditions with an instructor if you are a beginner. Keep Aourir as an alternative and return before fatigue." },
          { day: "Day 3", title: "Aourir and Tamraght", text: "Compare beach breaks and choose an area suited to your level. Do not change spots only because a group is already there." },
          { day: "Day 4", title: "Taghazout", text: "Explore the village and nearby beaches. Taghazout's point is for surfers able to read that kind of wave." },
          { day: "Day 5", title: "Tamri", text: "Take a flexible stop on the northern road. If wind or swell is wrong, rest or return to a break you already scouted." },
          { day: "Day 6", title: "Imsouane", text: "Discover the bay and assess the long right with local advice. Beginners should use a supervised area." },
          { day: "Day 7", title: "Return toward Agadir", text: "Leave a margin for stops and traffic, then return the car at the confirmed place and time." },
        ],
      },
      {
        days: 10,
        title: "10 days: get to know the coast",
        summary: "Two main bases and more time for conditions, without changing hotels every day.",
        stops: [
          { day: "Day 1", title: "Agadir", text: "Set up, check the vehicle and equipment, and keep the day light after your flight." },
          { day: "Day 2", title: "Agadir and preparation", text: "Rest, run errands and read the first marine forecast. Confirm lessons or the separately booked surf camp." },
          { day: "Day 3", title: "Anza", text: "First scouting day south of Agadir, with an area suited to your level and a return before dark." },
          { day: "Day 4", title: "Aourir", text: "Explore beaches and rocky coast carefully. Leave time to observe currents." },
          { day: "Day 5", title: "Tamraght", text: "Choose among beach breaks according to wind and tide, with local advice where needed." },
          { day: "Day 6", title: "Taghazout", text: "A day around the village and its breaks. Beginners stay with supervised options." },
          { day: "Day 7", title: "Flexible day in Taghazout", text: "Repeat a favourite session or rest if conditions and fatigue call for it." },
          { day: "Day 8", title: "Tamri", text: "Follow the coast north without a compulsory session. Use it as a weather day if needed." },
          { day: "Day 9", title: "Imsouane", text: "Enjoy the bay and have a local professional assess the right before you commit." },
          { day: "Day 10", title: "Agadir and return", text: "Come back with a margin, refuel according to the contract and return the vehicle at the agreed point." },
        ],
      },
      {
        days: 14,
        title: "14 days: a slower rhythm and reserve days",
        summary: "A more relaxed stay with rest and two buffer days for weather or group preferences.",
        stops: [
          { day: "Day 1", title: "Agadir", text: "Collect the vehicle at the confirmed point, settle in and keep the day easy." },
          { day: "Day 2", title: "Anza", text: "First cautious session with observation of currents and bathing areas." },
          { day: "Day 3", title: "Aourir", text: "Alternate beaches and rest. Respect local access and never surf an unfamiliar area alone." },
          { day: "Day 4", title: "Tamraght", text: "Compare beach breaks and choose an option suited to the group." },
          { day: "Day 5", title: "Taghazout", text: "Discover the village and nearby breaks. The iconic point requires experience." },
          { day: "Day 6", title: "Taghazout", text: "A second day without changing hotel: use a better window or rest." },
          { day: "Day 7", title: "Tamri", text: "A flexible coastal stop between Taghazout and Imsouane, with an alternative if the beach is exposed." },
          { day: "Day 8", title: "Imsouane", text: "Explore the bay and watch the long right before deciding on your session." },
          { day: "Day 9", title: "Imsouane", text: "A quiet day or another session depending on conditions and fatigue." },
          { day: "Day 10", title: "Weather day", text: "Use a scouted break, a coastal walk or rest without forcing the programme." },
          { day: "Day 11", title: "Buffer day", text: "Keep this free for an accommodation change, a cancellation or more favourable conditions." },
          { day: "Day 12", title: "Back toward Taghazout", text: "Follow the coast south without adding a late session. Allow time for parking and traffic." },
          { day: "Day 13", title: "Tamraght and Aourir", text: "Final scouting on the way to Agadir, or a rest day if the group prefers a slower pace." },
          { day: "Day 14", title: "Agadir", text: "Return the vehicle at the agreed place and leave a margin before your flight or onward journey." },
        ],
      },
    ],
    faqs: [
      {
        question: "Do you need a Morocco surf car rental at all?",
        answer: "A car helps you vary breaks, carry the group and keep flexible hours from Agadir. It is not essential if you stay in one surf camp with organised transfers. Check those transfer hours and limits directly with the camp.",
      },
      {
        question: "Can you collect a car at Agadir Al Massira Airport?",
        answer: "Request it and obtain written confirmation. Share your flight, meeting point, hours and any fees. Airport collection is neither automatic nor guaranteed in this guide.",
      },
      {
        question: "Which vehicle can carry surfboards?",
        answer: "The published fleet includes diesel Berline and Utility vehicles only. Compare the exact model, seats and boot with your board count and length. No SUV, automatic, board rack or surf roof box is advertised as available.",
      },
      {
        question: "Can the car be returned in Marrakech after a surf stay?",
        answer: "Do not assume so. One-way return and collection in another city must be approved before travel, with conditions and any fees. Otherwise arrange return to the agreed point from the start.",
      },
      {
        question: "What is the best surf season near Agadir?",
        answer: "Autumn, winter and spring often bring more regular swells; summer can be quieter. This is not a guarantee. Check marine forecasts, tide, wind and local warnings.",
      },
      {
        question: "Are surf camps and equipment included with the car?",
        answer: "No. Schools, camps, rooms, boards, wetsuits and transfers are independent services. Confirm every booking and every item directly with the organiser.",
      },
      {
        question: "Rent a car for surfing Morocco: what should I check first?",
        answer: "Start with the exact model, seats, boot dimensions, fuel type, insurance and confirmed collection and return points. Then share board dimensions and obtain written confirmation for any roof accessory before relying on it.",
      },
    ],
    keywords: surfKeywords,
  },
  ar: {
    seoTitle: "كراء سيارة لركوب الأمواج في المغرب: أكادير وتغازوت وإمسوان | Nombre Cars",
    seoDescription: "خطّطوا لرحلة ركوب أمواج برية في المغرب: الوصول من أكادير، والمسار الساحلي، والمواسم، والمستويات، وبرامج من 7 أو 10 أو 14 يومًا، ونقل الألواح واقعيًا.",
    heroTitle: "ركوب الأمواج أولًا، والطريق بعد ذلك",
    heroText: "بداية كراء سيارة في إمسوان أو تمراغت هي السؤال نفسه: أي سيارة مؤكدة تناسب المجموعة والألواح؟ انطلقوا من أكادير، واتركوا هامشًا للطقس، وأكّدوا أي استلام من مطار المسيرة.",
    intro: "كراء سيارة لركوب الأمواج في المغرب ليس إلا جزءًا من إقامة ناجحة. تحتاجون أيضًا إلى قاعدة، وقراءة الظروف كل صباح، وحجز الدروس أو المخيم بشكل منفصل، ومعرفة واضحة لما يمكن للسيارة نقله فعلًا. يفضّل هذا الدليل البرامج المرنة بدل الوعود بأمواج مثالية أو مدد قيادة ثابتة.",
    facts: [
      { label: "القاعدة العملية", value: "أكادير، مع تنظيم كل مسار من نقطة الانطلاق المؤكدة" },
      { label: "المسار الساحلي", value: "أكادير ← أنزا ← أورير ← تمراغت ← تغازوت ← تمري ← إمسوان" },
      { label: "المدد المقترحة", value: "7 أو 10 أو 14 يومًا، مع أيام احتياطية" },
      { label: "المواسم", value: "الخريف والشتاء والربيع غالبًا الأنسب؛ لا يوجد موسم مضمون" },
      { label: "الدروس والإقامة", value: "مخيمات ركوب الأمواج والمدارس والليالي تُحجز بشكل مستقل" },
      { label: "السيارة المنشورة", value: "Berline أو Utility تعمل بالديزل، بحسب التوفر المؤكد" },
    ],
    sections: [
      {
        title: "الانطلاق من أكادير دون افتراض النقل",
        paragraphs: [
          "مطار أكادير المسيرة نقطة الوصول المنطقية لكثير من المسافرين، لكن الاستلام من المطار ليس خدمة مؤكدة تلقائيًا. شاركوا رقم الرحلة واطلبوا تأكيدًا كتابيًا لنقطة اللقاء والأوقات وأي رسوم.",
          "اتركوا هامشًا بعد الوصول، ولا تبنيوا الجلسة الأولى على وقت تسليم مفترض للمفاتيح. الإعادة في مراكش أو إمسوان أو مدينة أخرى تحتاج أيضًا إلى اتفاق مسبق؛ لا يُقدَّم الكراء أحادي الاتجاه هنا كخدمة متاحة.",
        ],
        bullets: [
          "إرسال رقم الرحلة وبيانات التواصل إلى الوكالة",
          "تأكيد نقطة اللقاء والأوقات كتابيًا",
          "مراجعة وقت ومكان الإعادة",
          "خطة بديلة إذا وصلت الرحلة خارج الأوقات المتفق عليها",
        ],
      },
      {
        title: "طريق أكادير–إمسوان، محطة بمحطة",
        paragraphs: [
          "يربط المسار المرجعي أكادير وأنزا وأورير وتمراغت وتغازوت وتمري وإمسوان. ليست رحلة سباق؛ كل محطة تتيح قراءة الظروف واختيار شاطئ آخر دون تغيير الفندق كل يوم.",
          "أسماء القرى علامات على الطريق، وليست ضمانًا لوجود أمواج. قد يبدأ اليوم في أنزا وينتهي في أورير إذا تغيرت الرياح، بشرط البقاء مرتاحين واحترام قواعد المرور والوقوف.",
        ],
        bullets: [
          "أنزا: خيار جنوب أكادير، معرّض للرياح والتيارات",
          "أورير: قرية بين الشواطئ والساحل الصخري، تحتاج قراءة حذرة",
          "تمراغت: عدة أمواج رملية للبحث عن خيار يناسب اليوم",
          "تغازوت: نقطة شهيرة، وموجتها اليمنى ليست مناسبة تلقائيًا للمبتدئين",
          "تمري: ساحل طويل مكشوف بين تغازوت وإمسوان",
          "إمسوان: خليج وموجة يمينية طويلة بحسب الموج والمستوى",
          "أكادير: الخدمات والراحة وإعادة السيارة",
        ],
      },
      {
        title: "اختيار الموسم دون وعود",
        paragraphs: [
          "الخريف والشتاء والربيع يجلبون عادة أمواج الأطلسي الأكثر انتظامًا. الصيف أهدأ غالبًا، مع موجات أصغر ورياح أكثر في بعض الأيام. هذه الاتجاهات لا تغني أبدًا عن توقعات البحر المحلية.",
          "المد وبنوك الرمل والرياح والطقس قد تغيّر الجلسة. اتركوا يومًا احتياطيًا في كل برنامج، واقبلوا المشي أو الراحة أو اكتشاف المدينة بدل مطاردة الموج مهما كان الثمن.",
        ],
      },
      {
        title: "مبتدئ أو متمرّس: غيّروا النقطة، لا مستواكم",
        paragraphs: [
          "ينبغي للمبتدئ البقاء قرب منطقة بإشراف وتقييم تقدمه مع مدرّب. قد توفر الأمواج الرملية في أنزا أو أورير أو تمراغت خيارات سهلة بعض الأيام، لكن لا توجد نقطة آمنة بطبيعتها.",
          "يمكن للمتمرّس استكشاف نقاط تغازوت وإمسوان عندما تسمح الظروف. عليه مع ذلك قراءة الصخور والتيارات ومنطقة انطلاق الموج، واحترام الأولوية والعادات المحلية. لا تركبوا الأمواج وحدكم في منطقة مجهولة.",
        ],
        bullets: [
          "المبتدئ: دروس وإشراف وموجة صغيرة أولًا",
          "المتوسط: اختيار الموج الرملي بنصيحة محلية",
          "المتمرّس: تقييم النقطة في عين المكان دون ضغط المجموعة",
          "جميع المستويات: مراجعة تحذيرات السباحة والبقاء ضمن القدرة",
        ],
      },
      {
        title: "الدروس ومخيمات ركوب الأمواج والليالي: حجوزات منفصلة",
        paragraphs: [
          "مخيمات ركوب الأمواج والمدارس وأماكن الإقامة على الساحل تبيع خدماتها الخاصة. حجز السيارة لا يشمل الدروس أو اللوح أو الغرفة أو النقل إلى المخيم. أكّدوا كل عنصر مباشرة مع المنظم.",
          "قبل الدفع، اسألوا عما يشمله العرض: مستوى التعليم وحجم اللوح وعدده والبدلة والوجبات والنقل وشروط الإلغاء. إذا غيّرتم النقطة، تحققوا من قبول مكان الإقامة للبرنامج الجديد.",
        ],
      },
      {
        title: "السيارة والألواح: تحققوا قبل التحميل",
        paragraphs: [
          "تقتصر السيارات المنشورة على Berline وUtility تعمل بالديزل. لا توجد SUV أو ناقل أوتوماتيكي منشور. لذلك يعتمد الاختيار على الموديل المحدد والمقاعد وحجم الصندوق وطول اللوح، لا على فئة متخيّلة.",
          "لا يوجد حامل ألواح أو صندوق سطح أو نظام تثبيت لركوب الأمواج مؤكد. اطلبوا الأبعاد المفيدة وإذنًا كتابيًا قبل إضافة إكسسوار. داخل الصندوق، احموا الألواح، ولا تعيقوا رؤية السائق، ولا تتركوا المعدات ظاهرة في سيارة متوقفة.",
        ],
        bullets: [
          "تأكيد الموديل ونوع الوقود قبل الحجز",
          "مراجعة المقاعد وأبعاد الصندوق",
          "تحديد عدد الألواح وطولها وسماكتها",
          "تأكيد إكسسوارات السطح كتابيًا، دون افتراض",
          "كيس مقاوم للماء للوثائق والمفاتيح والمعدات المبتلة",
        ],
      },
      {
        title: "قدوا بمرونة وابقوا مرتاحين",
        paragraphs: [
          "تتغير مدة القيادة بحسب نقطة الانطلاق والمرور والأشغال والطقس. لذلك لا يعطي هذا الدليل مددًا دقيقة: اتركوا هامشًا، وتوقفوا، وتجنبوا القيادة وأنتم متعبون بعد جلسة صباحية.",
          "وقفوا في أماكن محددة دون حجب السكان أو الممرات. أحضروا الماء، وراجعوا الوقود قبل المراحل البعيدة عن الخدمات، وفضّلوا القيادة نهارًا، خاصة على طرق الجبال أو بعد حلول الظلام.",
        ],
      },
      {
        title: "7 أو 10 أو 14 يومًا: ابنوا الخطة ثم اتركوها مرنة",
        paragraphs: [
          "البرامج أدناه إطارات عمل، وليست جداول إلزامية. سبعة أيام تصنع حلقة ساحلية أولى؛ وعشرة تضيف وقتًا حول تغازوت وإمسوان؛ وأربعة عشر تتيح مزيدًا من الراحة وأيام الطقس.",
          "يمكن استبدال جلسة بيوم في أكادير أو إضافة امتداد إلى مراكش. في هذه الحالة، خصّصوا مرحلة سفر حقيقية وأكّدوا لوجستيك الإعادة؛ لا تحوّلوا رحلة طويلة إلى إضافة في اللحظة الأخيرة.",
        ],
      },
      {
        title: "قبل الانطلاق: قائمة قصيرة",
        paragraphs: [
          "التحضير الجيد يتلخص في تأكيدات قليلة. احتفظوا بها في ملف يمكن الوصول إليه دون إنترنت، وشاركوا مساركم مع شخص تثقون به.",
        ],
        bullets: [
          "عقد الكراء والتأمين وقيود الاستخدام",
          "تأكيد مكان ووقت الاستلام والإعادة",
          "توقعات البحر وتحذيرات السباحة",
          "تأكيد أماكن الإقامة ومخيمات ركوب الأمواج كلًا على حدة",
          "مراجعة الدروس والمعدات مع المنظم",
          "يوم احتياطي وخطة بديلة لسوء الطقس",
        ],
      },
    ],
    itineraries: [
      {
        days: 7,
        title: "7 أيام: أول حلقة لركوب الأمواج",
        summary: "أسبوع من أكادير إلى إمسوان، مع يوم مرن ومن دون جدول قيادة إلزامي.",
        stops: [
          { day: "اليوم 1", title: "الوصول إلى أكادير", text: "أكّدوا تسليم السيارة، واستقروا وارتحوا. راجعوا التوقعات من دون برمجة جلسة إذا أفسدت الرحلة أو المرور اليوم." },
          { day: "اليوم 2", title: "أنزا", text: "اقرؤوا الشاطئ والظروف مع مدرّب إذا كنتم مبتدئين. احتفظوا بأورير كبديل وارجعوا قبل التعب." },
          { day: "اليوم 3", title: "أورير وتمراغت", text: "قارنوا الأمواج الرملية واختاروا منطقة تناسب مستواكم. لا تغيّروا النقطة لمجرد وجود مجموعة فيها." },
          { day: "اليوم 4", title: "تغازوت", text: "اكتشفوا القرية والشواطئ القريبة. موجة تغازوت اليمنى لمن يستطيع قراءة هذا النوع من الأمواج." },
          { day: "اليوم 5", title: "تمري", text: "خُذوا محطة مرنة على الطريق الشمالي. إذا لم تناسب الرياح أو الأمواج، ارتحوا أو ارجعوا إلى نقطة سبق استطلاعها." },
          { day: "اليوم 6", title: "إمسوان", text: "اكتشفوا الخليج وقيّموا الموجة الطويلة بنصيحة محلية. على المبتدئ اختيار منطقة بإشراف." },
          { day: "اليوم 7", title: "العودة نحو أكادير", text: "اتركوا هامشًا للتوقف والمرور، ثم أعيدوا السيارة في المكان والوقت المؤكدين." },
        ],
      },
      {
        days: 10,
        title: "10 أيام: معرفة الساحل عن قرب",
        summary: "قاعدتان رئيسيتان ووقت أطول للظروف، من دون تغيير الفنادق كل يوم.",
        stops: [
          { day: "اليوم 1", title: "أكادير", text: "استقروا، وتحققوا من السيارة والمعدات، واجعلوا اليوم خفيفًا بعد الرحلة." },
          { day: "اليوم 2", title: "أكادير والتحضير", text: "راحة ومشاوير وقراءة أول توقعات للبحر. أكّدوا الدروس أو مخيم ركوب الأمواج المحجوز بشكل منفصل." },
          { day: "اليوم 3", title: "أنزا", text: "أول يوم استطلاع جنوب أكادير، في منطقة تناسب مستواكم، مع العودة قبل الظلام." },
          { day: "اليوم 4", title: "أورير", text: "استكشفوا الشواطئ والساحل الصخري بحذر، واتركوا وقتًا لمراقبة التيارات." },
          { day: "اليوم 5", title: "تمراغت", text: "اختاروا بين الأمواج الرملية بحسب الرياح والمد، مع نصيحة محلية عند الحاجة." },
          { day: "اليوم 6", title: "تغازوت", text: "يوم حول القرية ونقاطها. يبقى المبتدئون مع الخيارات الخاضعة للإشراف." },
          { day: "اليوم 7", title: "يوم مرن في تغازوت", text: "كرروا الجلسة المفضلة أو ارتحوا إذا استدعت الظروف والتعب ذلك." },
          { day: "اليوم 8", title: "تمري", text: "تابعوا الساحل شمالًا دون جلسة إلزامية. استخدموه كيوم للطقس إذا لزم الأمر." },
          { day: "اليوم 9", title: "إمسوان", text: "استمتعوا بالخليج، واطلبوا من مهني محلي تقييم الموجة الطويلة قبل الالتزام بها." },
          { day: "اليوم 10", title: "أكادير والإعادة", text: "ارجعوا مع هامش، واملؤوا الوقود بحسب العقد، وأعيدوا السيارة في النقطة المتفق عليها." },
        ],
      },
      {
        days: 14,
        title: "14 يومًا: إيقاع أهدأ وأيام احتياطية",
        summary: "إقامة أكثر هدوءًا، مع راحة ويومين احتياطيين للطقس أو رغبات المجموعة.",
        stops: [
          { day: "اليوم 1", title: "أكادير", text: "استلموا السيارة من النقطة المؤكدة، واستقروا، واجعلوا اليوم سهلًا." },
          { day: "اليوم 2", title: "أنزا", text: "أول جلسة حذرة مع مراقبة التيارات ومناطق السباحة." },
          { day: "اليوم 3", title: "أورير", text: "ناوبوا بين الشواطئ والراحة. احترموا الوصول المحلي ولا تركبوا وحدكم في منطقة مجهولة." },
          { day: "اليوم 4", title: "تمراغت", text: "قارنوا الأمواج الرملية واختاروا خيارًا يناسب المجموعة." },
          { day: "اليوم 5", title: "تغازوت", text: "اكتشفوا القرية والنقاط القريبة. النقطة الشهيرة تتطلب خبرة." },
          { day: "اليوم 6", title: "تغازوت", text: "يوم ثانٍ دون تغيير الفندق: استغلوا نافذة أفضل أو ارتحوا." },
          { day: "اليوم 7", title: "تمري", text: "محطة ساحلية مرنة بين تغازوت وإمسوان، مع بديل إذا كان الشاطئ مكشوفًا." },
          { day: "اليوم 8", title: "إمسوان", text: "استكشفوا الخليج وراقبوا الموجة الطويلة قبل تحديد جلستكم." },
          { day: "اليوم 9", title: "إمسوان", text: "يوم هادئ أو جلسة أخرى بحسب الظروف والتعب." },
          { day: "اليوم 10", title: "يوم الطقس", text: "استخدموا نقطة سبق استطلاعها أو مشيًا ساحليًا أو راحة، دون إجبار البرنامج." },
          { day: "اليوم 11", title: "اليوم الاحتياطي", text: "اتركوه حرًا لتغيير الإقامة أو إلغاء أو ظروف أكثر ملاءمة." },
          { day: "اليوم 12", title: "العودة نحو تغازوت", text: "تابعوا الساحل جنوبًا دون إضافة جلسة متأخرة. اتركوا وقتًا للوقوف والمرور." },
          { day: "اليوم 13", title: "تمراغت وأورير", text: "آخر استطلاع في طريق أكادير، أو يوم راحة إذا فضلت المجموعة إيقاعًا أهدأ." },
          { day: "اليوم 14", title: "أكادير", text: "أعيدوا السيارة في المكان المتفق عليه واتركوا هامشًا قبل الرحلة أو الانتقال التالي." },
        ],
      },
    ],
    faqs: [
      {
        question: "هل أحتاج إلى كراء سيارة لإقامة لركوب الأمواج في المغرب؟",
        answer: "السيارة تساعد على تنويع النقاط وحمل المجموعة والحفاظ على أوقات مرنة من أكادير. ليست ضرورية إذا أقمتم في مخيم واحد مع نقل منظم. راجعوا حينها أوقات النقل وحدوده مباشرة مع المخيم.",
      },
      {
        question: "هل يمكن استلام السيارة من مطار أكادير المسيرة؟",
        answer: "يجب طلب ذلك والحصول على تأكيد كتابي. حددوا الرحلة ونقطة اللقاء والأوقات وأي رسوم. الاستلام من المطار ليس تلقائيًا ولا مضمونًا في هذا الدليل.",
      },
      {
        question: "أي سيارة تناسب نقل ألواح ركوب الأمواج؟",
        answer: "تشمل السيارات المنشورة Berline وUtility تعمل بالديزل فقط. قارنوا الموديل المحدد والمقاعد والصندوق مع عدد الألواح وأطوالها. لا توجد SUV أو ناقل أوتوماتيكي أو حامل ألواح أو صندوق لركوب الأمواج معلن كمتاح.",
      },
      {
        question: "هل يمكن إعادة السيارة في مراكش بعد إقامة لركوب الأمواج؟",
        answer: "لا تفترضوا ذلك. الإعادة أحادية الاتجاه أو الاستلام في مدينة أخرى يحتاجان موافقة مسبقة، مع الشروط وأي رسوم. وإلا نظّموا الإعادة إلى النقطة المتفق عليها من البداية.",
      },
      {
        question: "ما أفضل موسم لركوب الأمواج قرب أكادير؟",
        answer: "الخريف والشتاء والربيع يجلبون أمواجًا أكثر انتظامًا غالبًا، وقد يكون الصيف أهدأ. هذا ليس ضمانًا؛ راجعوا توقعات البحر والمد والرياح والتحذيرات المحلية.",
      },
      {
        question: "هل مخيمات ركوب الأمواج والمعدات مشمولة مع السيارة؟",
        answer: "لا. المدارس والمخيمات والغرف والألواح والبدلات والنقل خدمات مستقلة. أكّدوا كل حجز وكل معدة مباشرة مع المنظم.",
      },
    ],
    keywords: surfKeywords,
  },
};

export type EditorialChannel = "website" | "facebook" | "instagram" | "story" | "reel";

export type EditorialItem = {
  id: string;
  pillar: DestinationPillar;
  titles: Record<Locale, string>;
  summary: Record<Locale, string>;
  keywords: string[];
  channels: EditorialChannel[];
  targetSlug: string;
};

export const EDITORIAL_CYCLE: EditorialItem[] = [
  {
    id: "surf-morocco-guide",
    pillar: "surf",
    titles: {
      fr: "Location voiture surf Maroc : le guide de la côte",
      en: "Morocco surf car rental: the coast guide",
      ar: "دليل كراء سيارة لركوب الأمواج في المغرب",
    },
    summary: {
      fr: "Un guide pratique pour organiser Agadir, Taghazout et Imsouane sans promettre de vagues, d'accessoires ou de temps de trajet.",
      en: "A practical framework for Agadir, Taghazout and Imsouane without promising waves, accessories or driving times.",
      ar: "إطار عملي لتنظيم أكادير وتغازوت وإمسوان دون وعود بأمواج أو إكسسوارات أو مدد قيادة.",
    },
    keywords: ["Morocco surf car rental", "Car rental for surfers Morocco", "Rent a car for surfing Morocco"],
    channels: ["website", "facebook", "instagram"],
    targetSlug: "surf",
  },
  {
    id: "agadir-airport-taghazout",
    pillar: "surf",
    titles: {
      fr: "De l'aéroport d'Agadir à Taghazout : que confirmer ?",
      en: "Agadir airport to Taghazout: what to confirm",
      ar: "من مطار أكادير إلى تغازوت: ما الذي يجب تأكيده؟",
    },
    summary: {
      fr: "Vol, point de rendez-vous, horaires et marge d'arrivée : les éléments à obtenir par écrit avant de compter sur un transfert.",
      en: "Flight, meeting point, hours and arrival margin: what to get in writing before relying on a transfer.",
      ar: "الرحلة ونقطة اللقاء والأوقات وهامش الوصول: ما يجب تأكيده كتابيًا قبل الاعتماد على النقل.",
    },
    keywords: ["Agadir airport to Taghazout", "Agadir surf car rental", "Al Massira"],
    channels: ["website", "reel"],
    targetSlug: "surf",
  },
  {
    id: "taghazout-car-rental",
    pillar: "surf",
    titles: {
      fr: "Location voiture Taghazout : préparer sa session",
      en: "Taghazout car rental: prepare for the session",
      ar: "كراء سيارة في تغازوت: التحضير للجلسة",
    },
    summary: {
      fr: "Spot, niveau, stationnement et place réelle pour les planches : un sujet utile avant de choisir sa base.",
      en: "Break, ability, parking and actual board space: the useful checks before choosing a base.",
      ar: "النقطة والمستوى والوقوف والمساحة الفعلية للألواح: نقاط مفيدة قبل اختيار القاعدة.",
    },
    keywords: ["Taghazout car rental", "Location voiture Taghazout", "Morocco surf road trip"],
    channels: ["website", "instagram", "story"],
    targetSlug: "taghazout",
  },
  {
    id: "imsouane-car-rental",
    pillar: "surf",
    titles: {
      fr: "Location voiture Imsouane : ralentir sur la côte",
      en: "Imsouane car rental: slow down on the coast",
      ar: "كراء سيارة في إمسوان: تروّوا على الساحل",
    },
    summary: {
      fr: "La baie, la longue droite et une logistique de retour à confirmer, avec des conseils adaptés au niveau.",
      en: "The bay, the long right and return logistics to confirm, with advice matched to ability.",
      ar: "الخليج والموجة الطويلة ولوجستيك الإعادة الذي يجب تأكيده، مع نصائح بحسب المستوى.",
    },
    keywords: ["Imsouane car rental", "Location voiture Imsouane", "surf levels"],
    channels: ["website", "facebook", "reel"],
    targetSlug: "imsouane",
  },
  {
    id: "tamraght-car-hire",
    pillar: "surf",
    titles: {
      fr: "Tamraght car hire : choisir son beach break",
      en: "Tamraght car hire: choose your beach break",
      ar: "كراء سيارة في تمراغت: اختاروا الموج المناسب",
    },
    summary: {
      fr: "Comparer les plages, lire le vent et garder une journée souple entre Agadir et Taghazout.",
      en: "Compare beaches, read the wind and keep a flexible day between Agadir and Taghazout.",
      ar: "قارنوا الشواطئ، واقرؤوا الرياح، واتركوا يومًا مرنًا بين أكادير وتغازوت.",
    },
    keywords: ["Tamraght car hire", "Agadir surf car rental", "beach breaks"],
    channels: ["website", "instagram"],
    targetSlug: "tamraght",
  },
  {
    id: "beginner-surf-route",
    pillar: "surf",
    titles: {
      fr: "Premier séjour surf : itinéraire pour débutants",
      en: "First surf stay: a beginner-friendly route",
      ar: "أول إقامة لركوب الأمواج: مسار للمبتدئين",
    },
    summary: {
      fr: "Anza, Aourir et Tamraght comme repères, avec supervision et conditions à vérifier chaque jour.",
      en: "Anza, Aourir and Tamraght as landmarks, with supervision and conditions checked daily.",
      ar: "أنزا وأورير وتمراغت كمحطات، مع إشراف ومراجعة الظروف كل يوم.",
    },
    keywords: ["beginner surf Morocco", "Anza", "Aourir", "surf school"],
    channels: ["website", "story", "reel"],
    targetSlug: "surf",
  },
  {
    id: "surfboards-vehicle-check",
    pillar: "surf",
    titles: {
      fr: "Planches et voiture : les vérifications avant de louer",
      en: "Boards and car: checks before renting",
      ar: "الألواح والسيارة: ما تتحققون منه قبل الكراء",
    },
    summary: {
      fr: "Modèle, coffre, places et autorisation écrite pour tout accessoire de toit, sans équipement supposé.",
      en: "Model, boot, seats and written permission for any roof accessory, with no assumed equipment.",
      ar: "الموديل والصندوق والمقاعد وإذن كتابي لأي إكسسوار سطح، دون معدات مفترضة.",
    },
    keywords: ["surfboard transport", "board rack", "boot space", "diesel fleet"],
    channels: ["website", "facebook", "reel"],
    targetSlug: "surf",
  },
  {
    id: "surf-itineraries-7-10-14",
    pillar: "surf",
    titles: {
      fr: "Maroc surf : trois itinéraires de 7, 10 et 14 jours",
      en: "Morocco surf: three 7, 10 and 14-day itineraries",
      ar: "ركوب الأمواج في المغرب: ثلاثة مسارات من 7 و10 و14 يومًا",
    },
    summary: {
      fr: "Des trames souples avec journées tampons, repos et retours confirmés plutôt que des horaires rigides.",
      en: "Flexible frameworks with buffer days, rest and confirmed returns instead of rigid schedules.",
      ar: "إطارات مرنة مع أيام احتياطية وراحة وإعادة مؤكدة بدل جداول صارمة.",
    },
    keywords: ["Morocco surf road trip", "Location voiture surf Maroc", "flexible itinerary"],
    channels: ["website", "instagram", "story"],
    targetSlug: "surf",
  },
  {
    id: "agadir-surf-base",
    pillar: "agadir",
    titles: {
      fr: "Agadir surf car rental : choisir sa base",
      en: "Agadir surf car rental: choose your base",
      ar: "كراء سيارة لركوب الأمواج من أكادير: اختاروا قاعدتكم",
    },
    summary: {
      fr: "Services, stationnement, matériel et trajet retour : les critères concrets pour installer un séjour surf.",
      en: "Services, parking, equipment and the return route: concrete criteria for setting up a surf stay.",
      ar: "الخدمات والوقوف والمعدات ومسار الإعادة: معايير عملية لإقامة لركوب الأمواج.",
    },
    keywords: ["Agadir surf car rental", "Agadir base", "surf logistics"],
    channels: ["website", "facebook", "instagram"],
    targetSlug: "agadir",
  },
  {
    id: "agadir-city-essentials",
    pillar: "agadir",
    titles: {
      fr: "Agadir en une journée : baie, souk et marina",
      en: "Agadir in a day: bay, souk and marina",
      ar: "أكادير في يوم: الخليج والسوق والمارينا",
    },
    summary: {
      fr: "Une journée de repos entre deux sessions, avec des horaires et des règles de visite à vérifier sur place.",
      en: "A rest day between sessions, with visiting hours and rules checked locally.",
      ar: "يوم راحة بين جلستين، مع مراجعة أوقات الزيارة والقواعد في عين المكان.",
    },
    keywords: ["Agadir city guide", "Souk El Had", "marina"],
    channels: ["website", "instagram", "story"],
    targetSlug: "agadir",
  },
  {
    id: "al-massira-collection-checklist",
    pillar: "agadir",
    titles: {
      fr: "En ville ou à l'aéroport : la checklist de confirmation",
      en: "City or airport: the confirmation checklist",
      ar: "المدينة أو المطار: قائمة التأكيد",
    },
    summary: {
      fr: "Point de rendez-vous, vol, horaires et contact : tout ce qui évite de supposer une prise en charge.",
      en: "Meeting point, flight, hours and contact details: everything that prevents an assumed collection.",
      ar: "نقطة اللقاء والرحلة والأوقات والتواصل: كل ما يمنع افتراض الاستلام.",
    },
    keywords: ["Agadir Al Massira", "airport confirmation", "car collection"],
    channels: ["website", "reel"],
    targetSlug: "agadir",
  },
  {
    id: "souss-day-trips",
    pillar: "agadir",
    titles: {
      fr: "Autour d'Agadir : préparer une excursion dans le Souss",
      en: "Around Agadir: prepare a Souss excursion",
      ar: "حول أكادير: حضّروا رحلة في سوس",
    },
    summary: {
      fr: "Météo, état des routes, eau et retour : les bases d'une sortie sans surcharger la journée.",
      en: "Weather, roads, water and the return: the basics of an excursion without overloading the day.",
      ar: "الطقس وحالة الطرق والماء والعودة: أساسيات رحلة دون إرهاق اليوم.",
    },
    keywords: ["Souss road trip", "Agadir excursions", "road conditions"],
    channels: ["website", "facebook"],
    targetSlug: "agadir",
  },
  {
    id: "agadir-rest-days",
    pillar: "agadir",
    titles: {
      fr: "Journée sans surf : que faire à Agadir ?",
      en: "No-surf day: what to do in Agadir?",
      ar: "يوم دون ركوب أمواج: ماذا تفعلون في أكادير؟",
    },
    summary: {
      fr: "Repos, balade et préparation du prochain spot pour ne pas transformer le voyage en course aux vagues.",
      en: "Rest, a walk and preparation for the next break, so the trip does not become a race for waves.",
      ar: "راحة ومشية وتحضير للنقطة التالية حتى لا تتحول الرحلة إلى سباق خلف الأمواج.",
    },
    keywords: ["Agadir rest day", "surf recovery", "coastal walk"],
    channels: ["website", "story", "reel"],
    targetSlug: "agadir",
  },
  {
    id: "marrakech-first-visit",
    pillar: "marrakech",
    titles: {
      fr: "Première visite à Marrakech : l'essentiel sans se presser",
      en: "First visit to Marrakech: the essentials at an easy pace",
      ar: "أول زيارة لمراكش: الأساسيات دون استعجال",
    },
    summary: {
      fr: "Médina, jardins et pauses : construire une journée lisible et vérifier les billets et horaires officiels.",
      en: "Medina, gardens and breaks: build a clear day and check official tickets and hours.",
      ar: "المدينة القديمة والحدائق والاستراحات: ابنوا يومًا واضحًا وراجعوا التذاكر والأوقات الرسمية.",
    },
    keywords: ["Marrakech first visit", "medina", "Majorelle"],
    channels: ["website", "instagram", "facebook"],
    targetSlug: "marrakech",
  },
  {
    id: "marrakech-atlas-outings",
    pillar: "marrakech",
    titles: {
      fr: "Portes de l'Atlas : préparer une sortie depuis Marrakech",
      en: "Atlas gateways: prepare an outing from Marrakech",
      ar: "مداخل الأطلس: حضّروا رحلة من مراكش",
    },
    summary: {
      fr: "Métééo, routes et niveau de confort : décider d'une vallée adaptée sans promettre un col ou un véhicule particulier.",
      en: "Weather, roads and comfort: choose a suitable valley without promising a pass or a particular vehicle.",
      ar: "الطقس والطرق والراحة: اختاروا واديًا مناسبًا دون وعد بممر أو سيارة بعينها.",
    },
    keywords: ["Marrakech Atlas", "Ourika", "mountain roads"],
    channels: ["website", "reel"],
    targetSlug: "marrakech",
  },
  {
    id: "marrakech-agadir-route",
    pillar: "marrakech",
    titles: {
      fr: "Marrakech–Agadir : relier ville et surf sans foncer",
      en: "Marrakech–Agadir: connect city and surf without rushing",
      ar: "مراكش–أكادير: اربطوا المدينة بالشاطئ دون استعجال",
    },
    summary: {
      fr: "Choisir un itinéraire, prévoir une étape et confirmer le retour du véhicule plutôt que de supposer l'aller simple.",
      en: "Choose a route, allow a stop and confirm the vehicle return instead of assuming one-way rental.",
      ar: "اختاروا مسارًا، واتركوا محطة، وأكّدوا إعادة السيارة بدل افتراض الكراء أحادي الاتجاه.",
    },
    keywords: ["Marrakech Agadir road trip", "Essaouira", "one-way confirmation"],
    channels: ["website", "facebook", "story"],
    targetSlug: "marrakech",
  },
  {
    id: "marrakech-medina-parking",
    pillar: "marrakech",
    titles: {
      fr: "Médina de Marrakech : laisser la voiture au bon endroit",
      en: "Marrakech medina: leave the car in the right place",
      ar: "المدينة القديمة بمراكش: اتركوا السيارة في المكان المناسب",
    },
    summary: {
      fr: "Parking identifié, itinéraire à pied et repérage du retour : une méthode simple pour une visite plus sereine.",
      en: "Identified parking, a walking route and a return landmark: a simple method for a calmer visit.",
      ar: "موقف محدد ومسار للمشي ونقطة عودة: طريقة بسيطة لزيارة أكثر هدوءًا.",
    },
    keywords: ["Marrakech parking", "medina on foot", "city driving"],
    channels: ["website", "instagram", "reel"],
    targetSlug: "marrakech",
  },
  {
    id: "morocco-first-road-trip",
    pillar: "morocco",
    titles: {
      fr: "Premier road trip au Maroc : la liste avant le départ",
      en: "First Morocco road trip: the pre-departure list",
      ar: "أول رحلة برية في المغرب: قائمة ما قبل الانطلاق",
    },
    summary: {
      fr: "Contrat, itinéraire, carburant, hébergements et jours tampons, sans supposer une agence dans chaque ville.",
      en: "Contract, route, fuel, accommodation and buffer days, without assuming a branch in every city.",
      ar: "العقد والمسار والوقود والإقامة والأيام الاحتياطية، دون افتراض وكالة في كل مدينة.",
    },
    keywords: ["Morocco road trip checklist", "car hire Morocco", "Essaouira"],
    channels: ["website", "facebook", "instagram"],
    targetSlug: "essaouira",
  },
  {
    id: "northern-morocco-route",
    pillar: "morocco",
    titles: {
      fr: "Vers le nord : Tanger et les routes du Rif",
      en: "Northbound: Tangier and the Rif roads",
      ar: "نحو الشمال: طنجة وطرق الريف",
    },
    summary: {
      fr: "Des étapes culturelles et des routes sinueuses à préparer sans inventer de point de location sur place.",
      en: "Cultural stops and winding roads to prepare without inventing an on-site rental point.",
      ar: "محطات ثقافية وطرق ملتوية تحتاج تحضيرًا دون اختلاق نقطة كراء في المكان.",
    },
    keywords: ["Tangier road trip", "Rif", "Chefchaouen"],
    channels: ["website", "reel", "story"],
    targetSlug: "tanger",
  },
  {
    id: "southern-morocco-route",
    pillar: "morocco",
    titles: {
      fr: "Vers le sud : Ouarzazate et les longs trajets",
      en: "Southbound: Ouarzazate and long journeys",
      ar: "نحو الجنوب: ورزازات والرحلات الطويلة",
    },
    summary: {
      fr: "Étapes, services et état des routes : préparer le sud sans présenter une voiture de tourisme comme un 4x4.",
      en: "Stages, services and road conditions: prepare the south without presenting a touring car as a 4x4.",
      ar: "المراحل والخدمات وحالة الطرق: حضّروا الجنوب دون تقديم سيارة سياحية كسيارة دفع رباعي.",
    },
    keywords: ["Ouarzazate road trip", "Tizi n'Tichka", "Merzouga"],
    channels: ["website", "facebook", "reel"],
    targetSlug: "ouarzazate",
  },
];

export const SURF_MEDIA_FORMATS = [
  { id: "website", label: "Website", width: 1600, height: 1000 },
  { id: "facebook", label: "Facebook", width: 1200, height: 630 },
  { id: "instagram", label: "Instagram", width: 1080, height: 1080 },
  { id: "story", label: "Stories", width: 1080, height: 1920 },
  { id: "reel", label: "Reels", width: 1080, height: 1920 },
] as const;

export const SURF_MEDIA_BRIEFS = [
  "car with surfboards on roof",
  "car at Taghazout beach",
  "car at Imsouane Bay",
  "car on a coastal road",
  "car with surfers",
  "car at sunset",
  "car during a surf road trip",
] as const;
