import { getCurrencyRates } from "@/lib/exchange-rates";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rates = await getCurrencyRates();
    return Response.json(rates, {
      headers: {
        "Cache-Control": "public, max-age=21600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return Response.json({ error: "Exchange rates temporarily unavailable" }, { status: 503 });
  }
}
