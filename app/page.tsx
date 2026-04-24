import { Metadata } from "next";
import {prisma} from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck, MapPin, Leaf, Sparkles,Check,
  ChevronRight, Utensils, Heart, ArrowRight, Info,Users,
  Camera, ShoppingBag, Coffee, Star, Award, Recycle
} from "lucide-react";

// 1. DEFINITIVE METADATA (SEO & Social Media)
export const metadata: Metadata = {
  title: "Ecohotel El Refugio | Safe & Boutique Stay in Leticia Amazonas",
  description: "Stay in the heart of Leticia. An urban boutique hotel inspired by Amazonian culture. Safe, sustainable, and artistic. Awarded for Tourism Quality.",
  keywords: ["Leticia safe stay", "Amazonas boutique hotel", "Safe hotel Leticia", "Eco-friendly lodging Amazonas", "Tourism Quality Award Colombia"],
  openGraph: {
    title: "Ecohotel El Refugio | Leticia Amazonas",
    description: "The art of staying with purpose in the safest area of the Amazon.",
    url: "https://ecohotelelrefugio.com",
    siteName: "Ecohotel El Refugio Boutique",
    images: [{ url: "/images/og-home.jpg", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
};

export default async function Home() {
const rooms = await prisma.room.findMany({
    where: { active: true }, // Solo traemos las activas para el público
    include: {
      services: true, // Incluimos los servicios de cada habitación
    },
    orderBy: { createdAt: 'desc' }
  });

  // 2. CONSOLIDATED SCHEMAS
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "name": "Ecohotel El Refugio Boutique",
    "description": "Urban boutique eco-hotel in Leticia close to the amazon river focused on circular economy and upcycling.",
    "award": "National Tourism Quality Award",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Leticia",
      "addressRegion": "Amazonas",
      "addressCountry": "CO"
    },
    "specialUsageOrEmergencyInfo": "Located in a safe urban zone, 5 minutes from the Police Station and medical centers."
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex flex-col min-h-screen">
    <video autoPlay muted loop playsInline className="absolute z-1 w-full h-full object-cover opacity-60">
            <source src="/eco-hotel-video.webm" type="video/webm" />
          </video>  
        {/* HERO SECTION: The Art of Purpose */}
        <header className="relative h-[100dvh] w-full flex items-center justify-center overflow-hidden bg-zinc-900">
      
          <div className="relative z-10 text-center text-white px-6 max-w-5xl">
            <span className="inline-block bg-green-500/20 backdrop-blur-md border border-green-500/30 text-green-300 text-xs font-bold px-5 py-1.5 rounded-full mb-8 uppercase tracking-[0.3em]">
              The Art of Staying with Purpose
            </span>
            <h1 className="text-4xl md:text-7xl font-bold mb-8 tracking-tighter leading-none">
              EL REFUGIO
            </h1>
            <p className="text-lg md:text-2xl max-w-2xl mx-auto mb-12 font-light italic text-zinc-200">
              "A regenerative space where art educates and sustainability transforms."
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
              <button className="bg-white text-zinc-900 hover:bg-green-600 hover:text-white px-10 py-4 rounded-full font-bold transition-all shadow-2xl scale-100 hover:scale-105">
                BOOK YOUR STAY
              </button>
              <div className="flex items-center gap-2 text-xs text-zinc-300 uppercase tracking-widest bg-black/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <ShieldCheck size={14} className="text-green-500" /> Safe & Certified Urban Zone
              </div>
            </div>
          </div>
        </header>

        {/* SECTION: STRATEGIC LOCATION & SAFETY (From PDF Page 3) */}
        <section className="py-24 px-6 md:px-20 backdrop-blur-sm bg-[#000000e2]">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <div className="relative h-[600px] rounded-[3rem] overflow-hidden group shadow-2xl">
              <Image src="/parque-de-los-loros-leticia.png" alt="Leticia Urban Center" fill className="object-cover group-hover:scale-105 transition-transform duration-1000" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-10">
                <div className="flex items-center gap-2 text-green-400 mb-2">
                  <MapPin size={20} />
                  <span className="font-bold uppercase text-sm tracking-widest">Safe Haven</span>
                </div>
                <p className="text-white text-sm font-medium italic leading-relaxed">
                  "Strategically located in the urban heart of Leticia, providing peace of mind and immediate access to everything."
                </p>
              </div>
            </div>

            <div className="space-y-8">
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter uppercase leading-none">
                Safe. Central. <br /> <span className="text-yellow-200 italic font-serif lowercase tracking-normal">Convenient.</span>
              </h2>
              <p className="text-zinc-200 text-lg leading-relaxed">
                Security, comfort, and an unbeatable location. Enjoy a
                <strong>privileged setting</strong> in the heart of Leticia,
                with quick access to the Amazon River.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LocationTag icon={<Camera />} text="Parque de los Loros" />
                <LocationTag icon={<ShoppingBag />} text="Commercial Zone" />
                <LocationTag icon={<Coffee />} text="Top Restaurants" />
                <LocationTag icon={<ShieldCheck />} text="Police Station (10 min)" />
                <LocationTag icon={<MapPin />} text="8 min from Airport" />
                <LocationTag icon={<Leaf />} text="Close to Amazonas River" />
              </div>

              <div className="bg-zinc-50 p-8 rounded-[2rem] border border-zinc-100 italic text-zinc-600 relative">
                <Info className="absolute top-6 right-6 text-green-600 opacity-20" size={40} />
                "We are located in a safe residential area with 24/7 street lighting, allowing you to explore the local culture without worries."
              </div>
              
            </div>

          </div>
          <div className="pt-12 border-t border-white/10 mt-12 items-center">
  <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-100 mb-8 font-bold">
    Attributes
  </p>
  <div className="flex flex-wrap items-center gap-8 md:gap-12 hover:opacity-100 transition-opacity duration-500">
    
    {/* Sello 1: Pet Friendly */}
    <div className="flex flex-col  items-center gap-2 group">
        <Image src="/pet.png" alt="Pet Friendly" width={100} height={100} className="rounded-full" />
    </div>
 <div className="flex flex-col  items-center gap-2 group">
        <Image src="/tours.png" alt="Tours" width={100} height={100} className="rounded-full" />
    </div>
 <div className="flex flex-col  items-center gap-2 group">
        <Image src="/info.png" alt="information" width={100} height={100} className="rounded-full" />
    </div>
 <div className="flex flex-col  items-center gap-2 group">
        <Image src="/lavanderia.png" alt="laundry" width={100} height={100} className="rounded-full" />
    </div>
 <div className="flex flex-col  items-center gap-2 group">
        <Image src="/bodega.png" alt="bodega" width={100} height={100} className="rounded-full" />
    </div>


   
 
    {/* Repite esta estructura para los otros 3 logos... */}
    {/* Sello 3: High Speed WiFi */}
    {/* Sello 4: 24/7 Support */}
    {/* Sello 5: Local Experience */}

  </div>
</div>
        </section>

        {/* SECTION: THEMATIC SPACES & ART (From PDF Pages 4, 7, 8) */}
        <section className="py-24 px-6 md:px-20 backdrop-blur-sm bg-[#000000e2]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tighter uppercase">Exhibition <span className="text-yellow-200 italic">Spaces</span></h2>
              <p className="text-zinc-100 max-w-2xl mx-auto">
                Each of our 10 rooms is a gallery of <strong>mythology and upcycling</strong>. Capacity for up to 25 guests.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[800px] md:h-[600px]">
              <GalleryItem
                src="/mural-eco-hotel.png"
                title="Mythological Murals"
                span="md:col-span-2"
                desc="Hand-painted Amazonian legends."
              />
              <GalleryItem
                src="/reciclaje.png"
                title="Upcycled Art"
                span="md:col-span-1"
                desc="Transformed wood furniture."
              />
              <GalleryItem
                src="/social-areas.png"
                title="Social Areas"
                span="md:col-span-1"
                desc="Circular design for connection."
              />

              <GalleryItem
                src="/murals.png"
                title="Mural Rooms"
                span="md:col-span-1"
                desc="Private Rooms with beautiful murals."
              />
              <GalleryItem
                src="/relax.png"
                title="Wellness Rituals"
                span="md:col-span-1"
                desc="Private spots for relaxation and Amazonian rituals."
              />

            </div>
          </div>
        </section>

        {/* SECTION: SERVICES & EXPERIENCES (From PDF Page 9) */}
        <section className="py-24 px-6 md:px-20 backdrop-blur-sm bg-[#000000e2]">
          <div className="text-center max-w-3xl mx-auto mb-16">
           <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tighter uppercase">Exclusive Boutique <span className="text-yellow-200 italic">Services</span></h2>

            <p className="text-zinc-300 text-lg leading-relaxed">Designed for romance, celebration, and deep connection with the rainforest.</p>
          </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
  <ServiceCard
    image="/cena.png"
    title="Romantic Dinners"
    desc="Intimate gastronomic experiences featuring exotic Amazonian ingredients."
  />
  <ServiceCard
    image="/decoracion.png"
    title="Thematic Decor"
    desc="Special room sets for anniversaries or honeymoons with local sustainable art."
  />
  <ServiceCard
    image="/masaje.png"
    title="Relaxation Rituals"
    desc="Bubble baths and massages using 100% natural and biodegradable products."
  />
</div>
        </section>

        {/* SECTION: TRUST & AWARDS (From PDF Page 2) */}
        <section className="py-20 bg-zinc-950 text-white text-center">
          <div className="max-w-4xl mx-auto px-6">
            <Image src="/premio.png" alt="award" width={100} height={100} className="mx-auto mb-8" />
            <h3 className="text-3xl md:text-4xl font-bold mb-8 italic font-serif">
              "National Tourism Quality Award Winners & Certified Green Business."
            </h3>
            <div className="flex flex-wrap justify-center gap-6 opacity-60">
              <span className="px-6 py-2 border border-white/20 rounded-full text-xs font-bold uppercase tracking-widest">Negocios Verdes</span>
              <span className="px-6 py-2 border border-white/20 rounded-full text-xs font-bold uppercase tracking-widest">Circular Economy</span>
              <span className="px-6 py-2 border border-white/20 rounded-full text-xs font-bold uppercase tracking-widest">Amazonian Art</span>
            </div>
          </div>
        </section>


{/* SECTION: OUR ROOMS - BOUTIQUE SHOWCASE */}
<section className="py-32 px-6 md:px-20 bg-zinc-950">
  <div className="max-w-7xl mx-auto">
    
    {/* Header with Section CTA */}
    <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
      <div className="max-w-2xl">
        <span className="text-lime-500 font-bold tracking-[0.3em] text-xs uppercase mb-4 block">
          Private Sanctuaries
        </span>
        <h2 className="text-5xl md:text-7xl font-bold tracking-tighter uppercase text-white leading-[0.8] mb-4">
          The Art of <br />
          <span className="text-yellow-200 italic font-serif lowercase tracking-normal">Resting</span>
        </h2>
        <p className="text-zinc-400 text-lg max-w-md font-light leading-relaxed">
          Explore our 10 unique rooms where Amazonian mythology meets sustainable luxury.
        </p>
      </div>
      
      {/* EL BOTÓN PRINCIPAL: Envía a /rooms */}
      <Link href="/rooms" className="group/main-btn flex items-center gap-4 bg-white text-black px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:bg-lime-500 hover:scale-105 active:scale-95 shadow-2xl">
        View All Rooms in Detail
        <div className="bg-black text-white p-1 rounded-full group-hover/main-btn:translate-x-1 transition-transform">
          <ArrowRight size={16} />
        </div>
      </Link>
    </div>

    {/* Grid of Preview Cards */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {rooms.slice(0, 3).map((room) => ( // Mostramos solo 3 para no saturar la Home
        <Link href="/rooms" key={room.id} className="group relative bg-zinc-900/40 border border-white/5 rounded-[3rem] overflow-hidden transition-all duration-700 hover:border-lime-500/30">
          
          <div className="relative h-96 w-full overflow-hidden">
            <Image 
              src={room.images[0] || '/placeholder.jpg'} 
              alt={room.name} 
              fill 
              className="object-cover transition-transform duration-1000 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, 33vw"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
            
            {/* Info Overlay */}
            <div className="absolute bottom-8 left-8 right-8">
               <div className="flex items-center gap-2 mb-3">
                 <div className="h-[1px] w-8 bg-lime-500" />
                 <span className="text-[10px] font-black text-lime-500 uppercase tracking-[0.2em]">
                   Capacity: {room.capacity} Guests
                 </span>
               </div>
               <h3 className="text-3xl font-bold text-white uppercase tracking-tighter leading-none mb-2">
                {room.name}
              </h3>
              <p className="text-zinc-300 text-xs font-mono">
                From ${Math.min(...room.prices).toLocaleString()} COP
              </p>
            </div>
          </div>

          {/* Hidden Reveal on Hover (Desktop) */}
          <div className="absolute inset-0 bg-lime-500 flex flex-col items-center justify-center p-8 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out">
            <p className="text-black font-black text-center text-xl uppercase tracking-tighter mb-4">
              Explore this <br /> gallery room
            </p>
            <div className="w-12 h-12 rounded-full border-2 border-black flex items-center justify-center">
               <ArrowRight size={24} className="text-black" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  </div>
</section>

        {/* FINAL CTA */}
        <section className="py-24 px-6 text-center bg-[#a97411]">
          <div className="max-w-4xl mx-auto p-12 md:p-24 rounded-[4rem] bg-black border border-zinc-100 relative">
            <Recycle className="text-green-600/20  absolute -top-10 -left-10" size={120} />
            <h2 className="text-4xl md:text-6xl text-white font-bold mb-6 tracking-tight">Stay with <span className="text-yellow-200 italic font-serif">Purpose</span>.</h2>
            <p className="text-zinc-500 mb-10 text-xl leading-relaxed">
              Book your safe and artistic haven in Leticia today. Perfect for solo travelers, couples, and groups of up to 25.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/rooms" className="group/main-btn flex items-center gap-4 bg-white text-black px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:bg-lime-500 hover:scale-105 active:scale-95 shadow-2xl">Book Now</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

// HELPER COMPONENTS
function LocationTag({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex gap-4 items-center p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
      <div className="text-green-600">{icon}</div>
      <span className="font-bold text-zinc-800 text-xs uppercase tracking-tighter">{text}</span>
    </div>
  );
}

function GalleryItem({ src, title, desc, span }: { src: string, title: string, desc: string, span: string }) {
  return (
    <div className={`relative rounded-[2rem] overflow-hidden group shadow-lg ${span}`}>
      <Image src={src} alt={title} fill className="object-cover group-hover:scale-110 transition-transform duration-1000" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-8 flex flex-col justify-end">
        <h4 className="text-white font-bold text-xl">{title}</h4>
        <p className="text-zinc-300 text-sm">{desc}</p>
      </div>
    </div>
  );
}


 function CabanaCardPublic({ room }: any) {
  const minPrice = Math.min(...room.prices);

  return (
    <div className="group bg-zinc-950 border border-white/5 rounded-3xl overflow-hidden hover:border-lime-500/30 transition-all duration-500">
      <div className="relative h-72">
        <Image 
          src={room.images[0] || '/placeholder.jpg'} 
          alt={room.name} 
          fill 
          className="object-cover group-hover:scale-105 transition-transform duration-700" 
          
        />
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-2 border border-white/10">
          <Users size={14} className="text-lime-500" />
          <span className="text-xs font-bold text-white">Up to {room.capacity}</span>
        </div>
      </div>
      
      <div className="p-6 space-y-4">
        <h3 className="text-2xl font-bold text-white group-hover:text-lime-400 transition-colors uppercase tracking-tighter">
          {room.name}
        </h3>
        
        {/* Servicios mapeados directamente desde Prisma */}
        <div className="flex flex-wrap gap-2">
          {room.services.map((s: any) => (
            <div key={s.id} className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-md border border-white/5">
              <Check size={10} className="text-lime-500" />
              <span className="text-[10px] text-zinc-300 uppercase">{s.name}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-white/5 flex justify-between items-end">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Starting from</p>
            <p className="text-2xl font-black text-white">${minPrice.toLocaleString()} <span className="text-xs text-lime-500">COP</span></p>
          </div>
          <button className="bg-lime-500 hover:bg-lime-400 text-black text-xs font-black px-4 py-2 rounded-xl transition-all">
            BOOK NOW
          </button>
        </div>
      </div>
    </div>
  );
}


function ServiceCard({ image, title, desc }: { image: string, title: string, desc: string }) {
  return (
    <div className="group bg-zinc-900/40 border border-white/5 p-4 rounded-[2.5rem] hover:bg-zinc-800/50 transition-all duration-500">
      
      {/* CONTENEDOR PADRE: Aquí definimos la altura para que 'fill' funcione */}
      <div className="relative w-full h-64 mb-6 rounded-[2rem] overflow-hidden border border-white/10">
        <Image 
          src={image} 
          alt={title} 
          fill 
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        {/* Overlay para estilo nocturno */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/60 via-transparent to-transparent" />
      </div>

      <div className="px-4 pb-6 space-y-3">
        <h3 className="text-2xl font-bold text-white group-hover:text-lime-400 transition-colors uppercase tracking-tighter">
          {title}
        </h3>
        <p className="text-zinc-400 text-sm leading-relaxed line-clamp-3">
          {desc}
        </p>
      </div>
    </div>
  );
}