import type { Metadata, Viewport } from "next";
import "@fontsource/iosevka";
import { Roboto_Flex } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "./providers";

const robotoFlex = Roboto_Flex({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f9f9f9",
};

export const metadata: Metadata = {
  title: "Kitika Hotel | Hôtel de Charme à Bangui, Centrafrique",
  description:
    "Hôtel de charme à Bangui, République Centrafricaine. Hébergements de luxe, restaurant, services premium. Réservez votre séjour.",
  keywords: ["Hôtel Bangui", "Hébergement RCA", "Séjour Centrafrique", "Kitika Hotel"],
  openGraph: {
    title: "Kitika Hotel | Hôtel de Charme à Bangui",
    description: "Hébergements de luxe, restaurant, services premium en République Centrafricaine.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={robotoFlex.variable}>
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
      </head>
      <body className="min-h-screen flex flex-col bg-kitika-bg text-gray-900 antialiased">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
