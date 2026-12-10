import type { Locale } from "../config";

const fr = {
  title: "Number Cars - Location de voitures à Agadir",
  description:
    "Agence de location de voitures à Agadir. Consultez la flotte publiée et organisez votre prise en charge avec l'agence.",
};

/**
 * Site-wide <head> metadata (title / description).
 * Keys must stay in sync with the `fr` base dictionary.
 */
export const meta: Record<Locale, typeof fr> = {
  fr,
  en: {
    title: "Number Cars - Car Rental in Agadir",
    description:
      "Agadir-based car rental agency. Browse the published fleet and arrange collection directly with the agency.",
  },
  ar: {
    title: "Number Cars - تأجير السيارات في أكادير",
    description:
      "وكالة كراء سيارات في أكادير. تصفحوا الأسطول المنشور ونظّموا الاستلام مباشرة مع الوكالة.",
  },
};

export type PageMetaKey =
  | "cars"
  | "booking"
  | "about"
  | "contact"
  | "services"
  | "gallery"
  | "faq"
  | "privacy"
  | "terms";

type PageMeta = { title: string; description: string };

export const pageMeta: Record<Locale, Record<PageMetaKey, PageMeta>> = {
  fr: {
    cars: {
      title: "Location de voitures à Agadir | Flotte Number Cars",
      description:
        "Comparez les véhicules publiés par Number Cars à Agadir : catégories, places, caractéristiques et tarifs du catalogue pour préparer votre location.",
    },
    booking: {
      title: "Demande de réservation | Location de voitures à Agadir",
      description:
        "Préparez votre demande de location de voiture à Agadir avec Number Cars. Choisissez un véhicule et vos dates ; l'agence confirme le tarif et la disponibilité.",
    },
    about: {
      title: "À propos de Number Cars | Location de voitures à Agadir",
      description:
        "Découvrez Number Cars, agence de location de voitures à Agadir, et consultez les informations vérifiables de sa flotte publiée.",
    },
    contact: {
      title: "Contact Number Cars | Location de voitures à Agadir",
      description:
        "Contactez Number Cars pour organiser une location de voiture à Agadir : adresse, horaires, e-mail et WhatsApp.",
    },
    services: {
      title: "Services de location de voitures à Agadir | Number Cars",
      description:
        "Consultez les services de location de voitures proposés par Number Cars à Agadir et préparez votre demande avec l'agence.",
    },
    gallery: {
      title: "Galerie de la flotte Number Cars | Voitures à Agadir",
      description:
        "Parcourez les photos des véhicules réellement publiés par Number Cars et ouvrez la fiche du modèle qui vous intéresse.",
    },
    faq: {
      title: "Questions fréquentes | Location de voitures à Agadir",
      description:
        "Réponses pratiques sur la location de voitures à Agadir : réservation, documents, véhicules, prise en charge et retour.",
    },
    privacy: {
      title: "Politique de confidentialité | Number Cars",
      description:
        "Informations sur les données personnelles utilisées par Number Cars, leur finalité et les droits des visiteurs.",
    },
    terms: {
      title: "Conditions de location | Number Cars",
      description:
        "Consultez les conditions de location de véhicules de Number Cars à Agadir avant de préparer votre demande.",
    },
  },
  en: {
    cars: {
      title: "Car rental in Agadir | Number Cars fleet",
      description:
        "Compare cars published by Number Cars in Agadir: categories, seats, features and catalogue prices to plan your rental.",
    },
    booking: {
      title: "Booking request | Car rental in Agadir",
      description:
        "Prepare your car-rental request in Agadir with Number Cars. Choose a vehicle and dates; the agency confirms price and availability.",
    },
    about: {
      title: "About Number Cars | Car rental in Agadir",
      description:
        "Meet Number Cars, an Agadir car-rental agency, and review verifiable information about its published fleet.",
    },
    contact: {
      title: "Contact Number Cars | Car rental in Agadir",
      description:
        "Contact Number Cars to arrange car rental in Agadir: address, opening hours, email and WhatsApp.",
    },
    services: {
      title: "Car rental services in Agadir | Number Cars",
      description:
        "Review Number Cars' car-rental services in Agadir and prepare your request directly with the agency.",
    },
    gallery: {
      title: "Number Cars fleet gallery | Cars in Agadir",
      description:
        "Browse photos of vehicles actually published by Number Cars and open the page for the model you need.",
    },
    faq: {
      title: "Car rental FAQs in Agadir | Number Cars",
      description:
        "Practical answers about car rental in Agadir: booking, documents, vehicles, collection and return.",
    },
    privacy: {
      title: "Privacy policy | Number Cars",
      description:
        "How Number Cars uses personal data, why it is processed and the choices available to website visitors.",
    },
    terms: {
      title: "Car rental terms | Number Cars",
      description:
        "Review Number Cars' vehicle-rental terms in Agadir before preparing your booking request.",
    },
  },
  ar: {
    cars: {
      title: "كراء سيارات في أكادير | أسطول Number Cars",
      description:
        "قارنوا السيارات المنشورة من Number Cars في أكادير: الفئات والمقاعد والمواصفات وأسعار الكتالوج لتحضير الكراء.",
    },
    booking: {
      title: "طلب كراء سيارة في أكادير | Number Cars",
      description:
        "حضّروا طلب كراء السيارة في أكادير مع Number Cars. اختاروا السيارة والتواريخ؛ تؤكد الوكالة السعر والتوفر.",
    },
    about: {
      title: "عن Number Cars | كراء سيارات في أكادير",
      description:
        "تعرّفوا على Number Cars، وكالة كراء سيارات في أكادير، وراجعوا المعلومات القابلة للتحقق من أسطولها المنشور.",
    },
    contact: {
      title: "اتصلوا بـ Number Cars | كراء سيارات في أكادير",
      description:
        "اتصلوا بـ Number Cars لتنظيم كراء سيارة في أكادير: العنوان والأوقات والبريد الإلكتروني وواتساب.",
    },
    services: {
      title: "خدمات كراء السيارات في أكادير | Number Cars",
      description:
        "راجعوا خدمات كراء السيارات من Number Cars في أكادير وحضّروا طلبكم مباشرة مع الوكالة.",
    },
    gallery: {
      title: "معرض أسطول Number Cars | سيارات في أكادير",
      description:
        "تصفحوا صور السيارات المنشورة فعلًا من Number Cars وافتحوا صفحة الموديل الذي يناسبكم.",
    },
    faq: {
      title: "أسئلة كراء السيارات في أكادير | Number Cars",
      description:
        "إجابات عملية عن كراء السيارات في أكادير: الحجز والوثائق والسيارات والاستلام والإعادة.",
    },
    privacy: {
      title: "سياسة الخصوصية | Number Cars",
      description:
        "معلومات حول البيانات الشخصية المستخدمة من Number Cars وأغراض معالجتها وخيارات زوار الموقع.",
    },
    terms: {
      title: "شروط كراء السيارات | Number Cars",
      description:
        "راجعوا شروط كراء المركبات من Number Cars في أكادير قبل تحضير طلبكم.",
    },
  },
};
