import type { Metadata } from "next";
import { Figtree, Noto_Sans } from "next/font/google";
import { AppProviders } from "@/components/layout/app-providers";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-source-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
});

const notoSans = Noto_Sans({
  variable: "--font-source-serif",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Plataforma Peruana de Seguimiento al Adulto Mayor",
  description:
    "Atención médica domiciliaria integral para el adulto mayor: valoración, cuidado, medicación y seguimiento continuo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-419"
      className={`${figtree.variable} ${notoSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-ink">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
