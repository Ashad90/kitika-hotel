import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/admin";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  }
  const superAdmin = await isSuperAdmin(session.user.email!);
  return NextResponse.json({
    user: session.user,
    isSuperAdmin: superAdmin,
  });
}
