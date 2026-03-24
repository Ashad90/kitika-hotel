import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auth } from "@/lib/auth";
import { reservations } from "@/db/schema";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";

type ReservationRow = InferSelectModel<typeof reservations>;
import {
  exportReservationsWord,
  exportReservationsPdf,
  exportReservationsXlsx,
} from "@/lib/reservation-export";

export const dynamic = "force-dynamic";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function parseDayStartUtc(s: string | null): Date | null {
  if (!s || !DATE_ONLY.test(s)) return null;
  return new Date(`${s}T00:00:00.000Z`);
}

function parseDayEndUtc(s: string | null): Date | null {
  if (!s || !DATE_ONLY.test(s)) return null;
  return new Date(`${s}T23:59:59.999Z`);
}

function periodSubtitle(fromParam: string | null, toParam: string | null): string | undefined {
  if (fromParam && toParam) return `Filtre date de création (UTC) : du ${fromParam} au ${toParam}`;
  if (fromParam) return `À partir du ${fromParam} (date de création, UTC)`;
  if (toParam) return `Jusqu’au ${toParam} (date de création, UTC)`;
  return undefined;
}

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const format = request.nextUrl.searchParams.get("format")?.toLowerCase() ?? "";
  if (!["word", "pdf", "xlsx"].includes(format)) {
    return NextResponse.json({ error: "Paramètre format invalide (word, pdf, xlsx)" }, { status: 400 });
  }

  const idParam = request.nextUrl.searchParams.get("id");
  const fromParam = request.nextUrl.searchParams.get("from");
  const toParam = request.nextUrl.searchParams.get("to");

  const fromD = parseDayStartUtc(fromParam);
  const toD = parseDayEndUtc(toParam);

  if (fromParam && !fromD) {
    return NextResponse.json({ error: "Paramètre « from » invalide (attendu : AAAA-MM-JJ)" }, { status: 400 });
  }
  if (toParam && !toD) {
    return NextResponse.json({ error: "Paramètre « to » invalide (attendu : AAAA-MM-JJ)" }, { status: 400 });
  }
  if (fromD && toD && fromD > toD) {
    return NextResponse.json({ error: "La date de début doit précéder la date de fin" }, { status: 400 });
  }

  try {
    let all: ReservationRow[];
    let baseName: string;
    let exportMeta: { periodSubtitle?: string };

    if (idParam) {
      const numId = parseInt(idParam, 10);
      if (isNaN(numId) || numId < 1) {
        return NextResponse.json({ error: "Paramètre « id » invalide" }, { status: 400 });
      }
      const [row] = await db.select().from(reservations).where(eq(reservations.id, numId)).limit(1);
      if (!row) {
        return NextResponse.json({ error: "Réservation non trouvée" }, { status: 404 });
      }
      all = [row];
      const timeStamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      baseName = `kitika-reservation-${numId}-${timeStamp}`;
      exportMeta = { periodSubtitle: `Export unitaire — réservation n° ${numId}` };
    } else {
      const conditions = [eq(reservations.status, "confirmed")];
      if (fromD) conditions.push(gte(reservations.createdAt, fromD));
      if (toD) conditions.push(lte(reservations.createdAt, toD));

      all = await db
        .select()
        .from(reservations)
        .where(and(...conditions))
        .orderBy(desc(reservations.createdAt))
        .limit(500);

      const timeStamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      const rangeLabel =
        fromParam && toParam
          ? `${fromParam}_au_${toParam}`
          : fromParam
            ? `depuis_${fromParam}`
            : toParam
              ? `jusquau_${toParam}`
              : "toutes_periodes";
      baseName = `kitika-reservations-confirmees-${rangeLabel}-${timeStamp}`;
      exportMeta = { periodSubtitle: periodSubtitle(fromParam, toParam) };
    }

    if (format === "word") {
      const buf = await exportReservationsWord(all, exportMeta);
      return new NextResponse(new Uint8Array(buf), {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${baseName}.docx"`,
        },
      });
    }

    if (format === "pdf") {
      const buf = await exportReservationsPdf(all, exportMeta);
      return new NextResponse(new Uint8Array(buf), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${baseName}.pdf"`,
        },
      });
    }

    const buf = exportReservationsXlsx(all);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${baseName}.xlsx"`,
      },
    });
  } catch (e) {
    console.error("[export reservations]", e);
    return NextResponse.json({ error: "Erreur d'export" }, { status: 500 });
  }
}
