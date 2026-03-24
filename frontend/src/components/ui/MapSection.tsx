"use client";

import { useLanguage } from "@/contexts/LanguageContext";

const KITIKA_LAT = 4.3667;
const KITIKA_LNG = 18.5583;

export function MapSection({ embedded = false }: { embedded?: boolean }) {
  const { t } = useLanguage();
  const content = (
    <>
      <h2 className="font-(--font-title) text-3xl md:text-4xl text-center mb-4 text-gray-900">
        {t("map.title")}
      </h2>
      <p className="text-center text-gray-600 mb-10 max-w-2xl mx-auto">
        {t("map.address")}
      </p>
      <div className="kitika-media-surface overflow-hidden">
        <iframe
          title={t("map.mapTitle")}
          src={`https://www.google.com/maps?q=${KITIKA_LAT},${KITIKA_LNG}&z=17&output=embed`}
          width="100%"
          height="450"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="kitika-map-iframe w-full"
        />
      </div>
      <p className="text-center text-sm text-gray-500 mt-5">
        <a
          href={`https://www.google.com/maps/search/?api=1&query=Kitika+Hotel+Bangui`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-kitika-gold hover:underline"
        >
          {t("map.openInMaps")}
        </a>
      </p>
    </>
  );
  if (embedded) {
    return <div className="w-full">{content}</div>;
  }
  return (
    <section className="kitika-section-y bg-kitika-bg">
      <div className="kitika-page">{content}</div>
    </section>
  );
}
