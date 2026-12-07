import type { Locale } from "../config";

type AboutContent = {
  eyebrow: string;
  tagline: string;
  story: string[];
  statsFleet: string;
  statsCategories: string;
  statsDestinations: string;
};

const fr: AboutContent = {
  eyebrow: "À Propos",
  tagline:
    "Chez Nombre Cars, nous faisons de la qualité du service le fondement de notre activité, de la satisfaction de nos clients notre priorité et de leur confiance la mesure de notre réussite.",
  story: [
    "Nombre Cars est une société marocaine spécialisée dans la location de voitures, basée à Agadir. Elle poursuit une vision ambitieuse fondée sur l'excellence de ses services, le professionnalisme de son accueil et la réponse aux attentes de clients du monde entier.",
    "Nous associons une expertise locale aux standards professionnels pour proposer à nos clients une flotte variée et des services flexibles, transparents et attentifs aux moindres détails.",
    "Depuis Agadir et l'aéroport international Al Massira, nous accompagnons nos clients à la découverte des beautés du Maroc, des côtes atlantiques et des spots de surf aux villes historiques et aux routes de montagne.",
  ],
  statsFleet: "Véhicules disponibles",
  statsCategories: "Catégories de véhicules",
  statsDestinations: "Destinations couvertes",
};

/**
 * About page (`app/[lang]/about/page.tsx`).
 * Keys must stay in sync with the "fr" base dictionary.
 */
export const about: Record<Locale, AboutContent> = {
  fr,
  en: {
    eyebrow: "About Us",
    tagline:
      "At Nombre Cars, service quality is the foundation of our business, customer satisfaction is our priority, and their trust is the measure of our success.",
    story: [
      "Nombre Cars is a Moroccan company specializing in car rental, based in Agadir. It pursues an ambitious vision built on service excellence, professional service and meeting the expectations of customers from around the world.",
      "We combine local expertise with professional standards to offer our customers a diverse fleet and services that are flexible, transparent and attentive to every detail.",
      "From Agadir and Al Massira International Airport, we accompany our customers as they discover the beauty of Morocco, from Atlantic coastlines and surf spots to historic cities and scenic mountain roads.",
    ],
    statsFleet: "Vehicles available",
    statsCategories: "Vehicle categories",
    statsDestinations: "Destinations covered",
  },
  ar: {
    eyebrow: "من نحن",
    tagline:
      "في Nombre Cars، نجعل من جودة الخدمة أساساً لعملنا، ومن رضا عملائنا أولويتنا، ومن ثقتهم معياراً لنجاحنا.",
    story: [
      "Nombre Cars شركة مغربية متخصصة في تأجير السيارات، تتخذ من مدينة أكادير مقراً لها، وتعمل وفق رؤية طموحة ترتكز على التميز في جودة الخدمات، والاحترافية في التعامل، وتلبية تطلعات العملاء من مختلف أنحاء العالم.",
      "نجمع بين الخبرة المحلية والمعايير المهنية لنقدم لعملائنا أسطولاً متنوعاً من السيارات، وخدمات تتسم بالمرونة والشفافية والاهتمام بأدق التفاصيل.",
      "انطلاقاً من أكادير ومطار المسيرة الدولي، نرافق عملاءنا في اكتشاف جمال المغرب، من سواحل المحيط الأطلسي ووجهات ركوب الأمواج إلى المدن التاريخية والطرق الجبلية الساحرة.",
    ],
    statsFleet: "سيارات متوفرة",
    statsCategories: "فئات السيارات",
    statsDestinations: "وجهات مغطاة",
  },
};
