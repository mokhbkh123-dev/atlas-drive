#!/usr/bin/env node

import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import sharp from "sharp";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DESTINATIONS_DIR = path.join(PROJECT_ROOT, "public", "destinations");
const MEDIA_DIR = path.join(DESTINATIONS_DIR, "media");
const MANIFEST_PATH = path.join(MEDIA_DIR, "manifest.json");

const SLUGS = ["taghazout", "imsouane", "tamraght", "anza", "aourir", "tamri"];
const STILL_FORMATS = [
  { id: "website", width: 1600, height: 1000 },
  { id: "facebook", width: 1200, height: 630 },
  { id: "instagram", width: 1080, height: 1080 },
  { id: "story", width: 1080, height: 1920 },
];
const REEL_FORMAT = { id: "reel", width: 1080, height: 1920 };
const JPEG_OPTIONS = { quality: 84, mozjpeg: true };
const PADDING_COLOR = "#0B1220";
const SUPPORTED_SOURCE_FORMATS = new Set(["jpeg", "png", "webp", "tiff", "avif"]);

const CREDITS = {
  taghazout: {
    author: "Heather Cowper",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Panorama_beach_at_Taghazout.jpg",
    authorUrl: "https://www.heatheronhertravels.com/",
    changes: "recadrage et compression",
  },
  imsouane: {
    author: "Mounir Neddi",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Imsouane_beach_Morocco_12.jpg",
    changes: "recadrage et compression",
  },
  tamraght: {
    author: "Roy Egloff",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:MA.SS.Tamraght_1404_16x9-R_6K.jpg",
    changes: "recadrage et compression",
  },
  anza: {
    author: "Ulises Icardi",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mezquita_en_Anza_(entre_Agadir_y_Aourir).jpg",
    changes: "recadrage et compression",
  },
  aourir: {
    author: "Ulises Icardi",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Playa_Roches_du_Diable_(Aourir).jpg",
    changes: "recadrage et compression",
  },
  tamri: {
    author: "karel291",
    license: "CC BY 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tamri,_Morocco_-_panoramio_(3).jpg",
    changes: "recadrage et compression",
  },
};

const BRIEFS = [
  "car with surfboards on roof",
  "car at Taghazout beach",
  "car at Imsouane Bay",
  "car on a coastal road",
  "car with surfers",
  "car at sunset",
  "car during a surf road trip",
];

function usage() {
  return [
    "Usage:",
    "  node scripts/prepare-surf-media.mjs",
    "  node scripts/prepare-surf-media.mjs --input <directory> --manifest <json-file>",
    "",
    "Default mode creates the 24 licensed background stills and media/manifest.json.",
    "Import mode reads approved local campaign photos; source paths are relative to",
    "--input (or absolute paths inside it). URLs and the six source JPGs are rejected.",
  ].join("\n");
}

function parseArgs(argv) {
  if (argv.length === 0) return { mode: "background" };
  if (argv.length === 1 && argv[0] === "--help") {
    return { mode: "help" };
  }

  const values = {};
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag !== "--input" && flag !== "--manifest") {
      throw new Error(`Unknown argument: ${flag}\n${usage()}`);
    }
    if (Object.hasOwn(values, flag)) {
      throw new Error(`Duplicate argument: ${flag}\n${usage()}`);
    }
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`Missing value for ${flag}\n${usage()}`);
    }
    if (isUrlLike(value)) {
      throw new Error(`${flag} must be a local path; URLs are not accepted.`);
    }
    values[flag] = value;
    index += 1;
  }

  if (!Object.hasOwn(values, "--input") || !Object.hasOwn(values, "--manifest")) {
    throw new Error(`--input and --manifest must be supplied together.\n${usage()}`);
  }

  return {
    mode: "campaign",
    inputDir: path.resolve(process.cwd(), values["--input"]),
    manifestPath: path.resolve(process.cwd(), values["--manifest"]),
  };
}

function isUrlLike(value) {
  return /^(?:[a-z][a-z\d+.-]*:\/\/|\/\/)/i.test(value) || /^(?:https?|ftp|ftps|file|data|blob):/i.test(value);
}

function isIsoDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/.exec(value);
  if (!match) return false;

  const [, yearText, monthText, dayText, hourText, minuteText, secondText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (month < 1 || month > 12) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > daysInMonth) return false;

  if (hourText !== undefined) {
    if (Number(hourText) > 23 || Number(minuteText) > 59 || Number(secondText) > 59) return false;
  }
  return Number.isFinite(Date.parse(value));
}

function safeIdFromBrief(brief) {
  const base = brief
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

  if (base) return base;
  const digest = createHash("sha256").update(brief.trim()).digest("hex").slice(0, 10);
  return `campaign-${digest}`;
}

function comparablePath(filePath) {
  const resolved = path.resolve(filePath);
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

function isWithinDirectory(directory, candidate) {
  const relative = path.relative(directory, candidate);
  return relative === "" || (relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}

function requireNonEmptyString(entry, field, index, errors) {
  if (typeof entry[field] !== "string" || entry[field].trim() === "") {
    errors.push(`Entry ${index + 1}: ${field} is required and must be a non-empty string.`);
    return false;
  }
  return true;
}

async function readJson(filePath, label) {
  let contents;
  try {
    contents = await readFile(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") throw new Error(`${label} not found: ${filePath}`);
    throw error;
  }
  try {
    return JSON.parse(contents.replace(/^\uFEFF/, ""));
  } catch (error) {
    throw new Error(`${label} is not valid JSON: ${error.message}`);
  }
}

async function existingBytes(filePath) {
  try {
    return await readFile(filePath);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function writeBytesIfChanged(filePath, bytes) {
  const existing = await existingBytes(filePath);
  if (existing?.equals(bytes)) return false;

  await mkdir(path.dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
  try {
    await writeFile(temporaryPath, bytes, { flag: "wx" });
    await rename(temporaryPath, filePath);
  } finally {
    await rm(temporaryPath, { force: true }).catch(() => {});
  }
  return true;
}

function cropPipeline(sourcePath, format) {
  return sharp(sourcePath)
    .rotate()
    .resize({
      width: format.width,
      height: format.height,
      fit: "cover",
      position: sharp.strategy.attention,
      withoutEnlargement: true,
    });
}

async function renderCrop(sourcePath, format) {
  let rendered = await cropPipeline(sourcePath, format)
    .jpeg(JPEG_OPTIONS)
    .toBuffer({ resolveWithObject: true });

  if (rendered.info.width === format.width && rendered.info.height === format.height) {
    return rendered.data;
  }

  // The cleared backgrounds are 1600x1000. Without enlargement, square and
  // vertical covers can be shorter than their target canvas. Pad the finished,
  // unenlarged crop rather than upscaling it or changing the required settings.
  const verticalPadding = format.height - rendered.info.height;
  const horizontalPadding = format.width - rendered.info.width;
  if (verticalPadding < 0 || horizontalPadding < 0) {
    throw new Error(`Unexpected crop size for ${format.id}: ${rendered.info.width}x${rendered.info.height}`);
  }

  rendered = await cropPipeline(sourcePath, format)
    .extend({
      top: Math.floor(verticalPadding / 2),
      bottom: Math.ceil(verticalPadding / 2),
      left: Math.floor(horizontalPadding / 2),
      right: Math.ceil(horizontalPadding / 2),
      background: PADDING_COLOR,
    })
    .jpeg(JPEG_OPTIONS)
    .toBuffer({ resolveWithObject: true });

  if (rendered.info.width !== format.width || rendered.info.height !== format.height) {
    throw new Error(`Could not produce ${format.id} at ${format.width}x${format.height} without enlargement.`);
  }
  return rendered.data;
}

function formatMetadata() {
  return {
    website: {
      width: 1600,
      height: 1000,
      mime: "image/jpeg",
      status: "generated",
      generated: true,
    },
    facebook: {
      width: 1200,
      height: 630,
      mime: "image/jpeg",
      status: "generated",
      generated: true,
    },
    instagram: {
      width: 1080,
      height: 1080,
      mime: "image/jpeg",
      status: "generated",
      generated: true,
    },
    story: {
      width: 1080,
      height: 1920,
      mime: "image/jpeg",
      status: "generated",
      generated: true,
    },
    reel: {
      width: REEL_FORMAT.width,
      height: REEL_FORMAT.height,
      mime: "video/mp4",
      status: "video-source-required",
      generated: false,
    },
  };
}

function buildManifest(generatedAt) {
  const assets = [];
  for (const slug of SLUGS) {
    for (const format of STILL_FORMATS) {
      assets.push({
        slug,
        format: format.id,
        path: `/destinations/media/${slug}/${format.id}.jpg`,
        width: format.width,
        height: format.height,
        vehicleIncluded: false,
        vehicleModel: null,
        vehicleColor: null,
        accessoryClaims: [],
        credit: CREDITS[slug],
      });
    }
  }

  return {
    schemaVersion: 1,
    generatedAt,
    brand: "Nombre Cars",
    assetCount: assets.length,
    videoGenerated: false,
    formats: formatMetadata(),
    processing: {
      fit: "cover",
      position: "attention",
      withoutEnlargement: true,
      quality: JPEG_OPTIONS.quality,
      mozjpeg: JPEG_OPTIONS.mozjpeg,
      paddingColor: PADDING_COLOR,
      paddingPolicy: "pad only when an unenlarged source cannot fill the target canvas",
    },
    briefs: BRIEFS,
    briefStatus: {
      status: "concepts-only",
      vehicleAssetsGenerated: false,
      sourceRequirement: "owner-approved-real-vehicle-photo-required",
      accessoryClaims: [],
      note: "The roof-board brief is not evidence of a roof rack or included surf accessory. Default assets are licensed backgrounds only.",
    },
    assets,
    vehicleImportRequirements: ["vehicleModel", "vehicleColor", "capturedBy", "rightsConfirmed", "approvedAt"],
  };
}

async function verifyBackgroundSources() {
  for (const slug of SLUGS) {
    const sourcePath = path.join(DESTINATIONS_DIR, `${slug}.jpg`);
    const sourceStat = await stat(sourcePath).catch((error) => {
      if (error.code === "ENOENT") throw new Error(`Required background source is missing: ${sourcePath}`);
      throw error;
    });
    if (!sourceStat.isFile()) throw new Error(`Required background source is not a file: ${sourcePath}`);
    const metadata = await sharp(sourcePath).rotate().metadata();
    if (metadata.format !== "jpeg") {
      throw new Error(`Required background source must be a JPEG: ${sourcePath}`);
    }
  }
}

async function prepareBackgrounds() {
  await verifyBackgroundSources();
  let changedFiles = 0;

  for (const slug of SLUGS) {
    const sourcePath = path.join(DESTINATIONS_DIR, `${slug}.jpg`);
    for (const format of STILL_FORMATS) {
      const outputPath = path.join(MEDIA_DIR, slug, `${format.id}.jpg`);
      if (comparablePath(outputPath) === comparablePath(sourcePath)) {
        throw new Error(`Refusing to overwrite background source: ${sourcePath}`);
      }
      const bytes = await renderCrop(sourcePath, format);
      if (await writeBytesIfChanged(outputPath, bytes)) changedFiles += 1;
    }
  }

  const candidate = buildManifest(new Date().toISOString());
  const previous = await readJson(MANIFEST_PATH, "Existing media manifest").catch((error) => {
    if (error.message.startsWith("Existing media manifest not found:")) return null;
    throw error;
  });
  if (previous && typeof previous === "object" && !Array.isArray(previous)) {
    const { generatedAt: previousGeneratedAt, ...previousContent } = previous;
    const candidateContent = { ...candidate };
    delete candidateContent.generatedAt;
    if (isDeepStrictEqual(previousContent, candidateContent) && typeof previousGeneratedAt === "string") {
      candidate.generatedAt = previousGeneratedAt;
    }
  }

  const manifestBytes = Buffer.from(`${JSON.stringify(candidate, null, 2)}\n`);
  if (await writeBytesIfChanged(MANIFEST_PATH, manifestBytes)) changedFiles += 1;

  console.log(`Prepared and verified ${SLUGS.length * STILL_FORMATS.length} background stills (${changedFiles} files changed).`);
  console.log(`Manifest: ${path.relative(PROJECT_ROOT, MANIFEST_PATH)}`);
  console.log("Reel: not generated; status is video-source-required.");
}

async function validateCampaignManifest(options) {
  const inputStat = await stat(options.inputDir).catch((error) => {
    if (error.code === "ENOENT") throw new Error(`--input directory not found: ${options.inputDir}`);
    throw error;
  });
  if (!inputStat.isDirectory()) throw new Error(`--input must be a directory: ${options.inputDir}`);

  const entries = await readJson(options.manifestPath, "Campaign manifest");
  if (!Array.isArray(entries)) {
    throw new Error("Campaign manifest rejected; no files were written: the JSON root must be an array.");
  }

  const errors = [];
  const validated = [];
  const outputOwners = new Map();
  const protectedSources = new Set(SLUGS.map((slug) => comparablePath(path.join(DESTINATIONS_DIR, `${slug}.jpg`))));

  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`Entry ${index + 1}: each entry must be an object.`);
      continue;
    }

    const valid = {};
    for (const field of ["source", "slug", "brief", "vehicleModel", "vehicleColor", "capturedBy", "approvedAt"]) {
      if (requireNonEmptyString(entry, field, index, errors)) valid[field] = entry[field].trim();
    }
    if (entry.rightsConfirmed !== true) {
      errors.push(`Entry ${index + 1}: rightsConfirmed must be true; owner-approved rights are required.`);
    }
    if (valid.slug && !SLUGS.includes(valid.slug)) {
      errors.push(`Entry ${index + 1}: slug must be one of ${SLUGS.join(", ")}.`);
    }
    if (valid.approvedAt && !isIsoDate(valid.approvedAt)) {
      errors.push(`Entry ${index + 1}: approvedAt must be a valid ISO 8601 date (YYYY-MM-DD or an ISO date-time).`);
    }
    if (valid.source && isUrlLike(valid.source)) {
      errors.push(`Entry ${index + 1}: source must be a local file; URLs are not accepted.`);
    }

    if (Object.keys(valid).length === 7 && SLUGS.includes(valid.slug) && isIsoDate(valid.approvedAt) && !isUrlLike(valid.source)) {
      const safeId = safeIdFromBrief(valid.brief);
      const outputKey = `${valid.slug}/${safeId}`;
      if (outputOwners.has(outputKey)) {
        errors.push(`Entry ${index + 1}: duplicate brief for ${valid.slug}; safe-id "${safeId}" is already used by entry ${outputOwners.get(outputKey)}.`);
      } else {
        outputOwners.set(outputKey, index + 1);
      }
      validated.push({ ...valid, safeId });
    }
  }

  if (errors.length > 0) {
    throw new Error(`Campaign manifest rejected; no files were written:\n${errors.map((error) => `- ${error}`).join("\n")}`);
  }

  let realInputDir;
  try {
    realInputDir = await realpath(options.inputDir);
  } catch (error) {
    throw new Error(`Cannot resolve --input directory: ${error.message}`);
  }

  for (let index = 0; index < validated.length; index += 1) {
    const entry = validated[index];
    const candidatePath = path.isAbsolute(entry.source)
      ? path.resolve(entry.source)
      : path.resolve(realInputDir, entry.source);

    let sourcePath;
    try {
      sourcePath = await realpath(candidatePath);
    } catch (error) {
      if (error.code === "ENOENT") {
        throw new Error(`Campaign manifest rejected; no files were written:\n- Entry ${index + 1}: source file not found: ${entry.source}`);
      }
      throw error;
    }

    if (!isWithinDirectory(realInputDir, sourcePath)) {
      throw new Error(`Campaign manifest rejected; no files were written:\n- Entry ${index + 1}: source must stay inside --input.`);
    }
    if (protectedSources.has(comparablePath(sourcePath))) {
      throw new Error(`Campaign manifest rejected; no files were written:\n- Entry ${index + 1}: the six surf background JPGs are protected and cannot be campaign sources.`);
    }

    const sourceStat = await stat(sourcePath);
    if (!sourceStat.isFile()) {
      throw new Error(`Campaign manifest rejected; no files were written:\n- Entry ${index + 1}: source must be a regular file.`);
    }

    const metadata = await sharp(sourcePath).rotate().metadata();
    if (!SUPPORTED_SOURCE_FORMATS.has(metadata.format)) {
      throw new Error(`Campaign manifest rejected; no files were written:\n- Entry ${index + 1}: source must be a supported still image (JPEG, PNG, WebP, TIFF or AVIF).`);
    }

    const outputDir = path.join(MEDIA_DIR, "campaign", entry.slug);
    const outputPaths = STILL_FORMATS.map((format) => path.join(outputDir, `${entry.safeId}.${format.id}.jpg`));
    if (outputPaths.some((outputPath) => comparablePath(outputPath) === comparablePath(sourcePath))) {
      throw new Error(`Campaign manifest rejected; no files were written:\n- Entry ${index + 1}: source conflicts with a generated output path.`);
    }
    entry.sourcePath = sourcePath;
    entry.outputPaths = outputPaths;
  }

  return validated;
}

async function prepareCampaign(options) {
  const entries = await validateCampaignManifest(options);
  let changedFiles = 0;

  for (const entry of entries) {
    for (let index = 0; index < STILL_FORMATS.length; index += 1) {
      const bytes = await renderCrop(entry.sourcePath, STILL_FORMATS[index]);
      if (await writeBytesIfChanged(entry.outputPaths[index], bytes)) changedFiles += 1;
    }
  }

  console.log(`Prepared and verified ${entries.length * STILL_FORMATS.length} approved campaign stills (${changedFiles} files changed).`);
  console.log("Reel: not generated; status is video-source-required.");
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.mode === "help") {
    console.log(usage());
    return;
  }
  if (options.mode === "campaign") {
    await prepareCampaign(options);
    return;
  }
  await prepareBackgrounds();
}

main().catch((error) => {
  console.error(`prepare-surf-media: ${error.message}`);
  process.exitCode = 1;
});
