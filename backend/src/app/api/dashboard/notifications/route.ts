import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auth } from "@/lib/auth";
import { contactMessages, reservations } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  try {
    const messages = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt))
      .limit(50);
    const unreadMessages = await db
      .select({ count: sql<number>`count(*)` })
      .from(contactMessages)
      .where(eq(contactMessages.read, false));
    const pendingReservations = await db
      .select()
      .from(reservations)
      .where(eq(reservations.status, "pending"))
      .orderBy(desc(reservations.createdAt))
      .limit(50);
    const pendingCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(reservations)
      .where(eq(reservations.status, "pending"));
    return NextResponse.json({
      messages,
      reservations: pendingReservations,
      unreadCount:
        Number(unreadMessages[0]?.count ?? 0) + Number(pendingCount[0]?.count ?? 0),
    });
  } catch (e) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
