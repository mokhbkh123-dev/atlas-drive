import type { Locale } from "../config";

/**
 * User-facing messages for errors returned by the API.
 * API routes return a machine-readable `code` alongside the
 * French `error` message; clients look the code up here so the
 * message is shown in the visitor's language.
 */
const fr = {
  REQUIRED_FIELDS: "Tous les champs obligatoires doivent être remplis",
  INVALID_DATES:
    "La date de retour doit être postérieure à la date de prise en charge",
  CAR_UNAVAILABLE: "Véhicule non disponible",
  CAR_NOT_AVAILABLE_DATES:
    "Ce véhicule n'est pas disponible pour ces dates",
  MISSING_FIELDS: "Champs obligatoires manquants",
  INVALID_PHONE: "Numéro de téléphone invalide",
  INVALID_EMAIL: "Adresse email invalide",
  CUSTOMER_EXISTS: "Un client avec ce numéro de téléphone existe déjà ({name})",
  INVALID_STATUS: "Statut invalide",
  INVALID_SOURCE: "Source invalide",
  BOOKING_NOT_FOUND: "Réservation introuvable",
  BOOKING_CONFLICT:
    "Conflit de réservation - ce véhicule est déjà réservé sur cette période",
  MIN_RENTAL_DAYS: "La durée minimale de location est de {days} jours",
  CAR_NOT_FOUND: "Véhicule introuvable",
  VEHICLE_UNAVAILABLE: "Véhicule indisponible (réservé, en maintenance ou bloqué)",
  MAINTENANCE_CONFLICT: "Ce véhicule est en maintenance sur cette période",
  CAR_IN_MAINTENANCE: "Ce véhicule est en maintenance pour ces dates",
  RATE_LIMITED: "Trop de tentatives. Veuillez réessayer dans quelques minutes.",
  INVALID_CREDENTIALS: "Identifiants invalides",
  PASSWORD_TOO_SHORT: "Le nouveau mot de passe doit contenir au moins 8 caractères",
  PASSWORDS_DO_NOT_MATCH: "Les mots de passe ne correspondent pas",
  FIELD_TOO_LONG: "Un champ dépasse la longueur autorisée",
  INVALID_SETTING_VALUE: "Valeur de paramètre invalide",
  INVALID_SOCIAL_URL: "Saisissez un lien complet commençant par https:// ou http://, sans espaces ni identifiants de connexion.",
  INVALID_AMOUNT: "Montant invalide",
  INVALID_PAYMENT_METHOD: "Mode de paiement invalide",
  FUTURE_PAYMENT_DATE: "La date de paiement ne peut pas être future",
  AMOUNT_EXCEEDS_REMAINING: "Le paiement dépasse le reste à encaisser",
  PAYMENT_NOT_ALLOWED: "Aucun paiement sur une réservation annulée",
  INVOICE_NOT_FOUND: "Facture introuvable",
  INVOICE_NOT_ALLOWED: "Aucune facture sur une réservation annulée",
  INVOICE_AMOUNT_MISMATCH:
    "Le détail facturé ne correspond plus au total de la réservation",
  INVALID_INVOICE_STATUS: "Statut de facture invalide",
  INVALID_TAX_RATE: "Taux de TVA invalide (0 à 100)",
  HAS_FINANCIAL_DOCUMENTS:
    "Cette réservation possède des documents financiers liés (facture, contrat ou paiements). L'archivage sécurisé est requis au lieu de la suppression.",
  SERVER_ERROR: "Erreur serveur",
  GENERIC_ERROR: "Erreur",
};

/**
 * Keys must stay in sync with the `fr` base dictionary and with the
 * `code` values returned by the API routes.
 */
export const apiErrors: Record<Locale, typeof fr> = {
  fr,
  en: {
    REQUIRED_FIELDS: "All required fields must be filled in",
    INVALID_DATES: "The return date must be after the pickup date",
    CAR_UNAVAILABLE: "Vehicle unavailable",
    CAR_NOT_AVAILABLE_DATES: "This vehicle is not available for these dates",
    MISSING_FIELDS: "Required fields are missing",
    INVALID_PHONE: "Invalid phone number",
    INVALID_EMAIL: "Invalid email address",
    CUSTOMER_EXISTS: "A customer with this phone number already exists ({name})",
    INVALID_STATUS: "Invalid status",
    INVALID_SOURCE: "Invalid source",
    BOOKING_NOT_FOUND: "Booking not found",
    BOOKING_CONFLICT:
      "Booking conflict - this vehicle is already booked for this period",
    MIN_RENTAL_DAYS: "The minimum rental duration is {days} days",
    CAR_NOT_FOUND: "Vehicle not found",
    VEHICLE_UNAVAILABLE: "Vehicle unavailable (reserved, under maintenance or blocked)",
    MAINTENANCE_CONFLICT: "This vehicle is under maintenance for this period",
    CAR_IN_MAINTENANCE: "This vehicle is under maintenance for these dates",
    RATE_LIMITED: "Too many attempts. Please try again in a few minutes.",
    INVALID_CREDENTIALS: "Invalid credentials",
    PASSWORD_TOO_SHORT: "The new password must be at least 8 characters long",
    PASSWORDS_DO_NOT_MATCH: "The passwords do not match",
    FIELD_TOO_LONG: "A field exceeds the allowed length",
    INVALID_SETTING_VALUE: "Invalid setting value",
    INVALID_SOCIAL_URL: "Enter a full link starting with https:// or http://, without spaces or login credentials.",
    INVALID_AMOUNT: "Invalid amount",
    INVALID_PAYMENT_METHOD: "Invalid payment method",
    FUTURE_PAYMENT_DATE: "The payment date cannot be in the future",
    AMOUNT_EXCEEDS_REMAINING: "The payment exceeds the remaining balance",
    PAYMENT_NOT_ALLOWED: "No payment on a cancelled booking",
    INVOICE_NOT_FOUND: "Invoice not found",
    INVOICE_NOT_ALLOWED: "No invoice on a cancelled booking",
    INVOICE_AMOUNT_MISMATCH:
      "The invoice lines no longer match the booking total",
    INVALID_INVOICE_STATUS: "Invalid invoice status",
    INVALID_TAX_RATE: "Invalid VAT rate (0 to 100)",
    HAS_FINANCIAL_DOCUMENTS:
      "This reservation has linked financial documents (invoice, contract, or payments). Secure archiving is required instead of deletion.",
    SERVER_ERROR: "Server error",
    GENERIC_ERROR: "Error",
  },
  ar: {
    REQUIRED_FIELDS: "يجب ملء جميع الحقول المطلوبة",
    INVALID_DATES: "يجب أن يكون تاريخ العودة بعد تاريخ الاستلام",
    CAR_UNAVAILABLE: "السيارة غير متاحة",
    CAR_NOT_AVAILABLE_DATES: "هذه السيارة غير متاحة لهذه التواريخ",
    MISSING_FIELDS: "حقول مطلوبة مفقودة",
    INVALID_PHONE: "رقم هاتف غير صالح",
    INVALID_EMAIL: "بريد إلكتروني غير صالح",
    CUSTOMER_EXISTS: "يوجد عميل بهذا الرقم من الهاتف بالفعل ({name})",
    INVALID_STATUS: "حالة غير صالحة",
    INVALID_SOURCE: "مصدر غير صالح",
    BOOKING_NOT_FOUND: "الحجز غير موجود",
    BOOKING_CONFLICT:
      "تعارض في الحجز - هذه السيارة محجوزة بالفعل في هذه الفترة",
    MIN_RENTAL_DAYS: "الحد الأدنى لمدة الكراء هو {days} أيام",
    CAR_NOT_FOUND: "المركبة غير موجودة",
    VEHICLE_UNAVAILABLE: "المركبة غير متاحة (محجوزة أو قيد الصيانة أو محظورة)",
    MAINTENANCE_CONFLICT: "هذه المركبة قيد الصيانة في هذه الفترة",
    CAR_IN_MAINTENANCE: "هذه السيارة قيد الصيانة في هذه التواريخ",
    RATE_LIMITED: "محاولات كثيرة. يرجى المحاولة مجددًا بعد بضع دقائق.",
    INVALID_CREDENTIALS: "بيانات الدخول غير صحيحة",
    PASSWORD_TOO_SHORT: "يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل",
    PASSWORDS_DO_NOT_MATCH: "كلمتا المرور غير متطابقتين",
    FIELD_TOO_LONG: "أحد الحقول يتجاوز الطول المسموح",
    INVALID_SETTING_VALUE: "قيمة الإعداد غير صالحة",
    INVALID_SOCIAL_URL: "أدخل رابطاً كاملاً يبدأ بـ https:// أو http://، دون مسافات أو بيانات تسجيل الدخول.",
    INVALID_AMOUNT: "مبلغ غير صالح",
    INVALID_PAYMENT_METHOD: "طريقة أداء غير صالحة",
    FUTURE_PAYMENT_DATE: "لا يمكن أن يكون تاريخ الأداء مستقبلياً",
    AMOUNT_EXCEEDS_REMAINING: "المبلغ يتجاوز المتبقي من الحجز",
    PAYMENT_NOT_ALLOWED: "لا يوجد أداء في حجز ملغى",
    INVOICE_NOT_FOUND: "الفاتورة غير موجودة",
    INVOICE_NOT_ALLOWED: "لا توجد فاتورة في حجز ملغى",
    INVOICE_AMOUNT_MISMATCH: "تفاصيل الفوترة لم تعد مطابقة لمجموع الحجز",
    INVALID_INVOICE_STATUS: "حالة الفاتورة غير صالحة",
    INVALID_TAX_RATE: "نسبة الضريبة غير صالحة (0 إلى 100)",
    HAS_FINANCIAL_DOCUMENTS:
      "هذا الحجز يحتوي على وثائق مالية مرتبطة (فاتورة، عقد أو أداءات). الأرشفة الآمنة مطلوبة بدلاً من الحذف.",
    SERVER_ERROR: "خطأ في الخادم",
    GENERIC_ERROR: "خطأ",
  },
};
