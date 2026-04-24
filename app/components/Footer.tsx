import Link from "next/link";
import { Instagram, Mail, Phone, MapPin, Leaf } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-zinc-950 text-zinc-400 py-20 px-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        
        {/* COL 1: MARCA */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Leaf className="text-green-500" size={24} />
            <span className="text-white font-bold text-xl tracking-tighter uppercase">El Refugio</span>
          </div>
          <p className="text-sm leading-relaxed">
            The art of staying with purpose. An urban boutique oasis in Leticia, Amazonas, committed to circular economy and Amazonian art.
          </p>
          <div className="flex gap-4">
            <Link href="https://instagram.com/ecohotel_elrefugio" className="hover:text-green-500 transition-colors">
              <Instagram size={20} />
            </Link>
          </div>
        </div>

        {/* COL 2: QUICK LINKS */}
        <div>
          <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Navigation</h4>
          <ul className="space-y-4 text-sm">
            <li><Link href="/rooms" className="hover:text-white transition-colors">Thematic Rooms</Link></li>
            <li><Link href="/purpose" className="hover:text-white transition-colors">Our Eco-Concept</Link></li>
            <li><Link href="/services" className="hover:text-white transition-colors">Private Experiences</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Location & Safety</Link></li>
          </ul>
        </div>

        {/* COL 3: CONTACT (Info del PDF) */}
        <div>
          <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Contact Us</h4>
          <ul className="space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <Phone size={16} className="text-green-500" />
              <span>+57 3133949697</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-green-500" />
              <span className="break-all">elrefugiodelafloresta@gmail.com</span>
            </li>
            <li className="flex items-center gap-3">
              <MapPin size={16} className="text-green-500" />
              <span>Leticia, Amazonas, Colombia</span>
            </li>
          </ul>
        </div>

        {/* COL 4: NEWSLETTER / CTA */}
        <div>
          <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Sustainable Travel</h4>
          <p className="text-xs mb-4">Join our community of conscious travelers in the Amazon.</p>
          <button className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white py-3 rounded-xl text-xs font-bold transition-all">
            GET TRAVEL MATERIAL
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-white/5 flex flex-col md:row justify-between items-center gap-4 text-[10px] uppercase tracking-widest">
        <p>© 2026 Ecohotel El Refugio Boutique. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}