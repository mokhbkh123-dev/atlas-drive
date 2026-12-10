import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2, Clock, ShieldAlert } from "lucide-react";

import { loadPublicSignView } from "@/lib/contract-signing";
import { formatDate, formatDateTime } from "@/lib/utils";
import SignaturePanel from "@/components/sign/SignaturePanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Signature du contrat — Number Cars",
  description: "Signature électronique sécurisée d'un contrat de location Number Cars.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-[#08131f] bg-[radial-gradient(120%_80%_at_50%_0%,#12263c_0%,#08131f_60%)] px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Image
            src="/brand/number-cars-logo.png"
            alt="Number Cars"
            width={2172}
            height={724}
            className="h-12 w-auto"
            priority
          />
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0d1c2c]/95 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
          {children}
        </div>
        <p className="mt-5 text-center text-[10.5px] leading-4 text-[#6f8197]">
          Number Cars — location de voitures à Agadir. Page de signature sécurisée, accessible
          uniquement par le lien transmis au client.
        </p>
      </div>
    </main>
  );
}

function Notice({
  tone,
  title,
  children,
}: {
  tone: "danger" | "muted" | "success";
  title: string;
  children: React.ReactNode;
}) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "muted" ? Clock : ShieldAlert;
  const color =
    tone === "success" ? "text-[#58d6a0]" : tone === "muted" ? "text-[#e7c274]" : "text-[#ff9a94]";
  return (
    <div className="py-6 text-center">
      <Icon className={`mx-auto h-10 w-10 ${color}`} aria-hidden />
      <h1 className="mt-3 text-lg font-semibold text-[#f4f5f7]">{title}</h1>
      <div className="mt-2 text-sm leading-6 text-[#a9b7c7]">{children}</div>
    </div>
  );
}

export default async function PublicSignPage({
  params,
}: {
  params: Promise<{ lang: string; token: string }>;
}) {
  const { token } = await params;
  const view = await loadPublicSignView(token);

  if (view.state === "invalid") {
    return (
      <Shell>
        <Notice tone="danger" title="Lien invalide">
          Ce lien de signature est introuvable. Vérifiez que vous avez ouvert le lien complet envoyé
          par l&apos;agence, ou demandez-en un nouveau.
        </Notice>
      </Shell>
    );
  }

  if (view.state === "expired") {
    return (
      <Shell>
        <Notice tone="muted" title="Lien expiré">
          Le lien de signature du contrat{" "}
          <span dir="ltr" className="font-mono text-[#f4f5f7]">{view.number}</span> a expiré le{" "}
          {formatDateTime(view.expiresAt, "fr")}. Contactez l&apos;agence pour recevoir un nouveau
          lien.
        </Notice>
      </Shell>
    );
  }

  if (view.state === "revoked") {
    return (
      <Shell>
        <Notice tone="danger" title="Lien révoqué">
          Le lien de signature du contrat{" "}
          <span dir="ltr" className="font-mono text-[#f4f5f7]">{view.number}</span> a été révoqué par
          l&apos;agence. Contactez-la pour poursuivre la signature.
        </Notice>
      </Shell>
    );
  }

  if (view.state === "signed") {
    return (
      <Shell>
        <Notice tone="success" title="Contrat signé">
          <p>
            Le contrat{" "}
            <span dir="ltr" className="font-mono text-[#f4f5f7]">{view.number}</span> a bien été
            signé le {formatDateTime(view.signedAt, "fr")}.
          </p>
          <p className="mt-2 text-xs text-[#a9b7c7]">
            {view.signerName || "Le client"} — {view.vehicle || "véhicule"}.
          </p>
          <a
            href={`/api/sign/${token}/pdf?download=1`}
            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl border border-[#58d6a0]/50 bg-[#58d6a0]/10 px-5 text-sm font-semibold text-[#8ef0c2] transition-colors hover:bg-[#58d6a0]/20"
          >
            Télécharger le contrat signé (PDF)
          </a>
        </Notice>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="text-lg font-semibold text-[#f4f5f7]">Signature du contrat</h1>
      <p className="mt-1 text-xs leading-5 text-[#8fa0b5]">
        Vérifiez les informations, consultez le contrat si besoin, puis signez ci-dessous. Le contrat
        est signé uniquement dans la zone « Signature du client ».
      </p>
      <div className="mt-4">
        <SignaturePanel
          token={token}
          number={view.number}
          signerName={view.signerName}
          vehicle={view.vehicle}
          period={`${formatDate(view.startAt, "fr")} → ${formatDate(view.endAt, "fr")}`}
          expires={formatDateTime(view.expiresAt, "fr")}
          consentText={view.consentText}
        />
      </div>
    </Shell>
  );
}
