import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auth } from "@/lib/auth";
import { reservations } from "@/db/schema";
import { eq } from "drizzle-orm";

const ALLOWED_STATUSES = ["pending", "confirmed", "cancelled", "archived"] as const;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;
    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }
    const numId = parseInt(id, 10);
    if (isNaN(numId) || numId < 1) {
      return NextResponse.json({ error: "ID invalide" }, { status: 400 });
    }
    const [updated] = await db
      .update(reservations)
      .set({ status })
      .where(eq(reservations.id, numId))
      .returning({ id: reservations.id });
    if (!updated) return NextResponse.json({ error: "Non trouvé" }, { status: 404 });
    return NextResponse.json({ success: true });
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
  try {
    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId) || numId < 1) {
      return NextResponse.json({ error: "ID invalide" }, { status: 400 });
    }
    const [deleted] = await db.delete(reservations).where(eq(reservations.id, numId)).returning({ id: reservations.id });
    if (!deleted) return NextResponse.json({ error: "Non trouvé" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
