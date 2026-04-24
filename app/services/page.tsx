import { Utensils, Heart, Sparkles, Waves, Leaf, ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function ServicesPage() {
  // --- SCHEMAS (SEO JSON-LD) ---
  const servicesSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "Boutique Hotel Services",
    "provider": {
      "@type": "Hotel",
      "name": "Ecohotel El Refugio Boutique",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Leticia",
        "addressRegion": "Amazonas",
        "addressCountry": "CO"
      }
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Exclusive Amazonian Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Private Romantic Dinners",
            "description": "Gastronomic experiences with Amazonian ingredients."
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Relaxation Rituals",
            "description": "Massages and bubble baths with natural biodegradable products."
          }
        }
      ]
    }
  };

  const servicesFaqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Do you offer romantic experiences in Leticia?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we specialize in private romantic dinners and thematic room decorations for anniversaries and honeymoons, all within a safe and boutique environment."
        }
      }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesFaqSchema) }} />

      <main className="pt-24 min-h-screen backdrop-blur-sm bg-[#000000e2]">
        {/* HEADER DE SERVICIOS */}
        <section className="relative py-24 px-6 overflow-hidden bg-zinc-900 text-white text-center">
          <div className="absolute inset-0 opacity-40">
            <Image 
              src="/service-banner.png" // Imagen de una cena romántica o spa
              alt="Services at El Refugio" 
              fill className="object-cover" 
              
            />
          </div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <span className="text-green-400 font-bold uppercase tracking-widest text-xs">Exclusivity & Well-being</span>
            <h1 className="text-5xl md:text-7xl font-bold mt-4 mb-6 tracking-tighter">
              ELEVATE YOUR <span className="text-green-400 italic font-serif lowercase">Stay</span>
            </h1>
            <p className="text-xl text-zinc-300 font-light italic">
              "We believe every stay deserves a celebration. Tailored experiences for romance and relaxation."
            </p>
          </div>
        </section>

        {/* LISTADO DE SERVICIOS (Extraído del PDF) */}
        <section className="py-24 px-6 md:px-20 lg:px-40">
          <div className="grid gap-20">
            
            {/* SERVICIO 1: CENAS */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="order-2 md:order-1">
                <div className="flex items-center gap-3 text-green-700 mb-4">
                  <Utensils size={28} />
                  <span className="font-bold uppercase tracking-widest text-sm">Gastronomy</span>
                </div>
                <h2 className="text-4xl font-bold mb-6 italic">Private Romantic Dinners</h2>
                <p className="text-zinc-200 text-lg leading-relaxed mb-6">
                  Enjoy an intimate evening featuring the exotic flavors of the Amazon. Our dinners are designed with locally sourced ingredients, creating a unique fusion of tradition and boutique elegance.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-zinc-400 font-medium">
                    <Sparkles size={16} className="text-green-600" /> Private Chef service available
                  </li>
                  <li className="flex items-center gap-2 text-zinc-400 font-medium">
                    <Sparkles size={16} className="text-green-600" /> Amazonian-inspired menu
                  </li>
                </ul>
              </div>
              <div className="relative h-[450px] rounded-[3rem] overflow-hidden shadow-2xl order-1 md:order-2">
                <Image src="/cena.png" alt="Romantic dinner" fill className="object-cover" />
              </div>
            </div>

            {/* SERVICIO 2: DECORACIÓN */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative h-[450px] rounded-[3rem] overflow-hidden shadow-2xl">
                <Image src="/decoracion.png" alt="Thematic decoration" fill className="object-cover" />
              </div>
              <div>
                <div className="flex items-center gap-3 text-green-700 mb-4">
                  <Heart size={28} />
                  <span className="font-bold uppercase tracking-widest text-sm">Celebrations</span>
                </div>
                <h2 className="text-4xl font-bold mb-6 italic">Thematic Decoration</h2>
                <p className="text-zinc-200 text-lg leading-relaxed mb-6">
                  Whether it is an anniversary, a honeymoon, or a special milestone, we transform your room into a celebratory sanctuary using sustainable materials and local flora.
                </p>
                <div className="bg-zinc-50 text-black p-6 rounded-2xl border-l-4 border-green-600 italic">
                  "Artistic sets tailored to your celebration's purpose."
                </div>
              </div>
            </div>

            {/* SERVICIO 3: RELAJACIÓN */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-3 text-green-700 mb-4">
                  <Waves size={28} />
                  <span className="font-bold uppercase tracking-widest text-sm">Wellness</span>
                </div>
                <h2 className="text-4xl font-bold mb-6 italic">Relaxation Rituals</h2>
                <p className="text-zinc-200 text-lg leading-relaxed mb-6">
                  Immerse yourself in a conscious pampering experience. We offer relaxation massages and bubble bath rituals using 100% natural and biodegradable products.
                </p>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full text-green-800 text-sm font-bold">
                    <Leaf size={14} /> Eco-Friendly Products
                  </div>
                  <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full text-green-800 text-sm font-bold">
                    <ShieldCheck size={14} /> Safe Environment
                  </div>
                </div>
              </div>
              <div className="relative h-[450px] rounded-[3rem] overflow-hidden shadow-2xl">
                <Image src="/masaje.png" alt="Spa and wellness" fill className="object-cover" />
              </div>
            </div>

          </div>
        </section>

        {/* BANNER DE SEGURIDAD PARA SERVICIOS ADICIONALES */}
        <section className="  py-16 px-6 text-center ">
           <div className="max-w-3xl mx-auto">
              <h3 className="text-2xl font-bold text-yellow-200 mb-4">A safe and stress-free experience</h3>
              <p className="text-zinc-200">
                All our additional services are provided within the hotel premises in a controlled, well-lit, and secure urban environment. 
                You can relax completely, knowing you are in the safest area of Leticia.
              </p>
           </div>
        </section>
      </main>
    </>
  );
}
