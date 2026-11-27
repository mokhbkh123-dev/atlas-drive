import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";

if (!process.argv.includes("--demo")) process.exit(0);

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL || "file:./dev.db",
  }),
});

const locations = [
  {
    id: "demo-casablanca",
    name: "GESTCAR Casablanca",
    city: "Casablanca",
    address: "Aéroport Mohammed V — démonstration",
    hours: JSON.stringify({ monday: "09:00-19:00", tuesday: "09:00-19:00", wednesday: "09:00-19:00", thursday: "09:00-19:00", friday: "09:00-19:00", saturday: "09:00-19:00" }),
    isActive: true,
    isPrimary: true,
  },
  {
    id: "demo-marrakech",
    name: "GESTCAR Marrakech",
    city: "Marrakech",
    address: "Centre-ville — démonstration",
    hours: JSON.stringify({ monday: "09:00-19:00", tuesday: "09:00-19:00", wednesday: "09:00-19:00", thursday: "09:00-19:00", friday: "09:00-19:00", saturday: "09:00-19:00" }),
    isActive: true,
    isPrimary: false,
  },
  {
    id: "demo-agadir",
    name: "GESTCAR Agadir",
    city: "Agadir",
    address: "Agence centrale — démonstration",
    hours: JSON.stringify({ monday: "09:00-19:00", tuesday: "09:00-19:00", wednesday: "09:00-19:00", thursday: "09:00-19:00", friday: "09:00-19:00", saturday: "09:00-19:00" }),
    isActive: true,
    isPrimary: false,
  },
];

const cars = [
  {
    id: "demo-dacia-logan",
    slug: "dacia-logan",
    brand: "Dacia",
    model: "Logan",
    name: "Dacia Logan",
    year: 2024,
    category: "Berline",
    transmission: "MANUAL",
    fuelType: "DIESEL",
    seats: 5,
    doors: 4,
    dailyPrice: 220,
    weeklyPrice: 1300,
    monthlyPrice: 4800,
    deposit: 1000,
    description: "Une berline économique et confortable pour vos déplacements au Maroc.",
    features: JSON.stringify(["Climatisation", "Bluetooth", "5 places", "Bagages"]),
    locationId: "demo-casablanca",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1883&auto=format&fit=crop",
  },
  {
    id: "demo-ford-focus",
    slug: "ford-focus",
    brand: "Ford",
    model: "Focus",
    name: "Ford Focus",
    year: 2024,
    category: "Berline",
    transmission: "AUTOMATIC",
    fuelType: "ESSENCE",
    seats: 5,
    doors: 4,
    dailyPrice: 320,
    weeklyPrice: 1900,
    monthlyPrice: 6900,
    deposit: 1500,
    description: "Une berline moderne au confort de conduite et à la boîte automatique.",
    features: JSON.stringify(["Climatisation", "Boîte automatique", "Bluetooth", "Caméra de recul"]),
    locationId: "demo-marrakech",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "demo-renault-express",
    slug: "renault-express",
    brand: "Renault",
    model: "Express",
    name: "Renault Express",
    year: 2023,
    category: "Utility",
    transmission: "MANUAL",
    fuelType: "DIESEL",
    seats: 5,
    doors: 5,
    dailyPrice: 280,
    weeklyPrice: 1650,
    monthlyPrice: 5900,
    deposit: 1200,
    description: "Un utilitaire compact pour les trajets professionnels et le transport.",
    features: JSON.stringify(["Climatisation", "Grand volume", "5 places", "Économique"]),
    locationId: "demo-casablanca",
    image: "https://images.unsplash.com/photo-1550355291-bbee04a92027?q=80&w=2065&auto=format&fit=crop",
  },
  {
    id: "demo-dacia-duster",
    slug: "dacia-duster",
    brand: "Dacia",
    model: "Duster",
    name: "Dacia Duster",
    year: 2024,
    category: "SUV",
    transmission: "AUTOMATIC",
    fuelType: "DIESEL",
    seats: 5,
    doors: 5,
    dailyPrice: 480,
    weeklyPrice: 2800,
    monthlyPrice: 9900,
    deposit: 2000,
    description: "Un SUV robuste pour découvrir les villes et les routes du Maroc.",
    features: JSON.stringify(["Climatisation", "Boîte automatique", "5 places", "Barres de toit"]),
    locationId: "demo-agadir",
    image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=1974&auto=format&fit=crop",
  },
  {
    id: "demo-peugeot-308",
    slug: "peugeot-308",
    brand: "Peugeot",
    model: "308",
    name: "Peugeot 308",
    year: 2024,
    category: "Berline",
    transmission: "AUTOMATIC",
    fuelType: "DIESEL",
    seats: 5,
    doors: 5,
    dailyPrice: 350,
    weeklyPrice: 2050,
    monthlyPrice: 7400,
    deposit: 1500,
    description: "Une berline élégante et équipée pour les trajets longs comme les sorties en ville.",
    features: JSON.stringify(["Climatisation", "Boîte automatique", "Bluetooth", "Régulateur de vitesse"]),
    locationId: "demo-marrakech",
    image: "https://images.unsplash.com/photo-1616455579100-2ceaa4eb2d37?q=80&w=1974&auto=format&fit=crop",
  },
];

const settings = [
  ["contact_email", "demo@gestcar.example"],
  ["contact_address", "Maroc — données de démonstration"],
  ["contact_hours", "Lun–Sam : 09:00–19:00"],
  ["invoice_tax_rate", "20"],
  ["contract_terms", "Location soumise aux conditions du contrat GESTCAR."],
  ["contract_link_ttl_hours", "72"],
];

try {
  for (const location of locations) {
    await prisma.location.upsert({
      where: { id: location.id },
      create: location,
      update: location,
    });
  }

  for (const car of cars) {
    const { id, image, ...data } = car;
    const record = await prisma.car.upsert({
      where: { slug: car.slug },
      create: {
        ...data,
        id,
        status: "PUBLISHED",
        operationalStatus: "AVAILABLE",
        airConditioning: true,
      },
      update: {
        ...data,
        status: "PUBLISHED",
        operationalStatus: "AVAILABLE",
        airConditioning: true,
      },
    });

    await prisma.carImage.deleteMany({ where: { carId: record.id } });
    await prisma.carImage.create({
      data: {
        carId: record.id,
        url: image,
        alt: car.name,
        sortOrder: 0,
        isPrimary: true,
      },
    });
  }

  for (const [key, value] of settings) {
    await prisma.siteSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }
} finally {
  await prisma.$disconnect();
}
