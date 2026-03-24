import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const RESERVATION_DOC_MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIMES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/svg+xml",
]);

export function normalizeReservationMime(mime: string): string {
  return mime.toLowerCase().split(";")[0].trim();
}

export function isAllowedReservationMime(mime: string): boolean {
  const m = normalizeReservationMime(mime);
  if (ALLOWED_MIMES.has(m)) return true;
  return m === "image/pjpeg";
}

export async function uploadReservationDocument(
  buffer: Buffer,
  mime: string
): Promise<{ url: string; publicId: string; storedMime: string }> {
  const normalizedMime = normalizeReservationMime(mime);
  const base64 = buffer.toString("base64");
  const dataUri = `data:${normalizedMime};base64,${base64}`;
  const isPdf = normalizedMime === "application/pdf";
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: "kitika-hotel/reservations",
    resource_type: isPdf ? "raw" : "image",
  });
  return {
    url: result.secure_url,
    publicId: result.public_id,
    storedMime: normalizedMime,
  };
}
