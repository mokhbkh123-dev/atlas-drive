import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const EUR_TO_MAD = 10.8;

async function main() {
  // Archive Dacia Dokker (remove from public catalog but keep history)
  console.log("Archiving Dacia Dokker...");
  await prisma.car.update({
    where: { slug: "renault-dokker-renault-dokker" },
    data: { status: "ARCHIVED" },
  });

  // Vehicle data with EUR prices (will convert to MAD for storage)
  const vehicles = [
    {
      slug: "dacia-sandero",
      brand: "Dacia",
      model: "Sandero",
      name: "Dacia Sandero",
      year: 2022,
      category: "Économique",
      transmission: "Manuelle",
      fuelType: "Essence",
      seats: 5,
      doors: 5,
      dailyPriceEUR: 30,
      weeklyPriceEUR: 25,
      monthlyPriceEUR: null,
      deposit: 0,
      description: "Citadine polyvalente, idéale pour la ville et les courts trajets.",
      images: [
        {
          url: "https://images.unsplash.com/photo-1550355291-bbee04a92027?q=80&w=1883&auto=format&fit=crop",
          alt: "Dacia Sandero",
          isPrimary: true,
          sortOrder: 0,
        },
      ],
    },
    {
      slug: "dacia-logan",
      brand: "Dacia",
      model: "Logan",
      name: "Dacia Logan",
      year: 2020,
      category: "Économique",
      transmission: "Manuelle",
      fuelType: "Diesel",
      seats: 5,
      doors: 4,
      dailyPriceEUR: 30,
      weeklyPriceEUR: 25,
      monthlyPriceEUR: null,
      deposit: 0,
      description: "Berline spacieuse et économique, parfaite pour les longs trajets.",
      images: [
        {
          url: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1883&auto=format&fit=crop",
          alt: "Dacia Logan",
          isPrimary: true,
          sortOrder: 0,
        },
      ],
    },
    {
      slug: "citroen-c-elysee",
      brand: "Citroën",
      model: "C-Elysée",
      name: "Citroën C-Elysée",
      year: 2021,
      category: "Berline",
      transmission: "Manuelle",
      fuelType: "Diesel",
      seats: 5,
      doors: 4,
      dailyPriceEUR: 30,
      weeklyPriceEUR: 25,
      monthlyPriceEUR: null,
      deposit: 0,
      description: "Berline confortable et fiable, idéale pour les voyages d'affaires.",
      images: [
        {
          url: "https://images.unsplash.com/photo-1494905998402-395d578be7a6?q=80&w=1883&auto=format&fit=crop",
          alt: "Citroën C-Elysée",
          isPrimary: true,
          sortOrder: 0,
        },
      ],
    },
    {
      slug: "seat-leon",
      brand: "SEAT",
      model: "Leon",
      name: "SEAT Leon",
      year: 2020,
      category: "Compacte",
      transmission: "Manuelle",
      fuelType: "Diesel",
      seats: 5,
      doors: 5,
      dailyPriceEUR: 30,
      weeklyPriceEUR: 25,
      monthlyPriceEUR: null,
      deposit: 0,
      description: "Compacte dynamique au design sportif et à la conduite agréable.",
      images: [
        {
          url: "https://www.seat.ma/content/dam/public/seat-website/myco/2225/models/new-leon/exterior-color/seat-leon-urban-silver-colour-configuration.png",
          alt: "SEAT Leon",
          isPrimary: true,
          sortOrder: 0,
        },
      ],
    },
    {
      slug: "renault-clio",
      brand: "Renault",
      model: "Clio",
      name: "Renault Clio",
      year: 2022,
      category: "Citadine",
      transmission: "Manuelle",
      fuelType: "Essence",
      seats: 5,
      doors: 5,
      dailyPriceEUR: 30,
      weeklyPriceEUR: 25,
      monthlyPriceEUR: null,
      deposit: 0,
      description: "Citadine moderne et agile, parfaite pour la conduite urbaine.",
      images: [
        {
          url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=1883&auto=format&fit=crop",
          alt: "Renault Clio",
          isPrimary: true,
          sortOrder: 0,
        },
      ],
    },
    {
      slug: "renault-express",
      brand: "Renault",
      model: "Express",
      name: "Renault Express",
      year: 2020,
      category: "Utilitaire",
      transmission: "Manuelle",
      fuelType: "Diesel",
      seats: 5,
      doors: 5,
      dailyPriceEUR: 35,
      weeklyPriceEUR: 30,
      monthlyPriceEUR: null,
      deposit: 0,
      description: "Utilitaire compact et pratique pour le transport et les professionnels.",
      images: [
        {
          url: "https://images.unsplash.com/photo-1550355291-bbee04a92027?q=80&w=2065&auto=format&fit=crop",
          alt: "Renault Express",
          isPrimary: true,
          sortOrder: 0,
        },
      ],
    },
  ];

  for (const vehicle of vehicles) {
    const { images, dailyPriceEUR, weeklyPriceEUR, monthlyPriceEUR, ...carData } = vehicle;
    
    const dailyPriceMAD = Math.round(dailyPriceEUR * EUR_TO_MAD);
    const weeklyPriceMAD = weeklyPriceEUR ? Math.round(weeklyPriceEUR * EUR_TO_MAD) : null;
    const monthlyPriceMAD = monthlyPriceEUR ? Math.round(monthlyPriceEUR * EUR_TO_MAD) : null;

    const existing = await prisma.car.findUnique({ where: { slug: vehicle.slug } });

    if (existing) {
      console.log(`Updating ${vehicle.name}...`);
      await prisma.car.update({
        where: { slug: vehicle.slug },
        data: {
          ...carData,
          dailyPrice: dailyPriceMAD,
          weeklyPrice: weeklyPriceMAD,
          monthlyPrice: monthlyPriceMAD,
          status: "PUBLISHED",
          operationalStatus: "AVAILABLE",
          images: {
            deleteMany: {},
            create: images,
          },
        },
      });
    } else {
      console.log(`Creating ${vehicle.name}...`);
      await prisma.car.create({
        data: {
          ...carData,
          dailyPrice: dailyPriceMAD,
          weeklyPrice: weeklyPriceMAD,
          monthlyPrice: monthlyPriceMAD,
          status: "PUBLISHED",
          operationalStatus: "AVAILABLE",
          images: { create: images },
        },
      });
    }
  }

  console.log("\nDone! Current published vehicles:");
  const cars = await prisma.car.findMany({
    where: { status: "PUBLISHED" },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  cars.forEach(c => console.log(`  ${c.name} (${c.slug}) - ${c.dailyPrice} MAD (daily), ${c.weeklyPrice} MAD (weekly)`));
}

main().catch(console.error).finally(() => prisma.$disconnect());