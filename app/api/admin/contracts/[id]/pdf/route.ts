import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { buildContractPdfInput, CONTRACT_PDF_INCLUDE } from "@/lib/contract-pdf-data";
import {
  renderContractPdf,
  renderSignatureCertificatePdf,
  type ContractPdfSignature,
} from "@/lib/contract-pdf";
import { getStoredDocument, parseSignaturePng, sha256 } from "@/lib/contract-signing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function pdfResponse(pdf: Buffer, filename: string, inline: boolean): NextResponse {
  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("contracts");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const inline = req.nextUrl.searchParams.get("inline") === "1";

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: CONTRACT_PDF_INCLUDE,
  });
  if (!contract) {
    return NextResponse.json(
      { error: "Contrat introuvable", code: "CONTRACT_NOT_FOUND" },
      { status: 404 }
    );
  }

  try {
    if (req.nextUrl.searchParams.get("certificate") === "1") {
      const parsed = contract.signatureData ? parseSignaturePng(contract.signatureData) : null;
      if (
        contract.signingStatus !== "SIGNED" ||
        !contract.signedAt ||
        !parsed
      ) {
        return NextResponse.json(
          { error: "Certificat de signature indisponible", code: "CERTIFICATE_NOT_AVAILABLE" },
          { status: 404 }
        );
      }

      const input = await buildContractPdfInput(contract);
      input.renderedAt = contract.signedAt;
      input.signature = {
        png: parsed.png,
        signerName: contract.signedByName || contract.customerName || "",
        signedAt: contract.signedAt,
        source: contract.signatureSource === "LINK" ? "LINK" : "AGENCY",
        consentText: contract.signatureConsent || "",
        presentedHash: contract.presentedHash || "Non archivée",
        signatureHash: sha256(parsed.png),
        ipHash: contract.signatureIpHash,
        userAgent: contract.signatureUserAgent,
      };
      const certificate = await renderSignatureCertificatePdf(input);
      return pdfResponse(certificate, `${contract.number}-certificat-signature.pdf`, false);
    }

    // The signed copy is an immutable record: once it exists, it is served as
    // stored, never re-rendered from newer data.
    if (contract.signingStatus === "SIGNED") {
      const stored = await getStoredDocument(contract.id, "SIGNED");
      if (stored) {
        return pdfResponse(stored.bytes, `${contract.number}-signe.pdf`, inline);
      }
    }

    const input = await buildContractPdfInput(contract);

    // Legacy row signed before this module existed: the stored drawing is
    // painted with the hashes of the render being printed.
    if (!input.signature && contract.signatureData && contract.signedAt) {
      const parsed = parseSignaturePng(contract.signatureData);
      if (parsed) {
        const base = await renderContractPdf(input);
        const signature: ContractPdfSignature = {
          png: parsed.png,
          signerName: contract.signedByName || contract.customerName || "",
          signedAt: contract.signedAt,
          source: contract.signatureSource === "LINK" ? "LINK" : "AGENCY",
          consentText: contract.signatureConsent ?? "",
          presentedHash: sha256(base),
          signatureHash: sha256(parsed.png),
          ipHash: contract.signatureIpHash,
          userAgent: contract.signatureUserAgent,
        };
        input.signature = signature;
      }
    }

    const pdf = await renderContractPdf(input);
    const filename =
      contract.signingStatus === "SIGNED" ? `${contract.number}-signe.pdf` : `${contract.number}.pdf`;
    return pdfResponse(pdf, filename, inline);
  } catch (error) {
    console.error("Contract PDF error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la génération du PDF", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
