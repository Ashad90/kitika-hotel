"use client";

import { Toaster as Sonner } from "sonner";
import "sonner/dist/styles.css";

/** Toaster shadcn / Sonner — fonds alignés sur les boutons admin (or = succès, rouge = erreur). */
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      duration={2000}
      closeButton
      className="toaster group z-[200]"
      toastOptions={{
        classNames: {
          toast:
            "group toast rounded-lg border font-(--font-body) shadow-lg backdrop-blur-[2px]",
          title: "font-medium text-[15px] leading-snug",
          description: "opacity-95 text-sm",
          success:
            "!border-kitika-gold-hover !bg-kitika-gold !text-white [&_svg]:text-white",
          error: "!border-red-700 !bg-red-600 !text-white [&_svg]:text-white",
          closeButton:
            "!border-white/40 !bg-white/15 !text-white hover:!bg-white/25",
        },
      }}
    />
  );
}
