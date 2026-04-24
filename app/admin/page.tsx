'use client';
import { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, LayoutDashboard, Utensils, 
  Home, EyeOff, Eye, ClipboardList ,LogOut,Users, MapPin,Check
} from 'lucide-react';
import { signOut, useSession } from 'next-auth/react'; // Importa esto
// Componentes locales
import AdminServiceForm from '@/app/components/AdminServiceForm';
import AdminCabanaForm from '@/app/components/AdminCabanaForm';
// import AdminCalendar from '@/app/components/AdminCalendar';
import { useRouter } from 'next/navigation'; // Importa el rout er


export default function AdminPage() {
    const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState<'services' | 'cabanas' | 'bookings'>('bookings');
  const [services, setServices] = useState([]);
  const [cabanas, setCabanas] = useState([]);
const router = useRouter();  
  // Estados para Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
useEffect(() => {
  // Si terminó de cargar y no hay sesión O la sesión no tiene rol admin
  if (status === "unauthenticated" || (status === "authenticated" && !session?.user?.admin)) {
    router.push('/login');
  }
}, [status, session, router]);



  const fetchData = async () => {
    try {
      if (activeTab === 'services') {
        const res = await fetch('/api/services');
        const data = await res.json();
        setServices(data);
      } else if (activeTab === 'cabanas') {
        const res = await fetch('/api/rooms');
        const data = await res.json();
        console.log(data);
        setCabanas(data);
      }
      // 'bookings' carga sus propios datos internamente en AdminBookings
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => { 
    fetchData(); 
  }, [activeTab]);

  const handleDelete = async (id: number) => {
    const itemName = activeTab === 'services' ? 'service' : 'rooms';
    if (confirm(`Are you sure? This will delete the ${itemName} and its images.`)) {
      await fetch(`/api/${activeTab === 'services' ? 'services' : 'rooms'}/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const toggleStatus = async (id: number, currentStatus: boolean) => {
    await fetch(`/api/rooms/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !currentStatus }),
      headers: { 'Content-Type': 'application/json' }
    });
    fetchData();
  };
  if (status === "loading") return <div className="bg-black h-screen flex items-center justify-center text-lime-400">Loading Access...</div>
  if (!session) return null;
  return (
    <div className="min-h-screen  bg-black text-white  md:p-24">
      {/* HEADER */}
      <div className="flex justify-end mb-4">
          <div className="bg-zinc-900 px-4 py-2 rounded-full border border-white/5 flex items-center gap-4">
             <span className="text-xs text-slate-400">Admin: <b className="text-white">{session.user?.name}</b></span>
             <button 
               onClick={() => signOut()} 
               className="text-slate-400 hover:text-red-500 transition-colors"
               title="Sign Out"
             >
               <LogOut size={16} />
             </button>
          </div>
       </div>

      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-white/10 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <LayoutDashboard className="text-lime-400" /> EcoHotel Administration
          </h1>
          <p className="text-slate-400 mt-2">Administra tus servicios y habitaciones.</p>
        </div>
        
        {activeTab !== 'bookings' && (
          <button 
            onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
            className="bg-white text-black px-6 py-2 rounded-full font-bold hover:bg-lime-400 transition-colors flex items-center gap-2 shadow-lg shadow-lime-500/10"
          >
            <Plus size={18} /> Añadir {activeTab === 'services' ? 'Servicio' : 'Habitacion'}
          </button>
        )}
      </header>

      {/* TABS NAVIGATION */}
      <nav className="flex gap-8 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {/* <button 
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 pb-2 border-b-2 whitespace-nowrap transition-all ${activeTab === 'bookings' ? 'border-lime-500 text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
        >
          <ClipboardList size={18} /> Reservations & Calendar
        </button> */}
        <button 
          onClick={() => setActiveTab('services')}
          className={`flex items-center gap-2 pb-2 border-b-2 whitespace-nowrap transition-all ${activeTab === 'services' ? 'border-lime-500 text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
        >
          <Utensils size={18} /> Servicios
        </button>
        <button 
          onClick={() => setActiveTab('cabanas')}
          className={`flex items-center gap-2 pb-2 border-b-2 whitespace-nowrap transition-all ${activeTab === 'cabanas' ? 'border-lime-500 text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
        >
          <Home size={18} /> Habitaciones
        </button>
      </nav>

 {isModalOpen && activeTab === 'services' && (
        <AdminServiceForm service={editingItem} onClose={() => setIsModalOpen(false)} onRefresh={fetchData} />
      )}
      
      {isModalOpen && activeTab === 'cabanas' && (        

        <AdminCabanaForm cabana={editingItem} onClose={() => setIsModalOpen(false)} onRefresh={fetchData} />
      )}
      {/* MAIN CONTENT AREA */}
      <div className="animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {activeTab === 'services' ? (
              services.map((s: any) => (
                <ServiceCard 
                  key={s.id} 
                  service={s} 
                  onEdit={() => { setEditingItem(s); setIsModalOpen(true); }} 
                  onDelete={() => handleDelete(s.id)} 
                />
              ))
            ) : (
              cabanas.map((c: any) => (
                <CabanaCard 
                  key={c.id} 
                  cabana={c} 
                  onEdit={() => { setEditingItem(c); setIsModalOpen(true); }} 
                  onDelete={() => handleDelete(c.id)} 
                  onToggleStatus={() => toggleStatus(c.id, c.active)} 
                />
              ))
            )}
        
      </div>

      {/* MODALS */}
            
         
     
      </div> 
    </div>

  );
}

// --- SUB-COMPONENTS ---

function ServiceCard({ service, onEdit, onDelete }: any) {
  return (
    <div className="bg-zinc-900 border border-white/5 rounded-2xl overflow-hidden group hover:border-white/20 transition-all shadow-xl">
      <div className="relative h-44 bg-zinc-800">
        <img 
          src={service.images || '/placeholder.jpg'} 
          alt={service.name} 
          className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" 
        />
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={onEdit} className="p-2 bg-black/60 backdrop-blur-md rounded-lg hover:text-lime-400 transition-colors">
            <Edit2 size={16} />
          </button>
          <button onClick={onDelete} className="p-2 bg-black/60 backdrop-blur-md rounded-lg hover:text-red-500 transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold mb-1">{service.name}</h3>
        <p className="text-lime-400 font-mono text-sm mb-3">${Number(service.price).toLocaleString()} COP</p>
        <p className="text-slate-400 text-sm line-clamp-2 italic">"{service.description}"</p>
      </div>
    </div>
  );
}


function CabanaCard({ cabana, onEdit, onDelete, onToggleStatus }: any) {
  // Obtenemos el precio mínimo para mostrar "Desde"
  const minPrice = Math.min(...(cabana.prices || [0]));

  return (
    <div className={`bg-zinc-900 border rounded-2xl overflow-hidden group transition-all shadow-xl hover:shadow-lime-500/5 ${cabana.active ? 'border-white/10' : 'border-red-900/30 opacity-80'}`}>
      
      {/* Imagen y Controles Flotantes */}
      <div className="relative h-48 bg-zinc-800 overflow-hidden">
        <img 
          src={cabana.images?.[0] || '/placeholder.jpg'} 
          alt={cabana.name} 
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" 
        />
        
        {/* Overlay Gradiente para que el texto resalte si es necesario */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/60 to-transparent" />

        {/* Badge de Estado */}
        <div className="absolute top-4 left-4">
            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border ${cabana.active ? 'bg-lime-500/20 text-lime-400 border-lime-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                {cabana.active ? 'En línea' : 'Oculta'}
            </span>
        </div>

        {/* Acciones Rápidas */}
        <div className="absolute top-4 right-4 flex gap-2 translate-y-[-10px] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button onClick={onToggleStatus} title="Cambiar visibilidad" className="p-2 bg-black/60 backdrop-blur-md rounded-lg hover:text-yellow-400 transition-colors border border-white/5">
            {cabana.active ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
          <button onClick={onEdit} title="Editar" className="p-2 bg-black/60 backdrop-blur-md rounded-lg hover:text-lime-400 transition-colors border border-white/5">
            <Edit2 size={16} />
          </button>
          <button onClick={onDelete} title="Eliminar" className="p-2 bg-black/60 backdrop-blur-md rounded-lg hover:text-red-500 transition-colors border border-white/5">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Contenido de la Tarjeta */}
      <div className="p-5 space-y-4">
        <div>
          <div className="flex justify-between items-start mb-1">
            <h3 className="text-xl font-bold text-white group-hover:text-lime-400 transition-colors line-clamp-1">{cabana.name}</h3>
            <div className="flex items-center gap-1 text-lime-500 bg-lime-500/10 px-2 py-1 rounded-lg shrink-0">
                <Users size={12} />
                <span className="text-xs font-black">{cabana.capacity}</span>
            </div>
          </div>
          <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{cabana.description}</p>
        </div>

        {/* Sección de Servicios Visuales */}
        <div className="flex flex-wrap gap-2 py-2">
          {cabana.services?.length > 0 ? (
            cabana.services.map((s: any) => (
              <div 
                key={s.id} 
                title={s.name} // Al pasar el mouse sale el nombre
                className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center group/icon hover:border-lime-500/50 transition-colors"
              >
                {/* Si el servicio tiene URL de imagen/icon */}
                {s.images ? (
                  <img src={s.images} alt={s.name} className="w-10 h-6 object-contain grayscale group-hover/icon:grayscale-0 transition-all" />
                ) : (
                  // Si no tiene imagen, ponemos un check o un icono genérico
                  <Check size={14} className="text-slate-500 group-hover/icon:text-lime-500" />
                )}
              </div>
            ))
          ) : (
            <p className="text-[10px] text-slate-600 italic">Sin servicios registrados</p>
          )}
        </div>

        {/* Footer con Precio */}
        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
          <div>
            <p className="text-[9px] text-slate-500 uppercase font-bold tracking-[0.2em]">Desde</p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-white">${minPrice.toLocaleString()}</span>
              <span className="text-[10px] text-lime-500 font-bold uppercase">COP</span>
            </div>
          </div>
          
          <div className="text-right">
             <p className="text-[10px] text-slate-400 italic">Por noche</p>
             <p className="text-[9px] text-zinc-600">IVA incluido</p>
          </div>
        </div>
      </div>
    </div>
  );
}