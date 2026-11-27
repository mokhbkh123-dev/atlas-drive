"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type HeroSlide = {
  id: string;
  imageUrl: string | null;
  alt: string;
  name: string;
  href: string;
};

/**
 * Home hero. The headline stays fixed while the background rotates through the
 * published fleet, matching the mockup's arrow carousel.
 */
export default function HeroCarousel({
  slides,
  fallbackImage,
  children,
}: {
  slides: HeroSlide[];
  fallbackImage: string;
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const reducedMotion = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const count = slides.length;

  useEffect(() => {
    if (!auto || reducedMotion || count < 2) return;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [auto, reducedMotion, count]);

  if (count === 0) {
    return (
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: `url('${fallbackImage}')` }}
      />
    );
  }

  const go = (next: number) => {
    setAuto(false);
    setIndex(((next % count) + count) % count);
  };

  return (
    <>
      <div className="absolute inset-0 -z-10 overflow-hidden bg-forest-deep">
        {slides.map((slide, slideIndex) => (
          <div
            key={slide.id}
            aria-hidden={slideIndex !== index}
            className={`absolute inset-0 transition-opacity duration-700 ${
              slideIndex === index ? "opacity-100" : "opacity-0"
            }`}
          >
            {slide.imageUrl ? (
              <img
                src={slide.imageUrl}
                alt={slide.alt}
                loading={slideIndex === 0 ? "eager" : "lazy"}
                fetchPriority={slideIndex === 0 ? "high" : "auto"}
                decoding="async"
                className="hero-slide-image h-full w-full object-cover object-[64%_42%] sm:object-[66%_45%] lg:object-[62%_50%]"
              />
            ) : (
              <div
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url('${fallbackImage}')` }}
              />
            )}
          </div>
        ))}
        {/* Left-side green wash keeps the copy readable while the vehicle
            stays visible on the right. */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/80 to-forest-deep/25 sm:hidden" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(6,27,53,0.94)_0%,rgba(6,27,53,0.68)_38%,rgba(6,27,53,0.12)_74%,rgba(6,27,53,0)_100%)] sm:block rtl:bg-[linear-gradient(270deg,rgba(6,27,53,0.94)_0%,rgba(6,27,53,0.68)_38%,rgba(6,27,53,0.12)_74%,rgba(6,27,53,0)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-transparent to-forest-deep/30 lg:from-forest-deep/45 lg:to-forest-deep/25" />
      </div>

      {count > 1 && (
        <div className="hero-slider-controls pointer-events-none absolute inset-y-0 start-0 end-0 z-10 hidden items-center justify-between px-3 sm:px-6 lg:flex">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className="hero-slider-arrow pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/25 text-white backdrop-blur transition-colors hover:border-bronze-light hover:bg-bronze hover:text-bronze-foreground"
          >
            <ChevronLeft className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="hero-slider-arrow pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/25 text-white backdrop-blur transition-colors hover:border-bronze-light hover:bg-bronze hover:text-bronze-foreground"
          >
            <ChevronRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
          </button>
        </div>
      )}

      {count > 1 && (
        <div className="hero-slider-dots absolute bottom-[4.75rem] start-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rtl:translate-x-1/2 lg:flex">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => go(slideIndex)}
              aria-label={slide.name}
              aria-current={slideIndex === index ? "true" : undefined}
              className={`hero-slider-dot h-1.5 rounded-full transition-all ${
                slideIndex === index ? "w-8 bg-bronze-light" : "w-3 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      )}

      {children}
    </>
  );
}
