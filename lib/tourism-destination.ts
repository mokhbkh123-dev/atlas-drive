export type TourismIcon =
  | "landmark"
  | "mountain"
  | "road"
  | "sun"
  | "car"
  | "calendar"
  | "camera"
  | "navigation";

export type TourismImage = {
  src: string;
  alt: string;
};

export type TourismFeature = {
  icon: TourismIcon;
  title: string;
  text: string;
};

export type TourismPlace = {
  id: string;
  name: string;
  description: string;
  image: TourismImage;
  sourceUrl?: string;
};

export type TourismArticle = {
  title: string;
  href: string;
  image: TourismImage;
};

export type TourismAdvice = {
  icon: TourismIcon;
  title: string;
  text: string;
};

export type TourismVehicle = {
  id: string;
  name: string;
  categoryLabel: string;
  image?: TourismImage;
  benefits: string[];
};

export type TourismPhotoCredit = {
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

export type TourismDestinationViewData = {
  hero: {
    eyebrow: string;
    titleLead: string;
    titleHighlight: string;
    text: string;
    image: TourismImage;
  };
  features: TourismFeature[];
  intro: {
    title: string;
    paragraphs: string[];
    image: TourismImage;
    imageCaption: string;
  };
  sights: {
    title: string;
    items: TourismPlace[];
  };
  excursions: {
    title: string;
    description: string;
    items: TourismPlace[];
  };
  booking: {
    title: string;
    text: string;
    cta: string;
    secondaryCta: string;
    note: string;
    unavailableTitle: string;
    unavailableText: string;
  };
  articles: {
    title: string;
    items: TourismArticle[];
  };
  advice: {
    title: string;
    items: TourismAdvice[];
  };
  credits: {
    title: string;
    note: string;
    items: TourismPhotoCredit[];
  };
};
