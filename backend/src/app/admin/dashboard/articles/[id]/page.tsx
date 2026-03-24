"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArticleListPreview } from "@/components/admin/ArticlePreview";
import { ArticleMediaForm, type ArticleMediaItem } from "@/components/admin/ArticleMediaForm";
import { adminToastError, adminToastSuccess } from "@/lib/admin-toast";

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

function mapApiMediaToGallery(rows: unknown): ArticleMediaItem[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((m): m is { url: string; type: string; publicId?: string | null } => {
      return !!m && typeof m === "object" && "url" in m && typeof (m as { url: unknown }).url === "string";
    })
    .map((m) => ({
      url: m.url,
      type: m.type === "video" ? "video" : "image",
      publicId: m.publicId ?? null,
    }));
}

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [article, setArticle] = useState<{
    title: string;
    excerpt: string | null;
    content: string;
    coverImage: string | null;
    published: boolean;
    media?: unknown;
  } | null>(null);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [gallery, setGallery] = useState<ArticleMediaItem[]>([]);
  const [published, setPublished] = useState(false);
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");
  const [coverUrlInput, setCoverUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const previewCoverImage =
    coverImage || gallery.find((m) => m.type === "image")?.url || gallery[0]?.url || "";

  useEffect(() => {
    fetch(`${API_URL}/api/articles/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((a) => {
        setArticle(a);
        setTitle(a.title);
        setExcerpt(a.excerpt || "");
        setContent(a.content);
        setCoverImage(a.coverImage || "");
        setPublished(a.published);
        setGallery(mapApiMediaToGallery(a.media));
      })
      .catch(() => setError("Article non trouvé"));
  }, [id]);

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (data.url) {
        setCoverImage(data.url);
        adminToastSuccess("Couverture ajoutée avec succès.");
      } else {
        const msg = data.error || "Upload couverture échoué";
        setError(msg);
        adminToastError(msg);
      }
    } catch {
      setError("Erreur d'upload couverture");
      adminToastError("Erreur d’upload couverture.");
    }
  };

  const applyCoverUrl = () => {
    const u = coverUrlInput.trim();
    if (u) {
      setCoverImage(u);
      adminToastSuccess("URL de couverture appliquée.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/articles/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          excerpt: excerpt || null,
          content,
          coverImage: coverImage || null,
          published,
          media: gallery.map(({ url, type, publicId }) => ({ url, type, publicId: publicId ?? null })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      adminToastSuccess(
        published ? "Article publié avec succès." : "Article mis à jour avec succès."
      );
      setTimeout(() => router.push("/admin/dashboard/articles"), 1200);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur";
      setError(msg);
      adminToastError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!article) {
    return error ? <p className="text-red-600">{error}</p> : <p className="text-gray-600">Chargement...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/dashboard/articles" className="text-kitika-gold hover:underline text-sm sm:text-base">
          ← Retour aux articles
        </Link>
      </div>
      <h2 className="font-(--font-title) text-xl sm:text-2xl text-kitika-gold">Modifier l&apos;article</h2>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 lg:gap-10 items-start">
        <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-2xl xl:max-w-none">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-800">Titre</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="kitika-field w-full px-4 py-2 border border-gray-300 focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none font-(--font-body)"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-800">Résumé</label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={2}
              className="kitika-field w-full px-4 py-2 border border-gray-300 focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none font-(--font-body)"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-800">Contenu</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={10}
              className="kitika-field w-full px-4 py-2 border border-gray-300 focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none font-(--font-body) min-h-[200px] sm:min-h-[240px]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-800">Image ou vidéo de couverture</label>
            <div className="flex flex-wrap gap-2 sm:gap-4 mb-2">
              <button
                type="button"
                onClick={() => setUploadMode("file")}
                className={`kitika-field px-3 py-1.5 text-sm ${uploadMode === "file" ? "bg-kitika-gold text-white" : "bg-gray-200 text-gray-800"}`}
              >
                Fichier (Cloudinary)
              </button>
              <button
                type="button"
                onClick={() => setUploadMode("url")}
                className={`kitika-field px-3 py-1.5 text-sm ${uploadMode === "url" ? "bg-kitika-gold text-white" : "bg-gray-200 text-gray-800"}`}
              >
                URL directe
              </button>
            </div>
            {uploadMode === "file" ? (
              <input type="file" accept="image/*,video/*" onChange={handleCoverFile} className="block w-full text-sm" />
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  placeholder="https://..."
                  value={coverUrlInput}
                  onChange={(e) => setCoverUrlInput(e.target.value)}
                  className="kitika-field flex-1 min-w-0 px-4 py-2 border border-gray-300"
                />
                <button type="button" onClick={applyCoverUrl} className="kitika-field px-4 py-2 bg-kitika-gold text-white shrink-0">
                  Appliquer
                </button>
              </div>
            )}
            {coverImage && <p className="mt-2 text-xs text-gray-500 break-all">Couverture : {coverImage}</p>}
          </div>

          <div className="border-t border-kitika-gold/25 pt-6">
            <label className="block text-sm font-medium mb-2 text-gray-800">Galerie médias</label>
            <ArticleMediaForm
              items={gallery}
              onChange={setGallery}
              onError={(msg) => {
                setError(msg);
                adminToastError(msg);
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="published"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            <label htmlFor="published" className="text-sm text-gray-800">
              Publié (visible sur le site public)
            </label>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="kitika-field px-6 py-2.5 bg-kitika-gold text-white font-medium hover:bg-kitika-gold-hover disabled:opacity-50 w-full sm:w-auto"
          >
            {saving ? "Mise à jour..." : "Mettre à jour"}
          </button>
        </form>

        <div className="space-y-8 xl:sticky xl:top-4">
          <div>
            <h3 className="font-(--font-title) text-lg text-gray-900 mb-3">Aperçu liste (carte)</h3>
            <ArticleListPreview
              title={title}
              excerpt={excerpt}
              content={content}
              coverImage={previewCoverImage}
              published={published}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
