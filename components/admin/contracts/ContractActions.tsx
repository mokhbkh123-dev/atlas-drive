"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Loader2,
  PenLine,
  Play,
  XCircle,
} from "lucide-react";

import { Button, Card, Input, useToast } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";

export default function ContractActions({
  lang,
  contractId,
  status,
  signingStatus,
  defaultSignerName,
}: {
  lang: Locale;
  contractId: string;
  status: string;
  signingStatus: string;
  defaultSignerName: string;
}) {
  const dict = getDict(lang);
  const t = dict.contracts.detail;
  const router = useRouter();
  const toast = useToast();

  const [busy, setBusy] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const [signerName, setSignerName] = useState(defaultSignerName);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  async function updateStatus(next: string, label: string) {
    setBusy(next);
    try {
      const res = await fetch(`/api/admin/contracts/${contractId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) {
        toast.success(`${t.statusUpdated} — ${label}`);
        router.refresh();
      } else {
        toast.error(t.statusError);
      }
    } catch {
      toast.error(t.statusError);
    } finally {
      setBusy(null);
    }
  }

  function pointerPos(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startDraw(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    const context = canvas.getContext("2d");
    if (!context) return;
    const { x, y } = pointerPos(event);
    context.beginPath();
    context.moveTo(x, y);
  }

  function draw(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const { x, y } = pointerPos(event);
    context.lineWidth = 2.2;
    context.lineCap = "round";
    context.strokeStyle = "#17191c";
    context.lineTo(x, y);
    context.stroke();
  }

  function endDraw() {
    drawing.current = false;
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
  }

  async function saveSignature() {
    const canvas = canvasRef.current;
    if (!canvas || !signerName.trim()) {
      toast.error(t.signatureError);
      return;
    }
    setBusy("sign");
    try {
      const res = await fetch(`/api/admin/contracts/${contractId}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signedByName: signerName.trim(),
          signatureData: canvas.toDataURL("image/png"),
        }),
      });
      if (res.ok) {
        toast.success(t.signatureSaved);
        setSigning(false);
        router.refresh();
      } else {
        toast.error(t.signatureError);
      }
    } catch {
      toast.error(t.signatureError);
    } finally {
      setBusy(null);
    }
  }

  const actions: {
    key: string;
    label: string;
    status?: string;
    icon: React.ElementType;
    tone?: "primary" | "plain" | "danger";
  }[] = [];
  if (status === "DRAFT") {
    actions.push({ key: "activate", label: t.activate, status: "ACTIVE", icon: Play, tone: "primary" });
  }
  if (status === "DRAFT" || status === "ACTIVE") {
    actions.push({ key: "complete", label: t.complete, status: "COMPLETED", icon: CheckCircle2 });
    actions.push({ key: "cancel", label: t.cancel, status: "CANCELLED", icon: XCircle, tone: "danger" });
  }
  if (status !== "ARCHIVED") {
    actions.push({ key: "archive", label: t.archive, status: "ARCHIVED", icon: Archive });
  } else {
    actions.push({ key: "unarchive", label: t.unarchive, status: "COMPLETED", icon: ArchiveRestore });
  }

  return (
    <Card className="p-4 print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <p className="me-1 text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.actions}
        </p>
        {actions.map((action) => (
          <Button
            key={action.key}
            type="button"
            variant={action.tone === "danger" ? "danger" : action.tone === "primary" ? "primary" : "secondary"}
            size="sm"
            disabled={busy !== null}
            onClick={() => updateStatus(action.status!, action.label)}
          >
            {busy === action.status ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <action.icon className="h-3.5 w-3.5" aria-hidden />
            )}
            {action.label}
          </Button>
        ))}
        {status !== "ARCHIVED" && signingStatus !== "SIGNED" ? (
          <Button type="button" variant="secondary" size="sm" onClick={() => setSigning((v) => !v)}>
            <PenLine className="h-3.5 w-3.5" aria-hidden />
            {t.signNow}
          </Button>
        ) : null}
      </div>

      {signing ? (
        <div className="mt-4 rounded-xl border border-admin-line bg-admin-surface-elevated p-3">
          <p className="text-xs text-admin-muted">{t.signHint}</p>
          <Input
            value={signerName}
            onChange={(event) => setSignerName(event.target.value)}
            placeholder={t.signerName}
            className="mt-2 max-w-sm"
            maxLength={120}
          />
          <canvas
            ref={canvasRef}
            width={640}
            height={180}
            onPointerDown={startDraw}
            onPointerMove={draw}
            onPointerUp={endDraw}
            onPointerLeave={endDraw}
            className="mt-2 h-36 w-full cursor-crosshair touch-none rounded-lg border border-dashed border-admin-line bg-white"
            aria-label={t.signature}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="primary" disabled={busy !== null} onClick={saveSignature}>
              {busy === "sign" ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <PenLine className="h-3.5 w-3.5" aria-hidden />}
              {t.saveSignature}
            </Button>
            <Button type="button" size="sm" variant="secondary" onClick={clearSignature}>
              {t.clear}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
