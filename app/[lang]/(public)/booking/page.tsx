import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import BookingForm from "./BookingForm";
import { notFound } from "next/navigation";
import { cityParam, cityName, getDict, resolveLocale } from "@/i18n";
import { dateParam, placeParam, timeParam } from "@/lib/utils";
import { pageMetadata } from "@/lib/page-metadata";
import { pageMeta } from "@/i18n/sections/meta";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const meta = pageMeta[lang].booking;
  return pageMetadata({ lang, path: "/booking", ...meta });
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{
    carId?: string;
    pickupDate?: string;
    pickupTime?: string;
    returnDate?: string;
    returnTime?: string;
    city?: string;
    returnCity?: string;
    pickupLocation?: string;
    returnLocation?: string;
  }>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);

  const {
    carId,
    pickupDate,
    pickupTime,
    returnDate,
    returnTime,
    city: rawCity,
    returnCity: rawReturnCity,
    pickupLocation,
    returnLocation,
  } = await searchParams;
  const city = cityParam(rawCity);
  const returnCity = cityParam(rawReturnCity);

  let car = null;
  if (carId) {
    car = await prisma.car.findUnique({
      where: { id: carId },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    });
    if (!car) {
      car = await prisma.car.findUnique({
        where: { slug: carId },
        include: { images: { orderBy: { sortOrder: "asc" } } },
      });
    }
    if (!car || car.status !== "PUBLISHED") {
      notFound();
    }
  }

  const cars = await prisma.car.findMany({
    where: { status: "PUBLISHED" },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { name: "asc" },
  });

  // Pass pricing fields so the form can display real-time totals.
  const serializedCars = cars.map((c) => ({
    id: c.id,
    slug: c.slug,
    brand: c.brand,
    model: c.model,
    name: c.name,
    images: c.images?.map((img) => ({
      url: img.url,
      isPrimary: img.isPrimary,
    })),
    dailyPrice1to6: c.dailyPrice1to6 ? Number(c.dailyPrice1to6) : Number(c.dailyPrice),
    dailyPrice7plus: c.dailyPrice7plus ? Number(c.dailyPrice7plus) : Number(c.dailyPrice),
  }));

  return (
    <div className="bg-cream">
      <section className="relative overflow-hidden border-b border-line bg-cream-2 py-12 sm:py-16">
        <div aria-hidden className="paper-grid absolute inset-0 opacity-70" />
        <div className="container-site relative text-center">
          <p className="eyebrow eyebrow-center justify-center">{dict.booking.eyebrow}</p>
          <h1 className="heading-display mt-4 text-balance text-3xl sm:text-4xl lg:text-5xl">
            {dict.booking.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
            {dict.booking.subtitle}
          </p>
        </div>
      </section>

      <section className="container-site py-10 sm:py-12 lg:py-16">
        <BookingForm
          cars={serializedCars}
          selectedCarId={car?.id ?? carId}
          lang={lang}
          initialPickupDate={dateParam(pickupDate)}
          initialPickupTime={timeParam(pickupTime)}
          initialReturnDate={dateParam(returnDate)}
          initialReturnTime={timeParam(returnTime)}
          initialPickupLocation={
            placeParam(pickupLocation) ?? (city ? cityName(dict, city) : undefined)
          }
          initialReturnLocation={
            placeParam(returnLocation) ?? (returnCity ? cityName(dict, returnCity) : undefined)
          }
        />
      </section>
    </div>
  );
}
