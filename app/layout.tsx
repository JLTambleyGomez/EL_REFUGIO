import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteUrl, telephone } from "@/lib/seo";
import AOSProvider from "@/app/AOSProvider";
import { Providers } from "@/app/AuthProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { prisma } from "@/lib/prisma";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  metadataBase: new URL(siteUrl || 'http://localhost:3000'),
 title: {
    default: "Ecohotel El Refugio | Boutique Stay in Leticia Amazonas",
    template: "%s | Ecohotel El Refugio" // Esto hace que si una página se llama "About", el título sea "About | Îkü Amazon Reserve"
  },
  description: "Experience the art of sustainable lodging in Leticia, Amazonas. Safe, eco-friendly, and located in the best urban area of the Colombian Amazon.",
alternates: {
    canonical: siteUrl,
  
  },
  icons: {
    icon: '/favicon.ico',
  },
};





export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "name": "Ecohotel El Refugio Boutique",
    "description": "Urban boutique eco-hotel in Leticia, Amazonas, focusing on circular economy and Amazonian art.",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Leticia",
      "addressRegion": "Amazonas",
      "addressCountry": "CO",
      "streetAddress": "Leticia Urban Center" 
    },
    "telephone": "+573133949697",
    "url": "https://ecohotelelrefugio.com", 
    "priceRange": "$$",
    "image": "https://ecohotelelrefugio.com/og-image.jpg"
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}>
        <Navbar />
<AOSProvider>
          <Providers>
          {children}
          </Providers>
        </AOSProvider>        <Footer />
      </body>
    </html>
  );
}