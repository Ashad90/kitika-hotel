/** Valeurs stockées en base pour `id_document_type`. */
export const ID_DOCUMENT_TYPES = [
  "passport",
  "national_id",
  "driver_license",
  "professional_card",
] as const;

export type IdDocumentType = (typeof ID_DOCUMENT_TYPES)[number];

export function isIdDocumentType(v: string): v is IdDocumentType {
  return (ID_DOCUMENT_TYPES as readonly string[]).includes(v);
}

export function idDocumentLabelFr(type: string | null | undefined): string {
  switch (type) {
    case "passport":
      return "Passeport";
    case "national_id":
      return "Carte d'identité nationale";
    case "driver_license":
      return "Permis de conduire";
    case "professional_card":
      return "Carte professionnelle";
    default:
      return type || "—";
  }
}
