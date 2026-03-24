import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reservations } from "@/db/schema";
import {
  uploadReservationDocument,
  RESERVATION_DOC_MAX_BYTES,
  isAllowedReservationMime,
} from "@/lib/upload-reservation-document";
import { isIdDocumentType } from "@/lib/id-document-labels";

function buildBaseRecord(body: Record<string, unknown>) {
  const type = typeof body.type === "string" ? body.type : "chambre";
  if (!["chambre", "salle", "table"].includes(type)) {
    throw new Error("Type de réservation invalide");
  }

  const base: Record<string, unknown> = {
    type,
    name: typeof body.name === "string" ? body.name : null,
    firstName: typeof body.firstName === "string" ? body.firstName : null,
    lastName: typeof body.lastName === "string" ? body.lastName : null,
    nationality: typeof body.nationality === "string" ? body.nationality : null,
    email: typeof body.email === "string" ? body.email : null,
    phone: typeof body.phone === "string" ? body.phone : null,
  };

  if (type === "chambre") {
    const arrivalDate = body.arrivalDate;
    const departureDate = body.departureDate;
    if (!arrivalDate || !departureDate) {
      throw new Error("Dates d'arrivée et de départ requises");
    }
    Object.assign(base, {
      roomType: typeof body.roomType === "string" ? body.roomType : null,
      arrivalDate: new Date(String(arrivalDate)),
      departureDate: new Date(String(departureDate)),
      adults: typeof body.adults === "number" ? body.adults : 1,
      children: typeof body.children === "number" ? body.children : 0,
    });
  } else if (type === "salle") {
    if (!body.eventDate) throw new Error("Date de l'événement requise");
    Object.assign(base, {
      eventDate: new Date(String(body.eventDate)),
      eventType: typeof body.eventType === "string" ? body.eventType : null,
      guests: typeof body.guests === "number" ? body.guests : null,
    });
  } else if (type === "table") {
    if (!body.eventDate) throw new Error("Date requise");
    Object.assign(base, {
      eventDate: new Date(String(body.eventDate)),
      tables: typeof body.tables === "number" ? body.tables : 1,
      guests: typeof body.guests === "number" ? body.guests : null,
    });
  }

  return base;
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";

  try {
    let base: Record<string, unknown>;
    let idDocumentType: string | null = null;
    let idDocumentNumber: string | null = null;
    let idDocumentUrl: string | null = null;
    let idDocumentPublicId: string | null = null;
    let idDocumentMime: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      const num = (key: string, fallback: number) => {
        const v = fd.get(key);
        if (v === null || v === "") return fallback;
        const n = parseInt(String(v), 10);
        return Number.isNaN(n) ? fallback : n;
      };
      const ev = fd.get("eventType");
      const eventTypeStr = ev == null || String(ev).trim() === "" ? null : String(ev).trim();
      const raw: Record<string, unknown> = {
        type: fd.get("type"),
        roomType: fd.get("roomType"),
        arrivalDate: fd.get("arrivalDate"),
        departureDate: fd.get("departureDate"),
        adults: num("adults", 1),
        children: num("children", 0),
        eventType: eventTypeStr,
        eventDate: fd.get("eventDate"),
        tables: num("tables", 1),
        guests: num("guests", 1),
        name: fd.get("name"),
        nationality: fd.get("nationality"),
        email: fd.get("email"),
        phone: fd.get("phone"),
      };
      base = buildBaseRecord(raw);

      const docType = String(fd.get("idDocumentType") ?? "").trim();
      const docNumber = String(fd.get("idDocumentNumber") ?? "").trim();
      const file = fd.get("document");

      if (!docType || !isIdDocumentType(docType)) {
        return NextResponse.json({ error: "Type de pièce justificative invalide" }, { status: 400 });
      }
      if (!docNumber) {
        return NextResponse.json({ error: "Numéro de pièce requis" }, { status: 400 });
      }
      if (!(file instanceof File) || file.size === 0) {
        return NextResponse.json({ error: "Fichier de la pièce justificative requis" }, { status: 400 });
      }
      if (file.size > RESERVATION_DOC_MAX_BYTES) {
        return NextResponse.json({ error: "Fichier trop volumineux (maximum 5 Mo)" }, { status: 400 });
      }
      const mime = file.type || "application/octet-stream";
      if (!isAllowedReservationMime(mime)) {
        return NextResponse.json(
          { error: "Format non accepté (PDF, PNG, JPG, JPEG ou SVG)" },
          { status: 400 }
        );
      }

      if (
        !process.env.CLOUDINARY_CLOUD_NAME ||
        !process.env.CLOUDINARY_API_KEY ||
        !process.env.CLOUDINARY_API_SECRET
      ) {
        return NextResponse.json({ error: "Stockage des fichiers non configuré" }, { status: 503 });
      }

      const buf = Buffer.from(await file.arrayBuffer());
      const uploaded = await uploadReservationDocument(buf, mime);
      idDocumentType = docType;
      idDocumentNumber = docNumber;
      idDocumentUrl = uploaded.url;
      idDocumentPublicId = uploaded.publicId;
      idDocumentMime = uploaded.storedMime;
    } else {
      const body = await request.json();
      base = buildBaseRecord(body as Record<string, unknown>);
      const t = typeof (body as { idDocumentType?: string }).idDocumentType === "string"
        ? String((body as { idDocumentType: string }).idDocumentType).trim()
        : "";
      const n = typeof (body as { idDocumentNumber?: string }).idDocumentNumber === "string"
        ? String((body as { idDocumentNumber: string }).idDocumentNumber).trim()
        : "";
      const url = typeof (body as { idDocumentUrl?: string }).idDocumentUrl === "string"
        ? (body as { idDocumentUrl: string }).idDocumentUrl.trim()
        : "";
      if (t && isIdDocumentType(t)) {
        idDocumentType = t;
        idDocumentNumber = n || null;
        idDocumentUrl = url || null;
      }
    }

    await db.insert(reservations).values({
      ...base,
      idDocumentType,
      idDocumentNumber,
      idDocumentUrl,
      idDocumentPublicId,
      idDocumentMime,
    } as Record<string, unknown>);
    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erreur";
    if (
      msg.includes("invalide") ||
      msg.includes("requise") ||
      msg.includes("requis") ||
      msg.includes("Dates")
    ) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
