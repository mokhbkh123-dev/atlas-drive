import "server-only";

import type { CurrencyRateSnapshot } from "@/lib/currency-rates";

const RATE_TTL_MS = 6 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6000;
const BAM_URL = "https://api.frankfurter.dev/v2/providers/bam/rates?base=eur&quotes=mad";
const ECB_URL = "https://api.frankfurter.dev/v2/providers/ecb/rates?base=eur&quotes=usd";

let cached: CurrencyRateSnapshot | null = null;

type ProviderRate = { date: string; base: string; quote: string; rate: number };

async function fetchProviderRate(url: string, quote: "MAD" | "USD"): Promise<ProviderRate> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Exchange-rate provider returned ${response.status}`);

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) throw new Error("Invalid exchange-rate response");
  const rate = payload.find(
    (entry): entry is ProviderRate =>
      !!entry &&
      typeof entry === "object" &&
      (entry as ProviderRate).base === "EUR" &&
      (entry as ProviderRate).quote === quote &&
      typeof (entry as ProviderRate).date === "string" &&
      typeof (entry as ProviderRate).rate === "number" &&
      Number.isFinite((entry as ProviderRate).rate) &&
      (entry as ProviderRate).rate > 0
  );
  if (!rate) throw new Error(`Missing ${quote} exchange rate`);
  return rate;
}

export async function getCurrencyRates(): Promise<CurrencyRateSnapshot> {
  if (cached && Date.now() - Date.parse(cached.fetchedAt) < RATE_TTL_MS) return cached;

  try {
    const [mad, usd] = await Promise.all([
      fetchProviderRate(BAM_URL, "MAD"),
      fetchProviderRate(ECB_URL, "USD"),
    ]);
    cached = {
      rates: { EUR: 1, MAD: mad.rate, USD: usd.rate },
      dates: { EUR: null, MAD: mad.date, USD: usd.date },
      fetchedAt: new Date().toISOString(),
      stale: false,
      source: "Bank Al-Maghrib / BCE via Frankfurter",
    };
    return cached;
  } catch (error) {
    if (cached) return { ...cached, stale: true };
    throw error;
  }
}
