import { readSettings } from "@/lib/settings";

export async function getOwnerWhatsAppNumber(): Promise<string | null> {
  // A number the owner typed in /admin/settings wins over the environment:
  // otherwise saving there would silently change nothing.
  const stored = (await readSettings()).whatsapp_number;
  if (stored) return normalizeNumber(stored);

  const envValue = process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  if (envValue && envValue.trim()) {
    return normalizeNumber(envValue);
  }

  return null;
}

export function normalizeNumber(number: string): string {
  // Remove all non-digit characters, keep only digits for wa.me
  return number.replace(/[^0-9]/g, "");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeNumber(phone);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encoded}`;
}

/**
 * Send a message using the Meta WhatsApp Business Cloud API (template-based).
 * Requires WHATSAPP_BUSINESS_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, and WHATSAPP_API_VERSION env vars.
 * Returns the WhatsApp message ID (wamid) on success, or null if sending failed.
 */
export async function sendWhatsAppTemplate(
  to: string, // E.164 format, digits only
  templateName: string,
  languageCode: string = "fr",
  params: string[] = []
): Promise<string | null> {
  const phoneNumberId = process.env.WHATSAPP_BUSINESS_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";

  if (!phoneNumberId || !accessToken) {
    console.error(
      "WhatsApp Business API credentials not configured. " +
        "Set WHATSAPP_BUSINESS_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN."
    );
    return null;
  }

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: languageCode },
          components: [
            {
              type: "body",
              parameters: params.map((p) => ({
                type: "text",
                text: p,
              })),
            },
          ],
        },
      }),
    }
  );

  if (!response.ok) {
    const txt = await response.text();
    console.error(
      `WhatsApp API error: ${response.status} ${response.statusText} ${txt}`
    );
    return null;
  }

  const data = await response.json();
  return data.id || null;
}

/**
 * Poll the WhatsApp message status using Meta's Graph API.
 * Returns the status string (e.g., "sent", "delivered", "read", "failed") or null if unknown/error.
 */
export async function getWhatsAppMessageStatus(
  wamid: string
): Promise<string | null> {
  const phoneNumberId = process.env.WHATSAPP_BUSINESS_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";

  if (!phoneNumberId || !accessToken) {
    return null;
  }

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages?ids=${wamid}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    console.error(
      `WhatsApp status API error: ${response.status} ${response.statusText}`
    );
    return null;
  }

  const data = await response.json();
  const messageData = data?.[wamid];
  if (!messageData) {
    return null;
  }

  // Meta returns: {id, messaging_product, recipient_type, text, status, timestamp, ...}
  // status can be "sent", "delivered", "read", "failed"
  return messageData?.status || null;
}
