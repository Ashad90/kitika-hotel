/**
 * Déclenche une revalidation ISR sur le frontend (Next.js) après publication / mise à jour d’article.
 * Nécessite FRONTEND_URL + REVALIDATE_SECRET identiques côté frontend (route POST /api/revalidate).
 * Si non configuré, la fonction est un no-op (le site public utilise déjà fetch no-store).
 */
export async function revalidateFrontendArticlePaths(slug?: string | null): Promise<void> {
  const base = process.env.FRONTEND_URL?.trim() || process.env.NEXT_PUBLIC_FRONTEND_URL?.trim();
  const secret = process.env.REVALIDATE_SECRET?.trim() || process.env.FRONTEND_REVALIDATE_SECRET?.trim();
  if (!base || !secret) return;

  const paths = ["/actualites"];
  if (slug) paths.push(`/actualites/${slug}`);

  const url = `${base.replace(/\/$/, "")}/api/revalidate`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, paths }),
    });
    if (!res.ok) {
      console.warn("[revalidate-frontend] HTTP", res.status);
    }
  } catch (e) {
    console.warn("[revalidate-frontend]", e);
  }
}
