import { Mail, Phone, Instagram, MapPin, MessageSquare, Clock } from "lucide-react";

export default function ContactPage() {
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "mainEntity": {
      "@type": "Hotel",
      "name": "Ecohotel El Refugio Boutique",
      "telephone": "+573133949697",
      "email": "elrefugiodelafloresta@gmail.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Leticia Urban Center",
        "addressLocality": "Leticia",
        "addressRegion": "Amazonas",
        "addressCountry": "CO"
      }
    }
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }} />

      <main className="pt-24 min-h-screen bg-white">
        {/* HEADER */}
        <section className="py-20 px-6 bg-zinc-50 border-b border-zinc-100">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter uppercase mb-4">Get in <span className="text-green-700 italic font-serif lowercase tracking-normal">Touch</span></h1>
            <p className="text-zinc-500 max-w-xl mx-auto">Ready to co-create an unforgettable Amazonian experience? We are here to help you plan your safe and sustainable stay.</p>
          </div>
        </section>

        <section className="py-24 px-6 md:px-20 lg:px-40">
          <div className="grid lg:grid-cols-2 gap-20">
            
            {/* INFO DE CONTACTO (Basado en pág. 10 PDF) */}
            <div className="space-y-12">
              <div>
                <h2 className="text-3xl font-bold mb-8">Contact Information</h2>
                <div className="grid gap-8">
                  <a href="https://wa.me/573133949697" className="flex items-start gap-4 group">
                    <div className="bg-green-100 p-4 rounded-2xl text-green-700 group-hover:bg-green-600 group-hover:text-white transition-all">
                      <Phone size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm uppercase tracking-widest text-zinc-400">Phone & WhatsApp</h4>
                      <p className="text-xl font-medium">+57 3133949697</p>
                    </div>
                  </a>

                  <a href="mailto:elrefugiodelafloresta@gmail.com" className="flex items-start gap-4 group">
                    <div className="bg-green-100 p-4 rounded-2xl text-green-700 group-hover:bg-green-600 group-hover:text-white transition-all">
                      <Mail size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm uppercase tracking-widest text-zinc-400">Email</h4>
                      <p className="text-xl font-medium break-all">elrefugiodelafloresta@gmail.com</p>
                    </div>
                  </a>

                  <div className="flex items-start gap-4">
                    <div className="bg-zinc-100 p-4 rounded-2xl text-zinc-700">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm uppercase tracking-widest text-zinc-400">Location</h4>
                      <p className="text-xl font-medium">Leticia, Amazonas, Colombia</p>
                      <p className="text-zinc-500 text-sm mt-1 italic">"Safe urban zone with paved access."</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SOCIAL MEDIA */}
              <div className="pt-8 border-t border-zinc-100">
                <h4 className="font-bold text-sm uppercase tracking-widest text-zinc-400 mb-6">Follow our journey</h4>
                <a href="https://instagram.com/ecohotel_elrefugio" className="flex items-center gap-3 text-zinc-900 font-bold hover:text-green-700 transition-colors">
                  <Instagram size={24} /> @ecohotel_elrefugio
                </a>
              </div>
            </div>

            {/* FORMULARIO SIMPLE O MAPA */}
            <div className="bg-zinc-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
              <div className="relative z-10">
                <MessageSquare className="text-green-400 mb-6" size={40} />
                <h3 className="text-3xl font-bold mb-6 italic">Ready to visit?</h3>
                <p className="text-zinc-400 mb-8">Whether you are an individual traveler or a tour operator, we offer preferential rates and support material for your trip.</p>
                
                <form className="space-y-4">
                  <input type="text" placeholder="Your Name" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-green-500" />
                  <input type="email" placeholder="Email Address" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-green-500" />
                  <textarea placeholder="Tell us about your trip..." rows={4} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-green-500"></textarea>
                  <button className="w-full bg-green-600 hover:bg-green-700 py-4 rounded-xl font-bold transition-all">Send Inquiry</button>
                </form>
              </div>
              {/* Decoración abstracta de fondo */}
              <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-green-600/20 rounded-full blur-3xl"></div>
            </div>

          </div>
        </section>
      </main>
    </>
  );
}