"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

const footerLinks = [
  { href: "/", key: "footer.home" },
  { href: "/chambres", key: "footer.rooms" },
  { href: "/reservation", key: "footer.reservation" },
  { href: "/services", key: "footer.services" },
  { href: "/actualites", key: "footer.news" },
  { href: "/contact", key: "footer.contactLink" },
];

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="kitika-page py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-(--font-title) text-kitika-gold text-lg mb-4">{t("footer.hotelName")}</h3>
            <p className="text-sm">{t("footer.description")}</p>
          </div>
          <div>
            <h3 className="font-(--font-title) text-kitika-gold text-lg mb-4">{t("footer.navigation")}</h3>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-kitika-gold transition-colors text-sm cursor-pointer">
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-(--font-title) text-kitika-gold text-lg mb-4">{t("footer.contact")}</h3>
            <a href="tel:+23672401919" className="block text-kitika-gold font-medium hover:underline cursor-pointer">
              +236 72 40 19 19
            </a>
            <a href="mailto:kitikareservation@gmail.com" className="block text-kitika-gold font-medium hover:underline cursor-pointer mt-1">
              {t("footer.email")}
            </a>
            <p className="text-sm mt-2">{t("footer.address")}</p>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-500">
          {t("footer.copyright", { year: String(new Date().getFullYear()) })}
        </div>
      </div>
    </footer>
  );
}
