"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createAuthClient } from "better-auth/react";
import { useEffect, useState, useMemo } from "react";
import {
  LayoutDashboard,
  Mail,
  CalendarDays,
  Newspaper,
  User,
  Shield,
  PanelLeftClose,
  Menu,
  LogOut,
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001",
});

const baseNavItems: { href: string; label: string; icon: React.ElementType }[] = [
  { href: "/admin/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/dashboard/notifications", label: "Messages", icon: Mail },
  { href: "/admin/dashboard/reservations", label: "Réservations", icon: CalendarDays },
  { href: "/admin/dashboard/articles", label: "Articles", icon: Newspaper },
  { href: "/admin/dashboard/compte", label: "Mon compte", icon: User },
];

export function DashboardShell({
  children,
  user,
  isSuperAdmin = false,
}: {
  children: React.ReactNode;
  user: { name?: string | null; email?: string | null };
  isSuperAdmin?: boolean;
}) {
  const navItems = useMemo(
    () =>
      isSuperAdmin
        ? [...baseNavItems, { href: "/admin/dashboard/autoriser", label: "Autoriser admins", icon: Shield }]
        : baseNavItems,
    [isSuperAdmin]
  );
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const initial = useMemo(() => {
    const e = user.email?.trim();
    if (!e) return "?";
    return e[0]!.toUpperCase();
  }, [user.email]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) setMobileNavOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const closeMobile = () => setMobileNavOpen(false);

  const asideWidth = sidebarCollapsed ? "md:w-[4.5rem]" : "md:w-60";

  return (
    <div className="kitika-admin-shell bg-kitika-admin-canvas">
      {mobileNavOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          aria-label="Fermer le menu"
          onClick={closeMobile}
        />
      )}

      <aside
        className={`fixed z-50 top-0 left-0 bottom-0 flex flex-col
          bg-kitika-admin-sidebar-light text-gray-800 border-r border-gray-200/90
          transition-[width,transform] duration-300 ease-out w-64 ${asideWidth}
          md:relative md:translate-x-0 md:z-auto md:shrink-0 md:h-full md:min-h-0 md:shadow-none
          shadow-xl
          ${mobileNavOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <div
          className={`p-4 flex items-center gap-2 border-b border-gray-200/80 shrink-0 bg-white/40 ${
            sidebarCollapsed ? "md:justify-center" : "justify-between"
          }`}
        >
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <span className="font-(--font-title) text-kitika-gold text-lg tracking-tight block leading-tight">
                Kitika
              </span>
              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">Administration</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-full text-gray-600 hover:bg-gray-200/80 hidden md:inline-flex items-center justify-center transition-colors"
            aria-label={sidebarCollapsed ? "Déplier" : "Plier"}
          >
            <PanelLeftClose className={`w-5 h-5 transition-transform ${sidebarCollapsed ? "rotate-180" : ""}`} />
          </button>
          <button
            type="button"
            onClick={closeMobile}
            className="p-2 rounded-full text-gray-600 hover:bg-gray-200/80 md:hidden"
            aria-label="Fermer"
          >
            <span className="text-xl leading-none text-gray-500">×</span>
          </button>
        </div>

        <nav className="flex-1 p-2 overflow-y-auto min-h-0 space-y-0.5">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobile}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-full transition-colors font-(--font-body) text-sm ${
                  active
                    ? "bg-gray-200/90 text-gray-900 font-medium shadow-sm"
                    : "text-gray-600 hover:bg-gray-200/60 hover:text-gray-900"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0 text-gray-700" strokeWidth={1.75} aria-hidden />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-200/80 shrink-0 flex items-center justify-center gap-2 bg-white/30">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-800 text-white text-sm font-(--font-title)"
            aria-hidden
          >
            {initial}
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1 hidden md:block">
              <p className="text-xs text-gray-500 truncate">Connecté</p>
              <p className="text-xs text-gray-700 truncate font-medium">{user.email}</p>
            </div>
          )}
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0 min-h-0 md:min-h-0 md:overflow-hidden bg-kitika-admin-canvas">
        <header className="h-14 sm:h-16 bg-white/95 backdrop-blur-sm border-b border-gray-200/80 flex items-center justify-between px-3 sm:px-4 md:px-6 gap-2 shrink-0 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-gray-100 md:hidden shrink-0 text-gray-700"
              aria-label="Ouvrir le menu"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu className="w-6 h-6" strokeWidth={1.75} />
            </button>
            <h1 className="font-(--font-title) text-lg sm:text-xl text-gray-900 truncate">Dashboard</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {isSuperAdmin && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-kitika-gold/15 text-kitika-gold border border-kitika-gold/30 hidden sm:inline font-medium">
                Super Admin
              </span>
            )}
            <span className="text-xs sm:text-sm text-gray-600 truncate max-w-[120px] sm:max-w-[200px] md:max-w-xs">
              {user.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs sm:text-sm text-gray-600 hover:text-kitika-gold whitespace-nowrap font-medium transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto kitika-admin-main text-gray-900">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
