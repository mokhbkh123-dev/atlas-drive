import type { Locale } from "../config";

const fr = {
  eyebrow: "Contact",
  title: "PRENEZ",
  titleHighlight: "CONTACT",
  subtitle: "Nous sommes à votre écoute pour toute demande",
  addressLabel: "Adresse",
  addressValue: "Agadir, Maroc",
  emailLabel: "Email",
  emailValue: "",
  emailFallback: "Via le formulaire",
  hoursLabel: "Horaires",
  hoursValue: "Lundi - Dimanche : 9h00 - 21h00",
  form: {
    message: "Message",
    phone: "Téléphone (optionnel)",
    note: "Votre message est transmis à l'agence et apparaît dans son espace d'administration.",
    directEmail: "Vous pouvez aussi écrire directement à",
    sending: "Envoi…",
    success: "Message envoyé. L'agence vous répondra rapidement.",
    error: "Impossible d'envoyer le message. Veuillez réessayer.",
  },
};

/**
 * Contact page (`app/[lang]/contact/page.tsx`).
 * Keys must stay in sync with the "fr" base dictionary.
 */
export const contact: Record<Locale, typeof fr> = {
  fr,
  en: {
    eyebrow: "Contact",
    title: "GET IN",
    titleHighlight: "TOUCH",
    subtitle: "We are here to help with any enquiry",
    addressLabel: "Address",
    addressValue: "Agadir, Morocco",
    emailLabel: "Email",
    emailValue: "",
    emailFallback: "Via the form",
    hoursLabel: "Opening hours",
    hoursValue: "Monday - Sunday: 9:00 AM - 9:00 PM",
    form: {
      message: "Message",
      phone: "Phone (optional)",
      note: "Your message is sent to the agency and appears in its admin dashboard.",
      directEmail: "You can also write directly to",
      sending: "Sending…",
      success: "Message sent. The agency will reply shortly.",
      error: "Could not send the message. Please try again.",
    },
  },
  ar: {
    eyebrow: "اتصل بنا",
    title: "تواصل",
    titleHighlight: "معنا",
    subtitle: "نحن في خدمتكم لأي استفسار",
    addressLabel: "العنوان",
    addressValue: "أكادير، المغرب",
    emailLabel: "البريد الإلكتروني",
    emailValue: "",
    emailFallback: "عبر النموذج",
    hoursLabel: "ساعات العمل",
    hoursValue: "الاثنين - الأحد: 9:00 - 21:00",
    form: {
      message: "الرسالة",
      phone: "الهاتف (اختياري)",
      note: "تُرسل رسالتكم إلى الوكالة وتظهر في لوحة التحكم الخاصة بها.",
      directEmail: "يمكنكم أيضًا الكتابة مباشرة إلى",
      sending: "جارٍ الإرسال…",
      success: "تم إرسال الرسالة. ستجيبكم الوكالة في أقرب وقت.",
      error: "تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى.",
    },
  },
};
