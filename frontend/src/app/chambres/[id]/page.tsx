"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { ROOMS, ROOM_IDS } from "@/lib/rooms";
import type { RoomId } from "@/lib/rooms";

export default function RoomDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { t } = useLanguage();
  const [galleryIndex, setGalleryIndex] = useState(0);

  if (!ROOM_IDS.includes(id as RoomId)) {
    router.replace("/chambres");
    return null;
  }

  const room = ROOMS[id as RoomId];
  const allImages = [room.image, ...room.gallery];
  const titleKey = `rooms.${id}.title`;
  const descKey = `rooms.${id}.fullDesc`;

  const goPrev = () => setGalleryIndex((i) => (i === 0 ? allImages.length - 1 : i - 1));
  const goNext = () => setGalleryIndex((i) => (i === allImages.length - 1 ? 0 : i + 1));

  return (
    <div className="min-h-screen bg-white">
      <div className="kitika-page py-12 lg:py-16">
        <Link
          href="/chambres"
          className="inline-flex items-center gap-2 text-kitika-gold hover:underline mb-6 cursor-pointer text-sm font-medium"
        >
          ← {t("rooms.backToRooms")}
        </Link>

        <h1 className="font-(--font-title) text-2xl md:text-3xl lg:text-4xl text-gray-900 mb-8">
          {t(titleKey)}
        </h1>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image gallery */}
          <div className="space-y-4">
            <div className="relative aspect-4/3 overflow-hidden kitika-media-surface bg-gray-100">
              <div key={galleryIndex} className="absolute inset-0 animate-fadeIn">
                <Image
                  src={allImages[galleryIndex]}
                  alt={`${t(titleKey)} - Vue ${galleryIndex + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/90 hover:bg-white rounded-full shadow cursor-pointer"
                aria-label="Image précédente"
              >
                <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/90 hover:bg-white rounded-full shadow cursor-pointer"
                aria-label="Image suivante"
              >
                <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <span className="absolute bottom-3 right-3 text-xs text-white/80 bg-black/40 px-2 py-1 rounded">
                {galleryIndex + 1} / {allImages.length}
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setGalleryIndex(i)}
                  aria-label={t("rooms.galleryThumbAria", { n: i + 1 })}
                  className={`kitika-field relative w-20 h-20 shrink-0 overflow-hidden border-2 cursor-pointer ${
                    i === galleryIndex ? "border-kitika-gold" : "border-gray-200"
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          </div>

          {/* Room info */}
          <div>
            <p className="text-gray-600 text-sm mb-2">
              {t("rooms.articleCode")} <span className="font-medium text-gray-900">{room.articleCode}</span>
            </p>
            <p className="text-xl md:text-2xl mb-4">
              {t("rooms.fromPriceEur")}{" "}
              <span className="text-kitika-gold font-semibold">{room.price} €</span>
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">{t(descKey)}</p>
          </div>
        </div>

        {/* Nav bar */}
        <div className="mt-12 py-4 px-6 bg-kitika-bg border-y border-kitika-gold/20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Image src="/logo.png" alt="Kitika Hotel" width={120} height={40} className="h-10 w-auto" />
          </Link>
          <Link href="/" className="text-kitika-gold font-medium hover:underline cursor-pointer">
            {t("nav.home")}
          </Link>
        </div>

      </div>
    </div>
  );
}
