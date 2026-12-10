import type { Locale } from "../config";

const fr = {
  heroBadge: "Number Cars • Agadir",
  heroTitleLine1: "Explorez le Maroc",
  heroTitleLine1Desktop: "Louez votre voiture",
  heroTitleLine2: "en toute liberté",
  heroText:
    "Véhicules récents, tarifs transparents et service professionnel partout au Maroc.",
  heroCtaPrimary: "Réserver maintenant",
  heroCtaSecondary: "Voir la flotte",

  // --- Catégories de véhicules (components/CarCategories.tsx) ---
  categoriesEyebrow: "Nos catégories",
  categoriesTitle: "Choisissez le véhicule qui vous ressemble",
  categoriesSubtitle:
    "Des berlines aux supercars, explorez chaque univers de notre flotte et trouvez le véhicule qui vous correspond.",
  categoriesCta: "Voir les voitures",
  categories: {
    economy: { name: "Économiques", desc: "Le meilleur rapport qualité-prix." },
    city: { name: "Citadines", desc: "Agiles et faciles à garer en ville." },
    compact: { name: "Compactes", desc: "Le juste équilibre entre espace et maniabilité." },
    sedan: { name: "Berlines", desc: "Confort et élégance au quotidien." },
    suv: { name: "SUV & 4x4", desc: "Espace et robustesse pour tous les terrains." },
    family: { name: "Familiales", desc: "De la place pour toute la famille et ses bagages." },
    utility: { name: "Utilitaires", desc: "Volume et praticité au quotidien." },
    premium: { name: "Premium", desc: "Une expérience de conduite haut de gamme." },
  },

  fleetEyebrow: "Notre Flotte",
  fleetTitle: "Découvrez nos véhicules",
  fleetText: "Explorez notre large gamme de véhicules et trouvez la voiture parfaite pour votre trajet.",
  fleetSeeAll: "Voir tous",
  pricePerDay: "{price}/jour",

  destinationsEyebrow: "Explorez les plus belles destinations du Maroc",
  destinationsTitle: "Découvrez le Maroc avec Number Cars",
  destinationsText:
    "Basés à Agadir, nous desservons l'aéroport Agadir-Al Massira et vous accompagnons à travers le Maroc.",
  destinationsCta: "Voir les destinations",

  advantagesEyebrow: "Avantages",
  advantagesTitle: "Pourquoi choisir Number Cars",
  advantagesText: "Une expérience de location premium à chaque étape",
  advantages: [
    { title: "Véhicules vérifiés", desc: "Entretien rigoureux et contrôle qualité" },
    { title: "Tarifs transparents", desc: "Sans frais cachés, prix clairs" },
    { title: "Service à domicile", desc: "Livraison et récupération à l'adresse de votre choix" },
    { title: "Réponse rapide", desc: "Confirmation sous 24h" },
  ],

  stepsEyebrow: "Réservation simple",
  stepsTitle: "Trois étapes, puis prenez la route",
  stepsText:
    "Choisissez votre véhicule et envoyez votre demande. L'agence confirme la disponibilité et le tarif avant le départ.",
  stepsCta: "Faire une demande",
  steps: [
    {
      title: "Choisissez",
      desc: "Sélectionnez un véhicule, vos dates et vos lieux de prise en charge et de retour.",
    },
    {
      title: "Envoyez",
      desc: "Complétez vos coordonnées et envoyez votre demande en quelques minutes.",
    },
    {
      title: "Confirmez",
      desc: "L'agence vérifie la disponibilité et vous confirme le tarif et les conditions.",
    },
  ],

  faqEyebrow: "Avant de partir",
  faqTitle: "Les réponses essentielles",
  faqText: "Retrouvez les informations utiles pour préparer votre location.",
  faqCta: "Voir toutes les questions",

  ctaTitle: "Prêt à prendre le volant ?",
  ctaText: "Réservez votre véhicule premium dès aujourd'hui",
  ctaPrimary: "Voir la flotte",
  ctaSecondary: "Nous contacter",
};

/**
 * Home page (`app/[lang]/page.tsx`).
 * Keys must stay in sync with the "fr" base dictionary.
 */
export const home: Record<Locale, typeof fr> = {
  fr,
  en: {
    heroBadge: "Number Cars • Agadir",
    heroTitleLine1: "Explore Morocco",
    heroTitleLine1Desktop: "Rent your car",
    heroTitleLine2: "in complete freedom",
    heroText:
      "Recent vehicles, transparent prices and professional service all over Morocco.",
    heroCtaPrimary: "Book now",
    heroCtaSecondary: "View the fleet",

    categoriesEyebrow: "Our categories",
    categoriesTitle: "Choose the vehicle that suits you",
    categoriesSubtitle:
      "From sedans to supercars, explore every side of our fleet and find the vehicle that suits you.",
    categoriesCta: "Explore cars",
    categories: {
      economy: { name: "Economy", desc: "The best value for money." },
      city: { name: "City cars", desc: "Agile and easy to park in town." },
      compact: { name: "Compact", desc: "The right balance of space and maneuverability." },
      sedan: { name: "Sedans", desc: "Comfort and elegance, every day." },
      suv: { name: "SUV & 4x4", desc: "Space and capability for every terrain." },
      family: { name: "Family", desc: "Room for the whole family and their luggage." },
      utility: { name: "Vans & utility", desc: "Space and practicality, every day." },
      premium: { name: "Premium", desc: "A high-end driving experience." },
    },

    fleetEyebrow: "Our Fleet",
    fleetTitle: "Discover our vehicles",
    fleetText:
      "Explore our wide range of vehicles and find the perfect car for your journey.",
    fleetSeeAll: "See all",
    pricePerDay: "{price}/day",

    destinationsEyebrow: "Explore Morocco's Most Beautiful Destinations",
    destinationsTitle: "Discover Morocco with Number Cars",
    destinationsText:
      "Our service is based in Agadir, serving Agadir-Al Massira Airport as well as Marrakech, Fès, Tanger and the desert.",
    destinationsCta: "Discover our destinations",

    advantagesEyebrow: "Advantages",
    advantagesTitle: "Why choose Number Cars",
    advantagesText: "A premium rental experience at every step",
    advantages: [
      { title: "Verified vehicles", desc: "Rigorous maintenance and quality control" },
      { title: "Transparent pricing", desc: "No hidden fees, clear prices" },
      { title: "Door-to-door service", desc: "Delivery and pick-up at the address of your choice" },
      { title: "Quick response", desc: "Confirmation within 24h" },
    ],

    stepsEyebrow: "Simple booking",
    stepsTitle: "Three steps, then hit the road",
    stepsText:
      "Choose your vehicle and send your request. The agency confirms availability and pricing before you leave.",
    stepsCta: "Send a request",
    steps: [
      {
        title: "Choose",
        desc: "Select a vehicle, your dates, and your pick-up and return locations.",
      },
      {
        title: "Send",
        desc: "Add your contact details and send your request in a few minutes.",
      },
      {
        title: "Confirm",
        desc: "The agency checks availability and confirms the price and conditions with you.",
      },
    ],

    faqEyebrow: "Before you leave",
    faqTitle: "The essential answers",
    faqText: "Find the useful information you need to prepare your rental.",
    faqCta: "View all questions",

    ctaTitle: "Ready to take the wheel?",
    ctaText: "Book your premium vehicle starting today",
    ctaPrimary: "View the fleet",
    ctaSecondary: "Contact us",
  },
  ar: {
    heroBadge: "Number Cars • أكادير",
    heroTitleLine1: "اكتشفوا المغرب",
    heroTitleLine1Desktop: "استأجروا سيارتكم",
    heroTitleLine2: "بكل حرية",
    heroText:
      "سيارات حديثة، أسعار شفافة وخدمة احترافية في جميع أنحاء المغرب.",
    heroCtaPrimary: "احجز الآن",
    heroCtaSecondary: "عرض الأسطول",

    categoriesEyebrow: "فئاتنا",
    categoriesTitle: "اختاروا السيارة التي تشبهكم",
    categoriesSubtitle:
      "من سيارات السيدان إلى السيارات الخارقة، استكشف كل جوانب أسطولنا واعثر على السيارة التي تناسبك.",
    categoriesCta: "استكشف السيارات",
    categories: {
      economy: { name: "سيارات اقتصادية", desc: "أفضل قيمة مقابل السعر." },
      city: { name: "سيارات حضرية", desc: "خفيفة وسهلة الركن في المدينة." },
      compact: { name: "سيارات مدمجة", desc: "توازن مثالي بين المساحة والسهولة في القيادة." },
      sedan: { name: "سيدان", desc: "راحة وأناقة كل يوم." },
      suv: { name: "SUV و 4x4", desc: "مساحة وقوة لكل التضاريس." },
      family: { name: "سيارات عائلية", desc: "مساحة للعائلة بأكملها وحقائبها." },
      utility: { name: "سيارات نفعية", desc: "مساحة وعملية لكل الاحتياجات." },
      premium: { name: "سيارات فاخرة", desc: "تجربة قودة راقية." },
    },

    fleetEyebrow: "أسطولنا",
    fleetTitle: "اكتشفوا سياراتنا",
    fleetText: "استكشفوا تشكيلتنا الواسعة من السيارات واعثروا على السيارة المثالية لرحلتكم.",
    fleetSeeAll: "عرض الكل",
    pricePerDay: "{price}/اليوم",

    destinationsEyebrow: "اكتشفوا أجمل وجهات المغرب",
    destinationsTitle: "اكتشفوا المغرب مع Number Cars",
    destinationsText:
      "خدمتنا مقرها أكادير، ونحن نخدم مطار أكادير المسيرة إضافة إلى مراكش وفاس وطنجة والصحراء.",
    destinationsCta: "اكتشف الوجهات",

    advantagesEyebrow: "المزايا",
    advantagesTitle: "لماذا تختار Number Cars",
    advantagesText: "تجربة إيجار فاخرة في كل مرحلة",
    advantages: [
      { title: "سيارات موثقة", desc: "صيانة دقيقة وفحص جودة" },
      { title: "أسعار شفافة", desc: "بدون رسوم خفية، أسعار واضحة" },
      { title: "خدمة التوصيل المنزلي", desc: "التوصيل والاستلام في العنوان الذي تختاره" },
      { title: "استجابة سريعة", desc: "تأكيد خلال 24 ساعة" },
    ],

    stepsEyebrow: "حجز بكل بساطة",
    stepsTitle: "ثلاث خطوات، ثم انطلقوا",
    stepsText:
      "اختاروا سيارتكم وأرسلوا طلبكم. تؤكد الوكالة التوفر والسعر قبل الانطلاق.",
    stepsCta: "إرسال طلب",
    steps: [
      {
        title: "اختاروا",
        desc: "حددوا السيارة والتواريخ وأماكن الاستلام والإرجاع.",
      },
      {
        title: "أرسلوا",
        desc: "أدخلوا معلومات التواصل وأرسلوا الطلب في دقائق.",
      },
      {
        title: "أكدوا",
        desc: "تتحقق الوكالة من التوفر وتؤكد السعر والشروط معكم.",
      },
    ],

    faqEyebrow: "قبل الانطلاق",
    faqTitle: "الإجابات الأساسية",
    faqText: "اطلعوا على المعلومات المفيدة للتحضير لكراء السيارة.",
    faqCta: "عرض جميع الأسئلة",

    ctaTitle: "هل أنت مستعد لقيادة السيارة؟",
    ctaText: "احجز سيارتك الفاخرة بدءًا من اليوم",
    ctaPrimary: "عرض الأسطول",
    ctaSecondary: "تواصل معنا",
  },
};
