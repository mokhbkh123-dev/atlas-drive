import type { Locale } from "../config";

const fr = {
  error: "Une erreur est survenue",
  switchLanguage: "Changer de langue",
  changeCurrency: "Changer de devise",
  sortByName: "Nom (A - Z)",
  themeToDark: "Passer en mode nuit",
  themeToLight: "Passer en mode jour",
  notFound: {
    title: "Page introuvable",
    message:
      "Ce lien est peut-être ancien ou mal recopié. Voici les pages disponibles.",
    adminMessage: "Cette page n'existe pas dans l'administration.",
  },
};

/**
 * Strings shared across the whole app.
 * Keys must stay in sync with the `fr` base dictionary.
 */
export const common: Record<Locale, typeof fr> = {
  fr,
  en: {
    error: "Something went wrong",
    switchLanguage: "Change language",
    changeCurrency: "Change currency",
    sortByName: "Name (A - Z)",
    themeToDark: "Switch to night mode",
    themeToLight: "Switch to day mode",
    notFound: {
      title: "Page not found",
      message: "This link may be old or mistyped. Here is what you can open.",
      adminMessage: "This page does not exist in the administration.",
    },
  },
  ar: {
    error: "حدث خطأ ما",
    switchLanguage: "تغيير اللغة",
    changeCurrency: "تغيير العملة",
    sortByName: "الاسم (أ - ي)",
    themeToDark: "التبديل إلى الوضع الليلي",
    themeToLight: "التبديل إلى الوضع النهاري",
    notFound: {
      title: "الصفحة غير موجودة",
      message: "قد يكون هذا الرابط قديماً أو مكتوباً بشكل خاطئ. هذه هي الصفحات المتاحة.",
      adminMessage: "هذه الصفحة غير موجودة في فضاء الإدارة.",
    },
  },
};
