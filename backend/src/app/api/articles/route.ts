import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { attachMediaToArticle, replaceArticleMedia, sanitizeMediaInput } from "@/lib/article-media";
import { revalidateFrontendArticlePaths } from "@/lib/revalidate-frontend";

function normalizeCoverImage(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const v = input.trim();
  if (!v || v.length > 4000) return null;
  return v;
}

function pickCoverImage(coverImage: unknown, mediaIn: { url: string; type: string }[] | undefined): string | null {
  const normalized = normalizeCoverImage(coverImage);
  if (normalized) return normalized;
  if (!mediaIn || mediaIn.length === 0) return null;
  const preferred = mediaIn.find((m) => m.type === "image") ?? mediaIn[0];
  return preferred?.url ?? null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const published = searchParams.get("published");
  const slug = searchParams.get("slug");
  const session = await auth.api.getSession({ headers: request.headers });
  const isAdmin = !!session?.user;

  try {
    if (slug) {
      const [article] = await db
        .select()
        .from(articles)
        .where(eq(articles.slug, slug));
      if (!article) return NextResponse.json({ error: "Non trouvé" }, { status: 404 });
      // Public : uniquement articles publiés. Admin : tous.
      if (!isAdmin && !article.published) {
        return NextResponse.json({ error: "Non trouvé" }, { status: 404 });
      }
      const withMedia = await attachMediaToArticle(article);
      return NextResponse.json(withMedia, {
        headers: { "Cache-Control": "no-store, must-revalidate" },
      });
    }
    // Public : uniquement publiés. Admin : tous.
    const result = isAdmin && published !== "true"
      ? await db.query.articles.findMany({ orderBy: [desc(articles.createdAt)] })
      : await db.query.articles.findMany({
          where: eq(articles.published, true),
          orderBy: [desc(articles.createdAt)],
        });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store, must-revalidate" },
    });
  } catch (e) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const mediaIn = sanitizeMediaInput(body.media) ?? [];
    const coverImage = pickCoverImage(body.coverImage, mediaIn);
    const slug =
      (body.title as string)
        ?.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || `article-${Date.now()}`;
    const [article] = await db
      .insert(articles)
      .values({
        title: body.title,
        slug: body.slug || slug,
        excerpt: body.excerpt || null,
        content: body.content || "",
        coverImage,
        published: body.published ?? false,
        authorId: session.user.id,
      })
      .returning();
    await replaceArticleMedia(article.id, mediaIn);
    const withMedia = await attachMediaToArticle(article);
    if (withMedia.published) {
      await revalidateFrontendArticlePaths(withMedia.slug);
    }
    return NextResponse.json(withMedia);
  } catch (e) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
