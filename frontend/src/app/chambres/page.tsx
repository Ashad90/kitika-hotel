"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { BookingWidget } from "@/components/ui/BookingWidget";
import { Check } from "lucide-react";

const rooms = [
  {
    id: "standard",
    titleKey: "rooms.standard.title",
    price: "91,55",
    surface: "40 m²",
    featureKeys: ["rooms.features.queenBed", "rooms.features.italianBath", "rooms.features.wifi", "rooms.features.ac", "rooms.features.breakfast"],
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&q=80",
    ],
  },
  {
    id: "executive",
    titleKey: "rooms.executive.title",
    price: "122,08",
    surface: "45 m²",
    featureKeys: ["rooms.features.queenBed", "rooms.features.livingRoom", "rooms.features.premiumBath", "rooms.features.wifi", "rooms.features.ac", "rooms.features.breakfast"],
    image: "/images/chambre%20Ex%C3%A9cutive.jpg",
    gallery: [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&q=80",
    ],
  },
  {
    id: "suite",
    titleKey: "rooms.suite.title",
    price: "137,24",
    surface: "50 m²",
    featureKeys: ["rooms.features.queenBed", "rooms.features.spaciousLiving", "rooms.features.superiorComfort", "rooms.features.wifi", "rooms.features.ac", "rooms.features.breakfast"],
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1582719478250-c89c6d9cba22?w=800&q=80",
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
    ],
  },
];

export default function ChambresPage() {
  const { t } = useLanguage();
  return (
    <div>
      <section className="relative h-[50vh] min-h-[300px] flex items-center justify-center">
        <Image
          src="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1920&q=80"
          alt={t("rooms.heroImageAlt")}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-(--font-title) text-4xl md:text-5xl mb-2"
          >
            {t("rooms.pageTitle")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {t("rooms.pageSubtitle")}
          </motion.p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="kitika-page">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <BookingWidget />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="kitika-section-y bg-kitika-bg">
        <div className="kitika-page space-y-28 lg:space-y-32">
          {rooms.map((room, idx) => (
            <motion.article
              key={room.id}
              id={room.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className={`flex flex-col ${idx % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"} gap-12 items-center`}
            >
              <Link href={`/chambres/${room.id}`} className="flex-1 relative h-80 lg:h-96 w-full overflow-hidden kitika-media-surface block group cursor-pointer">
                <Image
                  src={room.image}
                  alt={`${t(room.titleKey)} - Kitika Hotel Bangui`}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </Link>
              <div className="flex-1">
                <Link href={`/chambres/${room.id}`} className="cursor-pointer">
                  <h2 className="font-(--font-title) text-2xl md:text-3xl mb-4 hover:text-kitika-gold transition-colors">
                    {t(room.titleKey)}
                  </h2>
                </Link>
                <p className="text-kitika-gold font-medium text-xl mb-4">{t("rooms.fromPrice", { price: room.price })}</p>
                <p className="text-gray-600 mb-6">{t("rooms.surface", { surface: room.surface })}</p>
                <ul className="space-y-2 mb-8">
                  {room.featureKeys.map((key) => (
                    <li key={key} className="flex items-center gap-2 text-gray-700">
                      <Check className="w-4 h-4 text-kitika-gold shrink-0" /> {t(key)}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/reservation?type=chambre&roomType=${room.id}`}
                  className="inline-block px-6 py-3 bg-kitika-gold text-white font-medium hover:bg-kitika-gold-hover transition-colors cursor-pointer"
                >
                  {t("rooms.book")}
                </Link>
                <Link
                  href={`/chambres/${room.id}`}
                  className="inline-block ml-4 px-6 py-3 border border-kitika-gold text-kitika-gold font-medium hover:bg-kitika-gold hover:text-white transition-colors cursor-pointer"
                >
                  {t("rooms.viewDetails")}
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
