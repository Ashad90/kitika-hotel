import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { isSuperAdmin } from "@/lib/admin";
import { DashboardShell } from "@/components/admin/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/admin/login");
  const superAdmin = await isSuperAdmin(session.user.email!);
  return (
    <DashboardShell user={session.user} isSuperAdmin={superAdmin}>
      {children}
    </DashboardShell>
  );
}
