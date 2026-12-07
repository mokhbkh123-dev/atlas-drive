const LEGACY_ACCOUNT_NAMES = new Set([
  "atlas",
  "atlas drive",
  "atlas-drive",
  "atlasdrive",
  "gestcar",
  "gest car",
  "gest-car",
]);

const LEGACY_ACCOUNT_IDENTITY = /gestcar|atlas[\s._-]?drive/i;

export function displayAccountName(name: string | null | undefined): string {
  const trimmed = (name ?? "").trim();
  if (!trimmed || LEGACY_ACCOUNT_NAMES.has(trimmed.toLowerCase())) return "Admin";
  return trimmed;
}

export function displayAccountEmail(
  email: string | null | undefined,
  fallback: string,
): string {
  const trimmed = (email ?? "").trim();
  if (!trimmed || LEGACY_ACCOUNT_IDENTITY.test(trimmed)) return fallback;
  return trimmed;
}
