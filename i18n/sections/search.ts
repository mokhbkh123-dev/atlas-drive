import type { Locale } from "../config";

const fr = {
  title: "Recherche",
  pickupLocation: "Lieu de départ",
  dropoffLocation: "Lieu de retour",
  pickupDate: "Date de départ",
  returnDate: "Date de retour",
  pickupTime: "Heure de prise en charge",
  returnTime: "Heure de retour",
  swapDates: "Inverser les dates",
  carType: "Type de véhicule",
  anyCity: "Toutes les villes",
  anyCar: "Tous les véhicules",
  selectLocation: "Choisir un lieu",
  airportsGroup: "Aéroports",
  citiesGroup: "Villes & agences",
  airports: {
    agadir: "Aéroport Agadir Al Massira",
    marrakech: "Aéroport Marrakech Ménara",
  },
  submit: "Rechercher",
  resultsFor: "Résultats pour",
  noResults:
    "Aucun véhicule ne correspond à cette recherche. Ajustez les filtres ou contactez-nous, nous trouvons souvent une alternative.",
  clearAll: "Effacer la recherche",
};

/**
 * Rental search bar (home page, destinations band and the `Book Your Ride`
 * strip on the vehicle detail page).
 * Keys must stay in sync with the "fr" base dictionary.
 */
export const search: Record<Locale, typeof fr> = {
  fr,
  en: {
    title: "Search",
    pickupLocation: "Pick-up location",
    dropoffLocation: "Drop-off location",
    pickupDate: "Pick-up date",
    returnDate: "Drop-off date",
    pickupTime: "Pick-up time",
    returnTime: "Drop-off time",
    swapDates: "Swap dates",
    carType: "Car type",
    anyCity: "All cities",
    anyCar: "All cars",
    selectLocation: "Choose a place",
    airportsGroup: "Airports",
    citiesGroup: "Cities & agencies",
    airports: {
      agadir: "Agadir Al Massira Airport",
      marrakech: "Marrakech Menara Airport",
    },
    submit: "Search",
    resultsFor: "Results for",
    noResults:
      "No vehicle matches this search. Adjust the filters or contact us, we often find an alternative.",
    clearAll: "Clear search",
  },
  ar: {
    title: "البحث",
    pickupLocation: "مكان الاستلام",
    dropoffLocation: "مكان الإرجاع",
    pickupDate: "تاريخ الاستلام",
    returnDate: "تاريخ الإرجاع",
    pickupTime: "وقت الاستلام",
    returnTime: "وقت الإرجاع",
    swapDates: "تبديل التاريخين",
    carType: "نوع السيارة",
    anyCity: "كل المدن",
    anyCar: "كل السيارات",
    selectLocation: "اختر مكانًا",
    airportsGroup: "المطارات",
    citiesGroup: "المدن والوكالات",
    airports: {
      agadir: "مطار أكادير المسيرة",
      marrakech: "مطار مراكش المنارة",
    },
    submit: "بحث",
    resultsFor: "نتائج",
    noResults:
      "لا توجد سيارة مطابقة لهذا البحث. عدّل عوامل التصفية أو تواصل معنا، وغالبًا ما نجد بديلًا مناسبًا.",
    clearAll: "مسح البحث",
  },
};
