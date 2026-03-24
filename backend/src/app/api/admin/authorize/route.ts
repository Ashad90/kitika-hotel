import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adminPending } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/admin";

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const superAdmin = await isSuperAdmin(session.user.email!);
  if (!superAdmin) {
    return NextResponse.json({ error: "Réservé au Super Admin" }, { status: 403 });
  }
  try {
    const { email } = await request.json();
    if (!email) return NextResponse.json({ error: "Email requis" }, { status: 400 });
    await db.insert(adminPending).values({ email });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
