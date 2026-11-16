import type { Locale } from "../config";

const fr = {
  title: "GESTCAR - Location de voitures au Maroc",
  description: "Plateforme professionnelle de location de voitures au Maroc",
};

/**
 * Site-wide <head> metadata (title / description).
 * Keys must stay in sync with the `fr` base dictionary.
 */
export const meta: Record<Locale, typeof fr> = {
  fr,
  en: {
    title: "GESTCAR - Car Rental in Morocco",
    description: "Professional car rental platform in Morocco",
  },
  ar: {
    title: "GESTCAR - تأجير السيارات في المغرب",
    description: "منصة احترافية لتأجير السيارات في المغرب",
  },
};
