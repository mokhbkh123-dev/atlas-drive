import type { Locale } from "../config";

const fr = {
  title: "Nombre Cars - Location de voitures à Agadir",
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
    title: "Nombre Cars - Car Rental in Agadir",
    description:
      "Agadir-based car rental agency. Browse the published fleet and arrange collection directly with the agency.",
  },
  ar: {
    title: "Nombre Cars - تأجير السيارات في أكادير",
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
      title: "Location de voitures à Agadir | Flotte Nombre Cars",
      description:
        "Comparez les véhicules publiés par Nombre Cars à Agadir : catégories, places, caractéristiques et tarifs du catalogue pour préparer votre location.",
    },
    booking: {
      title: "Demande de réservation | Location de voitures à Agadir",
      description:
        "Préparez votre demande de location de voiture à Agadir avec Nombre Cars. Choisissez un véhicule et vos dates ; l'agence confirme le tarif et la disponibilité.",
    },
    about: {
      title: "À propos de Nombre Cars | Location de voitures à Agadir",
      description:
        "Découvrez Nombre Cars, agence de location de voitures à Agadir, et consultez les informations vérifiables de sa flotte publiée.",
    },
    contact: {
      title: "Contact Nombre Cars | Location de voitures à Agadir",
      description:
        "Contactez Nombre Cars pour organiser une location de voiture à Agadir : adresse, horaires, e-mail et WhatsApp.",
    },
    services: {
      title: "Services de location de voitures à Agadir | Nombre Cars",
      description:
        "Consultez les services de location de voitures proposés par Nombre Cars à Agadir et préparez votre demande avec l'agence.",
    },
    gallery: {
      title: "Galerie de la flotte Nombre Cars | Voitures à Agadir",
      description:
        "Parcourez les photos des véhicules réellement publiés par Nombre Cars et ouvrez la fiche du modèle qui vous intéresse.",
    },
    faq: {
      title: "Questions fréquentes | Location de voitures à Agadir",
      description:
        "Réponses pratiques sur la location de voitures à Agadir : réservation, documents, véhicules, prise en charge et retour.",
    },
    privacy: {
      title: "Politique de confidentialité | Nombre Cars",
      description:
        "Informations sur les données personnelles utilisées par Nombre Cars, leur finalité et les droits des visiteurs.",
    },
    terms: {
      title: "Conditions de location | Nombre Cars",
      description:
        "Consultez les conditions de location de véhicules de Nombre Cars à Agadir avant de préparer votre demande.",
    },
  },
  en: {
    cars: {
      title: "Car rental in Agadir | Nombre Cars fleet",
      description:
        "Compare cars published by Nombre Cars in Agadir: categories, seats, features and catalogue prices to plan your rental.",
    },
    booking: {
      title: "Booking request | Car rental in Agadir",
      description:
        "Prepare your car-rental request in Agadir with Nombre Cars. Choose a vehicle and dates; the agency confirms price and availability.",
    },
    about: {
      title: "About Nombre Cars | Car rental in Agadir",
      description:
        "Meet Nombre Cars, an Agadir car-rental agency, and review verifiable information about its published fleet.",
    },
    contact: {
      title: "Contact Nombre Cars | Car rental in Agadir",
      description:
        "Contact Nombre Cars to arrange car rental in Agadir: address, opening hours, email and WhatsApp.",
    },
    services: {
      title: "Car rental services in Agadir | Nombre Cars",
      description:
        "Review Nombre Cars' car-rental services in Agadir and prepare your request directly with the agency.",
    },
    gallery: {
      title: "Nombre Cars fleet gallery | Cars in Agadir",
      description:
        "Browse photos of vehicles actually published by Nombre Cars and open the page for the model you need.",
    },
    faq: {
      title: "Car rental FAQs in Agadir | Nombre Cars",
      description:
        "Practical answers about car rental in Agadir: booking, documents, vehicles, collection and return.",
    },
    privacy: {
      title: "Privacy policy | Nombre Cars",
      description:
        "How Nombre Cars uses personal data, why it is processed and the choices available to website visitors.",
    },
    terms: {
      title: "Car rental terms | Nombre Cars",
      description:
        "Review Nombre Cars' vehicle-rental terms in Agadir before preparing your booking request.",
    },
  },
  ar: {
    cars: {
      title: "كراء سيارات في أكادير | أسطول Nombre Cars",
      description:
        "قارنوا السيارات المنشورة من Nombre Cars في أكادير: الفئات والمقاعد والمواصفات وأسعار الكتالوج لتحضير الكراء.",
    },
    booking: {
      title: "طلب كراء سيارة في أكادير | Nombre Cars",
      description:
        "حضّروا طلب كراء السيارة في أكادير مع Nombre Cars. اختاروا السيارة والتواريخ؛ تؤكد الوكالة السعر والتوفر.",
    },
    about: {
      title: "عن Nombre Cars | كراء سيارات في أكادير",
      description:
        "تعرّفوا على Nombre Cars، وكالة كراء سيارات في أكادير، وراجعوا المعلومات القابلة للتحقق من أسطولها المنشور.",
    },
    contact: {
      title: "اتصلوا بـ Nombre Cars | كراء سيارات في أكادير",
      description:
        "اتصلوا بـ Nombre Cars لتنظيم كراء سيارة في أكادير: العنوان والأوقات والبريد الإلكتروني وواتساب.",
    },
    services: {
      title: "خدمات كراء السيارات في أكادير | Nombre Cars",
      description:
        "راجعوا خدمات كراء السيارات من Nombre Cars في أكادير وحضّروا طلبكم مباشرة مع الوكالة.",
    },
    gallery: {
      title: "معرض أسطول Nombre Cars | سيارات في أكادير",
      description:
        "تصفحوا صور السيارات المنشورة فعلًا من Nombre Cars وافتحوا صفحة الموديل الذي يناسبكم.",
    },
    faq: {
      title: "أسئلة كراء السيارات في أكادير | Nombre Cars",
      description:
        "إجابات عملية عن كراء السيارات في أكادير: الحجز والوثائق والسيارات والاستلام والإعادة.",
    },
    privacy: {
      title: "سياسة الخصوصية | Nombre Cars",
      description:
        "معلومات حول البيانات الشخصية المستخدمة من Nombre Cars وأغراض معالجتها وخيارات زوار الموقع.",
    },
    terms: {
      title: "شروط كراء السيارات | Nombre Cars",
      description:
        "راجعوا شروط كراء المركبات من Nombre Cars في أكادير قبل تحضير طلبكم.",
    },
  },
};
