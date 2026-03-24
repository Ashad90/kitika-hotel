"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { MapSection } from "@/components/ui/MapSection";

const poi = [
  { nameKey: "contactPoi.craftMarket", distance: "220m", categoryKey: "contactPoi.commerce" },
  { nameKey: "contactPoi.frenchAlliance", distance: "400m", categoryKey: "contactPoi.artCulture" },
  { nameKey: "contactPoi.leaderSupermarket", distance: "500m", categoryKey: "contactPoi.commerce" },
  { nameKey: "contactPoi.kmZero", distance: "500m", categoryKey: "contactPoi.commerce" },
  { nameKey: "contactPoi.banguiMall", distance: "600m", categoryKey: "contactPoi.commerce" },
  { nameKey: "contactPoi.ryanSupermarket", distance: "650m", categoryKey: "contactPoi.commerce" },
  { nameKey: "contactPoi.banguiRockClub", distance: "2,3 km", categoryKey: "contactPoi.entertainment" },
  { nameKey: "contactPoi.mpokoAirport", distance: "6,8 km", categoryKey: "contactPoi.transport" },
];

export default function ContactPage() {
  const { t } = useLanguage();
  const [formState, setFormState] = useState<{ name: string; email: string; message: string; error?: string }>({
    name: "",
    email: "",
    message: "",
  });
  const [successOpen, setSuccessOpen] = useState(false);
  const successTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!successOpen) return;
    if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
    successTimerRef.current = window.setTimeout(() => setSuccessOpen(false), 1500);
    return () => {
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    };
  }, [successOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState((prev) => ({ ...prev, error: undefined }));
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
    try {
      const res = await fetch(`${backendUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formState.name,
          email: formState.email,
          message: formState.message,
        }),
      });
      if (res.ok) {
        setFormState({ name: "", email: "", message: "" });
        setSuccessOpen(true);
      } else {
        setFormState((prev) => ({ ...prev, error: t("contact.formErrorSend") }));
      }
    } catch {
      setFormState((prev) => ({ ...prev, error: t("contact.formErrorNetwork") }));
    }
  };

  return (
    <div>
      <section className="relative kitika-section-y bg-kitika-bg">
        <div className="kitika-page">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-(--font-title) text-4xl md:text-5xl text-center mb-4"
          >
            {t("contact.title")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-center text-gray-600 mb-14 lg:mb-16"
          >
            {t("contact.subtitle")}
          </motion.p>

          <div className="grid lg:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-(--font-title) text-xl mb-4">{t("contact.priorityNumber")}</h2>
                <a
                  href="tel:+23672401919"
                  className="block text-kitika-gold text-2xl font-medium hover:underline cursor-pointer"
                >
                  +236 72 40 19 19
                </a>
                <a
                  href="mailto:kitikareservation@gmail.com"
                  className="block text-kitika-gold font-medium hover:underline cursor-pointer mt-2"
                >
                  {t("contact.email")}
                </a>
              </div>
              <div>
                <h2 className="font-(--font-title) text-xl mb-4">{t("contact.address")}</h2>
                <p className="text-gray-600">
                  {t("contact.addressFull")}
                </p>
              </div>
              <p className="text-gray-600">
                {t("contact.reservationNote")}{" "}
                <a href="/reservation" className="text-kitika-gold font-medium hover:underline cursor-pointer">
                  {t("contact.reservationPage")}
                </a>
                .
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h2 className="font-(--font-title) text-xl mb-4">{t("contact.formTitle")}</h2>
              <div>
                {successOpen && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={t("contact.formSuccess")}
                    className="fixed inset-0 z-[200] flex items-center justify-center px-4"
                    onClick={() => setSuccessOpen(false)}
                  >
                    <div className="absolute inset-0 bg-black/40" />
                    <div
                      className="relative kitika-form-card p-6 text-center w-full max-w-xl bg-white"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <p className="text-kitika-gold font-medium">{t("contact.formSuccess")}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="kitika-form-card space-y-4 p-6">
                  {formState.error && (
                    <p className="kitika-field text-red-500 text-sm p-3 bg-red-50 border border-red-200">
                      {formState.error}
                    </p>
                  )}
                  <input
                    type="text"
                    placeholder={t("contact.formPlaceholderName")}
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    required
                    className="kitika-field w-full px-4 py-3 border border-gray-300 font-(--font-body) focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none"
                  />
                  <input
                    type="email"
                    placeholder={t("contact.formPlaceholderEmail")}
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    required
                    className="kitika-field w-full px-4 py-3 border border-gray-300 font-(--font-body) focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none"
                  />
                  <textarea
                    placeholder={t("contact.formPlaceholderMessage")}
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    rows={5}
                    required
                    className="kitika-field w-full px-4 py-3 border border-gray-300 font-(--font-body) focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none resize-none"
                  />
                  <button
                    type="submit"
                    className="kitika-field w-full px-6 py-3 bg-kitika-gold text-white font-medium hover:bg-kitika-gold-hover transition-colors cursor-pointer"
                  >
                    {t("contact.formSubmit")}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>

          <div className="mt-16 lg:mt-24 pt-16 lg:pt-20 border-t border-kitika-gold/20">
            <MapSection embedded />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-16 lg:mt-24"
          >
            <h2 className="font-(--font-title) text-2xl mb-6">{t("contact.poiTitle")}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {poi.map((p) => (
                <div
                  key={p.nameKey}
                  className="kitika-form-card p-4"
                >
                  <h3 className="font-medium text-gray-900">{t(p.nameKey)}</h3>
                  <p className="text-sm text-kitika-gold">{p.distance}</p>
                  <p className="text-xs text-gray-500">{t(p.categoryKey)}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.section
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-16 lg:mt-20"
          >
            <h2 className="font-(--font-title) text-2xl mb-6">{t("contact.faqTitle")}</h2>
            <div className="space-y-4">
              <div className="kitika-form-card p-4">
                <h3 className="font-medium mb-2">{t("contact.faqCancellation")}</h3>
                <p className="text-sm text-gray-600">{t("contact.faqCancellationDesc")}</p>
              </div>
              <div className="kitika-form-card p-4">
                <h3 className="font-medium mb-2">{t("contact.faqCheckin")}</h3>
                <p className="text-sm text-gray-600">{t("contact.faqCheckinDesc")}</p>
              </div>
              <div className="kitika-form-card p-4">
                <h3 className="font-medium mb-2">{t("contact.faqShuttle")}</h3>
                <p className="text-sm text-gray-600">{t("contact.faqShuttleDesc")}</p>
              </div>
              <div className="kitika-form-card p-4">
                <h3 className="font-medium mb-2">{t("contact.faqPets")}</h3>
                <p className="text-sm text-gray-600">{t("contact.faqPetsDesc")}</p>
              </div>
            </div>
          </motion.section>
        </div>
      </section>
    </div>
  );
}
