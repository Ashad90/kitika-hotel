"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export default function RestaurationPage() {
  const { t } = useLanguage();
  return (
    <div>
      <section className="relative h-[55vh] min-h-[400px] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/restaurant-interieur.png"
          alt={t("restaurant.heroImageAlt")}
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
            {t("restaurant.pageTitle")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {t("restaurant.pageSubtitle")}
          </motion.p>
        </div>
      </section>

      <section className="kitika-section-y">
        <div className="kitika-page">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="grid lg:grid-cols-2 gap-12 items-center"
          >
            <div className="relative h-96 overflow-hidden kitika-media-surface">
              <Image
                src="/images/restaurant-dining.png"
                alt={t("restaurant.diningImageAlt")}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div>
              <h2 className="font-(--font-title) text-2xl md:text-3xl mb-6">{t("restaurant.sectionTitle")}</h2>
              <p className="text-gray-600 mb-4">
                {t("restaurant.sectionDesc1")}
              </p>
              <p className="text-gray-600 mb-4">
                {t("restaurant.sectionDesc2")}
              </p>
              <ul className="space-y-2 text-gray-600">
                <li>• {t("restaurant.features.breakfastBuffet")}</li>
                <li>• {t("restaurant.features.lunchDinner")}</li>
                <li>• {t("restaurant.features.specialties")}</li>
                <li>• {t("restaurant.features.wineCocktails")}</li>
              </ul>
              <p className="text-sm text-gray-500 mt-4">
                {t("restaurant.openNote")}
              </p>
              <Link
                href="/reservation?type=table"
                className="inline-block mt-6 px-6 py-3 bg-kitika-gold text-white font-medium hover:bg-kitika-gold-hover transition-colors uppercase tracking-wider"
              >
                {t("restaurant.bookTable")}
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-16"
          >
            <h2 className="font-(--font-title) text-2xl md:text-3xl text-center mb-8">{t("restaurant.specialtiesTitle")}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="relative h-64 overflow-hidden kitika-media-surface">
                <Image
                  src="/images/restaurant-collage.png"
                  alt={t("restaurant.internationalImageAlt")}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="font-(--font-title)">{t("restaurant.localInternational")}</p>
                </div>
              </div>
              <div className="relative h-64 overflow-hidden kitika-media-surface">
                <Image
                  src="/images/salade.png"
                  alt={t("restaurant.saladImageAlt")}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="font-(--font-title)">{t("restaurant.freshProducts")}</p>
                </div>
              </div>
              <div className="relative h-64 overflow-hidden kitika-media-surface">
                <Image
                  src="/images/pizza.png"
                  alt={t("restaurant.pizzaImageAlt")}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="font-(--font-title)">{t("restaurant.variedDishes")}</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="kitika-hours-strip"
          >
            <div className="kitika-hours-inner">
              <h2 className="kitika-hours-h2">{t("restaurant.hoursTitle")}</h2>
              <div className="kitika-hours-grid">
                <div className="kitika-hours-col">
                  <div className="kitika-hours-heading-row">
                    <span className="kitika-hours-icon-wrap" aria-hidden>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                        <path d="M7 2v20" />
                        <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                      </svg>
                    </span>
                    <h3 className="kitika-hours-h3">{t("restaurant.restaurantHours")}</h3>
                  </div>
                  <div className="kitika-hours-lines">
                    <p>{t("restaurant.breakfastHours")}</p>
                    <p>{t("restaurant.lunchHours")}</p>
                    <p>{t("restaurant.dinnerHours")}</p>
                  </div>
                </div>
                <div className="kitika-hours-col">
                  <div className="kitika-hours-heading-row">
                    <span className="kitika-hours-icon-wrap" aria-hidden>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M8 22h8" />
                        <path d="M7 10h10l4-4a2 2 0 0 0-2-2h-4l-4 4h-4a2 2 0 0 0-2 2v2l4 4" />
                      </svg>
                    </span>
                    <h3 className="kitika-hours-h3">{t("restaurant.barHours")}</h3>
                  </div>
                  <div className="kitika-hours-lines">
                    <p>{t("restaurant.barOpen")}</p>
                  </div>
                </div>
              </div>
              <p className="kitika-hours-note">
                <span className="kitika-hours-note-inner">
                  {t("restaurant.reservationNote")}{" "}
                  <a href="tel:+23672401919">+236 72 40 19 19</a>.
                </span>
              </p>
              <div className="kitika-hours-actions">
                <Link href="/reservation" className="kitika-hours-btn">
                  {t("restaurant.book")}
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
