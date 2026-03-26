"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Waves, Van, Wifi, Wind } from "lucide-react";

const services = [
  {
    titleKey: "services.items.outdoorPool",
    descKey: "services.items.outdoorPoolDesc",
    icon: <Waves className="w-8 h-8 text-kitika-gold" />,
  },
  {
    titleKey: "services.items.airportShuttle",
    descKey: "services.items.airportShuttleDesc",
    icon: <Van className="w-8 h-8 text-kitika-gold" />,
  },
  {
    titleKey: "services.items.wifi",
    descKey: "services.items.wifiDesc",
    icon: <Wifi className="w-8 h-8 text-kitika-gold" />,
  },
  {
    titleKey: "services.items.ac",
    descKey: "services.items.acDesc",
    icon: <Wind className="w-8 h-8 text-kitika-gold" />,
  },
];

const facilityBlocks: {
  titleKey: string;
  descKey: string;
  imageAltKey: string;
  imageSrc: string;
}[] = [
  {
    titleKey: "services.conferenceTitle",
    descKey: "services.conferenceDesc",
    imageAltKey: "services.conferenceImageAlt",
    imageSrc: "/images/kitika-salle-conference.png",
  },
  {
    titleKey: "services.gymTitle",
    descKey: "services.gymDesc",
    imageAltKey: "services.gymImageAlt",
    imageSrc: "/images/kitika-salle-sport.png",
  },
  {
    titleKey: "services.eveningsTitle",
    descKey: "services.eveningsDesc",
    imageAltKey: "services.eveningsImageAlt",
    imageSrc: "/images/kitika-soirees.png",
  },
];

export default function ServicesPage() {
  const { t } = useLanguage();
  return (
    <div>
      <section className="relative h-[44vh] min-h-[300px] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/piscine-1.png"
          alt={t("services.heroImageAlt")}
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
            {t("services.pageTitle")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {t("services.pageSubtitle")}
          </motion.p>
        </div>
      </section>

      <section className="bg-kitika-bg pt-10 lg:pt-12 pb-20 lg:pb-28">
        <div className="kitika-page">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-(--font-title) text-2xl md:text-3xl text-center mb-10 lg:mb-12"
          >
            {t("services.sectionTitle")}
          </motion.h2>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-10"
          >
            <h3 className="font-(--font-title) text-xl text-center mb-6">{t("services.poolTitle")}</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="relative h-72 overflow-hidden kitika-media-surface">
                <Image
                  src="/images/piscine-terrase.png"
                  alt={t("services.poolImageAlt")}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="relative h-72 overflow-hidden kitika-media-surface">
                <Image
                  src="/images/piscine-2.png"
                  alt={t("services.poolImage2Alt")}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h3 className="font-(--font-title) text-xl text-center mb-8">{t("services.facilitiesTitle")}</h3>
            <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
              {facilityBlocks.map((block, i) => (
                <motion.div
                  key={block.imageSrc}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex flex-col"
                >
                  <div className="relative h-72 w-full overflow-hidden kitika-media-surface shrink-0">
                    <Image
                      src={block.imageSrc}
                      alt={t(block.imageAltKey)}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <h4 className="font-(--font-title) text-lg mt-4 mb-2 text-gray-900">{t(block.titleKey)}</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">{t(block.descKey)}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((s, i) => (
              <motion.div
                key={s.titleKey}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="kitika-form-card p-8"
              >
                <div className="mb-4">{s.icon}</div>
                <h3 className="font-(--font-title) text-lg mb-2">{t(s.titleKey)}</h3>
                <p className="text-gray-600 text-sm">{t(s.descKey)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
