import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

import { CONTRACT_TERMS, type ContractTermsArticle } from "@/lib/contract-terms";
import { madToEur } from "@/lib/currency";

/**
 * A4 portrait rental agreement, redrawn as a real printable document.
 *
 * Fixed 210 × 297 mm (595.28 × 841.89 pt). Every printed value comes from the
 * contract snapshot or the owner's settings; the only constant text is the
 * legal labelling, which stays French whatever the admin language.
 *
 * The client's drawn signature is painted only inside its own box, and only
 * when a signature was actually captured. The agency stamp area always stays
 * empty: the PDF never invents a signature.
 */

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 30;
const RIGHT = PAGE_W - MARGIN;

const LEFT_X = MARGIN;
const COL_GAP = 12;
const COL_W = (RIGHT - MARGIN - COL_GAP) / 2;
const RIGHT_X = LEFT_X + COL_W + COL_GAP;
const TOP = 172;
const COLUMN_BOTTOM = 752;

const INK = "#0B0B0B";
const GOLD = "#C7952B";
const GOLD_DARK = "#8A6414";
const CREAM = "#FBF2DC";
const LINE = "#DCD6C8";
const MUTED = "#5F594C";
const DAMAGE = "#A3231C";

const LOGO_PATH = path.join(process.cwd(), "public", "brand", "nombre-cars-logo.png");
const PRINT_LOGO_PATH = path.join(process.cwd(), "public", "brand", "nombre-cars-logo-print.png");
const ARABIC_FONT_PATH = path.join(process.cwd(), "public", "brand", "fonts", "NotoNaskhArabic-Regular.ttf");
const ARABIC_BOLD_FONT_PATH = path.join(process.cwd(), "public", "brand", "fonts", "NotoNaskhArabic-Bold.ttf");
const LOGO_RATIO = 2172 / 724;

const TERMS_MARGIN = 28;
const TERMS_GAP = 20;
const TERMS_COL_W = (PAGE_W - TERMS_MARGIN * 2 - TERMS_GAP) / 2;
const TERMS_RIGHT_X = TERMS_MARGIN + TERMS_COL_W + TERMS_GAP;
const TERMS_TOP = 96;
const TERMS_BOTTOM = PAGE_H - 24;
const TERMS_FR_SIZE = 7.5;
const TERMS_FR_LEADING = 8.9;
const TERMS_FR_TITLE_SIZE = 8.1;
const TERMS_FR_TITLE_LEADING = 9.5;
const TERMS_AR_SIZE = 8.4;
const TERMS_AR_LEADING = 10;
const TERMS_AR_TITLE_SIZE = 9.1;
const TERMS_AR_TITLE_LEADING = 10.8;
const TERMS_TITLE_GAP = 1.7;
const TERMS_HEADING_GAP = 0.8;
const TERMS_ITEM_GAP = 1.45;
const TERMS_ARTICLE_GAP = 3;

export type ContractPdfCustomer = {
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  birthDate?: Date | null;
  cin?: string | null;
  cinIssuedAt?: Date | null;
  license?: string | null;
  licenseAt?: Date | null;
};

export type ContractPdfSignature = {
  png: Buffer;
  signerName: string;
  signedAt: Date;
  source: "LINK" | "AGENCY";
  consentText: string;
  presentedHash: string;
  signatureHash: string;
  ipHash?: string | null;
  userAgent?: string | null;
};

export type ContractPdfInput = {
  number: string;
  status: string;
  startAt: Date;
  endAt: Date;
  returnedAt?: Date | null;
  /**
   * Pinned document timestamp. Two renders of the same input with the same
   * `renderedAt` are byte-identical, which is what lets the signing flow prove
   * the client signed the exact PDF that was presented to them.
   */
  renderedAt?: Date | null;
  total: number;
  deposit: number;
  checkNumber?: string | null;
  paymentNote?: string | null;
  customer: ContractPdfCustomer;
  secondDriver: {
    name?: string | null;
    license?: string | null;
    licenseAt?: Date | null;
    licensePlace?: string | null;
  };
  car: {
    brand?: string | null;
    model?: string | null;
    plate?: string | null;
    category?: string | null;
    fuel?: string | null;
  };
  state: {
    fuelLevel?: string | null;
    equipment: string[];
    kmStart?: number | null;
    kmReturn?: number | null;
    observations?: string | null;
    damages: { x: number; y: number }[];
  };
  insurance: { allRisk: boolean; passengers: boolean };
  payments: { method: string; amount: number; status: string }[];
  company: { address?: string; phone?: string; email?: string; website?: string };
  terms?: string | null;
  photo?: Buffer | null;
  signature?: ContractPdfSignature | null;
};

function money(value: number): string {
  const eur = madToEur(value);
  const rounded = Math.round((eur + Number.EPSILON) * 100) / 100;
  const fixed = Math.abs(rounded).toFixed(2);
  const [whole, cents] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return `${rounded < 0 ? "-" : ""}${grouped},${cents} €`;
}

function date(value: Date): string {
  const day = String(value.getDate()).padStart(2, "0");
  const month = String(value.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${value.getFullYear()}`;
}

function dateTime(value: Date): string {
  const hours = String(value.getHours()).padStart(2, "0");
  const minutes = String(value.getMinutes()).padStart(2, "0");
  return `${date(value)} à ${hours}:${minutes}`;
}

// Settings accept the local 06/07 form as well as the international one, so
// normalise both into the same +212 format before printing.
function phoneLabel(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("+")) return trimmed;
  let digits = trimmed.replace(/[^0-9]/g, "");
  if (digits.length < 8) return trimmed;
  if (digits.length === 12 && digits.startsWith("212")) digits = digits.slice(3);
  else if (digits.length === 10 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 9) {
    return `+212 ${digits[0]} ${digits.slice(1, 3)} ${digits.slice(3, 5)} ${digits.slice(
      5,
      7
    )} ${digits.slice(7, 9)}`;
  }
  return `+${digits}`;
}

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

function printLogo(): Buffer | null {
  try {
    return fs.readFileSync(PRINT_LOGO_PATH);
  } catch {
    return null;
  }
}

function dotted(doc: PDFKit.PDFDocument, x1: number, x2: number, y: number) {
  if (x2 <= x1) return;
  doc.save();
  doc.lineWidth(0.5).strokeColor("#9A958A").dash(1.1, { space: 1.7 });
  doc.moveTo(x1, y).lineTo(x2, y).stroke();
  doc.undash();
  doc.restore();
}

/** Label, then the stored value, then dots to the column edge. */
function field(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  label: string,
  value?: string | null,
  size = 7.2
) {
  doc.font("Helvetica-Bold").fontSize(size).fillColor(INK);
  doc.text(label, x, y, { lineBreak: false });
  const labelWidth = doc.widthOfString(label);
  const start = x + labelWidth + 2.5;
  let end = start;
  if (value) {
    const shown = fit(doc, value, x + w - start - 2, "Helvetica", size);
    doc.font("Helvetica").fontSize(size).fillColor(INK);
    doc.text(shown, start, y, { lineBreak: false });
    end = start + doc.widthOfString(shown) + 2;
  }
  dotted(doc, end, x + w, y + size + 0.8);
}

function checkbox(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  size: number,
  checked: boolean
) {
  doc.save();
  doc.lineWidth(0.9).strokeColor(INK);
  doc.rect(x, y, size, size).stroke();
  if (checked) {
    doc.lineWidth(1.4).strokeColor(GOLD_DARK);
    doc
      .moveTo(x + size * 0.18, y + size * 0.52)
      .lineTo(x + size * 0.42, y + size * 0.76)
      .lineTo(x + size * 0.84, y + size * 0.2)
      .stroke();
  }
  doc.restore();
}

function topRounded(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string
) {
  doc.save();
  doc
    .moveTo(x, y + h)
    .lineTo(x, y + r)
    .quadraticCurveTo(x, y, x + r, y)
    .lineTo(x + w - r, y)
    .quadraticCurveTo(x + w, y, x + w, y + r)
    .lineTo(x + w, y + h)
    .closePath()
    .fill(fill);
  doc.restore();
}

// --- icons ------------------------------------------------------------------

function iconPerson(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1.1).strokeColor(GOLD);
  doc.circle(x + 4, y + 3.2, 2.4).stroke();
  doc.moveTo(x + 0.9, y + 9).quadraticCurveTo(x + 4, y + 5.6, x + 7.1, y + 9).stroke();
  doc.restore();
}

function iconCar(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc
    .moveTo(x + 0.6, y + 5.6)
    .quadraticCurveTo(x + 2.2, y + 1.8, x + 4.4, y + 1.8)
    .quadraticCurveTo(x + 6.6, y + 1.8, x + 8, y + 5.6)
    .lineTo(x + 9, y + 9.4)
    .lineTo(x + 0.2, y + 9.4)
    .closePath()
    .stroke();
  doc.circle(x + 2.4, y + 9.6, 0.9).fill(GOLD);
  doc.circle(x + 6.8, y + 9.6, 0.9).fill(GOLD);
  doc.restore();
}

function iconShield(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc
    .moveTo(x + 4.8, y)
    .lineTo(x + 9.2, y + 1.8)
    .lineTo(x + 9.2, y + 5)
    .quadraticCurveTo(x + 9.2, y + 8, x + 4.8, y + 10)
    .quadraticCurveTo(x + 0.4, y + 8, x + 0.4, y + 5)
    .lineTo(x + 0.4, y + 1.8)
    .closePath()
    .stroke();
  doc.restore();
}

function iconCard(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x, y + 1.6, 10.5, 7.4, 1.2).stroke();
  doc.moveTo(x, y + 4).lineTo(x + 10.5, y + 4).stroke();
  doc.restore();
}

function iconCalendar(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x + 0.2, y + 1.2, 9.6, 8.4, 1.2).stroke();
  doc.moveTo(x + 0.2, y + 4).lineTo(x + 9.8, y + 4).stroke();
  doc.restore();
}

function iconClock(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.circle(x + 5, y + 5, 4.3).stroke();
  doc.moveTo(x + 5, y + 2.6).lineTo(x + 5, y + 5.2).lineTo(x + 6.9, y + 6.2).stroke();
  doc.restore();
}

function iconPen(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc
    .moveTo(x + 0.4, y + 9.2)
    .lineTo(x + 2, y + 9.2)
    .lineTo(x + 9.6, y + 1.4)
    .lineTo(x + 8.2, y + 0.2)
    .closePath()
    .stroke();
  doc.restore();
}

function iconClipboard(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD_DARK);
  doc.roundedRect(x + 0.6, y + 1.6, 9, 8.6, 1.2).stroke();
  doc.roundedRect(x + 3, y + 0.2, 4.2, 2.6, 1).stroke();
  doc.restore();
}

function iconPin(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.circle(x + 4, y + 3, 2.2).stroke();
  doc.moveTo(x + 2, y + 4.4).lineTo(x + 4, y + 8).lineTo(x + 6, y + 4.4).stroke();
  doc.restore();
}

function iconPhone(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x + 1.4, y, 5.4, 8.2, 1.5).stroke();
  doc.restore();
}

function iconMail(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.roundedRect(x, y + 1.4, 8.8, 6.4, 1).stroke();
  doc.moveTo(x + 0.4, y + 2).lineTo(x + 4.4, y + 4.8).lineTo(x + 8.4, y + 2).stroke();
  doc.restore();
}

function iconGlobe(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.circle(x + 4.4, y + 4.4, 4.2).stroke();
  doc.moveTo(x + 0.2, y + 4.4).lineTo(x + 8.6, y + 4.4).stroke();
  doc.ellipse(x + 4.4, y + 4.4, 1.8, 4.2).stroke();
  doc.restore();
}

// --- header / footer --------------------------------------------------------

function drawHeader(doc: PDFKit.PDFDocument, input: ContractPdfInput, logoImage: Buffer | null) {
  doc.save();
  doc
    .moveTo(0, 0)
    .lineTo(0, 104)
    .lineTo(120, 104)
    .bezierCurveTo(190, 104, 250, 40, 330, 0)
    .lineTo(0, 0)
    .closePath()
    .fill(INK);
  doc.lineWidth(5).strokeColor(GOLD);
  doc.moveTo(0, 104).lineTo(120, 104).bezierCurveTo(190, 104, 250, 40, 330, 0).stroke();
  doc.restore();

  if (logoImage) {
    const width = 116;
    const height = width / LOGO_RATIO;
    doc.image(logoImage, 24 + (126 - width) / 2, 14 + (68 - height) / 2, {
      width,
      height,
    });
  } else {
    doc.font("Helvetica-Bold").fontSize(16).fillColor("#FFFFFF");
    doc.text("Nombre", 36, 38, { lineBreak: false });
    doc.fillColor(GOLD).text("Cars", 91, 38, { lineBreak: false });
  }
  doc.font("Helvetica-Bold").fontSize(7.6).fillColor("#F1E3BD");
  doc.text("Location de voitures", 30, 92, { lineBreak: false });

  // The rented vehicle's stored photo, cropped to the header box.
  const photoX = 352;
  const photoY = 12;
  const photoW = 213;
  const photoH = 88;
  doc.save();
  doc.roundedRect(photoX, photoY, photoW, photoH, 6).clip();
  doc.rect(photoX, photoY, photoW, photoH).fill("#F4F2EC");
  if (input.photo) {
    doc.image(input.photo, photoX, photoY, {
      cover: [photoW, photoH],
      align: "center",
      valign: "center",
    });
  } else {
    // Honest placeholder: no fake car photo, just the silhouette outline.
    doc.save().lineWidth(1.4).strokeColor(GOLD_DARK);
    const cx = photoX + photoW / 2;
    const cy = photoY + photoH / 2 + 6;
    doc
      .moveTo(cx - 62, cy + 8)
      .quadraticCurveTo(cx - 52, cy - 18, cx - 20, cy - 20)
      .quadraticCurveTo(cx + 6, cy - 22, cx + 26, cy - 6)
      .quadraticCurveTo(cx + 44, cy - 4, cx + 52, cy + 8)
      .lineTo(cx + 66, cy + 10)
      .lineTo(cx - 66, cy + 10)
      .closePath()
      .stroke();
    doc.circle(cx - 38, cy + 12, 9).stroke();
    doc.circle(cx + 38, cy + 12, 9).stroke();
    doc.restore();
  }
  doc.restore();
  doc.save().lineWidth(0.7).strokeColor(LINE);
  doc.roundedRect(photoX, photoY, photoW, photoH, 6).stroke();
  doc.restore();

  doc.font("Helvetica-Bold").fontSize(23).fillColor(INK);
  doc.text("CONTRAT DE LOCATION", 0, 118, {
    width: PAGE_W,
    align: "center",
    lineBreak: false,
  });
  doc.font("Helvetica-Bold").fontSize(9.6).fillColor(GOLD_DARK);
  doc.text(`N° ${input.number}`, 0, 151, {
    width: PAGE_W,
    align: "center",
    lineBreak: false,
  });
  doc.save().lineWidth(1.2).strokeColor(GOLD);
  doc.moveTo(MARGIN, 168).lineTo(RIGHT, 168).stroke();
  doc.restore();
}

function drawFooter(doc: PDFKit.PDFDocument, company: ContractPdfInput["company"]) {
  doc.save().lineWidth(1.2).strokeColor(GOLD);
  doc.moveTo(MARGIN, 764).lineTo(RIGHT, 764).stroke();
  doc.restore();

  const items = [
    { icon: iconPin, value: company.address },
    { icon: iconPhone, value: company.phone ? phoneLabel(company.phone) : undefined },
    { icon: iconMail, value: company.email },
    { icon: iconGlobe, value: company.website },
  ].filter((item) => Boolean(item.value));
  if (items.length === 0) return;

  const slot = (RIGHT - MARGIN) / items.length;
  items.forEach((item, index) => {
    const x = MARGIN + slot * index;
    item.icon(doc, x, 777);
    const value = fit(doc, item.value as string, slot - 20, "Helvetica", 7.6);
    doc.font("Helvetica").fontSize(7.6).fillColor(INK).text(value, x + 12, 778, {
      lineBreak: false,
    });
    if (index > 0) {
      doc.save().lineWidth(0.6).strokeColor(GOLD).moveTo(x - 8, 776).lineTo(x - 8, 789).stroke().restore();
    }
  });
}

// --- column sections --------------------------------------------------------

function columnHeader(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  title: string,
  icon: (d: PDFKit.PDFDocument, x: number, y: number) => void
) {
  topRounded(doc, x, y, w, 23, 6, INK);
  doc.save().lineWidth(1.8).strokeColor(GOLD);
  doc
    .moveTo(x + w * 0.62, y + 23)
    .bezierCurveTo(x + w * 0.78, y + 22, x + w * 0.9, y + 5, x + w - 1, y + 2)
    .stroke();
  doc.restore();
  icon(doc, x + 9, y + 6.5);
  doc.font("Helvetica-Bold").fontSize(9.4).fillColor("#FFFFFF");
  doc.text(title, x + 25, y + 7.2, { lineBreak: false });
}

function creamHeader(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  title: string,
  icon?: (d: PDFKit.PDFDocument, x: number, y: number) => void
) {
  doc.save();
  doc.roundedRect(x, y, w, 19, 3).fill(CREAM);
  doc.lineWidth(1.2).strokeColor(GOLD);
  doc
    .moveTo(x + w * 0.6, y + 19)
    .bezierCurveTo(x + w * 0.78, y + 18, x + w * 0.9, y + 4, x + w - 2, y + 2.5)
    .stroke();
  doc.restore();
  if (icon) icon(doc, x + 7, y + 4.5);
  doc.font("Helvetica-Bold").fontSize(8.4).fillColor(INK);
  doc.text(title, x + (icon ? 22 : 8), y + 5.4, { lineBreak: false });
}

function drawLeftColumn(doc: PDFKit.PDFDocument, input: ContractPdfInput) {
  const x = LEFT_X;
  const w = COL_W;
  const inner = x + 9;
  const innerW = w - 18;

  columnHeader(doc, x, TOP, w, "LE LOCATAIRE", iconPerson);

  let y = TOP + 32;
  const rowH = 14;
  const customer = input.customer;
  const fullName = customer.name?.trim() || "";
  let firstName = customer.firstName?.trim() || "";
  let lastName = customer.lastName?.trim() || "";
  if (!firstName && !lastName && fullName) {
    const parts = fullName.split(/\s+/);
    firstName = parts.length > 1 ? parts[0] : "";
    lastName = parts.length > 1 ? parts.slice(1).join(" ") : fullName;
  }

  field(doc, inner, y, innerW, "Nom :", lastName, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Prénom :", firstName, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Date de naissance :", customer.birthDate ? date(customer.birthDate) : null, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Téléphone :", customer.phone ? phoneLabel(customer.phone) : null, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Adresse au Maroc :", customer.address, 7.5);
  y += rowH - 3.2;
  dotted(doc, inner, x + w - 9, y + 6);
  y += 9;
  field(doc, inner, y, innerW, "Passeport / C.I.N N° :", customer.cin, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Délivré le :", customer.cinIssuedAt ? date(customer.cinIssuedAt) : null, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Permis de conduire N° :", customer.license, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Délivré le :", customer.licenseAt ? date(customer.licenseAt) : null, 7.5);
  y += rowH + 8;

  creamHeader(doc, x + 6, y, w - 12, "Le 2ème Conducteur déclaré", iconPerson);
  y += 29;
  const driver = input.secondDriver;
  field(doc, inner, y, innerW, "Nom / Prénom :", driver.name, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Permis de conduire N° :", driver.license, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Délivré le :", driver.licenseAt ? date(driver.licenseAt) : null, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "À :", driver.licensePlace, 7.5);
  y += rowH + 10;

  // Rental period, straight from the booking/contract dates.
  const rows: {
    icon: (d: PDFKit.PDFDocument, x: number, y: number) => void;
    label: string;
    value?: string | null;
  }[] = [
    { icon: iconCalendar, label: "Date et heure de départ :", value: dateTime(input.startAt) },
    { icon: iconClock, label: "Date et heure de retour :", value: dateTime(input.endAt) },
  ];
  for (const row of rows) {
    row.icon(doc, x + 10, y + 1);
    field(doc, x + 24, y, w - 33, row.label, row.value, 7.5);
    y += rowH + 1;
  }
  doc.font("Helvetica").fontSize(7.2).fillColor(MUTED);
  doc.text("Livré et rendu hors agence (voir conditions) :", inner, y, { lineBreak: false });
  y += 10;
  dotted(doc, inner, x + w - 9, y + 4);
  y += 10;
  iconCar(doc, x + 10, y);
  field(doc, x + 24, y, w - 33, "Véhicule rendu le :", input.returnedAt ? date(input.returnedAt) : null, 7.5);
  y += rowH;
  iconClock(doc, x + 10, y);
  field(doc, x + 24, y, w - 33, "Heure :", input.returnedAt ? dateTime(input.returnedAt).split(" à ")[1] : null, 7.5);
  y += rowH + 12;

  // Handwritten signatures only: the PDF never draws one.
  iconPen(doc, x + 10, y);
  doc.font("Helvetica-Bold").fontSize(8.8).fillColor(INK);
  doc.text("SIGNATURE DU CLIENT", x + 24, y + 0.5, { lineBreak: false });
  doc.font("Helvetica").fontSize(7).fillColor(MUTED);
  doc.text("Lu et approuvé", x + 24, y + 12, { lineBreak: false });
  y += 19;
  doc.save().lineWidth(0.8).strokeColor(LINE);
  doc.roundedRect(inner, y, innerW, 58, 4).stroke();
  doc.restore();
  if (input.signature) {
    try {
      doc.image(input.signature.png, inner + 6, y + 4, {
        fit: [innerW - 12, 50],
        align: "center",
        valign: "center",
      });
    } catch {
      // A signature that cannot be decoded must not break the whole export.
    }
  }
  y += 68;

  iconPen(doc, x + 10, y);
  doc.font("Helvetica-Bold").fontSize(8.8).fillColor(INK);
  doc.text("SIGNATURE ET CACHET DE L'AGENCE", x + 24, y + 0.5, { lineBreak: false });
  y += 19;
  doc.save().lineWidth(0.8).strokeColor(LINE);
  doc.roundedRect(inner, y, innerW, 58, 4).stroke();
  doc.restore();
  y += 70;

  doc.font("Helvetica-Bold").fontSize(7.5).fillColor(INK);
  doc.text("Fait à :", inner, y, { lineBreak: false });
  dotted(doc, inner + 26, inner + innerW * 0.52, y + 8);
  doc.text("le :", inner + innerW * 0.56, y, { lineBreak: false });
  dotted(doc, inner + innerW * 0.56 + 12, x + w - 9, y + 8);
}

function fuelGauge(doc: PDFKit.PDFDocument, x: number, y: number, level: number | null) {
  const cx = x + 37;
  const cy = y + 32;
  const r = 27;
  doc.save().lineWidth(1.1).strokeColor(INK);
  doc.path(`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`).stroke();
  // Ticks: 0 — 1/2 — 1.
  for (const [ratio, label] of [
    [0, "0"],
    [0.5, "1/2"],
    [1, "1"],
  ] as const) {
    const angle = Math.PI * (1 - ratio);
    const tx = cx + Math.cos(angle) * (r - 7);
    const ty = cy - Math.sin(angle) * (r - 7);
    doc.font("Helvetica-Bold").fontSize(6).fillColor(INK);
    doc.text(label, tx - 3, ty - 6, { lineBreak: false });
  }
  if (level !== null) {
    const angle = Math.PI * (1 - level);
    doc.lineWidth(1.6).strokeColor(GOLD_DARK);
    doc
      .moveTo(cx, cy)
      .lineTo(cx + Math.cos(angle) * (r - 4), cy - Math.sin(angle) * (r - 4))
      .stroke();
    doc.circle(cx, cy, 2).fill(GOLD_DARK);
  }
  doc.font("Helvetica-Bold").fontSize(6.8).fillColor(INK);
  doc.text("Carburant", cx - 18, cy + 5, { lineBreak: false });
  doc.restore();
}

// Top view of a car, nose up: rounded body, windshield, roof, rear window,
// mirrors and wheels. Damage points use body-relative coordinates (0..1).
function carTopView(doc: PDFKit.PDFDocument, x: number, y: number, w: number, h: number, damages: { x: number; y: number }[]) {
  const left = x + 22;
  const right = x + w - 22;
  const bodyW = right - left;
  const top = y + 2;
  const bottom = y + h - 2;
  const bodyH = bottom - top;

  doc.save();
  doc.lineWidth(1.1).strokeColor(INK);
  doc
    .path(
      `M ${left + 16} ${top} L ${right - 16} ${top} ` +
        `C ${right - 4} ${top} ${right} ${top + 7} ${right} ${top + 17} ` +
        `L ${right} ${bottom - 17} C ${right} ${bottom - 7} ${right - 6} ${bottom} ${right - 16} ${bottom} ` +
        `L ${left + 16} ${bottom} C ${left + 6} ${bottom} ${left} ${bottom - 7} ${left} ${bottom - 17} ` +
        `L ${left} ${top + 17} C ${left} ${top + 7} ${left + 4} ${top} ${left + 16} ${top} Z`
    )
    .stroke();

  // Hood and trunk seams.
  doc.lineWidth(0.7);
  doc
    .path(
      `M ${left} ${top + bodyH * 0.2} C ${left + bodyW * 0.3} ${top + bodyH * 0.17} ` +
        `${right - bodyW * 0.3} ${top + bodyH * 0.17} ${right} ${top + bodyH * 0.2}`
    )
    .stroke();
  doc
    .path(
      `M ${left} ${bottom - bodyH * 0.18} C ${left + bodyW * 0.3} ${bottom - bodyH * 0.15} ` +
        `${right - bodyW * 0.3} ${bottom - bodyH * 0.15} ${right} ${bottom - bodyH * 0.18}`
    )
    .stroke();

  // Windshield and rear window, tapering towards the narrower roof.
  doc.lineWidth(0.9);
  doc
    .path(
      `M ${left + 3} ${top + bodyH * 0.27} L ${right - 3} ${top + bodyH * 0.27} ` +
        `L ${right - 19} ${top + bodyH * 0.39} L ${left + 19} ${top + bodyH * 0.39} Z`
    )
    .stroke();
  doc
    .path(
      `M ${left + 19} ${top + bodyH * 0.61} L ${right - 19} ${top + bodyH * 0.61} ` +
        `L ${right - 3} ${top + bodyH * 0.73} L ${left + 3} ${top + bodyH * 0.73} Z`
    )
    .stroke();

  // Roof between the two windows.
  doc.roundedRect(left + 19, top + bodyH * 0.39, bodyW - 38, bodyH * 0.22, 5).stroke();

  // Mirrors and wheels.
  doc.lineWidth(0.8).roundedRect(left - 7, top + bodyH * 0.3, 7, 10, 2).stroke();
  doc.roundedRect(right, top + bodyH * 0.3, 7, 10, 2).stroke();
  doc.lineWidth(1).roundedRect(left - 4, top + bodyH * 0.14, 6, 16, 2.5).stroke();
  doc.roundedRect(right - 2, top + bodyH * 0.14, 6, 16, 2.5).stroke();
  doc.roundedRect(left - 4, bottom - bodyH * 0.14 - 16, 6, 16, 2.5).stroke();
  doc.roundedRect(right - 2, bottom - bodyH * 0.14 - 16, 6, 16, 2.5).stroke();

  for (const point of damages) {
    const px = left + point.x * bodyW;
    const py = top + point.y * bodyH;
    doc.lineWidth(1.2).strokeColor(DAMAGE);
    doc.circle(px, py, 3.4).stroke();
    doc
      .moveTo(px - 2.1, py - 2.1)
      .lineTo(px + 2.1, py + 2.1)
      .moveTo(px + 2.1, py - 2.1)
      .lineTo(px - 2.1, py + 2.1)
      .stroke();
  }
  doc.restore();
}

function fuelKind(fuel?: string | null): "SANS_PLOMB" | "SUPER" | "GASOIL" | null {
  const value = (fuel || "").toLowerCase();
  if (!value) return null;
  if (value.includes("diesel") || value.includes("gasoil")) return "GASOIL";
  if (value.includes("super")) return "SUPER";
  if (value.includes("essence") || value.includes("petrol") || value.includes("sans plomb")) {
    return "SANS_PLOMB";
  }
  return null;
}

function paymentLabel(method: string): { label: string; key: "check" | "card" | "cash" | "other" } {
  switch (method) {
    case "CHECK":
      return { label: "Chèque", key: "check" };
    case "CARD":
      return { label: "Carte de crédit", key: "card" };
    case "CASH":
      return { label: "Espèce", key: "cash" };
    case "BANK_TRANSFER":
      return { label: "Virement", key: "other" };
    default:
      return { label: "Autre", key: "other" };
  }
}

function drawRightColumn(doc: PDFKit.PDFDocument, input: ContractPdfInput) {
  const x = RIGHT_X;
  const w = COL_W;
  const inner = x + 9;
  const innerW = w - 18;

  columnHeader(doc, x, TOP, w, "LE VÉHICULE EN LOCATION", iconCar);

  let y = TOP + 32;
  const rowH = 14;
  const car = input.car;
  const model = [car.brand, car.model].filter(Boolean).join(" ");
  const fuel = fuelKind(car.fuel);
  field(doc, inner, y, innerW, "Marque / Modèle :", model, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Type / Genre :", car.category, 7.5);
  y += rowH;
  field(doc, inner, y, innerW, "Immatriculation :", car.plate, 7.5);
  y += rowH + 3;

  doc.font("Helvetica").fontSize(7.5).fillColor(INK);
  doc.text("Carburant :", inner, y, { lineBreak: false });
  const options = [
    { key: "SANS_PLOMB", label: "Sans plomb" },
    { key: "SUPER", label: "Super" },
    { key: "GASOIL", label: "Gasoil" },
  ] as const;
  let ox = inner + 56;
  for (const option of options) {
    checkbox(doc, ox, y + 0.4, 7, fuel === option.key);
    doc.font("Helvetica").fontSize(7.5).fillColor(INK);
    doc.text(option.label, ox + 10, y, { lineBreak: false });
    ox += 10 + doc.widthOfString(option.label) + 10;
  }
  y += 22;

  creamHeader(doc, x + 6, y, w - 12, "ÉTAT DU VÉHICULE À LA LIVRAISON", iconClipboard);
  y += 27;

  const level =
    input.state.fuelLevel === "0" ? 0 : input.state.fuelLevel === "1/2" ? 0.5 : input.state.fuelLevel === "1" ? 1 : null;
  fuelGauge(doc, inner, y, level);
  doc.save().lineWidth(0.5).strokeColor(LINE);
  doc.moveTo(inner + 82, y).lineTo(inner + 82, y + 52).stroke();
  doc.restore();

  const equipmentLabels: { key: string; label: string }[] = [
    { key: "RADIO", label: "Radio - CD" },
    { key: "GPS", label: "GPS" },
    { key: "MP3", label: "MP3" },
    { key: "SPARE", label: "Roue de secours + Kit" },
  ];
  const eqX = inner + 92;
  doc.font("Helvetica-Bold").fontSize(7.5).fillColor(INK);
  doc.text("Équipements :", eqX, y, { lineBreak: false });
  let eqY = y + 11;
  equipmentLabels.forEach((item) => {
    checkbox(doc, eqX, eqY, 7, input.state.equipment.includes(item.key));
    doc.font("Helvetica").fontSize(7.2).fillColor(INK);
    doc.text(item.label, eqX + 10, eqY - 0.4, { lineBreak: false });
    eqY += 10;
  });
  y += 70;

  const kmY = y + 14;
  doc.font("Helvetica-Bold").fontSize(7.5).fillColor(INK);
  doc.text("Km Départ", inner, y, { lineBreak: false });
  doc.save().lineWidth(0.8).strokeColor(LINE);
  doc.roundedRect(inner, kmY, 42, 20, 3).stroke();
  doc.restore();
  const kmStartText =
    input.state.kmStart !== null && input.state.kmStart !== undefined
      ? String(input.state.kmStart)
      : "";
  doc.font("Helvetica-Bold").fontSize(8.2).fillColor(INK);
  doc.text(kmStartText, inner, kmY + 6, { width: 42, align: "center", lineBreak: false });

  const kmW = 42;
  const rightBoxX = x + w - 9 - kmW;
  doc.font("Helvetica-Bold").fontSize(7.5).fillColor(INK);
  doc.text("Km Retour", rightBoxX, y, { lineBreak: false });
  doc.save().lineWidth(0.8).strokeColor(LINE);
  doc.roundedRect(rightBoxX, kmY, kmW, 20, 3).stroke();
  doc.restore();
  const kmReturnText =
    input.state.kmReturn !== null && input.state.kmReturn !== undefined
      ? String(input.state.kmReturn)
      : "";
  doc.font("Helvetica-Bold").fontSize(8.2).fillColor(INK);
  doc.text(kmReturnText, rightBoxX, kmY + 6, { width: kmW, align: "center", lineBreak: false });

  carTopView(doc, inner + 52, y + 2, w - 18 - 104, 60, input.state.damages);
  y += 72;

  doc.font("Helvetica-Bold").fontSize(7.5).fillColor(INK);
  doc.text("Observations avant départ / Déclarations au retour :", inner, y, { lineBreak: false });
  y += 11;
  let observationLines = 0;
  if (input.state.observations) {
    const lines = input.state.observations.split(/\r?\n/).slice(0, 2);
    for (const line of lines) {
      doc.font("Helvetica").fontSize(7.2).fillColor(INK);
      doc.text(fit(doc, line, innerW, "Helvetica", 7.2), inner, y, { lineBreak: false });
      y += 9.5;
      observationLines += 1;
    }
  }
  for (let index = observationLines; index < 3; index += 1) {
    dotted(doc, inner, x + w - 9, y + 5);
    y += 9.5;
  }
  y += 6;

  creamHeader(doc, x + 6, y, w - 12, "ASSURANCES", iconShield);
  y += 27;
  const assuranceRow = (label: string, checked: boolean) => {
    checkbox(doc, inner, y - 1, 7, checked);
    doc.font("Helvetica").fontSize(7.5).fillColor(INK);
    doc.text("OUI", inner + 10, y, { lineBreak: false });
    doc.text(label, inner + 34, y, { lineBreak: false });
    const noX = x + w - 9 - 7;
    checkbox(doc, noX, y - 1, 7, false);
    doc.font("Helvetica").fontSize(7.5).fillColor(INK);
    doc.text("NON", noX - 20, y, { lineBreak: false });
    doc.save().lineWidth(0.5).strokeColor(LINE);
    doc.moveTo(inner, y - 2).lineTo(x + w - 9, y - 2).stroke();
    doc.moveTo(inner + 29, y - 2).lineTo(inner + 29, y + 12).stroke();
    doc.moveTo(noX - 2.5, y - 2).lineTo(noX - 2.5, y + 12).stroke();
    doc.restore();
    y += 15;
    doc.save().lineWidth(0.5).strokeColor(LINE);
    doc.moveTo(inner, y - 3).lineTo(x + w - 9, y - 3).stroke();
    doc.restore();
  };
  assuranceRow("Tous risques (avec franchise)", input.insurance.allRisk);
  assuranceRow("Personnes transportées", input.insurance.passengers);

  doc.font("Helvetica").fontSize(7.2).fillColor(INK);
  doc.text(
    "Je reconnais avoir pris connaissance des conditions générales de location",
    inner,
    y + 1,
    { width: innerW, lineBreak: false }
  );
  doc.text("(voir au verso) et accepte de m'y conformer.", inner, y + 10, {
    width: innerW,
    lineBreak: false,
  });
  doc.font("Helvetica").fontSize(7.2).fillColor(INK);
  doc.text("Lu et approuvé", inner, y + 22, {
    width: innerW,
    align: "center",
    lineBreak: false,
  });
  doc.font("Helvetica-Bold").fontSize(7.2).fillColor(INK);
  doc.text("Signé : Le locataire", inner, y + 33, {
    width: innerW,
    align: "right",
    lineBreak: false,
  });
  y += 48;

  field(doc, inner, y, innerW, "Caution :", input.deposit > 0 ? money(input.deposit) : null, 7.5);
  y += 15;
  field(doc, inner, y, innerW, "Chèque N° :", input.checkNumber, 7.5);
  y += 15 + 8;

  creamHeader(doc, x + 6, y, w - 12, "RÈGLEMENT", iconCard);
  y += 27;
  const paid = input.payments.filter((payment) => payment.status === "PAID");
  const sums = { check: 0, card: 0, cash: 0, other: 0 };
  for (const payment of paid) {
    sums[paymentLabel(payment.method).key] += payment.amount;
  }
  const settlement: { label: string; key: keyof typeof sums }[] = [
    { label: "Chèque :", key: "check" },
    { label: "Carte de crédit :", key: "card" },
    { label: "Espèce :", key: "cash" },
  ];
  for (const line of settlement) {
    field(doc, inner, y, innerW, line.label, sums[line.key] > 0 ? money(sums[line.key]) : null, 7.5);
    y += rowH + 1;
  }
  if (sums.other > 0) {
    field(doc, inner, y, innerW, "Autre :", money(sums.other), 7.5);
    y += rowH;
  }
  if (input.paymentNote) {
    doc.font("Helvetica").fontSize(7).fillColor(MUTED);
    doc.text(fit(doc, input.paymentNote, innerW, "Helvetica", 7), inner, y + 3, {
      lineBreak: false,
    });
  }
}

function drawWatermark(doc: PDFKit.PDFDocument) {
  doc.save();
  doc.rotate(-32, { origin: [PAGE_W / 2, PAGE_H / 2] });
  doc.font("Helvetica-Bold").fontSize(72).fillColor(GOLD_DARK).opacity(0.1);
  doc.text("ANNULÉ", 0, PAGE_H / 2 - 36, { width: PAGE_W, align: "center" });
  doc.restore();
  doc.opacity(1);
}

// --- bilingual terms verso --------------------------------------------------

function wrapLines(
  doc: PDFKit.PDFDocument,
  text: string,
  width: number,
  font: string,
  size: number
): string[] {
  doc.font(font).fontSize(size);
  const output: string[] = [];
  for (const paragraph of text.replace(/\r/g, "").split("\n")) {
    if (!paragraph.trim()) {
      output.push("");
      continue;
    }
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (doc.widthOfString(candidate) <= width) {
        line = candidate;
      } else {
        if (line) output.push(line);
        line = word;
      }
    }
    if (line) output.push(line);
  }
  return output;
}

type TermsLine = {
  text: string;
  font: string;
  size: number;
  leading: number;
  gapAfter: number;
  inset: boolean;
  bullet: boolean;
};

function arabicVisualText(text: string): string {
  const tokens: string[] = [];
  for (const part of text.match(/\s+|\S+/g) || []) {
    if (/^\s+$/.test(part)) {
      tokens.push(part);
      continue;
    }
    const number = /^(\d+(?:[.,]\d+)*)([.:])?$/.exec(part);
    if (number) {
      tokens.push(number[1]);
      if (number[2]) tokens.push(number[2]);
    } else {
      tokens.push(part);
    }
  }
  return tokens.reverse().join("");
}

function actualTextContent(text: string): string {
  const hex = Buffer.from(`\ufeff${text}`, "utf16le").swap16().toString("hex").toUpperCase();
  return `/Span << /ActualText <${hex}> >> BDC`;
}

function drawArabicLine(
  doc: PDFKit.PDFDocument,
  text: string,
  x: number,
  y: number,
  width: number,
  font: string,
  size: number
) {
  doc.save();
  doc.font(font).fontSize(size).fillColor("#000000");
  doc.addContent(actualTextContent(text));
  doc.text(arabicVisualText(text), x, y, { width, align: "right", lineBreak: false });
  doc.addContent("EMC");
  doc.restore();
}

function layoutTermsColumn(
  doc: PDFKit.PDFDocument,
  article: ContractTermsArticle,
  side: "fr" | "ar"
): TermsLine[] {
  const arabic = side === "ar";
  const content = article[side];
  const bodyFont = arabic ? "ContractArabic" : "Helvetica";
  const boldFont = arabic ? "ContractArabicBold" : "Helvetica-Bold";
  const bodySize = arabic ? TERMS_AR_SIZE : TERMS_FR_SIZE;
  const bodyLeading = arabic ? TERMS_AR_LEADING : TERMS_FR_LEADING;
  const titleSize = arabic ? TERMS_AR_TITLE_SIZE : TERMS_FR_TITLE_SIZE;
  const titleLeading = arabic ? TERMS_AR_TITLE_LEADING : TERMS_FR_TITLE_LEADING;
  const lines: TermsLine[] = [];

  const push = (
    text: string,
    font: string,
    size: number,
    leading: number,
    gapAfter: number,
    inset: boolean,
    bullet = false
  ) => {
    const wrapped = wrapLines(doc, text, TERMS_COL_W - (inset ? 7 : 0), font, size);
    wrapped.forEach((line, index) => {
      lines.push({
        text: line,
        font,
        size,
        leading,
        gapAfter: index === wrapped.length - 1 ? gapAfter : 0,
        inset,
        bullet: bullet && index === 0,
      });
    });
  };

  push(content.title, boldFont, titleSize, titleLeading, TERMS_TITLE_GAP, false);
  for (const section of content.sections) {
    if (section.heading) {
      push(section.heading, boldFont, bodySize, bodyLeading, TERMS_HEADING_GAP, true);
    }
    for (const item of section.items) {
      push(item, bodyFont, bodySize, bodyLeading, TERMS_ITEM_GAP, true, true);
    }
  }
  return lines;
}

function drawTermsColumn(
  doc: PDFKit.PDFDocument,
  lines: TermsLine[],
  side: "fr" | "ar",
  startY: number
): number {
  const arabic = side === "ar";
  const x = arabic ? TERMS_RIGHT_X : TERMS_MARGIN;
  let y = startY;
  for (const line of lines) {
    if (line.bullet) {
      doc.font("Helvetica").fontSize(line.size).fillColor("#000000");
      doc.text("•", arabic ? x + TERMS_COL_W - 4.5 : x, y + 0.2, { lineBreak: false });
    }
    const lineX = arabic ? x : x + (line.inset ? 7 : 0);
    const lineWidth = TERMS_COL_W - (line.inset ? 7 : 0);
    if (arabic) {
      drawArabicLine(doc, line.text, lineX, y, lineWidth, line.font, line.size);
    } else {
      doc.font(line.font).fontSize(line.size).fillColor("#000000");
      doc.text(line.text, lineX, y, { lineBreak: false });
    }
    y += line.leading + line.gapAfter;
  }
  return y;
}

function drawTermsPage(
  doc: PDFKit.PDFDocument,
  input: ContractPdfInput,
  logoImage: Buffer | null
) {
  doc.addPage({ size: [PAGE_W, PAGE_H], margin: 0 });
  doc.save().rect(0, 0, PAGE_W, PAGE_H).fill("#FFFFFF").restore();

  if (logoImage) {
    const width = 102;
    const height = width / LOGO_RATIO;
    doc.image(logoImage, TERMS_MARGIN, 16, { width, height });
  }
  doc.font("Helvetica-Bold").fontSize(8.2).fillColor("#000000");
  doc.text(`CONTRAT N° ${input.number}`, TERMS_MARGIN, 27, {
    width: PAGE_W - TERMS_MARGIN * 2,
    align: "right",
    lineBreak: false,
  });
  doc.save().lineWidth(0.55).strokeColor("#000000");
  doc.moveTo(TERMS_MARGIN, 58).lineTo(PAGE_W - TERMS_MARGIN, 58).stroke();
  doc.restore();

  doc.font("Helvetica-Bold").fontSize(10.2).fillColor("#000000");
  doc.text("CONDITIONS GÉNÉRALES DE LOCATION", TERMS_MARGIN, 70, { lineBreak: false });
  drawArabicLine(
    doc,
    "الشروط العامة لكراء السيارات",
    TERMS_RIGHT_X,
    68.5,
    TERMS_COL_W,
    "ContractArabicBold",
    11
  );

  doc.save().lineWidth(0.45).strokeColor("#000000");
  doc.moveTo(PAGE_W / 2, TERMS_TOP - 5).lineTo(PAGE_W / 2, TERMS_BOTTOM).stroke();
  doc.restore();

  let y = TERMS_TOP;
  CONTRACT_TERMS.forEach((article, index) => {
    const french = layoutTermsColumn(doc, article, "fr");
    const arabic = layoutTermsColumn(doc, article, "ar");
    const frenchEnd = drawTermsColumn(doc, french, "fr", y);
    const arabicEnd = drawTermsColumn(doc, arabic, "ar", y);
    y = Math.max(frenchEnd, arabicEnd);
    if (index < CONTRACT_TERMS.length - 1) {
      doc.save().lineWidth(0.3).strokeColor("#000000");
      doc.moveTo(TERMS_MARGIN, y + 1).lineTo(PAGE_W - TERMS_MARGIN, y + 1).stroke();
      doc.restore();
      y += TERMS_ARTICLE_GAP;
    }
  });

  if (y > TERMS_BOTTOM + 0.01) {
    throw new Error("Les conditions générales dépassent une page A4.");
  }
}

/**
 * Separate admin annex recording who signed, when, how, and the hashes that
 * make later edits detectable. It never repeats the drawn signature.
 */
function drawSignatureCertificate(
  doc: PDFKit.PDFDocument,
  input: ContractPdfInput,
  logoImage: Buffer | null,
  pageNumber: number,
  addPage = true
) {
  const signature = input.signature;
  if (!signature) return;

  if (addPage) doc.addPage({ size: [PAGE_W, PAGE_H], margin: 0 });
  doc.save().rect(0, 0, PAGE_W, 44).fill(INK);
  doc.restore();
  if (logoImage) {
    const width = 62;
    const height = width / LOGO_RATIO;
    doc.image(logoImage, MARGIN - 5 + (74 - width) / 2, 4 + (36 - height) / 2, {
      width,
      height,
    });
  }
  doc.font("Helvetica-Bold").fontSize(8.6).fillColor("#FFFFFF");
  doc.text(`CERTIFICAT DE SIGNATURE — ${input.number}`, 0, 16, {
    width: PAGE_W - MARGIN,
    align: "right",
    lineBreak: false,
  });
  doc.save().lineWidth(1).strokeColor(GOLD);
  doc.moveTo(0, 44).lineTo(PAGE_W, 44).stroke();
  doc.restore();

  doc.font("Helvetica-Bold").fontSize(15).fillColor(INK);
  doc.text("CERTIFICAT DE SIGNATURE ÉLECTRONIQUE", MARGIN, 64, { lineBreak: false });
  doc.font("Helvetica").fontSize(8.4).fillColor(MUTED);
  doc.text(`Contrat de location n° ${input.number}`, MARGIN, 86, { lineBreak: false });

  const label = (text: string, x: number, y: number, w: number) => {
    doc.font("Helvetica-Bold").fontSize(7).fillColor(MUTED).text(text, x, y, {
      width: w,
      lineBreak: false,
    });
  };

  let y = 108;
  const halfW = (RIGHT - MARGIN - 16) / 2;
  label("SIGNATAIRE", MARGIN, y, halfW);
  label("DATE ET HEURE (UTC)", MARGIN + halfW + 16, y, halfW);
  doc.font("Helvetica").fontSize(9).fillColor(INK);
  doc.text(signature.signerName, MARGIN, y + 11, { width: halfW, lineBreak: false });
  doc.text(signature.signedAt.toISOString().replace("T", " ").slice(0, 19) + " UTC", MARGIN + halfW + 16, y + 11, {
    width: halfW,
    lineBreak: false,
  });
  y += 30;

  label("MODE DE SIGNATURE", MARGIN, y, RIGHT - MARGIN);
  doc.font("Helvetica").fontSize(8.4).fillColor(INK);
  doc.text(
    signature.source === "LINK"
      ? "Lien de signature à distance — signature manuscrite numérisée sur l'appareil du client."
      : "Signature recueillie en agence sur l'appareil de l'agence, en présence du client.",
    MARGIN,
    y + 11,
    { width: RIGHT - MARGIN }
  );
  y = doc.y + 12;

  label("CONSENTEMENT DU SIGNATAIRE", MARGIN, y, RIGHT - MARGIN);
  doc.font("Helvetica").fontSize(7.8).fillColor(INK);
  doc.text(signature.consentText, MARGIN, y + 11, { width: RIGHT - MARGIN, lineBreak: true });
  y = doc.y + 14;

  // Hash block: light card so the technical evidence reads as an annex.
  const boxTop = y;
  const innerX = MARGIN + 10;
  const innerW = RIGHT - MARGIN - 20;
  let rowY = boxTop + 11;
  const hashRow = (title: string, value: string) => {
    doc.font("Helvetica-Bold").fontSize(6.8).fillColor(MUTED).text(title, innerX, rowY, {
      lineBreak: false,
    });
    doc.font("Helvetica").fontSize(6.9).fillColor(INK).text(value, innerX, rowY + 9.5, {
      width: innerW,
      lineBreak: true,
    });
    rowY = doc.y + 9;
  };
  doc.font("Helvetica-Bold").fontSize(8).fillColor(INK).text("PREUVES TECHNIQUES", innerX, boxTop + 11, {
    lineBreak: false,
  });
  rowY = boxTop + 25;
  hashRow("Empreinte SHA-256 du contrat présenté au client", signature.presentedHash);
  hashRow("Empreinte SHA-256 du dessin de signature", signature.signatureHash);
  hashRow(
    "Adresse IP (HMAC-SHA-256, non réversible)",
    signature.ipHash || "Non enregistrée"
  );
  hashRow("Navigateur du signataire", signature.userAgent || "Non enregistré");
  doc.save().lineWidth(0.8).strokeColor(LINE);
  doc.roundedRect(MARGIN, boxTop, RIGHT - MARGIN, rowY - boxTop + 2, 5).stroke();
  doc.restore();
  y = rowY + 18;

  doc.font("Helvetica-Bold").fontSize(7.6).fillColor(INK);
  doc.text("VALEUR JURIDIQUE", MARGIN, y, { lineBreak: false });
  doc.font("Helvetica").fontSize(7.2).fillColor(MUTED);
  doc.text(
    "Signature électronique avancée au sens de la loi n° 43-20 relative à la confiance dans les " +
      "services de confiance pour les transactions électroniques. Ce dispositif ne constitue pas " +
      "une signature électronique qualifiée délivrée par un prestataire de confiance accrédité ; " +
      "ce niveau exige un certificat délivré par un prestataire agréé.",
    MARGIN,
    y + 11,
    { width: RIGHT - MARGIN }
  );
  y = doc.y + 8;
  doc.text(
    "Toute modification du fichier après signature change son empreinte SHA-256. L'empreinte du " +
      "PDF signé est conservée dans le journal du contrat et affichée dans l'espace " +
      "d'administration Nombre Cars.",
    MARGIN,
    y,
    { width: RIGHT - MARGIN }
  );

  drawFooter(doc, input.company);
  doc.font("Helvetica").fontSize(7).fillColor(MUTED);
  doc.text(`Page ${pageNumber} / ${pageNumber}`, 0, PAGE_H - 30, {
    width: PAGE_W - MARGIN,
    align: "right",
    lineBreak: false,
  });
}

export function renderSignatureCertificatePdf(input: ContractPdfInput): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    if (!input.signature) {
      reject(new Error("Signature certificate requires a signature."));
      return;
    }
    const doc = new PDFDocument({
      size: [PAGE_W, PAGE_H],
      margin: 0,
      autoFirstPage: true,
      bufferPages: true,
      info: {
        Title: `Certificat de signature ${input.number}`,
        Author: "Nombre Cars",
        Subject: `Certificat du contrat ${input.number}`,
        Creator: "Nombre Cars",
        CreationDate: input.renderedAt ?? new Date(),
      },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    try {
      drawSignatureCertificate(doc, input, logo(), 1, false);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

// ---------------------------------------------------------------------------

export function renderContractPdf(input: ContractPdfInput): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [PAGE_W, PAGE_H],
      margin: 0,
      autoFirstPage: true,
      bufferPages: true,
      info: {
        Title: `Contrat de location ${input.number}`,
        Author: "Nombre Cars",
        Subject: `Contrat ${input.number} — ${input.car.brand ?? ""} ${input.car.model ?? ""}`,
        Creator: "Nombre Cars",
        CreationDate: input.renderedAt ?? new Date(),
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    try {
      const logoImage = logo();
      doc.registerFont("ContractArabic", ARABIC_FONT_PATH);
      doc.registerFont("ContractArabicBold", ARABIC_BOLD_FONT_PATH);
      drawHeader(doc, input, logoImage);

      doc.save().lineWidth(0.9).strokeColor(GOLD);
      doc.roundedRect(LEFT_X, TOP, COL_W, COLUMN_BOTTOM - TOP, 6).stroke();
      doc.roundedRect(RIGHT_X, TOP, COL_W, COLUMN_BOTTOM - TOP, 6).stroke();
      doc.restore();

      drawLeftColumn(doc, input);
      drawRightColumn(doc, input);
      drawFooter(doc, input.company);

      if (input.status === "CANCELLED") drawWatermark(doc);

      drawTermsPage(doc, input, printLogo());

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
