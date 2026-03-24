import type { Metadata, Viewport } from "next";
import "@fontsource/iosevka";
import { Roboto_Flex } from "next/font/google";
import "./globals.css";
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
  title: "Kitika Hotel - Administration",
  description: "Dashboard d'administration du Kitika Hotel",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={robotoFlex.variable}>
      <body className="min-h-screen bg-kitika-bg text-gray-900 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
