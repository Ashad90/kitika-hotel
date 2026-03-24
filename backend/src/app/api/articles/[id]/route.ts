import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { attachMediaToArticle, replaceArticleMedia, sanitizeMediaInput } from "@/lib/article-media";
import { revalidateFrontendArticlePaths } from "@/lib/revalidate-frontend";

function normalizeCoverImage(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const v = input.trim();
  if (!v || v.length > 4000) return null;
  return v;
}

function pickCoverImage(mediaIn: { url: string; type: string }[]): string | null {
  if (!mediaIn || mediaIn.length === 0) return null;
  const preferred = mediaIn.find((m) => m.type === "image") ?? mediaIn[0];
  return preferred?.url ?? null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId) || numId < 1) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  const isAdmin = !!session?.user;

  const [article] = await db
    .select()
    .from(articles)
    .where(eq(articles.id, numId));
  if (!article) return NextResponse.json({ error: "Non trouvé" }, { status: 404 });
  // Public : uniquement publiés. Admin : tous.
  if (!isAdmin && !article.published) {
    return NextResponse.json({ error: "Non trouvé" }, { status: 404 });
  }
  const withMedia = await attachMediaToArticle(article);
  return NextResponse.json(withMedia, {
    headers: { "Cache-Control": "no-store, must-revalidate" },
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId) || numId < 1) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }
  try {
    const body = await request.json();
    const mediaIn = sanitizeMediaInput(body.media) ?? [];
    const coverImageNormalized =
      body.coverImage === undefined ? undefined : body.coverImage === null ? null : normalizeCoverImage(body.coverImage);
    const [article] = await db
      .update(articles)
      .set({
        ...(body.title && { title: body.title }),
        ...(body.slug && { slug: body.slug }),
        ...(body.excerpt !== undefined && { excerpt: body.excerpt }),
        ...(body.content !== undefined && { content: body.content }),
        ...(coverImageNormalized !== undefined && { coverImage: coverImageNormalized }),
        ...(body.published !== undefined && { published: body.published }),
        updatedAt: new Date(),
      })
      .where(eq(articles.id, numId))
      .returning();
    if (!article) return NextResponse.json({ error: "Non trouvé" }, { status: 404 });

    await replaceArticleMedia(numId, mediaIn);

    // Si aucune couverture n'est définie, on prend le premier média (utile pour l'affichage frontend).
    let finalArticle = article;
    if (body.coverImage === undefined && !finalArticle.coverImage && mediaIn.length > 0) {
      const derivedCover = pickCoverImage(mediaIn);
      if (derivedCover) {
        const [updated] = await db
          .update(articles)
          .set({ coverImage: derivedCover, updatedAt: new Date() })
          .where(eq(articles.id, numId))
          .returning();
        if (updated) finalArticle = updated;
      }
    }

    const withMedia = await attachMediaToArticle(finalArticle);
    await revalidateFrontendArticlePaths(withMedia.slug);
    return NextResponse.json(withMedia);
  } catch (e) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId) || numId < 1) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }
  const [existing] = await db.select({ slug: articles.slug }).from(articles).where(eq(articles.id, numId));
  if (!existing) return NextResponse.json({ error: "Non trouvé" }, { status: 404 });
  await db.delete(articles).where(eq(articles.id, numId));
  await revalidateFrontendArticlePaths(existing.slug);
  return NextResponse.json({ success: true });
}
