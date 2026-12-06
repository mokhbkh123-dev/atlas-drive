import { revalidatePath } from "next/cache";
import { locales } from "@/i18n/config";

/**
 * Invalidate all statically-prerendered public pages across every locale.
 * Called after admin mutations that affect public data (cars, locations, settings).
 */
export function revalidatePublicPages(): void {
  for (const lang of locales) {
    // Revalidate the home page and major static sections per locale.
    revalidatePath(`/${lang}`);
    revalidatePath(`/${lang}/cars`);
    revalidatePath(`/${lang}/about`);
    revalidatePath(`/${lang}/gallery`);
    revalidatePath(`/${lang}/destinations`);
    revalidatePath(`/${lang}/contact`);
  }
}
