import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
} from "docx";
import PDFDocument from "pdfkit";
import * as XLSX from "xlsx";
import type { InferSelectModel } from "drizzle-orm";
import { reservations } from "@/db/schema";
import { idDocumentLabelFr } from "@/lib/id-document-labels";

type ReservationRow = InferSelectModel<typeof reservations>;

export type ReservationExportMeta = {
  /** Sous-titre (période filtrée sur la date de création, etc.) */
  periodSubtitle?: string;
};

function formatDates(r: ReservationRow): string {
  const t = r.type ?? "chambre";
  if (t === "chambre" && r.arrivalDate && r.departureDate) {
    return `Du ${new Date(r.arrivalDate).toLocaleDateString("fr-FR")} au ${new Date(r.departureDate).toLocaleDateString("fr-FR")} — ${r.roomType ?? ""}`;
  }
  if ((t === "salle" || t === "table") && r.eventDate) {
    const d = new Date(r.eventDate).toLocaleDateString("fr-FR");
    if (t === "salle") return `${d} — ${r.eventType ?? ""} — ${r.guests ?? ""} pers.`;
    return `${d} — ${r.tables ?? 1} table(s) — ${r.guests ?? ""} pers.`;
  }
  return "—";
}

const HEADER = [
  "ID",
  "Client",
  "Email",
  "Téléphone",
  "Nationalité",
  "Type de pièce",
  "N° pièce",
  "Lien pièce",
  "Type résa",
  "Détail",
  "Statut",
  "Créé le",
];

function rowCells(r: ReservationRow): string[] {
  return [
    String(r.id),
    r.name ?? "—",
    r.email ?? "—",
    r.phone ?? "—",
    r.nationality ?? "—",
    idDocumentLabelFr(r.idDocumentType),
    r.idDocumentNumber ?? "—",
    r.idDocumentUrl ?? "—",
    r.type ?? "—",
    formatDates(r),
    r.status ?? "—",
    r.createdAt ? new Date(r.createdAt).toLocaleString("fr-FR") : "—",
  ];
}

export async function exportReservationsWord(rows: ReservationRow[], meta?: ReservationExportMeta): Promise<Buffer> {
  const title = "Kitika Hotel — Réservations confirmées";
  const subtitle = [
    `Document généré le ${new Date().toLocaleString("fr-FR")}`,
    meta?.periodSubtitle,
  ]
    .filter(Boolean)
    .join(" — ");

  const headerRow = new TableRow({
    tableHeader: true,
    children: HEADER.map(
      (h) =>
        new TableCell({
          borders: {
            top: { style: BorderStyle.SINGLE, size: 1 },
            bottom: { style: BorderStyle.SINGLE, size: 1 },
            left: { style: BorderStyle.SINGLE, size: 1 },
            right: { style: BorderStyle.SINGLE, size: 1 },
          },
          children: [
            new Paragraph({
              children: [new TextRun({ text: h, bold: true, size: 20 })],
            }),
          ],
        })
    ),
  });

  const dataRows = rows.map(
    (r) =>
      new TableRow({
        children: rowCells(r).map(
          (cell) =>
            new TableCell({
              borders: {
                top: { style: BorderStyle.SINGLE, size: 1 },
                bottom: { style: BorderStyle.SINGLE, size: 1 },
                left: { style: BorderStyle.SINGLE, size: 1 },
                right: { style: BorderStyle.SINGLE, size: 1 },
              },
              children: [new Paragraph({ children: [new TextRun({ text: cell, size: 18 })] })],
            })
        ),
      })
  );

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: title, bold: true, size: 32 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [new TextRun({ text: subtitle, size: 22 })],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text:
                  "Ce rapport liste uniquement les réservations au statut « confirmé ». Il inclut les informations clients et les références des pièces justificatives enregistrées lors de la demande.",
                italics: true,
                size: 20,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [headerRow, ...dataRows],
          }),
        ],
      },
    ],
  });

  return Buffer.from(await Packer.toBuffer(doc));
}

export function exportReservationsPdf(rows: ReservationRow[], meta?: ReservationExportMeta): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: "A4" });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(16).text("Kitika Hotel — Réservations confirmées", { align: "center" });
    doc.moveDown(0.3);
    const sub = [
      `Généré le ${new Date().toLocaleString("fr-FR")}`,
      meta?.periodSubtitle,
    ]
      .filter(Boolean)
      .join(" — ");
    doc.fontSize(10).fillColor("#444").text(sub, { align: "center" });
    doc.moveDown(0.8);
    doc.fillColor("#000");

    const lines = (r: ReservationRow): string[] => {
      const cells = rowCells(r);
      return HEADER.map((h, i) => `${h} : ${cells[i]}`);
    };

    for (const r of rows) {
      doc.font("Helvetica-Bold").fontSize(11).text(`Fiche réservation n° ${r.id}`, { underline: true });
      doc.moveDown(0.4);
      doc.font("Helvetica").fontSize(9);
      for (const line of lines(r)) {
        doc.text(line, { align: "left", lineGap: 2 });
      }
      doc.moveDown(1);
      if (doc.y > 700) doc.addPage();
    }

    doc.end();
  });
}

export function exportReservationsXlsx(rows: ReservationRow[]): Buffer {
  const data = [HEADER, ...rows.map((r) => rowCells(r))];
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws["!cols"] = HEADER.map(() => ({ wch: 18 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Confirmées");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
