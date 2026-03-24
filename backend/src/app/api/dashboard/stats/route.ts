import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auth } from "@/lib/auth";
import { reservations } from "@/db/schema";
import { eq, sql, gte, and, lte } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") || "6"; // months

  const monthsAgo = parseInt(period) || 6;
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - monthsAgo);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  try {
    const [revenueResult, reservationsCount, guestsSum, newBookingsLast7] = await Promise.all([
      db
        .select({
          total: sql<number>`COALESCE(SUM(${reservations.totalPrice}), 0)`,
        })
        .from(reservations)
        .where(
          and(
            gte(reservations.createdAt, startDate),
            eq(reservations.status, "confirmed")
          )
        ),
      db
        .select({ count: sql<number>`count(*)` })
        .from(reservations)
        .where(gte(reservations.createdAt, startDate)),
      db
        .select({
          total: sql<number>`COALESCE(SUM(COALESCE(${reservations.adults}, 0) + COALESCE(${reservations.children}, 0) + COALESCE(${reservations.guests}, 0)), 0)`,
        })
        .from(reservations)
        .where(gte(reservations.createdAt, startDate)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(reservations)
        .where(gte(reservations.createdAt, sevenDaysAgo)),
    ]);

    const lastWeekStart = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const [prevRevenue, prevReservations] = await Promise.all([
      db
        .select({ total: sql<number>`COALESCE(SUM(${reservations.totalPrice}), 0)` })
        .from(reservations)
        .where(
          and(
            gte(reservations.createdAt, lastWeekStart),
            lte(reservations.createdAt, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
            eq(reservations.status, "confirmed")
          )
        ),
      db
        .select({ count: sql<number>`count(*)` })
        .from(reservations)
        .where(
          and(
            gte(reservations.createdAt, lastWeekStart),
            lte(reservations.createdAt, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
          )
        ),
    ]);

    const revenue = Number(revenueResult[0]?.total ?? 0);
    const prevRev = Number(prevRevenue[0]?.total ?? 1);
    const revChange = prevRev > 0 ? ((revenue - prevRev) / prevRev) * 100 : 0;

    const totalRes = Number(reservationsCount[0]?.count ?? 0);
    const prevRes = Number(prevReservations[0]?.count ?? 1);
    const resChange = prevRes > 0 ? ((totalRes - prevRes) / prevRes) * 100 : 0;

    const avgRate = totalRes > 0 ? revenue / totalRes : 0;
    const prevAvgRate = prevRes > 0 ? prevRev / prevRes : 0;
    const avgRateChange = prevAvgRate > 0 ? ((avgRate - prevAvgRate) / prevAvgRate) * 100 : 0;

    const newBookingsValue = Number(newBookingsLast7[0]?.count ?? 0);
    const newBookingsChange = prevRes > 0 ? ((newBookingsValue - prevRes) / prevRes) * 100 : 0;

    const monthlyData = await db
      .select({
        month: sql<string>`to_char(${reservations.createdAt}, 'YYYY-MM')`,
        revenue: sql<number>`COALESCE(SUM(CASE WHEN ${reservations.status} = 'confirmed' THEN ${reservations.totalPrice} ELSE 0 END), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(reservations)
      .where(gte(reservations.createdAt, startDate))
      .groupBy(sql`to_char(${reservations.createdAt}, 'YYYY-MM')`)
      .orderBy(sql`to_char(${reservations.createdAt}, 'YYYY-MM')`);

    const allReservations = await db
      .select()
      .from(reservations)
      .where(gte(reservations.createdAt, new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)));
    const weekMap = new Map<string, { preStay: number; inStay: number }>();
    for (const r of allReservations) {
      const d = new Date(r.createdAt!);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().slice(0, 10);
      const cur = weekMap.get(key) || { preStay: 0, inStay: 0 };
      const price = r.totalPrice ?? 100;
      if (r.status === "pending") cur.preStay += price;
      else if (r.status === "confirmed") cur.inStay += price;
      weekMap.set(key, cur);
    }
    const weeklyData = Array.from(weekMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-8)
      .map(([week, d]) => ({
        week: new Date(week).toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit" }),
        preStay: d.preStay,
        inStay: d.inStay,
      }));

    const totalGuests = Number(guestsSum[0]?.total ?? 0) || totalRes;
    return NextResponse.json({
      kpis: {
        revenue: { value: revenue, change: revChange },
        totalGuests: { value: totalGuests || totalRes, change: resChange },
        newBookings: { value: newBookingsValue, change: newBookingsChange },
        avgDailyRate: { value: avgRate, change: avgRateChange },
      },
      overview: monthlyData,
      revenueChart: weeklyData,
    });
  } catch (e) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
