import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

/**
 * Appelé par le backend après création / mise à jour / suppression d’un article.
 * Variables : REVALIDATE_SECRET (identique au backend).
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const secret = process.env.REVALIDATE_SECRET;
    if (!secret || body.secret !== secret) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    const paths = Array.isArray(body.paths) ? body.paths.filter((p: unknown) => typeof p === "string") : [];
    for (const p of paths) {
      revalidatePath(p);
    }
    return NextResponse.json({ revalidated: paths.length });
  } catch {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
