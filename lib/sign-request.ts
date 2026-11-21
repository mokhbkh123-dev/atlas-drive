import type { NextRequest } from "next/server";

/**
 * The public signing endpoints only run over HTTPS in production. Local
 * development and localhost keep working so the flow can be tested.
 */
export function httpsBlocked(req: NextRequest): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const proto =
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    req.nextUrl.protocol.replace(":", "");
  const host = req.headers.get("host") || "";
  if (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)) return false;
  return proto !== "https";
}

export const SIGN_SECURITY_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
} as const;
