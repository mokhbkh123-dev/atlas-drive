import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

import { getRentalDays } from "@/lib/booking-pricing";
import { madToEur } from "@/lib/currency";
import type { InvoiceLine } from "@/lib/invoicing";

/**
 * A5 portrait invoice, re-drawn as a real printable document.
 *
 * The layout is fixed to 148 × 210 mm (419.53 × 595.28 pt), so it prints at
 * A5 instead of being a shrunk A4. Every value on the page comes from the
 * booking or the settings the owner filled in; the only constant text is the
 * legal labelling (FACTURE, TVA, Totals). The document is always French,
 * whatever language the admin panel is displayed in.
 */

const PAGE_W = 419.53;
const PAGE_H = 595.28;
const MARGIN = 24;
const RIGHT = PAGE_W - MARGIN;

const INK = "#0B0B0B";
const GOLD = "#C7952B";
const GOLD_DARK = "#8A6414";
const GOLD_LIGHT = "#E5C063";
const CREAM = "#FBF2DC";
const LINE = "#E4DFD2";
const GOLD_LINE = "#E8D9B5";
const MUTED = "#6B6455";
const SUCCESS = "#1E7A45";
const SUCCESS_BG = "#E8F5EC";
const SUCCESS_LINE = "#BFE3CB";
const NEUTRAL_BG = "#F4F2EC";
const NEUTRAL_LINE = "#DCD6C8";

const LOGO_PATH = path.join(process.cwd(), "public", "brand", "nombre-cars-logo.png");
const LOGO_RATIO = 2172 / 724;

export type InvoicePdfCompany = {
  name?: string;
  address?: string;
  email?: string;
  phone?: string;
  hours?: string;
};

export type InvoicePdfInput = {
  number: string;
  status: string;
  issuedAt: Date;
  booking: {
    publicRef: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string | null;
    pickupAt: Date;
    returnAt: Date;
    carLabel: string;
  };
  lines: InvoiceLine[];
  subtotal: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  /** Sum of payments actually collected (PAID). */
  collected: number;
  /** Sum of payments returned to the customer. */
  refunded: number;
  company: InvoicePdfCompany;
};

/** French money in EUR: stored MAD value is converted, comma decimal, nbsp thousands. */
function money(value: number, suffix = true): string {
  const eur = madToEur(value);
  const rounded = Math.round((eur + Number.EPSILON) * 100) / 100;
  const fixed = Math.abs(rounded).toFixed(2);
  const [whole, cents] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${grouped},${cents}${suffix ? "\u00A0\u20AC" : ""}`;
}

function date(value: Date): string {
  const day = String(value.getDate()).padStart(2, "0");
  const month = String(value.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${value.getFullYear()}`;
}

/** WhatsApp numbers are stored as digits; show them as a dialable `+` number. */
function phoneLabel(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("+")) return trimmed;
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (digits.length < 8) return trimmed;
  // Moroccan mobile numbers read best in the local grouping.
  if (digits.length === 12 && digits.startsWith("212")) {
    return `+212 ${digits[3]} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
  }
  return `+${digits}`;
}

function rateLabel(rate: number): string {
  return Number.isInteger(rate) ? String(rate) : String(Math.round(rate * 100) / 100);
}

function quantity(value: number): string {
  return Number.isInteger(value) ? String(value) : String(value).replace(".", ",");
}

/** Cut a value to the cell width instead of letting it run over the next column. */
function fit(
  doc: PDFKit.PDFDocument,
  value: string,
  maxWidth: number,
  font: string,
  size: number
): string {
  doc.font(font).fontSize(size);
  if (doc.widthOfString(value) <= maxWidth) return value;
  let short = value;
  while (short.length > 1 && doc.widthOfString(`${short}…`) > maxWidth) {
    short = short.slice(0, -1);
  }
  return `${short.trimEnd()}…`;
}

function logo(): Buffer | null {
  try {
    return fs.readFileSync(LOGO_PATH);
  } catch {
    return null;
  }
}

// --- small vector icons, drawn in gold at a 9 pt square ----------------------

function iconPin(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.circle(x + 4.5, y + 3, 2.5).stroke();
  doc.moveTo(x + 2.3, y + 4.8).lineTo(x + 4.5, y + 8.6).lineTo(x + 6.7, y + 4.8).stroke();
  doc.circle(x + 4.5, y + 3, 0.8).fill(GOLD);
  doc.restore();
}

function iconMail(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x, y + 1, 9, 7, 1).stroke();
  doc.moveTo(x + 0.4, y + 1.8).lineTo(x + 4.5, y + 4.8).lineTo(x + 8.6, y + 1.8).stroke();
  doc.restore();
}

function iconPhone(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x + 1.6, y + 0.2, 5.8, 8.6, 1.6).stroke();
  doc.moveTo(x + 3.8, y + 7).lineTo(x + 5.2, y + 7).stroke();
  doc.restore();
}

function iconClock(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.circle(x + 4.5, y + 4.5, 4).stroke();
  doc.moveTo(x + 4.5, y + 2.4).lineTo(x + 4.5, y + 4.7).lineTo(x + 6.3, y + 5.6).stroke();
  doc.restore();
}

function iconCalendar(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x, y + 1, 9, 8, 1).stroke();
  doc.moveTo(x, y + 3.6).lineTo(x + 9, y + 3.6).stroke();
  doc.moveTo(x + 2.4, y).lineTo(x + 2.4, y + 2).stroke();
  doc.moveTo(x + 6.6, y).lineTo(x + 6.6, y + 2).stroke();
  doc.restore();
}

function iconPerson(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().fillColor(GOLD);
  doc.circle(x + 4.5, y + 2.6, 2.2).fill();
  doc.moveTo(x + 0.6, y + 9)
    .bezierCurveTo(x + 1, y + 5.9, x + 3.2, y + 4.8, x + 4.5, y + 4.8)
    .bezierCurveTo(x + 5.8, y + 4.8, x + 8, y + 5.9, x + 8.4, y + 9)
    .closePath()
    .fill();
  doc.restore();
}

function iconCar(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().fillColor(GOLD);
  doc.moveTo(x + 0.4, y + 6.3)
    .lineTo(x + 1.8, y + 4.2)
    .lineTo(x + 3, y + 2.4)
    .lineTo(x + 6, y + 2.4)
    .lineTo(x + 7.2, y + 4.2)
    .lineTo(x + 8.8, y + 5)
    .lineTo(x + 8.8, y + 6.6)
    .lineTo(x + 0.4, y + 6.6)
    .closePath()
    .fill();
  doc.circle(x + 2.6, y + 6.9, 1.25).fill();
  doc.circle(x + 6.5, y + 6.9, 1.25).fill();
  doc.fillColor("#FFFFFF").circle(x + 2.6, y + 6.9, 0.45).fill();
  doc.circle(x + 6.5, y + 6.9, 0.45).fill();
  doc.restore();
}

function iconCard(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x, y + 1.2, 10, 7, 1.2).stroke();
  doc.moveTo(x, y + 3.4).lineTo(x + 10, y + 3.4).stroke();
  doc.moveTo(x + 2, y + 6).lineTo(x + 5.4, y + 6).stroke();
  doc.restore();
}

function iconReceipt(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1.4).strokeColor(GOLD);
  doc.moveTo(x, y)
    .lineTo(x + 18, y)
    .lineTo(x + 18, y + 23)
    .lineTo(x + 13.5, y + 20)
    .lineTo(x + 9, y + 23)
    .lineTo(x + 4.5, y + 20)
    .lineTo(x, y + 23)
    .closePath()
    .stroke();
  doc.lineWidth(1).strokeColor(GOLD_LIGHT);
  doc.moveTo(x + 4, y + 6).lineTo(x + 14, y + 6).stroke();
  doc.moveTo(x + 4, y + 10).lineTo(x + 14, y + 10).stroke();
  doc.moveTo(x + 4, y + 14).lineTo(x + 10, y + 14).stroke();
  doc.restore();
}

function iconCheck(doc: PDFKit.PDFDocument, x: number, y: number, color: string) {
  doc.save().fillColor(color);
  doc.circle(x + 4, y + 4, 4).fill();
  doc.lineWidth(1.3).lineCap("round").lineJoin("round").strokeColor("#FFFFFF");
  doc.moveTo(x + 2.2, y + 4).lineTo(x + 3.5, y + 5.4).lineTo(x + 5.9, y + 2.7).stroke();
  doc.restore();
}

// --- layout blocks -----------------------------------------------------------

function drawChipHeader(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  title: string,
  drawIcon: (doc: PDFKit.PDFDocument, x: number, y: number) => void
) {
  doc.save();
  doc.roundedRect(x, y, w, 12, 5).fill(CREAM);
  doc.rect(x, y + 6, w, 14).fill(CREAM);
  doc.restore();
  drawIcon(doc, x + 9, y + 4);
  doc.font("Helvetica-Bold").fontSize(9.8).fillColor(INK);
  doc.text(title, x + 24, y + 4.2, { lineBreak: false });
  doc.lineWidth(0.7).strokeColor(GOLD_LINE);
  doc.moveTo(x, y + 20).lineTo(x + w, y + 20).stroke();
}

function drawCard(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  drawIcon: (doc: PDFKit.PDFDocument, x: number, y: number) => void
) {
  doc.save();
  doc.roundedRect(x, y, w, h, 6).fill("#FFFFFF");
  doc.restore();
  drawChipHeader(doc, x, y, w, title, drawIcon);
  doc.lineWidth(0.7).strokeColor(LINE);
  doc.roundedRect(x, y, w, h, 6).stroke();
}

function drawHeader(
  doc: PDFKit.PDFDocument,
  input: InvoicePdfInput,
  logoImage: Buffer | null
) {
  doc.save();
  // Corner pattern: deep over the logo, but the right tail is pulled in
  // (endpoint x=280) so less black spreads to the right.
  doc.moveTo(0, 0)
    .lineTo(0, 86)
    .bezierCurveTo(0, 38.5, 150, 86, 280, 0)
    .lineTo(0, 0)
    .closePath()
    .fill(INK);
  doc.lineWidth(5).strokeColor(GOLD);
  doc.moveTo(0, 86).bezierCurveTo(0, 38.5, 150, 86, 280, 0).stroke();
  doc.restore();

  if (logoImage) {
    const width = 104;
    const height = width / LOGO_RATIO;
    doc.image(logoImage, 8 + (120 - width) / 2, 4 + (60 - height) / 2, {
      width,
      height,
    });
  } else {
    doc.font("Helvetica-Bold").fontSize(17).fillColor("#FFFFFF");
    doc.text("Nombre", 40, 36, { lineBreak: false });
    doc.fillColor(GOLD).text("Cars", 94, 36, { lineBreak: false });
    doc.font("Helvetica").fontSize(6.4).fillColor("#F1E3BD");
    doc.text("Location de voitures", 40, 55, { lineBreak: false });
  }

  iconReceipt(doc, 226, 20);
  doc.font("Helvetica-Bold").fontSize(28).fillColor(INK);
  doc.text("FACTURE", 252, 20, { width: RIGHT - 252, align: "right", lineBreak: false });

  doc.save();
  doc.roundedRect(254, 58, 141.53, 23, 11.5).fill(CREAM);
  doc.lineWidth(1.1).strokeColor(GOLD).roundedRect(254, 58, 141.53, 23, 11.5).stroke();
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(10.4).fillColor(INK);
  doc.text(`N° ${input.number}`, 260, 64, {
    width: 129.53,
    align: "center",
    lineBreak: false,
  });
}

function drawCompanyAndDates(doc: PDFKit.PDFDocument, input: InvoicePdfInput) {
  const rows: { icon: (d: PDFKit.PDFDocument, x: number, y: number) => void; value: string }[] = [];
  if (input.company.address) rows.push({ icon: iconPin, value: input.company.address });
  if (input.company.email) rows.push({ icon: iconMail, value: input.company.email });
  if (input.company.phone) {
    rows.push({ icon: iconPhone, value: phoneLabel(input.company.phone) });
  }
  if (input.company.hours) rows.push({ icon: iconClock, value: input.company.hours });

  let y = 104;
  const hasCompany = rows.length > 0;
  for (const row of rows) {
    row.icon(doc, 24, y);
    doc.font("Helvetica").fontSize(8.6).fillColor(INK);
    const lineHeight = doc.heightOfString(row.value, { width: 152, lineGap: 0 });
    doc.text(row.value, 36, y, { width: 152 });
    y += Math.max(lineHeight, 9) + 5.4;
  }

  if (hasCompany) {
    doc.save().lineWidth(1).strokeColor(GOLD);
    doc.moveTo(194, 104).lineTo(194, 162).stroke();
    doc.restore();
  }

  const issued = [
    { icon: iconCalendar, label: "Émise le :", value: date(input.issuedAt) },
    {
      icon: iconCalendar,
      label: "Période :",
      value: `${date(input.booking.pickupAt)} – ${date(input.booking.returnAt)}`,
    },
  ];
  const datesX = hasCompany ? 224 : 38;
  const iconX = hasCompany ? 210 : 24;
  let dy = 110;
  for (const row of issued) {
    row.icon(doc, iconX, dy);
    doc.font("Helvetica-Bold").fontSize(8.6).fillColor(INK);
    const labelWidth = doc.widthOfString(row.label);
    doc.text(row.label, datesX, dy, { lineBreak: false });
    doc.font("Helvetica").text(` ${row.value}`, datesX + labelWidth, dy, { lineBreak: false });
    dy += 24;
  }
}

function drawParties(doc: PDFKit.PDFDocument, input: InvoicePdfInput) {
  const y = 180;
  const h = 70;
  const gap = 8.5;
  const w = (RIGHT - MARGIN - gap) / 2;
  const leftX = MARGIN;
  const rightX = MARGIN + w + gap;

  drawCard(doc, leftX, y, w, h, "Facturé à", iconPerson);
  const name = fit(doc, input.booking.customerName, w - 20, "Helvetica-Bold", 10);
  doc.font("Helvetica-Bold").fontSize(10).fillColor(INK);
  doc.text(name, leftX + 10, y + 27, { lineBreak: false, width: w - 20 });
  doc.font("Helvetica").fontSize(8.8).fillColor(INK);
  doc.text(input.booking.customerPhone, leftX + 10, y + 40.5, { lineBreak: false });
  if (input.booking.customerEmail) {
    const email = fit(doc, input.booking.customerEmail, w - 20, "Helvetica", 7.8);
    doc.font("Helvetica").fontSize(7.8).fillColor(MUTED);
    doc.text(email, leftX + 10, y + 51.5, { lineBreak: false });
  }

  drawCard(doc, rightX, y, w, h, "Réservation", iconCar);
  const days = getRentalDays(input.booking.pickupAt, input.booking.returnAt);
  const rows = [
    { label: "Référence :", value: input.booking.publicRef },
    { label: "Véhicule :", value: input.booking.carLabel },
    { label: "Durée :", value: `${days} ${days > 1 ? "jours" : "jour"}` },
  ];
  let ry = y + 26;
  for (const row of rows) {
    doc.font("Helvetica").fontSize(8.2).fillColor(MUTED);
    doc.text(row.label, rightX + 10, ry, { lineBreak: false });
    const value = fit(doc, row.value, w - 76, "Helvetica-Bold", 8.6);
    doc.font("Helvetica-Bold").fontSize(8.6).fillColor(INK);
    doc.text(value, rightX + 64, ry - 0.4, { lineBreak: false, width: w - 74 });
    ry += 11.5;
  }
}

const TABLE_X = MARGIN;
const TABLE_W = RIGHT - MARGIN;
const COL_DESC = 172;
const COL_QTY = 42;
const COL_UNIT = 66;
const TABLE_HEADER = 21;
const ROW_H = 22;

const COL_X = {
  qty: TABLE_X + COL_DESC,
  unit: TABLE_X + COL_DESC + COL_QTY,
  amount: TABLE_X + COL_DESC + COL_QTY + COL_UNIT,
};

function drawTableHeader(doc: PDFKit.PDFDocument, y: number) {
  doc.save();
  const r = 5;
  doc.moveTo(TABLE_X + r, y)
    .lineTo(TABLE_X + TABLE_W - r, y)
    .quadraticCurveTo(TABLE_X + TABLE_W, y, TABLE_X + TABLE_W, y + r)
    .lineTo(TABLE_X + TABLE_W, y + TABLE_HEADER)
    .lineTo(TABLE_X, y + TABLE_HEADER)
    .lineTo(TABLE_X, y + r)
    .quadraticCurveTo(TABLE_X, y, TABLE_X + r, y)
    .closePath()
    .fill(INK);
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(8.6).fillColor("#FFFFFF");
  doc.text("Désignation", TABLE_X + 8, y + 6.4, { lineBreak: false });
  doc.text("Qté", COL_X.qty, y + 6.4, { width: COL_QTY, align: "center", lineBreak: false });
  doc.text("P.U. (€)", COL_X.unit, y + 6.4, {
    width: COL_UNIT - 8,
    align: "right",
    lineBreak: false,
  });
  doc.text("Montant (€)", COL_X.amount, y + 6.4, {
    width: RIGHT - COL_X.amount - 8,
    align: "right",
    lineBreak: false,
  });
  doc.save().lineWidth(0.8).strokeColor(GOLD);
  for (const x of [COL_X.qty, COL_X.unit, COL_X.amount]) {
    doc.moveTo(x, y + 3).lineTo(x, y + TABLE_HEADER - 3).stroke();
  }
  doc.restore();
}

const KIND_LABEL: Record<InvoiceLine["kind"], string> = {
  rental: "Location",
  extras: "Options",
  discount: "Remise",
};

function drawTableRow(doc: PDFKit.PDFDocument, line: InvoiceLine, y: number) {
  doc.lineWidth(0.35).strokeColor(LINE);
  for (const x of [TABLE_X, COL_X.qty, COL_X.unit, COL_X.amount, RIGHT]) {
    doc.moveTo(x, y).lineTo(x, y + ROW_H).stroke();
  }
  doc.lineWidth(0.55).strokeColor(LINE);
  doc.moveTo(TABLE_X, y + ROW_H).lineTo(RIGHT, y + ROW_H).stroke();

  doc.font("Helvetica").fontSize(8.8).fillColor(INK);
  const label = KIND_LABEL[line.kind];
  const labelWidth = doc.widthOfString(`${label} `);
  doc.text(label, TABLE_X + 8, y + 6.7, { lineBreak: false });
  if (line.detail) {
    const detail = fit(doc, line.detail, COL_DESC - 16 - labelWidth - 4, "Helvetica-Bold", 8.8);
    doc.font("Helvetica-Bold").text(detail, TABLE_X + 8 + labelWidth, y + 6.7, {
      lineBreak: false,
      width: COL_DESC - 16 - labelWidth,
    });
  }

  doc.font("Helvetica").fontSize(8.8).fillColor(INK);
  doc.text(quantity(line.qty), COL_X.qty, y + 6.7, {
    width: COL_QTY,
    align: "center",
    lineBreak: false,
  });
  doc.text(money(line.unit, false), COL_X.unit, y + 6.7, {
    width: COL_UNIT - 8,
    align: "right",
    lineBreak: false,
  });
  doc.font("Helvetica-Bold").text(money(line.amount, false), COL_X.amount, y + 6.7, {
    width: RIGHT - COL_X.amount - 8,
    align: "right",
    lineBreak: false,
  });
}

type PaymentState = "none" | "partial" | "paid" | "refunded";

function paymentState(input: InvoicePdfInput): PaymentState {
  if (input.collected > 0.001) {
    return input.collected >= input.total - 0.001 ? "paid" : "partial";
  }
  return input.refunded > 0.001 ? "refunded" : "none";
}

function drawPaymentChip(doc: PDFKit.PDFDocument, x: number, y: number, w: number, state: PaymentState) {
  const config = {
    none: { bg: NEUTRAL_BG, border: NEUTRAL_LINE, text: MUTED, label: "Aucun paiement enregistré." },
    partial: { bg: CREAM, border: GOLD_LINE, text: GOLD_DARK, label: "Paiement partiel" },
    paid: { bg: SUCCESS_BG, border: SUCCESS_LINE, text: SUCCESS, label: "Payé intégralement" },
    refunded: { bg: NEUTRAL_BG, border: NEUTRAL_LINE, text: MUTED, label: "Remboursé" },
  }[state];

  doc.save();
  doc.roundedRect(x, y, w, 19, 4).fillAndStroke(config.bg, config.border);
  doc.restore();

  if (state === "paid") {
    iconCheck(doc, x + 6, y + 5.5, SUCCESS);
  } else if (state === "partial") {
    iconClock(doc, x + 6, y + 5);
  } else if (state === "refunded") {
    doc.save().lineWidth(1).strokeColor(GOLD);
    doc.moveTo(x + 5, y + 9.5).lineTo(x + 12, y + 9.5).stroke();
    doc.restore();
  } else {
    doc.save().lineWidth(1).strokeColor(MUTED);
    doc.circle(x + 9, y + 9.5, 3.2).stroke();
    doc.restore();
  }

  doc.font("Helvetica").fontSize(8).fillColor(config.text);
  doc.text(config.label, x + 17, y + 5.6, { width: w - 22, lineBreak: false });
}

function drawPaymentsAndTotals(
  doc: PDFKit.PDFDocument,
  input: InvoicePdfInput,
  y: number
) {
  const w = (RIGHT - MARGIN - 8.5) / 2;
  const h = 82;
  const gap = 8.5;
  const leftX = MARGIN;
  const rightX = MARGIN + w + gap;

  drawCard(doc, leftX, y, w, h, "Paiements", iconCard);
  doc.font("Helvetica").fontSize(8.6).fillColor(MUTED);
  doc.text("Déjà encaissé :", leftX + 10, y + 27, { lineBreak: false });
  doc.font("Helvetica-Bold").fontSize(9.6).fillColor(INK);
  doc.text(money(input.collected), leftX + 10, y + 26.5, {
    width: w - 20,
    align: "right",
    lineBreak: false,
  });
  drawPaymentChip(doc, leftX + 10, y + 41, w - 20, paymentState(input));

  doc.save();
  doc.roundedRect(rightX, y, w, h, 6).fill("#FFFFFF");
  doc.restore();

  const net = Math.round((input.subtotal - input.discount + Number.EPSILON) * 100) / 100;
  doc.font("Helvetica").fontSize(8.6).fillColor(MUTED);
  doc.text("Total HT :", rightX + 10, y + 9, { lineBreak: false });
  doc.font("Helvetica").fontSize(9).fillColor(INK);
  doc.text(money(net), rightX + 10, y + 8.6, {
    width: w - 20,
    align: "right",
    lineBreak: false,
  });

  doc.save().lineWidth(0.6).strokeColor(LINE);
  doc.moveTo(rightX + 10, y + 26).lineTo(rightX + w, y + 26).stroke();
  doc.restore();

  doc.font("Helvetica").fontSize(8.6).fillColor(MUTED);
  doc.text(`TVA (${rateLabel(input.taxRate)} %) :`, rightX + 10, y + 31, { lineBreak: false });
  doc.font("Helvetica").fontSize(9).fillColor(INK);
  doc.text(money(input.taxAmount), rightX + 10, y + 30.6, {
    width: w - 20,
    align: "right",
    lineBreak: false,
  });

  doc.save();
  doc.roundedRect(rightX + 10, y + 50, w - 20, 26, 4).fill(GOLD);
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(9.2).fillColor(INK);
  doc.text("Total à payer :", rightX + 18, y + 57, { lineBreak: false });
  doc.font("Helvetica-Bold").fontSize(10.4).fillColor(INK);
  doc.text(money(input.total), rightX + 18, y + 56.2, {
    width: w - 28,
    align: "right",
    lineBreak: false,
  });

  doc.save().lineWidth(0.7).strokeColor(LINE);
  doc.roundedRect(rightX, y, w, h, 6).stroke();
  doc.restore();
}

function drawFooter(doc: PDFKit.PDFDocument, logoImage: Buffer | null, company: InvoicePdfCompany) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.moveTo(MARGIN, 481).lineTo(136, 481).stroke();
  doc.moveTo(284, 481).lineTo(RIGHT, 481).stroke();
  doc.restore();

  // Black swoosh background FIRST
  doc.save();
  doc.moveTo(0, PAGE_H)
    .lineTo(0, 536)
    .bezierCurveTo(70, 529, 130, 547, 210, 543)
    .bezierCurveTo(290, 539, 350, 525, PAGE_W, 531)
    .lineTo(PAGE_W, PAGE_H)
    .closePath()
    .fill(INK);
  doc.lineWidth(1.4).strokeColor(GOLD);
  doc.moveTo(0, 536)
    .bezierCurveTo(70, 529, 130, 547, 210, 543)
    .bezierCurveTo(290, 539, 350, 525, PAGE_W, 531)
    .stroke();
  doc.restore();

  // Logo panel on top of black
  if (logoImage) {
    const width = 102;
    const height = width / LOGO_RATIO;
    doc.save().roundedRect((PAGE_W - 112) / 2, 451, 112, 40, 8).fill(INK).restore();
    doc.image(logoImage, (PAGE_W - width) / 2, 454, { width, height });
  } else {
    doc.font("Helvetica-Bold").fontSize(12).fillColor(INK);
    doc.text("Nombre", 168, 464, { lineBreak: false });
    doc.fillColor(GOLD).text("Cars", 211, 464, { lineBreak: false });
  }

  // White text ON TOP of black swoosh
  doc.font("Helvetica").fontSize(8.4).fillColor("#FFFFFF");
  doc.text("Location de voitures", 0, 523, { width: PAGE_W, align: "center", lineBreak: false });

  // Footer details: place, phone, email
  const details: string[] = [];
  details.push("Agadir voiture");
  if (company.phone) details.push(phoneLabel(company.phone));
  if (company.email) details.push(company.email);
  if (details.length) {
    doc.font("Helvetica").fontSize(7.5).fillColor("#FFFFFF");
    doc.text(details.join("  ·  "), 0, 548, { width: PAGE_W, align: "center", lineBreak: false });
  }
}

function drawContinuationHeader(doc: PDFKit.PDFDocument, input: InvoicePdfInput) {
  doc.save().rect(0, 0, PAGE_W, 30).fill(INK);
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(9).fillColor(GOLD_LIGHT);
  doc.text("FACTURE", MARGIN, 10, { lineBreak: false });
  doc.font("Helvetica").fontSize(9).fillColor("#FFFFFF");
  doc.text(`N° ${input.number} — (suite)`, MARGIN, 10, {
    width: RIGHT - MARGIN,
    align: "right",
    lineBreak: false,
  });
  doc.save().lineWidth(1.5).strokeColor(GOLD);
  doc.moveTo(0, 30).lineTo(PAGE_W, 30).stroke();
  doc.restore();
}

function drawVoidWatermark(doc: PDFKit.PDFDocument) {
  doc.save();
  doc.opacity(0.13);
  doc.translate(PAGE_W / 2, PAGE_H / 2);
  doc.rotate(-32);
  doc.font("Helvetica-Bold").fontSize(64).fillColor(GOLD_DARK);
  doc.text("ANNULÉE", -180, -32, { width: 360, align: "center", lineBreak: false });
  doc.restore();
}

/** Render the invoice and resolve with the PDF bytes. */
export function renderInvoicePdf(input: InvoicePdfInput): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [PAGE_W, PAGE_H],
      margin: 0,
      autoFirstPage: true,
      bufferPages: true,
      info: {
        Title: `Facture ${input.number}`,
        Author: input.company.name || "Nombre Cars",
        Subject: `Facture ${input.number} — ${input.booking.publicRef}`,
        Creator: "Nombre Cars",
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    try {
      const logoImage = logo();

      drawHeader(doc, input, logoImage);
      drawCompanyAndDates(doc, input);
      drawParties(doc, input);

      const firstChunk = input.lines.slice(0, 4);
      const rest = input.lines.slice(4);

      let cursor = 272;
      drawTableHeader(doc, cursor);
      cursor += TABLE_HEADER;
      for (const line of firstChunk) {
        drawTableRow(doc, line, cursor);
        cursor += ROW_H;
      }

      // Extremely long invoices flow onto additional A5 pages, one row at a
      // time, so no amount or vehicle name is ever cut at a page edge.
      const CONTINUATION_ROWS = 15;
      for (let index = 0; index < rest.length; index += CONTINUATION_ROWS) {
        doc.addPage({ size: [PAGE_W, PAGE_H], margin: 0 });
        drawContinuationHeader(doc, input);
        let pageCursor = 52;
        drawTableHeader(doc, pageCursor);
        pageCursor += TABLE_HEADER;
        for (const line of rest.slice(index, index + CONTINUATION_ROWS)) {
          drawTableRow(doc, line, pageCursor);
          pageCursor += ROW_H;
        }
        cursor = pageCursor;
      }

      const PAY_BLOCK_H = 82;
      const PAY_LIMIT = 454;
      let payY = rest.length > 0 ? cursor + 14 : Math.max(338, cursor + 12);
      if (payY + PAY_BLOCK_H > PAY_LIMIT) {
        doc.addPage({ size: [PAGE_W, PAGE_H], margin: 0 });
        drawContinuationHeader(doc, input);
        payY = 52;
      }
      drawPaymentsAndTotals(doc, input, payY);

      drawFooter(doc, logoImage, input.company);
      if (input.status === "VOID") drawVoidWatermark(doc);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
