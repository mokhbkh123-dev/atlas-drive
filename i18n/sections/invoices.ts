import type { Locale } from "../config";

const fr = {
  title: "Factures",
  subtitle:
    "Factures émises depuis les réservations. Numérotation séquentielle par année, une facture par réservation.",
  filters: {
    allStatuses: "Tous les statuts",
    results: "{count} facture(s)",
    search: "Numéro, client, référence",
    apply: "Filtrer",
    reset: "Réinitialiser",
  },
  table: {
    number: "Numéro",
    booking: "Réservation",
    customer: "Client",
    issued: "Émise le",
    total: "Total",
    status: "Statut",
    details: "Ouvrir",
  },
  empty: {
    title: "Aucune facture",
    description:
      "Émettez la facture depuis la fiche d'une réservation : le document reprend le tarif, les options et la remise enregistrés.",
  },
  document: {
    back: "Toutes les factures",
    billTo: "Facturé à",
    period: "Période de location",
    vehicle: "Véhicule",
    lines: { description: "Désignation", qty: "Qté", unit: "P.U.", amount: "Montant" },
    kinds: { rental: "Location", extras: "Options", discount: "Remise" },
    subtotal: "Total avant remise",
    discount: "Remise",
    net: "Net hors taxes",
    tax: "TVA",
    total: "Total à payer",
    paid: "Déjà encaissé",
    remaining: "Reste dû",
    issued: "Émise le",
    payments: "Paiements de cette réservation",
    noPayments: "Aucun paiement enregistré.",
    print: "Imprimer / PDF",
    noTaxRate:
      "Aucun taux de TVA n'est enregistré dans les paramètres : la facture est émise hors taxes.",
    vehicleOnly: "Document établi à partir de la réservation ; le dépôt de garantie n'est pas facturé.",
  },
  actions: {
    markPaid: "Marquer payée",
    void: "Annuler la facture",
    reopen: "Réémettre",
    saved: "Facture mise à jour",
    voidConfirm: "Cette facture sera marquée comme annulée et son numéro restera comptabilisé.",
    cancel: "Annuler",
  },
  booking: {
    title: "Facturation",
    issue: "Émettre la facture",
    issued: "Facture {number} émise",
    alreadyIssued: "Facture {number} déjà émise",
    none: "Aucune facture pour cette réservation.",
    openInvoice: "Ouvrir la facture",
    issuing: "Émission...",
  },
  errors: {
    generic: "Erreur",
  },
};

/**
 * Invoice management (list, detail, print).
 * Keys must stay in sync with the `fr` base dictionary.
 */
export const invoices: Record<Locale, typeof fr> = {
  fr,
  en: {
    title: "Invoices",
    subtitle:
      "Invoices issued from reservations. Sequential numbering per year, one invoice per booking.",
    filters: {
      allStatuses: "All statuses",
      results: "{count} invoice(s)",
      search: "Number, customer, reference",
      apply: "Filter",
      reset: "Reset",
    },
    table: {
      number: "Number",
      booking: "Booking",
      customer: "Customer",
      issued: "Issued",
      total: "Total",
      status: "Status",
      details: "Open",
    },
    empty: {
      title: "No invoice yet",
      description:
        "Issue the invoice from a booking page: the document reuses the agreed rate, extras and discount on record.",
    },
    document: {
      back: "All invoices",
      billTo: "Billed to",
      period: "Rental period",
      vehicle: "Vehicle",
      lines: { description: "Description", qty: "Qty", unit: "Unit", amount: "Amount" },
      kinds: { rental: "Rental", extras: "Extras", discount: "Discount" },
      subtotal: "Subtotal before discount",
      discount: "Discount",
      net: "Net before tax",
      tax: "VAT",
      total: "Total due",
      paid: "Already collected",
      remaining: "Balance",
      issued: "Issued on",
      payments: "Payments on this booking",
      noPayments: "No payment recorded.",
      print: "Print / PDF",
      noTaxRate: "No VAT rate is stored in the settings, so the invoice is issued tax free.",
      vehicleOnly: "This document follows the booking; the security deposit is never invoiced.",
    },
    actions: {
      markPaid: "Mark as paid",
      void: "Void invoice",
      reopen: "Re-issue",
      saved: "Invoice updated",
      voidConfirm:
        "The invoice will be marked void and its number stays in the sequence.",
      cancel: "Cancel",
    },
    booking: {
      title: "Invoicing",
      issue: "Issue invoice",
      issued: "Invoice {number} issued",
      alreadyIssued: "Invoice {number} was already issued",
      none: "No invoice for this booking.",
      openInvoice: "Open invoice",
      issuing: "Issuing...",
    },
    errors: {
      generic: "Error",
    },
  },
  ar: {
    title: "الفواتير",
    subtitle:
      "فواتير صادرة عن الحجوزات. ترقيم تسلسلي حسب السنة، فاتورة واحدة لكل حجز.",
    filters: {
      allStatuses: "كل الحالات",
      results: "{count} فاتورة",
      search: "رقم، زبون، مرجع",
      apply: "تصفية",
      reset: "إعادة الضبط",
    },
    table: {
      number: "الرقم",
      booking: "الحجز",
      customer: "الزبون",
      issued: "تاريخ الإصدار",
      total: "المجموع",
      status: "الحالة",
      details: "فتح",
    },
    empty: {
      title: "لا توجد فواتير",
      description:
        "أصدِر الفاتورة من صفحة الحجز: يعيد الوثيقة استعمال السعر والخيارات والخصم المسجلين.",
    },
    document: {
      back: "كل الفواتير",
      billTo: "فوتر إلى",
      period: "مدة الكراء",
      vehicle: "المركبة",
      lines: { description: "البيان", qty: "الكمية", unit: "سعر الوحدة", amount: "المبلغ" },
      kinds: { rental: "الكراء", extras: "خيارات", discount: "الخصم" },
      subtotal: "المجموع قبل الخصم",
      discount: "الخصم",
      net: "المجموع دون الضريبة",
      tax: "ضريبة القيمة المضافة",
      total: "المبلغ المستحق",
      paid: "المحصّل",
      remaining: "المتبقي",
      issued: "تاريخ الإصدار",
      payments: "المدفوعات الخاصة بهذا الحجز",
      noPayments: "لا يوجد أداء مسجل.",
      print: "طباعة / PDF",
      noTaxRate: "لم يتم ضبط نسبة الضريبة في الإعدادات، لذا تصدر الفاتورة دون ضريبة.",
      vehicleOnly: "تعتمد هذه الوثيقة على الحجز؛ الضمان لا يُفوتر.",
    },
    actions: {
      markPaid: "تعليم كمدفوعة",
      void: "إلغاء الفاتورة",
      reopen: "إعادة الإصدار",
      saved: "تم تحديث الفاتورة",
      voidConfirm: "سيتم تعليم الفاتورة كأنها ملغاة ويظل رقمها ضمن التسلسل.",
      cancel: "إلغاء",
    },
    booking: {
      title: "الفوترة",
      issue: "إصدار الفاتورة",
      issued: "تم إصدار الفاتورة {number}",
      alreadyIssued: "الفاتورة {number} صادرة سابقاً",
      none: "لا توجد فاتورة لهذا الحجز.",
      openInvoice: "فتح الفاتورة",
      issuing: "جارٍ الإصدار...",
    },
    errors: {
      generic: "خطأ",
    },
  },
};
