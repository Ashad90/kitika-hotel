import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";

export type ArticleMediaInput = {
  url: string;
  type: "image" | "video";
  publicId?: string | null;
};

export type ArticleMediaRow = {
  id: number;
  url: string;
  type: string;
  publicId: string | null;
  articleId: number | null;
  createdAt: Date | null;
};

/** Filtre / limite les entrées médias envoyées par le client. */
export function sanitizeMediaInput(raw: unknown): ArticleMediaInput[] | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return [];
  if (!Array.isArray(raw)) return [];
  const out: ArticleMediaInput[] = [];
  for (const item of raw) {
    if (out.length >= 30) break;
    if (!item || typeof item !== "object") continue;
    const m = item as Record<string, unknown>;
    const url = typeof m.url === "string" ? m.url.trim() : "";
    const type = m.type === "video" ? "video" : m.type === "image" ? "image" : null;
    if (!url || url.length > 4000 || !type) continue;
    out.push({
      url,
      type,
      publicId: typeof m.publicId === "string" ? m.publicId : null,
    });
  }
  return out;
}

export async function listMediaForArticle(articleId: number): Promise<ArticleMediaRow[]> {
  return db
    .select()
    .from(media)
    .where(eq(media.articleId, articleId))
    .orderBy(asc(media.id));
}

/** Remplace toutes les lignes média pour un article (undefined = ne rien faire). */
export async function replaceArticleMedia(articleId: number, items: ArticleMediaInput[] | undefined): Promise<void> {
  if (items === undefined) return;
  await db.delete(media).where(eq(media.articleId, articleId));
  if (items.length === 0) return;
  await db.insert(media).values(
    items.map((m) => ({
      articleId,
      url: m.url,
      type: m.type,
      publicId: m.publicId ?? null,
    }))
  );
}

/** Réponse API : article + tableau `media` (galerie hors couverture). */
export async function attachMediaToArticle<T extends { id: number }>(article: T) {
  const rows = await listMediaForArticle(article.id);
  return { ...article, media: rows };
}
