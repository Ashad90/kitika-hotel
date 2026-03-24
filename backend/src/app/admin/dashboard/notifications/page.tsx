"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { MoreVertical } from "lucide-react";
import { useCallback, useState } from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { adminToastError, adminToastSuccess } from "@/lib/admin-toast";

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

async function fetchNotifications() {
  const res = await fetch(`${API_URL}/api/dashboard/notifications`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Erreur");
  return res.json();
}

async function markAsRead(id: number) {
  const res = await fetch(`${API_URL}/api/dashboard/notifications/${id}/read`, {
    method: "PATCH",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Erreur");
}

async function deleteMessage(id: number) {
  const res = await fetch(`${API_URL}/api/dashboard/notifications/${id}`, {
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

export default function NotificationsPage() {
  const queryClient = useQueryClient();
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
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });

  const messages = data?.messages ?? [];

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }, [queryClient]);

  const handleArchive = useCallback(
    async (id: number) => {
      try {
        await markAsRead(id);
        adminToastSuccess("Message archivé.");
        invalidate();
      } catch {
        adminToastError("Impossible d’archiver le message.");
      }
    },
    [invalidate]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      setDeleteConfirm({ open: true, id });
    },
    [invalidate]
  );

  const confirmDelete = useCallback(async () => {
    const id = deleteConfirm.id;
    if (!id) return;
    try {
      await deleteMessage(id);
      invalidate();
      setResultDialog({
        open: true,
        title: "Message supprimé",
        description: "Le message a été supprimé avec succès et la liste a été mise à jour.",
        tone: "success",
      });
    } catch {
      adminToastError("Impossible de supprimer le message.");
      setResultDialog({
        open: true,
        title: "Suppression impossible",
        description: "Une erreur est survenue lors de la suppression. Réessayez.",
        tone: "error",
      });
    } finally {
      setDeleteConfirm({ open: false, id: null });
    }
  }, [deleteConfirm.id, invalidate]);

  return (
    <div>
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
              Supprimer ce message ?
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
      <div className="mb-8">
        <Link href="/admin/dashboard" className="text-[#dba765] hover:underline">
          ← Retour au tableau de bord
        </Link>
      </div>
      <h2 className="font-[var(--font-title)] text-2xl text-[#dba765] mb-6">
        Messages de contact
      </h2>
      <p className="text-gray-600 mb-8">
        Chaque fois qu&apos;un visiteur envoie un message via le formulaire de contact du site,
        celui-ci apparaît ici.
      </p>
      {isLoading ? (
        <p>Chargement...</p>
      ) : messages.length === 0 ? (
        <p className="text-gray-500">Aucun message pour le moment.</p>
      ) : (
        <div className="space-y-4">
          {messages.map((m: { id: number; name: string; email: string; message: string; read: boolean; createdAt: string }) => (
            <div
              key={m.id}
              className={`kitika-field p-6 border ${
                m.read ? "bg-white border-gray-200" : "bg-amber-50/30 border-[#dba765]"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{m.name}</p>
                  <a href={`mailto:${m.email}`} className="text-sm text-[#dba765] hover:underline">
                    {m.email}
                  </a>
                  <p className="text-gray-600 mt-2 whitespace-pre-wrap">{m.message}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(m.createdAt).toLocaleString("fr-FR")}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="outline-none flex h-9 w-9 items-center justify-center rounded-full border border-gray-200/80 bg-gray-50/80 text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-colors"
                    aria-label="Actions"
                  >
                    <MoreVertical className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={1.75} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem
                      className="cursor-pointer"
                      disabled={m.read}
                      onClick={() => void handleArchive(m.id)}
                    >
                      Archiver
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="cursor-pointer text-red-600 focus:text-red-600"
                      onClick={() => void handleDelete(m.id)}
                    >
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
