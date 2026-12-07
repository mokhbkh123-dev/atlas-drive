"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/admin/ui";
import type { CarFormImage } from "./types";

export function CarGallery({
  images,
  title,
  coverLabel,
}: {
  images: CarFormImage[];
  title: string;
  coverLabel: string;
}) {
  // Open on the cover, not on whichever row happens to be first.
  const [active, setActive] = useState(() => {
    const cover = images.findIndex((image) => image.isCover);
    return cover >= 0 ? cover : 0;
  });

  if (images.length === 0) {
    return null;
  }

  const current = images[active];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-admin-bg">
          {current.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={current.url}
              alt={current.alt || title}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>
        {images.length > 1 ? (
          <div className="flex flex-wrap gap-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={img.isCover ? `${coverLabel} — ${img.alt}` : img.alt}
                className={`relative h-16 w-24 overflow-hidden rounded-md border ${
                  idx === active ? "border-admin-gold-dark ring-2 ring-admin-gold-dark" : "border-admin-border-strong"
                }`}
              >
                {img.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img.url}
                    alt={img.alt || title}
                    className="h-full w-full object-cover"
                  />
                ) : null}
                {img.isCover ? (
                  <span className="absolute bottom-0 end-0 rounded-s bg-admin-gold px-1.5 py-0.5 text-[10px] font-medium text-admin-on-gold">
                    {coverLabel}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
