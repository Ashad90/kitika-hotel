"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

async function fetchStats(period: string) {
  const res = await fetch(`${API_URL}/api/dashboard/stats?period=${period}`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Erreur");
  return res.json();
}

async function fetchNotifications() {
  const res = await fetch(`${API_URL}/api/dashboard/notifications`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Erreur");
  return res.json();
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(n);
}

export default function DashboardHomePage() {
  const [period, setPeriod] = useState("6");
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats", period],
    queryFn: () => fetchStats(period),
  });
  const { data: notifs } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
    refetchInterval: 30000,
  });

  const kpis = stats?.kpis ?? {};
  const overview = stats?.overview ?? [];
  const revenueChart = stats?.revenueChart ?? [];
  const messages = notifs?.messages ?? [];
  const pendingReservations = notifs?.reservations ?? [];
  const unreadCount = notifs?.unreadCount ?? 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Chargement...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="font-[var(--font-title)] text-2xl text-[#dba765]">Dashboard</h2>
        <div className="flex items-center gap-2">
          <a
            href="/admin/dashboard/notifications"
            className="relative p-2 hover:bg-gray-100 rounded-full"
            title="Notifications"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </a>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Revenus",
            value: formatCurrency(kpis.revenue?.value ?? 0),
            change: kpis.revenue?.change ?? 0,
            color: "text-[#dba765]",
          },
          {
            title: "Clients",
            value: String(kpis.totalGuests?.value ?? 0),
            change: kpis.totalGuests?.change ?? 0,
            color: "text-[#dba765]",
          },
          {
            title: "Nouvelles réservations",
            value: String(kpis.newBookings?.value ?? 0),
            change: kpis.newBookings?.change ?? 0,
            color: "text-green-600",
          },
          {
            title: "Taux journalier moyen",
            value: formatCurrency(kpis.avgDailyRate?.value ?? 0),
            change: kpis.avgDailyRate?.change ?? 0,
            color: "text-[#dba765]",
          },
        ].map((k) => (
          <div
            key={k.title}
            className="kitika-form-card p-6"
          >
            <h3 className="text-sm text-gray-500 mb-1">{k.title}</h3>
            <p className={`text-2xl font-semibold ${k.color}`}>{k.value}</p>
            <p
              className={`text-sm mt-1 ${
                (k.change ?? 0) >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {(k.change ?? 0) >= 0 ? "+" : ""}
              {(k.change ?? 0).toFixed(1)}% vs période précédente
            </p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Overview Chart */}
        <div className="lg:col-span-2 kitika-form-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-[var(--font-title)] text-lg text-gray-900">
              Aperçu des réservations
            </h3>
            <div className="flex gap-2">
              {["12", "6", "3", "1"].map((m) => (
                <button
                  key={m}
                  onClick={() => setPeriod(m)}
                  className={`kitika-field px-3 py-1 text-sm ${
                    period === m ? "bg-[#dba765] text-white" : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {m} mois
                </button>
              ))}
            </div>
          </div>
          {overview.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={overview}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}`} />
                <Tooltip formatter={(v: number) => [formatCurrency(v), "Revenus"]} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#dba765"
                  fill="#dba765"
                  fillOpacity={0.3}
                  name="Revenus"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              Aucune donnée pour le moment
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="kitika-form-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-[var(--font-title)] text-lg text-gray-900">Notifications</h3>
            <div className="flex gap-2">
              <a
                href="/admin/dashboard/reservations"
                className="text-sm text-[#dba765] hover:underline"
              >
                Réservations
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="/admin/dashboard/notifications"
                className="text-sm text-[#dba765] hover:underline"
              >
                Messages
              </a>
            </div>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {messages.length === 0 && pendingReservations.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucun message ni réservation</p>
            ) : (
              <>
                {pendingReservations.slice(0, 3).map((r: { id: number; type?: string; name: string | null; email: string | null; arrivalDate: string | null; departureDate: string | null; eventDate: string | null; createdAt: string }) => {
                  const dateLabel = r.type === "chambre" && r.arrivalDate && r.departureDate
                    ? `${new Date(r.arrivalDate).toLocaleDateString("fr-FR")} → ${new Date(r.departureDate).toLocaleDateString("fr-FR")}`
                    : r.eventDate
                      ? `Événement : ${new Date(r.eventDate).toLocaleDateString("fr-FR")}`
                      : `Créé : ${new Date(r.createdAt).toLocaleDateString("fr-FR")}`;
                  return (
                    <a
                      key={`res-${r.id}`}
                      href="/admin/dashboard/reservations"
                      className={`kitika-field block p-3 border bg-amber-50/50 border-[#dba765]/50 hover:bg-amber-50`}
                    >
                      <span className="text-xs font-medium text-[#dba765] uppercase">Nouvelle réservation</span>
                      <p className="font-medium text-sm text-gray-900">{r.name ?? "—"}</p>
                      <p className="text-xs text-gray-500">{r.email ?? "—"}</p>
                      <p className="text-xs text-gray-600 mt-1">{dateLabel}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(r.createdAt).toLocaleDateString("fr-FR")}
                      </p>
                    </a>
                  );
                })}
                {messages.slice(0, 5 - Math.min(3, pendingReservations.length)).map((m: { id: number; name: string; email: string; message: string; read: boolean; createdAt: string }) => (
                  <a
                    key={m.id}
                    href="/admin/dashboard/notifications"
                    className={`kitika-field block p-3 border ${
                      m.read ? "bg-gray-50 border-gray-200 hover:bg-gray-100" : "bg-amber-50/50 border-[#dba765]/50 hover:bg-amber-50"
                    }`}
                  >
                    <p className="font-medium text-sm text-gray-900">{m.name}</p>
                    <p className="text-xs text-gray-500">{m.email}</p>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{m.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(m.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </a>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Revenue Bar Chart */}
      <div className="kitika-form-card p-6">
        <h3 className="font-[var(--font-title)] text-lg text-gray-900 mb-4">
          Revenus par semaine
        </h3>
        {revenueChart.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `€${v}`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), ""]} />
              <Legend />
              <Bar dataKey="preStay" fill="#9c7b4a" name="En attente" />
              <Bar dataKey="inStay" fill="#dba765" name="Confirmé" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400">
            Aucune donnée pour le moment
          </div>
        )}
      </div>
    </div>
  );
}
