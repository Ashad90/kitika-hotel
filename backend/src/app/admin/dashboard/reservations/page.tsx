"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState, useCallback } from "react";
import { ChevronDown, MoreVertical } from "lucide-react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { adminToastError, adminToastSuccess } from "@/lib/admin-toast";

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

const ID_LABELS: Record<string, string> = {
  passport: "Passeport",
  national_id: "Carte d'identité nationale",
  driver_license: "Permis de conduire",
  professional_card: "Carte professionnelle",
};

type Reservation = {
  id: number;
  type?: string;
  roomType?: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  nationality: string | null;
  arrivalDate: string | null;
  departureDate: string | null;
  adults: number | null;
  children: number | null;
  eventDate: string | null;
  eventType: string | null;
  tables: number | null;
  guests: number | null;
  status: string | null;
  createdAt: string;
  idDocumentType?: string | null;
  idDocumentNumber?: string | null;
  idDocumentUrl?: string | null;
  idDocumentMime?: string | null;
};

function ReservationStatusBadge({ status }: { status: string | null }) {
  const s = status ?? "pending";
  const label =
    s === "pending"
      ? "En cours"
      : s === "confirmed"
        ? "Validé"
        : s === "cancelled"
          ? "Refusé"
          : s === "archived"
            ? "Archivé"
            : s;
  const variant =
    s === "pending"
      ? "secondary"
      : s === "confirmed"
        ? "success"
        : s === "cancelled"
          ? "destructive"
          : s === "archived"
            ? "muted"
            : "default";
  return <Badge variant={variant}>{label}</Badge>;
}

function reservationSummaryLine(r: Reservation): string {
  const t = r.type ?? "chambre";
  if (t === "chambre" && r.arrivalDate && r.departureDate) {
    return `Séjour · ${new Date(r.arrivalDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })} – ${new Date(r.departureDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}`;
  }
  if ((t === "salle" || t === "table") && r.eventDate) {
    const d = new Date(r.eventDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
    if (t === "salle") return `Salle · ${d}`;
    return `Table · ${d}`;
  }
  return "Détail à confirmer";
}

function isPdfDocument(r: Reservation): boolean {
  if (r.idDocumentMime?.toLowerCase().includes("pdf")) return true;
  const u = r.idDocumentUrl?.toLowerCase() ?? "";
  return u.includes(".pdf") || u.includes("/raw/upload");
}

function IdDocumentBlock({ r }: { r: Reservation }) {
  if (!r.idDocumentType && !r.idDocumentUrl) return null;
  const typeLabel = r.idDocumentType ? ID_LABELS[r.idDocumentType] ?? r.idDocumentType : "—";
  const pdf = isPdfDocument(r);

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Pièce justificative</p>
      <p className="text-sm text-gray-800">
        <span className="text-gray-500">Type :</span> {typeLabel}
      </p>
      {r.idDocumentNumber && (
        <p className="text-sm text-gray-800">
          <span className="text-gray-500">N° document :</span> {r.idDocumentNumber}
        </p>
      )}
      {r.idDocumentUrl && (
        <div className="mt-2">
          {pdf ? (
            <a
              href={r.idDocumentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-kitika-gold hover:underline font-medium"
            >
              Ouvrir le fichier (PDF)
            </a>
          ) : (
            <a href={r.idDocumentUrl} target="_blank" rel="noopener noreferrer" className="inline-block max-w-full">
              <img
                src={r.idDocumentUrl}
                alt="Pièce justificative"
                className="max-h-40 max-w-full rounded-lg border border-gray-200 object-contain bg-gray-50"
              />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function ReservationDetail({ r }: { r: Reservation }) {
  const type = r.type ?? "chambre";
  if (type === "chambre") {
    return (
      <div className="text-sm text-gray-600 space-y-1">
        {r.roomType && <p>Type de chambre : {r.roomType}</p>}
        {r.arrivalDate && r.departureDate && (
          <p>
            Du {new Date(r.arrivalDate).toLocaleDateString("fr-FR")} au {new Date(r.departureDate).toLocaleDateString("fr-FR")}
          </p>
        )}
        <p>
          {r.adults ?? 0} adulte(s), {r.children ?? 0} enfant(s)
        </p>
      </div>
    );
  }
  if (type === "salle") {
    return (
      <div className="text-sm text-gray-600 space-y-1">
        {r.eventDate && (
          <p>
            Date : {new Date(r.eventDate).toLocaleDateString("fr-FR")} —{" "}
            {r.eventType === "conference" ? "Conférence" : r.eventType === "soiree" ? "Soirée" : ""}
          </p>
        )}
        {r.guests != null && <p>{r.guests} personne(s)</p>}
      </div>
    );
  }
  if (type === "table") {
    return (
      <div className="text-sm text-gray-600 space-y-1">
        {r.eventDate && (
          <p>
            Date : {new Date(r.eventDate).toLocaleDateString("fr-FR")} — {r.tables ?? 1} table(s), {r.guests ?? 0}{" "}
            personne(s)
          </p>
        )}
      </div>
    );
  }
  return null;
}

async function fetchReservations() {
  const res = await fetch(`${API_URL}/api/dashboard/reservations`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Erreur");
  const data = await res.json();
  return data.reservations ?? [];
}

async function patchStatus(id: number, status: string) {
  const res = await fetch(`${API_URL}/api/reservations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Erreur");
}

async function deleteReservation(id: number) {
  const res = await fetch(`${API_URL}/api/reservations/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Erreur");
}

function ActionResultDialog({
  open,
  onOpenChange,
  title,
  description,
  tone = "neutral",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  tone?: "neutral" | "success" | "error";
}) {
  const btnClass =
    tone === "success"
      ? "bg-green-600 hover:bg-green-700"
      : tone === "error"
        ? "bg-red-600 hover:bg-red-700"
        : "bg-kitika-gold hover:bg-kitika-gold-hover";

  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-[100]" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[101] -translate-x-1/2 -translate-y-1/2 bg-white p-6 border border-kitika-gold max-w-md w-[calc(100%-2rem)]">
          <AlertDialog.Title className="font-(--font-title) font-medium text-lg mb-2">{title}</AlertDialog.Title>
          <AlertDialog.Description className="text-gray-600 mb-6 text-sm">{description}</AlertDialog.Description>
          <div className="flex justify-end">
            <AlertDialog.Action asChild>
              <button type="button" className={`px-4 py-2 text-white ${btnClass}`}>
                OK
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

async function downloadExportReservation(id: number, format: "word" | "pdf" | "xlsx") {
  const params = new URLSearchParams({ format, id: String(id) });
  const res = await fetch(`${API_URL}/api/dashboard/reservations/export?${params}`, {
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? "Export impossible");
  }
  const blob = await res.blob();
  const cd = res.headers.get("Content-Disposition");
  const nameMatch = cd?.match(/filename="([^"]+)"/);
  const filename = nameMatch?.[1] ?? `reservation-${id}.${format === "word" ? "docx" : format}`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReservationsPage() {
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: number | null }>({
    open: false,
    id: null,
  });
  const [resultDialog, setResultDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    tone: "neutral" | "success" | "error";
  }>({
    open: false,
    title: "",
    description: "",
    tone: "neutral",
  });
  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ["reservations"],
    queryFn: fetchReservations,
    refetchInterval: 15000,
  });

  const sorted = useMemo(
    () =>
      [...reservations].sort(
        (a: Reservation, b: Reservation) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [reservations]
  );

  const toggleExpand = useCallback((id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["reservations"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }, [queryClient]);

  const handleValidate = async (id: number) => {
    try {
      await patchStatus(id, "confirmed");
      adminToastSuccess("Réservation validée avec succès.");
      invalidate();
    } catch {
      adminToastError("Impossible de valider la réservation.");
    }
  };

  const handleRefuse = async (id: number) => {
    if (!confirm("Refuser cette réservation ?")) return;
    try {
      await patchStatus(id, "cancelled");
      adminToastSuccess("Réservation refusée.");
      invalidate();
    } catch {
      adminToastError("Impossible de refuser la réservation.");
    }
  };

  const handleArchive = async (id: number) => {
    try {
      await patchStatus(id, "archived");
      adminToastSuccess("Réservation archivée avec succès.");
      invalidate();
    } catch {
      adminToastError("Impossible d’archiver la réservation.");
    }
  };

  const handleDelete = async (id: number) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    const id = deleteConfirm.id;
    if (!id) return;
    try {
      await deleteReservation(id);
      invalidate();
      setResultDialog({
        open: true,
        title: "Réservation supprimée",
        description: "La réservation a été supprimée avec succès et la liste a été mise à jour.",
        tone: "success",
      });
    } catch {
      adminToastError("Impossible de supprimer la réservation.");
      setResultDialog({
        open: true,
        title: "Suppression impossible",
        description: "Une erreur est survenue lors de la suppression. Réessayez.",
        tone: "error",
      });
    } finally {
      setDeleteConfirm({ open: false, id: null });
    }
  };

  const exportLabel: Record<"word" | "pdf" | "xlsx", string> = {
    word: "Word",
    pdf: "PDF",
    xlsx: "Excel",
  };

  const handleExportOne = async (id: number, format: "word" | "pdf" | "xlsx") => {
    try {
      await downloadExportReservation(id, format);
      adminToastSuccess(`Fichier ${exportLabel[format]} exporté avec succès.`);
    } catch (e) {
      adminToastError(e instanceof Error ? e.message : "Erreur d’export.");
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto pb-10">
      <ActionResultDialog
        open={resultDialog.open}
        onOpenChange={(open) => setResultDialog((prev) => ({ ...prev, open }))}
        title={resultDialog.title}
        description={resultDialog.description}
        tone={resultDialog.tone}
      />

      <AlertDialog.Root
        open={deleteConfirm.open}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteConfirm({ open: false, id: null });
          }
        }}
      >
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-[100]" />
          <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[101] -translate-x-1/2 -translate-y-1/2 bg-white p-6 border border-kitika-gold max-w-md w-[calc(100%-2rem)]">
            <AlertDialog.Title className="font-(--font-title) font-medium text-lg mb-2">
              Supprimer cette réservation ?
            </AlertDialog.Title>
            <AlertDialog.Description className="text-gray-600 mb-6 text-sm">
              Cette action est irréversible.
            </AlertDialog.Description>
            <div className="flex gap-2 justify-end flex-wrap">
              <AlertDialog.Cancel asChild>
                <button
                  type="button"
                  className="px-4 py-2 border border-gray-300 hover:bg-gray-50"
                  onClick={() => {
                    setDeleteConfirm({ open: false, id: null });
                    setResultDialog({
                      open: true,
                      title: "Suppression annulée",
                      description: "Aucune modification n’a été effectuée.",
                      tone: "neutral",
                    });
                  }}
                >
                  Annuler
                </button>
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <button
                  type="button"
                  onClick={() => void confirmDelete()}
                  className="px-4 py-2 bg-red-600 text-white hover:bg-red-700"
                >
                  Supprimer
                </button>
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <div className="pt-2">
        <Link href="/admin/dashboard" className="text-sm text-gray-500 hover:text-kitika-gold transition-colors">
          ← Retour au tableau de bord
        </Link>
        <h2 className="font-(--font-title) text-2xl md:text-3xl text-gray-900 mt-4 tracking-tight">Gestion des réservations</h2>
        <p className="text-gray-500 text-sm mt-2 max-w-2xl leading-relaxed">
          Consultez chaque demande, dépliez pour voir le détail, et utilisez le menu d’actions (⋮) pour valider, refuser,
          archiver, supprimer ou exporter la fiche (Word, PDF ou Excel).
        </p>
      </div>

      {isLoading ? (
        <p className="text-gray-500 mt-10">Chargement...</p>
      ) : sorted.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-200 bg-white/80 px-6 py-12 text-center text-gray-500 text-sm">
          Aucune réservation pour le moment.
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {sorted.map((r: Reservation) => {
            const isOpen = expanded.has(r.id);
            const st = r.status ?? "pending";
            return (
              <li key={r.id}>
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                  <div className="flex items-start gap-2.5 p-4 md:p-5 md:gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExpand(r.id)}
                      className="shrink-0 mt-0.5 p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                      aria-expanded={isOpen ? "true" : "false"}
                      aria-label={isOpen ? "Replier" : "Déplier"}
                    >
                      <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    </button>

                    <div className="flex-1 min-w-0 space-y-2.5">
                      {/* Ligne titre + statut/actions : alignés en haut (mobile comme desktop) */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 text-base leading-snug break-words">{r.name ?? "—"}</p>
                          <p className="text-sm text-gray-500 truncate mt-0.5">{r.email ?? "—"}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 pt-0.5">
                          <ReservationStatusBadge status={r.status} />
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              className="outline-none flex h-9 w-9 items-center justify-center rounded-full border border-gray-200/80 bg-gray-50/80 text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-colors"
                              aria-label="Actions"
                            >
                              <MoreVertical className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={1.75} />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                              {st === "pending" && (
                                <>
                                  <DropdownMenuItem
                                    className="cursor-pointer"
                                    onClick={() => void handleValidate(r.id)}
                                  >
                                    Valider
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer"
                                    onClick={() => void handleRefuse(r.id)}
                                  >
                                    Refuser
                                  </DropdownMenuItem>
                                </>
                              )}
                              {st !== "archived" && (
                                <DropdownMenuItem className="cursor-pointer" onClick={() => void handleArchive(r.id)}>
                                  Archiver
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                className="cursor-pointer text-red-600 focus:text-red-600"
                                onClick={() => void handleDelete(r.id)}
                              >
                                Supprimer
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="cursor-pointer" onClick={() => void handleExportOne(r.id, "word")}>
                                Exporter (Word)
                              </DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer" onClick={() => void handleExportOne(r.id, "pdf")}>
                                Exporter (PDF)
                              </DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer" onClick={() => void handleExportOne(r.id, "xlsx")}>
                                Exporter (Excel)
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 leading-snug">{reservationSummaryLine(r)}</p>
                      <p className="text-xs text-gray-400">
                        {(r.type ?? "chambre") === "chambre" ? "Chambre" : r.type === "salle" ? "Salle" : "Table"} · reçu le{" "}
                        {new Date(r.createdAt).toLocaleString("fr-FR")}
                      </p>

                      {isOpen && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          {r.phone && (
                            <p className="text-sm text-gray-700 mb-2">
                              Tél. : <a href={`tel:${r.phone}`} className="text-kitika-gold hover:underline">{r.phone}</a>
                            </p>
                          )}
                          {r.nationality && <p className="text-sm text-gray-600 mb-2">Nationalité : {r.nationality}</p>}
                          <ReservationDetail r={r} />
                          <IdDocumentBlock r={r} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
