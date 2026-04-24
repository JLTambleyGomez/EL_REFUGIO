import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { Users, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import BookNowButton from "./BookNowButton";

export default async function RoomsPage() {
  const rooms = await prisma.room.findMany({
    where: { active: true },
    include: { services: true },
    orderBy: { capacity: 'asc' }
  });

  return (
    <main className="pt-24 min-h-screen bg-zinc-950 text-zinc-200">
      {/* SECCIÓN DE TÍTULO */}
      <section className="py-20 px-6 text-center max-w-4xl mx-auto">
        <span className="text-lime-500 font-bold tracking-[0.3em] text-xs uppercase mb-4 block">
          Boutique Experience
        </span>
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 uppercase tracking-tighter">
          Accommodation <br />
          <span className="text-yellow-200 italic font-serif lowercase tracking-normal">with Purpose</span>
        </h1>
        <p className="text-lg text-zinc-400 leading-relaxed">
          Cada habitación es una pieza única de narrativa amazónica.
        </p>
      </section>

      {/* GRID DE HABITACIONES */}
      <section className="pb-32 px-6 md:px-10 lg:px-20 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 gap-16"> 
          {/* Cambié a 1 columna para que la descripción larga y la galería luzcan mejor */}
          {rooms.map((room) => (
            <div key={room.id} className="group bg-zinc-900/30 border border-white/5 rounded-[3rem] overflow-hidden hover:border-white/10 transition-all duration-500">
              <div className="grid lg:grid-cols-2 gap-8">
                
                {/* COLUMNA 1: Galería de Imágenes */}
                <div className="p-4">
                  <div className="relative h-[400px] w-full rounded-[2rem] overflow-hidden mb-4">
                    <Image 
                      src={room.images[0] || '/placeholder.jpg'} 
                      alt={room.name} 
                      fill 
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  {/* Miniaturas de todas las imágenes */}
                  <div className="grid grid-cols-4 gap-4 px-2">
                    {room.images.slice(1).map((img, idx) => (
                      <div key={idx} className="relative h-20 rounded-xl overflow-hidden border border-white/10">
                        <Image src={img} alt={`${room.name} ${idx}`} fill className="object-cover opacity-60 hover:opacity-100 transition-opacity" unoptimized />
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMNA 2: Información completa */}
                <div className="p-8 lg:pr-12 flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-3xl md:text-4xl font-bold text-white uppercase tracking-tighter">
                      {room.name}
                    </h3>
                    <div className="flex items-center gap-2 bg-lime-500/10 text-lime-400 border border-lime-500/20 px-4 py-1 rounded-full">
                      <Users size={16} />
                      <span className="text-xs font-bold uppercase italic">Up to {room.capacity}</span>
                    </div>
                  </div>

                  {/* DESCRIPCIÓN COMPLETA (Sin recortes) */}
                  <div className="space-y-4 mb-8">
                    <p className="text-zinc-300 text-lg leading-relaxed font-light">
                      {room.description}
                    </p>
                  </div>

                  {/* SERVICIOS INCLUIDOS */}
                  <div className="mb-10">
                    <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4">Amenities Included</p>
                    <div className="grid grid-cols-2 gap-y-3">
                      {room.services.map((service) => (
                        <div key={service.id} className="flex items-center gap-2 text-zinc-400">
                          <CheckCircle2 size={14} className="text-lime-500 shrink-0" />
                          <span className="text-xs uppercase tracking-tight">{service.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PRECIO Y RESERVA */}
                  <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Rates start at</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white">${Math.min(...room.prices).toLocaleString()}</span>
                        <span className="text-sm text-lime-500 font-bold">COP / Night</span>
                      </div>
                    </div>
                    
                    <BookNowButton /> 
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      </section>

        {/* VALORES AGREGADOS (Info pág. 4-8 PDF) */}
        <section className="bg-zinc-900 py-20 px-6 md:px-20 text-white rounded-t-[3rem]">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-8">Why our rooms are unique?</h2>
              <div className="grid grid-cols-1 gap-6">
                <div className="flex gap-4">
                  <div className="text-green-400 font-serif text-3xl italic">01</div>
                  <div>
                    <h4 className="font-bold text-lg">Mythological Murals</h4>
                    <p className="text-zinc-400 text-sm">Every room features hand-painted art representing the spirits and legends of the Amazon.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="text-green-400 font-serif text-3xl italic">02</div>
                  <div>
                    <h4 className="font-bold text-lg">Upcycled Wood</h4>
                    <p className="text-zinc-400 text-sm">Furniture made from wood that was given a second life through artisanal transformation.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="text-green-400 font-serif text-3xl italic">03</div>
                  <div>
                    <h4 className="font-bold text-lg">Regenerative Hospitality</h4>
                    <p className="text-zinc-400 text-sm">By staying here, you support a Business certified for its environmental quality in Colombia.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 shadow-inner">
               <ShieldCheck className="text-green-400 mb-4" size={40} />
               <h3 className="text-xl font-bold mb-4 italic">Security & Cleaning Note:</h3>
               <p className="text-zinc-300 text-sm leading-relaxed italic">
                 "Nos esforzamos por mantener los más altos estándares de limpieza y desinfección. Al estar en la zona urbana pavimentada, nuestras habitaciones están libres del exceso de humedad y lodo que se encuentra en los lodges de selva remotos."
               </p>
            </div>
          </div>
        </section>
      </main>
  );
}