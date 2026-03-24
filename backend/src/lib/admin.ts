import { db } from "@/db";
import { superAdmins } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function isSuperAdmin(email: string): Promise<boolean> {
  const found = await db.query.superAdmins.findFirst({
    where: eq(superAdmins.email, email),
  });
  return !!found;
}
