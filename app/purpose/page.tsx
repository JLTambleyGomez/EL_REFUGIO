import { Recycle, Palette, TreeDeciduous, Award, Lightbulb, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function PurposePage() {
  // --- SCHEMAS (SEO JSON-LD) ---
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Ecohotel El Refugio Boutique",
    "award": "National Tourism Quality Award",
    "slogan": "The art of staying with purpose",
    "description": "A circular and regenerative eco-hotel located in Leticia, Amazonas, focused on upcycling and Amazonian culture."
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />

      <main className="pt-24 min-h-screen bg-black">
        {/* HERO DEL CONCEPTO */}
        <section className="py-20 px-6 md:px-20 lg:px-40 bg-zinc-50">
          <div className="max-w-4xl">
            <span className="text-green-700 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
              <TreeDeciduous size={16} /> Certified Green Business
            </span>
            <h1 className="text-5xl md:text-7xl text-slate-800 font-bold mt-4 mb-8 tracking-tighter uppercase">
              Beyond <span className="text-yellow-200 italic font-serif lowercase tracking-normal">Lodging</span>
            </h1>
            <p className="text-2xl text-zinc-600 leading-relaxed font-light">
              "We are a regenerative space where art educates, sustainability transforms, and every visitor becomes an active part of territorial care."
            </p>
          </div>
        </section>

        {/* LOS 3 PILARES (Basado en el PDF) */}
        <section className="py-24 px-6 md:px-20 lg:px-40">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="bg-green-100 w-14 h-14 rounded-2xl flex items-center justify-center text-green-700">
                <Recycle size={30} />
              </div>
              <h3 className="text-2xl font-bold uppercase tracking-tighter">Circular Economy</h3>
              <p className="text-zinc-500 leading-relaxed">
                We were born 15 years ago with the desire to create an educational space. We transform "waste" into high-value artistic furniture, reducing our environmental footprint.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-green-100 w-14 h-14 rounded-2xl flex items-center justify-center text-green-700">
                <Palette size={30} />
              </div>
              <h3 className="text-2xl font-bold uppercase tracking-tighter">Amazonian Art</h3>
              <p className="text-zinc-500 leading-relaxed">
                Our 10 rooms feature hand-painted murals that tell mythological stories of the Amazon, connecting our guests with the deep roots of the territory.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-green-100 w-14 h-14 rounded-2xl flex items-center justify-center text-green-700">
                <Award size={30} />
              </div>
              <h3 className="text-2xl font-bold uppercase tracking-tighter">Certified Quality</h3>
              <p className="text-zinc-500 leading-relaxed">
                Winners of the National Tourism Quality Award. We are part of the Green Businesses program in Colombia, ensuring authentic and conscious experiences.
              </p>
            </div>
          </div>
        </section>

        {/* SECCIÓN DE IMPACTO VISUAL */}
        <section className="py-20 bg-zinc-900 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
            <div className="relative h-[600px] rounded-[3rem] overflow-hidden">
              <Image 
                src="/reciclaje.png" 
                alt="Upcycling process at El Refugio" 
                fill className="object-cover" 
              />
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-8 italic font-serif text-green-400">Transforming Waste into Beauty</h2>
              <div className="space-y-8">
                <div className="flex gap-4 border-l-2 border-green-500 pl-6">
                  <div>
                    <h4 className="text-xl font-bold mb-2">Artisan Furniture</h4>
                    <p className="text-zinc-400">Every bed and table in our boutique hotel has been rescued and transformed by local hands.</p>
                  </div>
                </div>
                <div className="flex gap-4 border-l-2 border-green-500 pl-6">
                  <div>
                    <h4 className="text-xl font-bold mb-2">Environmental Education</h4>
                    <p className="text-zinc-400">We don't just host; we inspire visitors to understand the power of recycling and cultural valuation.</p>
                  </div>
                </div>
                <div className="flex gap-4 border-l-2 border-green-500 pl-6">
                  <div>
                    <h4 className="text-xl font-bold mb-2">Safe Urban Haven</h4>
                    <p className="text-zinc-400 italic">"Security is also sustainability." Our urban location ensures you can focus on the experience, not on safety concerns.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LLAMADO A LA ACCIÓN CONTEXTUAL */}
        <section className="py-24 text-center px-6">
          <div className="bg-green-50 max-w-4xl mx-auto p-12 rounded-[3rem] border border-green-100">
            <Lightbulb className="mx-auto text-green-600 mb-6" size={48} />
            <h2 className="text-3xl font-bold mb-4 italic text-yellow-400">Be part of the change</h2>
            <p className="text-zinc-600 mb-8">
              Your stay supports local reforestation and the maintenance of our creative recycling workshops. Leticia is safe, beautiful, and waiting for you.
            </p>
            <Link href="/rooms" className="bg-yellow-400 text-white px-10 py-4 rounded-full font-bold hover:bg-yellow-500 transition-all shadow-lg">Book Now</Link>
          </div>
        </section>
      </main>
    </>
  );
}