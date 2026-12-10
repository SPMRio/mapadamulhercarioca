import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mapa da Mulher Carioca",
  icons: {
    icon: { url: "/brasao-favicon.svg", type: "image/svg+xml", sizes: "any" },
  },
  description:
    "Dados para enxergar as mulheres do Rio. Um retrato das desigualdades, conquistas e condições de vida das mulheres cariocas.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preload" href="/Cera%20Pro%20Regular%20(1).otf" as="font" type="font/otf" crossOrigin="anonymous" />
        <link rel="preload" href="/Cera%20Pro%20Medium%20(1).otf" as="font" type="font/otf" crossOrigin="anonymous" />
        <link rel="preload" href="/Cera%20Pro%20Black%20(1).otf" as="font" type="font/otf" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@48,400,0..1,0" rel="stylesheet" />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
