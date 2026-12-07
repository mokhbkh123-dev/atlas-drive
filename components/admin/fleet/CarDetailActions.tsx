"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n";
import { Button, ConfirmDialog } from "@/components/admin/ui";
import { useToast } from "@/components/admin/ui/toast";
import { fleetError } from "./helpers";

export function CarDetailActions({
  lang,
  dict,
  carId,
  status,
  canHardDelete,
  duplicateSuffix,
  hasLinkedData,
}: {
  lang: string;
  dict: Dictionary;
  carId: string;
  status: string;
  canHardDelete: boolean;
  duplicateSuffix: string;
  hasLinkedData: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const t = dict.fleet.detail;
  const isArchived = status === "ARCHIVED";
  const isPublished = status === "PUBLISHED";

  async function updateStatus(nextStatus: string, message: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/cars/${carId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(fleetError(dict, data.code, data.error), "error");
        return;
      }
      toast(message, "success");
      router.refresh();
    } catch {
      toast(dict.fleet.errors.GENERIC, "error");
    } finally {
      setLoading(false);
      setArchiveOpen(false);
    }
  }

  async function duplicateCar() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/cars/${carId}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nameSuffix: duplicateSuffix }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(fleetError(dict, data.code, data.error), "error");
        return;
      }
      toast(dict.fleet.list.duplicated, "success");
      router.push(`/${lang}/admin/cars/${data.car.id}#edit`);
      router.refresh();
    } catch {
      toast(dict.fleet.errors.GENERIC, "error");
    } finally {
      setLoading(false);
    }
  }

  async function deleteCar() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/cars/${carId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(fleetError(dict, data.code, data.error), "error");
        return;
      }
      // A vehicle with linked bookings/contracts/expenses/invoices cannot be
      // hard-deleted: the API archives it instead, so it stays in the list.
      if (data.archived) {
        toast(dict.fleet.toasts.archivedInstead, "info");
        router.refresh();
        return;
      }
      toast(dict.fleet.toasts.deleted, "success");
      router.push(`/${lang}/admin/cars`);
      router.refresh();
    } catch {
      toast(dict.fleet.errors.GENERIC, "error");
    } finally {
      setLoading(false);
      setDeleteOpen(false);
    }
  }

  // Determine delete/archive behavior
  const showArchive = !isArchived;
  const showDelete = true; // Always show delete button, API will handle restrictions
  const deleteDescription = hasLinkedData 
    ? t.deleteDescriptionLinked 
    : t.deleteDescription;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        onClick={() => {
          const el = document.getElementById("edit");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }}
      >
        {t.edit}
      </Button>
      <Button variant="secondary" onClick={duplicateCar} disabled={loading}>
        {t.duplicate}
      </Button>
      {!isPublished ? (
        <Button
          variant="primary"
          onClick={() => updateStatus("PUBLISHED", dict.fleet.toasts.published)}
          disabled={loading}
        >
          {t.publish}
        </Button>
      ) : null}
      {isArchived ? (
        <Button
          variant="secondary"
          onClick={() => updateStatus("DRAFT", dict.fleet.toasts.unarchived)}
          disabled={loading}
        >
          {t.unarchive}
        </Button>
      ) : (
        <Button variant="secondary" onClick={() => setArchiveOpen(true)} disabled={loading}>
          {t.archive}
        </Button>
      )}
      {showDelete && (
        <Button variant="danger" onClick={() => setDeleteOpen(true)} disabled={loading}>
          {t.delete}
        </Button>
      )}

      <ConfirmDialog
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        title={t.archiveTitle}
        description={t.archiveDescription}
        confirmLabel={t.archive}
        cancelLabel={dict.fleet.form.cancel}
        destructive={false}
        onConfirm={() => updateStatus("ARCHIVED", dict.fleet.toasts.archived)}
        loading={loading}
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t.deleteTitle}
        description={deleteDescription}
        confirmLabel={t.delete}
        cancelLabel={dict.fleet.form.cancel}
        destructive
        onConfirm={deleteCar}
        loading={loading}
      />
    </div>
  );
}
