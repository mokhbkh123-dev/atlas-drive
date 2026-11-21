"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eraser, Loader2, PenLine } from "lucide-react";

type Props = {
  token: string;
  number: string;
  signerName: string;
  vehicle: string;
  period: string;
  expires: string;
  consentText: string;
};

const ERROR_TEXT: Record<string, string> = {
  CONSENT_REQUIRED: "Cochez la case de consentement avant d'envoyer.",
  INVALID_SIGNATURE: "La signature est vide ou invalide. Recommencez.",
  ALREADY_SIGNED: "Ce contrat a déjà été signé.",
  EXPIRED: "Ce lien a expiré. Contactez l'agence pour recevoir un nouveau lien.",
  REVOKED: "Ce lien a été révoqué. Contactez l'agence.",
  PRESENTED_CHANGED:
    "Le contrat a changé depuis son ouverture. Contactez l'agence pour recevoir un nouveau lien.",
  PRESENTED_MISSING:
    "La version présentée du contrat est indisponible. Contactez l'agence.",
  SIGNER_REQUIRED: "Le nom du signataire est manquant sur ce contrat.",
  RATE_LIMITED: "Trop de tentatives. Patientez quelques minutes puis réessayez.",
  HTTPS_REQUIRED: "Une connexion sécurisée HTTPS est requise.",
  INVALID_TOKEN: "Lien de signature introuvable.",
};

export default function SignaturePanel(props: Props) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const [hasInk, setHasInk] = useState(false);
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const paintSurface = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = "#101010";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  useEffect(() => {
    paintSurface();
    const onResize = () => {
      const canvas = canvasRef.current;
      if (!canvas || !hasInk) return;
      const snapshot = canvas.toDataURL("image/png");
      paintSurface();
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const image = new window.Image();
      image.onload = () => ctx.drawImage(image, 0, 0, rect.width, rect.height);
      image.src = snapshot;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [hasInk, paintSurface]);

  const pointOf = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const point = pointOf(event);
    drawing.current = true;
    lastPoint.current = point;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = "#101010";
    ctx.fill();
    setHasInk(true);
    setError("");
  };

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    const previous = lastPoint.current;
    if (!ctx || !previous) return;
    const point = pointOf(event);
    ctx.beginPath();
    ctx.moveTo(previous.x, previous.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    lastPoint.current = point;
  };

  const end = () => {
    drawing.current = false;
    lastPoint.current = null;
  };

  const clear = () => {
    paintSurface();
    setHasInk(false);
    setError("");
  };

  const submit = async () => {
    if (sending) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!hasInk) {
      setError("Tracez votre signature dans le cadre avant d'envoyer.");
      return;
    }
    if (!consent) {
      setError(ERROR_TEXT.CONSENT_REQUIRED);
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch(`/api/sign/${props.token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent: props.consentText,
          signature: canvas.toDataURL("image/png"),
        }),
      });
      const data = (await res.json().catch(() => null)) as { code?: string } | null;
      if (res.ok) {
        router.refresh();
        return;
      }
      setError(ERROR_TEXT[data?.code ?? ""] ?? "L'envoi de la signature a échoué. Réessayez.");
    } catch {
      setError("Connexion interrompue. Vérifiez votre réseau puis réessayez.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
        <div className="col-span-2">
          <dt className="text-[11px] uppercase tracking-wide text-[#8fa0b5]">Contrat</dt>
          <dd dir="ltr" className="font-mono text-[#f4f5f7]">{props.number}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wide text-[#8fa0b5]">Client</dt>
          <dd className="text-[#f4f5f7]">{props.signerName || "—"}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wide text-[#8fa0b5]">Véhicule</dt>
          <dd className="text-[#f4f5f7]">{props.vehicle || "—"}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[11px] uppercase tracking-wide text-[#8fa0b5]">Période</dt>
          <dd className="text-[#f4f5f7]">{props.period}</dd>
        </div>
      </dl>

      <a
        href={`/api/sign/${props.token}/pdf`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-11 items-center justify-center rounded-xl border border-[#c7952b]/50 bg-[#c7952b]/10 text-sm font-semibold text-[#e7c274] transition-colors hover:bg-[#c7952b]/20"
      >
        Consulter le contrat
      </a>

      <section aria-labelledby="pad-title">
        <div className="flex items-center justify-between">
          <h2 id="pad-title" className="flex items-center gap-1.5 text-sm font-semibold text-[#f4f5f7]">
            <PenLine className="h-4 w-4 text-[#c7952b]" aria-hidden />
            Signature du client
          </h2>
          <button
            type="button"
            onClick={clear}
            className="flex items-center gap-1 text-xs text-[#8fa0b5] transition-colors hover:text-[#f4f5f7]"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden />
            Effacer
          </button>
        </div>
        <div className="mt-2 rounded-xl border-2 border-dashed border-[#c7952b]/45 bg-white p-1">
          <canvas
            ref={canvasRef}
            aria-label="Zone de signature tactile"
            className="block h-[220px] w-full touch-none rounded-lg"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onPointerLeave={end}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-[#8fa0b5]">
          Signez avec le doigt ou le stylet dans le cadre blanc.
        </p>
      </section>

      <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-[12px] leading-5 text-[#cfd8e3]">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => {
            setConsent(event.target.checked);
            setError("");
          }}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#c7952b]"
        />
        <span>{props.consentText}</span>
      </label>

      {error ? (
        <p role="alert" className="rounded-lg bg-[#fa655e]/10 px-3 py-2 text-xs text-[#ffb4b0]">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={() => void submit()}
        disabled={sending || !hasInk || !consent}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d6a640] to-[#b98a2c] text-sm font-bold text-[#141414] transition-opacity disabled:opacity-40"
      >
        {sending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Envoi de la signature...
          </>
        ) : (
          <>
            <Check className="h-4 w-4" aria-hidden />
            Envoyer la signature
          </>
        )}
      </button>

      <p className="text-center text-[10.5px] leading-4 text-[#7d8ea3]">
        Lien valable jusqu&apos;au {props.expires}. Signature électronique avancée (loi n° 43-20), non
        qualifiée : elle ne remplace pas un certificat d&apos;un prestataire de confiance accrédité.
      </p>
    </div>
  );
}
