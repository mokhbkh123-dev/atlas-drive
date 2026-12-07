import crypto from "node:crypto";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

if (!process.argv.includes("--demo")) process.exit(0);

const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
const adapter =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")
    ? new PrismaPg(new Pool({ connectionString: dbUrl }))
    : new PrismaBetterSqlite3({ url: dbUrl });

const prisma = new PrismaClient({ adapter });

const locations = [
  {
    id: "demo-agadir",
    name: "Nombre Cars Agadir",
    city: "Agadir",
    address: "Agadir, Maroc — démonstration",
    hours: JSON.stringify({ monday: "09:00-19:00", tuesday: "09:00-19:00", wednesday: "09:00-19:00", thursday: "09:00-19:00", friday: "09:00-19:00", saturday: "09:00-19:00" }),
    isActive: true,
    isPrimary: true,
  },
  {
    id: "demo-agadir-airport",
    name: "Nombre Cars Aéroport Agadir-Al Massira",
    city: "Agadir",
    address: "Aéroport Agadir-Al Massira — démonstration",
    hours: JSON.stringify({ monday: "09:00-19:00", tuesday: "09:00-19:00", wednesday: "09:00-19:00", thursday: "09:00-19:00", friday: "09:00-19:00", saturday: "09:00-19:00" }),
    isActive: true,
    isPrimary: false,
  },
];

const cars = [
  // Véhicules demandés par l'utilisateur, tarifs en EUR (devise native)
  {
    id: "demo-dacia-sandero",
    slug: "dacia-sandero",
    brand: "Dacia",
    model: "Sandero",
    name: "Dacia Sandero",
    year: 2024,
    category: "Économique",
    transmission: "Manuelle",
    fuelType: "Essence",
    seats: 5,
    doors: 5,
    dailyPrice: 29.63,       // ≈ 30€ (320 MAD / 10,8)
    dailyPrice1to6: 29.63,   // ≈ 30€ (1-6 jours)
    dailyPrice7plus: 24.54,  // ≈ 25€ (7+ jours)
    weeklyPrice: 171.30,
    monthlyPrice: 629.63,
    deposit: 92.59,
    description: "Citadine polyvalente et économique, idéale pour la ville et les trajets courts.",
    features: JSON.stringify(["Climatisation", "Bluetooth", "5 places", "Régulateur de vitesse"]),
    locationId: "demo-agadir",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1883&auto=format&fit=crop",
    // Avantages
    hasInsurance: true,
    isExcellentCondition: true,
    hasBabySeat: true,
    hasSecondDriver: true,
    hasRoofBars: false,
  },
  {
    id: "demo-dacia-logan",
    slug: "dacia-logan",
    brand: "Dacia",
    model: "Logan",
    name: "Dacia Logan",
    year: 2024,
    category: "Économique",
    transmission: "Manuelle",
    fuelType: "Diesel",
    seats: 5,
    doors: 4,
    dailyPrice: 320,         // 30€
    dailyPrice1to6: 320,     // 30€
    dailyPrice7plus: 265,    // 25€
    weeklyPrice: 1850,
    monthlyPrice: 6800,
    deposit: 92.59,
    description: "Berline spacieuse et économique pour vos déplacements au Maroc.",
    features: JSON.stringify(["Climatisation", "Bluetooth", "5 places", "Grand coffre"]),
    locationId: "demo-agadir",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop",
    hasInsurance: true,
    isExcellentCondition: true,
    hasBabySeat: true,
    hasSecondDriver: true,
    hasRoofBars: false,
  },
  {
    id: "demo-citroen-c-elysee",
    slug: "citroen-c-elysee",
    brand: "Citroën",
    model: "C-Elysée",
    name: "Citroën C-Elysée",
    year: 2024,
    category: "Berline",
    transmission: "Manuelle",
    fuelType: "Diesel",
    seats: 5,
    doors: 4,
    dailyPrice: 320,         // 30€
    dailyPrice1to6: 320,     // 30€
    dailyPrice7plus: 265,    // 25€
    weeklyPrice: 1850,
    monthlyPrice: 6800,
    deposit: 111.11,
    description: "Berline confortable et fiable pour les longs trajets.",
    features: JSON.stringify(["Climatisation", "Bluetooth", "5 places", "Régulateur de vitesse", "Aide au stationnement"]),
    locationId: "demo-agadir",
    image: "https://images.unsplash.com/photo-1616455579100-2ceaa4eb2d37?q=80&w=1974&auto=format&fit=crop",
    hasInsurance: true,
    isExcellentCondition: true,
    hasBabySeat: true,
    hasSecondDriver: true,
    hasRoofBars: false,
  },
  {
    id: "demo-seat-leon",
    slug: "seat-leon",
    brand: "SEAT",
    model: "Leon",
    name: "SEAT Leon",
    year: 2024,
    category: "Compacte",
    transmission: "Automatique",
    fuelType: "Essence",
    seats: 5,
    doors: 5,
    dailyPrice: 320,         // 30€
    dailyPrice1to6: 320,     // 30€
    dailyPrice7plus: 265,    // 25€
    weeklyPrice: 1850,
    monthlyPrice: 6800,
    deposit: 111.11,
    description: "Compacte dynamique avec boîte automatique pour un confort optimal.",
    features: JSON.stringify(["Climatisation", "Boîte automatique", "Bluetooth", "Caméra de recul", "Sièges sport"]),
    locationId: "demo-agadir-airport",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop",
    hasInsurance: true,
    isExcellentCondition: true,
    hasBabySeat: true,
    hasSecondDriver: true,
    hasRoofBars: false,
  },
  {
    id: "demo-renault-clio",
    slug: "renault-clio",
    brand: "Renault",
    model: "Clio",
    name: "Renault Clio",
    year: 2024,
    category: "Citadine",
    transmission: "Automatique",
    fuelType: "Essence",
    seats: 5,
    doors: 5,
    dailyPrice: 320,         // 30€
    dailyPrice1to6: 320,     // 30€
    dailyPrice7plus: 265,    // 25€
    weeklyPrice: 1850,
    monthlyPrice: 6800,
    deposit: 92.59,
    description: "Citadine moderne et agile, parfaite pour la conduite urbaine.",
    features: JSON.stringify(["Climatisation", "Boîte automatique", "Bluetooth", "CarPlay/Android Auto", "Caméra de recul"]),
    locationId: "demo-agadir",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1883&auto=format&fit=crop",
    hasInsurance: true,
    isExcellentCondition: true,
    hasBabySeat: true,
    hasSecondDriver: true,
    hasRoofBars: false,
  },
  {
    id: "demo-renault-express",
    slug: "renault-express",
    brand: "Renault",
    model: "Express",
    name: "Renault Express",
    year: 2023,
    category: "Utilitaire",
    transmission: "Manuelle",
    fuelType: "Diesel",
    seats: 5,
    doors: 5,
    dailyPrice: 34.72,       // ≈ 35€ (375 MAD / 10,8)
    dailyPrice1to6: 34.72,   // ≈ 35€
    dailyPrice7plus: 29.63,  // ≈ 30€
    weeklyPrice: 203.70,
    monthlyPrice: 740.74,
    deposit: 138.89,
    description: "Utilitaire compact pour les trajets professionnels et le transport.",
    features: JSON.stringify(["Climatisation", "Grand volume", "5 places", "Économique", "Porte latérale coulissante"]),
    locationId: "demo-agadir",
    image: "https://images.unsplash.com/photo-1550355291-bbee04a92027?q=80&w=2065&auto=format&fit=crop",
    hasInsurance: true,
    isExcellentCondition: true,
    hasBabySeat: false,
    hasSecondDriver: true,
    hasRoofBars: true,
  },
];

const settings = [
  ["contact_email", ""],
  ["contact_address", "Agadir, Maroc — données de démonstration"],
  ["contact_hours", "Lun–Sam : 09:00–19:00"],
  ["invoice_tax_rate", "20"],
  ["contract_terms", "Location soumise aux conditions du contrat Nombre Cars."],
  ["contract_link_ttl_hours", "72"],
];

try {
  await prisma.location.updateMany({
    where: { id: { in: ["demo-casablanca", "demo-marrakech"] } },
    data: { isActive: false, isPrimary: false },
  });

  for (const location of locations) {
    await prisma.location.upsert({
      where: { id: location.id },
      create: location,
      // DO NOT UPDATE existing locations - preserve user changes
      update: {},
    });
  }

  for (const car of cars) {
    const { id, image, ...data } = car;
    const existing = await prisma.car.findUnique({ where: { slug: car.slug } });
    if (!existing) {
      const record = await prisma.car.create({
        data: {
          ...data,
          id,
          status: "PUBLISHED",
          operationalStatus: "AVAILABLE",
          airConditioning: true,
        },
      });
      console.log(`Created demo car: ${car.name}`);
      
      await prisma.carImage.create({
        data: {
          carId: record.id,
          url: image,
          alt: car.name,
          sortOrder: 0,
          isPrimary: true,
        },
      });
    } else {
      console.log(`Demo car already exists (skipped): ${car.name}`);
    }
  }

  for (const [key, value] of settings) {
    const existing = await prisma.siteSetting.findUnique({ where: { key } });
    if (!existing) {
      await prisma.siteSetting.create({ data: { key, value } });
      console.log(`Created setting: ${key}`);
    } else {
      console.log(`Setting already exists (skipped): ${key}`);
    }
  }

  // Seed the SUPER_ADMIN from env creds (idempotent; never overwrites an existing
  // account so runtime password changes survive redeploys).
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const adminName = process.env.ADMIN_NAME || "Nombre Cars";
  if (adminEmail && adminPassword) {
    const salt = crypto.randomBytes(16).toString("hex");
    const passwordHash = `scrypt$${salt}$${crypto.scryptSync(adminPassword, salt, 64).toString("hex")}`;
    const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existing) {
      await prisma.user.create({
        data: { email: adminEmail, name: adminName, passwordHash, role: "SUPER_ADMIN", isActive: true },
      });
      console.log(`Seeded SUPER_ADMIN: ${adminEmail}`);
    } else {
      console.log(`SUPER_ADMIN already exists: ${adminEmail}`);
    }
  } else {
    console.log("ADMIN_EMAIL/ADMIN_PASSWORD not set; skipping admin seed.");
  }
} finally {
  await prisma.$disconnect();
}
