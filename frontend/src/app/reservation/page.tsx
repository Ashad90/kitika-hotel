"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { BookingWidget } from "@/components/ui/BookingWidget";

function ReservationContent() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const success = searchParams.get("success") === "1";
  const typeParam = searchParams.get("type") as "chambre" | "salle" | "table" | null;
  const initialType = typeParam && ["chambre", "salle", "table"].includes(typeParam) ? typeParam : undefined;
  const roomTypeParam = searchParams.get("roomType") as "standard" | "executive" | "suite" | null;
  const initialRoomType = roomTypeParam && ["standard", "executive", "suite"].includes(roomTypeParam) ? roomTypeParam : undefined;

  return (
    <div>
      <section className="relative kitika-section-y bg-kitika-bg">
        <div className="kitika-page">
          <div className="max-w-3xl mx-auto w-full">
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-(--font-title) text-4xl md:text-5xl text-center mb-4"
            >
              {t("reservation.pageTitle")}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-center text-gray-600 mb-14 lg:mb-16"
            >
              {t("reservation.pageSubtitle")}
            </motion.p>

            {success && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="kitika-field mb-8 p-4 bg-green-50 border border-green-200 text-green-800 text-center"
              >
                {t("reservation.successMessage")}
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <BookingWidget initialType={initialType} initialRoomType={initialRoomType} />
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ReservationFallback() {
  const { t } = useLanguage();
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <p className="text-gray-600">{t("common.loading")}</p>
    </div>
  );
}

export default function ReservationPage() {
  return (
    <Suspense fallback={<ReservationFallback />}>
      <ReservationContent />
    </Suspense>
  );
}
