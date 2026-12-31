/**
 * Envoi de message WhatsApp via l'API Meta (Cloud / Graph API).
 * Nécessite les variables d'environnement :
 *   WHATSAPP_BUSINESS_PHONE_NUMBER_ID
 *   WHATSAPP_ACCESS_TOKEN
 *
 * Le message est envoyé à un numéro au format E.164 (ex. "+212612345678").
 * Les messages hors fenêtre de 24h doivent utiliser un modèle approuvé
 * sur la plateforme Meta (pour les rappels de location, un modèle "utility"
 * est requis, créé une seule fois dans le dashboard Meta).
 */
export async function sendWhatsAppMessage(
  to: string, // E.164 format, déja normalisé par normalizeNumber
  message: string
): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_BUSINESS_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  if (!phoneNumberId || !accessToken) {
    console.error(
      "WhatsApp Business API credentials not configured. " +
        "Set WHATSAPP_BUSINESS_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN."
    );
    return;
  }

  const response = await fetch(
    `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message },
      }),
    }
  );

  if (!response.ok) {
    const txt = await response.text();
    console.error(
      "WhatsApp API error:",
      response.status,
      response.statusText,
      txt
    );
    throw new Error(
      `WhatsApp API returned ${response.status}: ${txt}`
    );
  }
}