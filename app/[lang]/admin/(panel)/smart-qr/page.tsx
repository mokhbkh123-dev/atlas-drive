import { resolveLocale } from "@/i18n";
import { getSmartQrConfig, getSmartQrStats, publicQrUrl, qrSvg } from "@/lib/smart-qr";
import { requireModule } from "@/lib/rbac";
import SmartQrManager from "@/components/admin/SmartQrManager";

export const dynamic = "force-dynamic";

export default async function AdminSmartQrPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  await requireModule(lang, "smartQr");

  const [config, stats, publicUrl] = await Promise.all([
    getSmartQrConfig(),
    getSmartQrStats(),
    publicQrUrl(),
  ]);
  const svg = await qrSvg(publicUrl);

  return (
    <SmartQrManager
      lang={lang}
      initialConfig={config}
      initialStats={stats}
      qrSvg={svg}
      publicUrl={publicUrl}
    />
  );
}
