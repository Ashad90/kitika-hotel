"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { adminToastError, adminToastSuccess } from "@/lib/admin-toast";

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

async function fetchArticles() {
  const res = await fetch(`${API_URL}/api/articles`, { credentials: "include", cache: "no-store" });
  if (!res.ok) throw new Error("Erreur");
  return res.json();
}

function DeleteArticleButton({ id }: { id: number }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    const res = await fetch(`${API_URL}/api/articles/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      adminToastSuccess("Article supprimé avec succès.");
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      setOpen(false);
    } else {
      adminToastError("Impossible de supprimer l’article.");
    }
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger asChild>
        <button type="button" className="text-sm text-red-600 hover:underline">
          Supprimer
        </button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-[100]" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[101] -translate-x-1/2 -translate-y-1/2 bg-white p-6 border border-kitika-gold max-w-md w-[calc(100%-2rem)]">
          <AlertDialog.Title className="font-(--font-title) font-medium text-lg mb-2">Supprimer l&apos;article ?</AlertDialog.Title>
          <AlertDialog.Description className="text-gray-600 mb-6 text-sm">Cette action est irréversible.</AlertDialog.Description>
          <div className="flex gap-2 justify-end flex-wrap">
            <AlertDialog.Cancel asChild>
              <button type="button" className="px-4 py-2 border border-gray-300 hover:bg-gray-50">Annuler</button>
            </AlertDialog.Cancel>
            <button type="button" onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white hover:bg-red-700">
              Supprimer
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

export default function ArticlesPage() {
  const { data: articles, isLoading } = useQuery({
    queryKey: ["articles"],
    queryFn: fetchArticles,
  });

  return (
    <div className="pt-6 sm:pt-8 md:pt-10 pb-4">
      <section className="kitika-admin-page-panel px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10">
        <header className="pb-6 border-b border-kitika-gold/25">
          <h2 className="font-(--font-title) text-2xl sm:text-3xl md:text-4xl text-kitika-gold tracking-tight text-center">
            Articles
          </h2>
        </header>

        <div className="pt-6 sm:pt-8">
        {isLoading ? (
          <p className="text-gray-500 text-sm text-center">Chargement des articles…</p>
        ) : articles?.length === 0 ? (
          <div
            className="kitika-admin-card-flat flex flex-col items-center justify-center text-center px-6 py-14 sm:py-16 gap-2"
            aria-live="polite"
          >
            <p className="font-(--font-title) text-gray-800 text-base sm:text-lg">Aucun article pour le moment</p>
            <p className="text-sm text-gray-500 max-w-md">
              Créez un premier article pour qu&apos;il apparaisse ici et sur la page Actualités du site.
            </p>
            <Link
              href="/admin/dashboard/articles/new"
              className="mt-4 text-sm font-medium text-kitika-gold hover:text-kitika-gold-hover underline underline-offset-2"
            >
              Créer un article
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3 list-none p-0 m-0">
            {articles?.map((a: { id: number; title: string; published: boolean; createdAt: string }) => (
              <li key={a.id}>
                <article className="kitika-admin-card-flat p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[11rem] h-full">
                  <div className="space-y-2 min-w-0">
                    <h3 className="font-(--font-title) text-base sm:text-lg text-gray-900 line-clamp-2 leading-snug">
                      {a.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span
                        className={`text-xs font-medium uppercase tracking-wide ${a.published ? "text-green-700" : "text-gray-500"}`}
                      >
                        {a.published ? "Publié" : "Brouillon"}
                      </span>
                      <span className="text-gray-300 hidden sm:inline" aria-hidden>
                        ·
                      </span>
                      <time className="text-xs text-gray-400" dateTime={a.createdAt}>
                        {new Date(a.createdAt).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </time>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pt-1 border-t border-gray-100">
                    <Link
                      href={`/admin/dashboard/articles/${a.id}`}
                      className="text-sm text-kitika-gold hover:text-kitika-gold-hover font-medium"
                    >
                      Modifier
                    </Link>
                    <DeleteArticleButton id={a.id} />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
        </div>
      </section>
    </div>
  );
}
