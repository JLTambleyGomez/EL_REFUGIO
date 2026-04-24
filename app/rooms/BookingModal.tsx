"use client";
import Image from "next/image";
import { X, Globe, ExternalLink } from "lucide-react";

const platforms = [
  { name: "Booking.com", logo: "/booking.png", url: "https://www.booking.com/hotel/co/el-refugio-de-la-floresta.es.html" },
  { name: "Airbnb", logo: "/airbnb.png", url: "https://www.airbnb.com.co/rooms/41740583" },
  { name: "Expedia", logo: "/expedia.png", url: "https://www.expedia.com/es/Leticia-Hoteles-Ecohotel-El-Refugio-Boutique.h101202303.Informacion-Hotel?chkin=2026-03-22&chkout=2026-03-24&x_pwa=1&rfrr=HSR&pwa_ts=1774122252810&referrerUrl=aHR0cHM6Ly93d3cuZXhwZWRpYS5jb20vSG90ZWwtU2VhcmNo&useRewards=false&rm1=a2&regionId=2052&destination=Leticia%2C+Amazonas%2C+Colombia&destType=MARKET&selected=101202303&latLong=-3.52318%2C-70.036049&sort=RECOMMENDED&top_dp=179550&top_cur=COP&userIntent=&selectedRoomType=323977180&selectedRatePlan=393291807&categorySearch=any_option&searchId=801e6e1f-8fbc-4d4c-b233-a457d2989580" },
  { name: "Hostelworld", logo: "/hotelsworld.png", url: "https://www.spanish.hostelworld.com/pwa/hosteldetails.php/Eco-Hotel-El-Refugio-Boutique/Leticia/324822" },
  { name: "Despegar", logo: "/despegar.png", url: "https://www.despegar.com.co/accommodations/detail/5799264" },
  { name: "PriceTravel", logo: "/pricetravel.png", url: "https://www.pricetravel.com/es/hotel/ecohotel-el-refugio-boutique_a569646" },
];

export default function BookingModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-white/10 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors">
          <X size={24} />
        </button>

        <div className="p-10">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white uppercase tracking-tighter mb-2">Book your stay</h2>
            <p className="text-zinc-400">Select your preferred platform or book directly with us.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
            {platforms.map((p) => (
              <a 
                key={p.name} 
                href={p.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="group bg-white/5 border border-white/5 hover:border-lime-500/50 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all hover:bg-white/10"
              >
                <div className="relative h-8 w-24 grayscale group-hover:grayscale-0 transition-all">
                  <Image src={p.logo} alt={p.name} fill className="object-contain" />
                </div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest group-hover:text-lime-400">
                  {p.name}
                </span>
              </a>
            ))}
          </div>

          {/* OPCIÓN RESERVA WEB DIRECTA */}
          <button className="w-full bg-lime-500 hover:bg-lime-400 text-black py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-transform active:scale-95 shadow-lg shadow-lime-500/20">
            <Globe size={18} />
            Book directly on Website
          </button>
          
          <p className="text-center text-[10px] text-zinc-600 mt-6 uppercase tracking-widest font-bold">
           Preference for direct booking
          </p>
        </div>
      </div>
    </div>
  );
}