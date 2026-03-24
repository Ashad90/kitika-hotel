"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

const mainNavLinks = [
  { href: "/", key: "nav.home" },
  { href: "/actualites", key: "nav.news" },
  { href: "/contact", key: "nav.contact" },
];

const servicesDropdownLinks = [
  { href: "/chambres", key: "nav.rooms" },
  { href: "/restauration", key: "nav.restaurant" },
  { href: "/reservation", key: "nav.reservation" },
];

const navLinksMobile = [
  { href: "/", key: "nav.home" },
  { href: "/chambres", key: "nav.rooms" },
  { href: "/restauration", key: "nav.restaurant" },
  { href: "/reservation", key: "nav.reservation" },
  { href: "/services", key: "nav.services" },
  { href: "/actualites", key: "nav.news" },
  { href: "/contact", key: "nav.contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-kitika-gold/25 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
      <nav className="kitika-page">
        <div className="flex justify-between items-center h-16 lg:h-20">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Image
              src="/logo.png"
              alt={t("nav.logoAlt")}
              width={220}
              height={72}
              priority
              className="h-14 lg:h-16 w-auto"
            />
          </Link>

          <div className="hidden lg:flex items-center gap-4">
            <Link
              href="/"
              className="font-(--font-body) text-gray-700 hover:text-kitika-gold transition-colors text-sm uppercase tracking-wider cursor-pointer"
            >
              {t("nav.home")}
            </Link>

            {/* Services dropdown (desktop only) */}
            <div
              className="relative flex items-center"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link
                href="/services"
                className="font-(--font-body) text-gray-700 hover:text-kitika-gold transition-colors text-sm uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                aria-haspopup="true"
                aria-expanded={servicesOpen}
              >
                {t("nav.services")}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </Link>
              <div
                className={`absolute left-0 top-full pt-2 transition-opacity duration-200 ${
                  servicesOpen ? "opacity-100 visible" : "opacity-0 invisible"
                }`}
              >
                <div className="py-3 px-2 min-w-[180px] rounded-lg shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl bg-white/95 border border-kitika-gold/20">
                  {servicesDropdownLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block font-(--font-body) text-gray-700 hover:text-kitika-gold transition-colors text-sm uppercase tracking-wider cursor-pointer py-2 px-3 rounded hover:bg-kitika-gold/5"
                    >
                      {t(link.key)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {mainNavLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-(--font-body) text-gray-700 hover:text-kitika-gold transition-colors text-sm uppercase tracking-wider cursor-pointer"
              >
                {t(link.key)}
              </Link>
            ))}
            <LanguageSwitcher />
            <Link
              href="/reservation"
              className="px-5 py-2.5 bg-kitika-gold text-white font-medium text-sm uppercase tracking-wider hover:bg-kitika-gold-hover transition-colors cursor-pointer"
            >
              {t("nav.book")}
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 text-gray-700 cursor-pointer"
              aria-label={t("nav.menuAria")}
            >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-kitika-gold/20 animate-fadeIn">
            <div className="flex flex-col gap-4">
              {navLinksMobile.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-gray-700 hover:text-kitika-gold transition-colors uppercase tracking-wider cursor-pointer"
                >
                  {t(link.key)}
                </Link>
              ))}
              <Link
                href="/reservation"
                onClick={() => setMobileOpen(false)}
                className="inline-flex justify-center px-5 py-2.5 bg-kitika-gold text-white font-medium text-sm uppercase tracking-wider hover:bg-kitika-gold-hover w-fit cursor-pointer"
              >
                {t("nav.book")}
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
