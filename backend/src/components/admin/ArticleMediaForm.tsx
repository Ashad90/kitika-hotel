"use client";

import { useRef } from "react";
import { adminToastSuccess } from "@/lib/admin-toast";

export type ArticleMediaItem = {
  url: string;
  type: "image" | "video";
  publicId?: string | null;
};

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

type Props = {
  items: ArticleMediaItem[];
  onChange: (items: ArticleMediaItem[]) => void;
  onError?: (msg: string) => void;
};

export function ArticleMediaForm({ items, onChange, onError }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const addFromFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload échoué");
      const type = data.type === "video" ? "video" : "image";
      onChange([...items, { url: data.url, type, publicId: data.publicId ?? null }]);
      adminToastSuccess("Média ajouté à la galerie avec succès.");
    } catch {
      onError?.("Erreur d’upload média.");
    }
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">
        Galerie complémentaire (images ou vidéos) — affichée sous le texte sur le site public, avec le même style
        <span className="font-(--font-title)"> kitika-media-surface</span>.
      </p>
      <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={addFromFile} />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="kitika-field px-4 py-2 text-sm bg-gray-100 border border-gray-300 hover:bg-gray-200 text-gray-800"
      >
        + Ajouter un fichier à la galerie
      </button>
      {items.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((m, i) => (
            <li key={`${m.url}-${i}`} className="relative kitika-media-surface overflow-hidden aspect-video">
              {m.type === "video" ? (
                <video src={m.url} className="w-full h-full object-cover" muted playsInline controls />
              ) : (
                <img src={m.url} alt="" className="w-full h-full object-cover" />
              )}
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute top-2 right-2 kitika-field px-2 py-1 text-xs bg-red-600 text-white hover:bg-red-700"
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
