"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { BookingWidget } from "@/components/ui/BookingWidget";
import { MapSection } from "@/components/ui/MapSection";
import { Van, Waves, Wifi, UtensilsCrossed } from "lucide-react";

/** Liens réseaux du hero — à adapter (variables NEXT_PUBLIC_SOCIAL_* dans .env.local si besoin). */
const HERO_SOCIAL_URLS = {
  facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL ?? "https://www.facebook.com/kitikahotel/",
  whatsapp: process.env.NEXT_PUBLIC_SOCIAL_WHATSAPP_URL ?? "https://wa.me/23672401919",
  instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL ?? "https://www.instagram.com/kitika.hotel/",
} as const;

const heroSocialLinkClass =
  "inline-flex items-center justify-center p-2.5 bg-kitika-gold text-white hover:bg-kitika-gold-hover transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80";

export default function HomePage() {
  const { t } = useLanguage();
  return (
    <div>
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/hero-bedroom.jpg"
          alt={t("home.heroImageAlt")}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 max-w-4xl mx-auto text-center text-white px-4 py-24 lg:py-32">
          <h1 className="font-(--font-title) text-4xl md:text-6xl lg:text-7xl mb-6">
            {t("home.heroTitle")}
          </h1>
          <p className="text-lg md:text-xl font-(--font-body) leading-relaxed mb-8">
            {t("home.heroSubtitle")}
          </p>
          <div className="flex flex-row justify-center gap-3">
            <a
              href={HERO_SOCIAL_URLS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("home.socialFacebookAria")}
              className={heroSocialLinkClass}
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
            <a
              href={HERO_SOCIAL_URLS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("home.socialWhatsappAria")}
              className={heroSocialLinkClass}
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </a>
            <a
              href={HERO_SOCIAL_URLS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("home.socialInstagramAria")}
              className={heroSocialLinkClass}
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      <section className="-mt-10 lg:-mt-16 relative z-10 pb-20 lg:pb-28">
        <div className="kitika-page">
          <div className="max-w-3xl mx-auto">
            <BookingWidget />
          </div>
        </div>
      </section>

      <section className="kitika-section-y bg-white">
        <div className="kitika-page">
          <h2 className="font-(--font-title) text-3xl md:text-4xl text-center mb-14 lg:mb-16 text-gray-900">
            {t("home.discoverTitle")}
          </h2>
          <div className="grid md:grid-cols-3 gap-7 lg:gap-8 mb-20 lg:mb-24">
            {[
              {
                title: t("home.reception"),
                desc: t("home.receptionDesc"),
                image: "/images/hero-reception.png",
                href: "/contact",
              },
              {
                title: t("home.restaurant"),
                desc: t("home.restaurantDesc"),
                image: "/images/restaurant-interieur.png",
                href: "/restauration",
              },
              {
                title: t("home.pool"),
                desc: t("home.poolDesc"),
                image: "/images/piscine-terrase.png",
                href: "/services",
              },
            ].map((item) => (
              <div key={item.title}>
                <Link href={item.href} className="block group cursor-pointer">
                  <div className="relative h-72 overflow-hidden kitika-media-surface">
                    <Image
                      src={item.image}
                      alt={`${item.title} - Kitika Hotel Bangui`}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <h3 className="font-(--font-title) text-xl mb-2">{item.title}</h3>
                      <p className="text-sm text-white/90">{item.desc}</p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="kitika-section-y bg-white border-y border-kitika-gold/20">
        <div className="kitika-page">
          <h2 className="font-(--font-title) text-3xl md:text-4xl text-center mb-4 text-gray-900">
            {t("home.accommodationsTitle")}
          </h2>
          <p className="text-center text-gray-600 max-w-2xl mx-auto mb-14 lg:mb-16">
            {t("home.accommodationsSubtitle")}
          </p>
          <div className="grid md:grid-cols-3 gap-7 lg:gap-8">
            {[
              {
                id: "standard",
                title: t("home.roomStandard"),
                price: "91,55 €",
                surface: "40 m²",
                image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
              },
              {
                id: "executive",
                title: t("home.roomExecutive"),
                price: "122,08 €",
                surface: "45 m²",
                image: "/images/chambre%20Ex%C3%A9cutive.jpg",
              },
              {
                id: "suite",
                title: t("home.suite"),
                price: "137,24 €",
                surface: "50 m²",
                image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
              },
            ].map((room) => (
              <div key={room.id}>
                <Link href={`/chambres/${room.id}`} className="block group cursor-pointer">
                  <div className="relative h-64 overflow-hidden kitika-media-surface">
                    <Image
                      src={room.image}
                      alt={`${room.title} - Kitika Hotel`}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h3 className="font-(--font-title) text-lg">{room.title}</h3>
                      <p className="text-sm">{t("home.fromPerNight", { price: room.price })}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-gray-600 text-sm">{room.surface}</p>
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-14 lg:mt-16">
            <Link
              href="/chambres"
              className="kitika-field inline-block px-6 py-3 border border-kitika-gold text-kitika-gold font-medium hover:bg-kitika-gold hover:text-white transition-colors cursor-pointer"
            >
              {t("home.seeAllRooms")}
            </Link>
          </div>
        </div>
      </section>

      <section className="kitika-section-y bg-kitika-bg">
        <div className="kitika-page">
          <h2 className="font-(--font-title) text-3xl md:text-4xl text-center mb-14 lg:mb-16 text-gray-900">
            {t("home.servicesIncludedTitle")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              {
                icon: <Van className="w-8 h-8 text-kitika-gold mx-auto" />,
                title: t("home.shuttleService"),
                desc: t("home.shuttleServiceDesc"),
              },
              {
                icon: <Waves className="w-8 h-8 text-kitika-gold mx-auto" />,
                title: t("home.outdoorPool"),
                desc: t("home.outdoorPoolDesc"),
              },
              {
                icon: <Wifi className="w-8 h-8 text-kitika-gold mx-auto" />,
                title: t("home.wifiSecure"),
                desc: t("home.wifiSecureDesc"),
              },
              {
                icon: <UtensilsCrossed className="w-8 h-8 text-kitika-gold mx-auto" />,
                title: t("home.breakfast"),
                desc: t("home.breakfastDesc"),
              },
            ].map((s) => (
              <div
                key={s.title}
                className="kitika-form-card text-center p-8 lg:p-9 text-gray-900"
              >
                <div className="mb-3">{s.icon}</div>
                <h3 className="font-(--font-title) text-lg mb-2">{s.title}</h3>
                <p className="text-gray-600 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <MapSection />
    </div>
  );
}
