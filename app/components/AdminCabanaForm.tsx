'use client';
import { useState, useEffect } from 'react';
import { Save, X, ImageIcon, Users, DollarSign, CheckCircle2 } from 'lucide-react';

export default function AdminCabanaForm({ cabana, onClose, onRefresh }: any) {
  const [loading, setLoading] = useState(false);
  const [capacity, setCapacity] = useState(cabana?.capacity || 1);
  const [prices, setPrices] = useState<number[]>(cabana?.prices || [0]);
  const [isActive, setIsActive] = useState(cabana?.active ?? false);
  
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>(
    cabana?.services?.map((s: any) => s.id) || []
  );

  // 1. Cargar servicios disponibles
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch('/api/services');
        const data = await res.json();
        setAvailableServices(data);
      } catch (error) {
        console.error("Error cargando servicios:", error);
      }
    };
    fetchServices();
  }, []);

  // 2. Sincronizar array de precios con la capacidad seleccionada
  useEffect(() => {
    setPrices(prev => {
      const newPrices = [...prev];
      if (capacity > newPrices.length) {
        for (let i = newPrices.length; i < capacity; i++) newPrices.push(0);
      } else if (capacity < newPrices.length) {
        return newPrices.slice(0, capacity);
      }
      return newPrices;
    });
  }, [capacity]);

  const handleServiceToggle = (id: number) => {
    setSelectedServiceIds(prev => 
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    
    // FORZAR envío de campos que React controla por estado
    formData.set('capacity', String(capacity));
    formData.set('prices', JSON.stringify(prices));
    formData.set('services', JSON.stringify(selectedServiceIds));
    formData.set('active', String(isActive));

    const url = cabana ? `/api/rooms/${cabana.id}` : '/api/rooms';
    const method = cabana ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, { method, body: formData });
      
      if (res.ok) {
        onRefresh();
        onClose();
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error || 'No se pudo guardar la habitación'}`);
      }
    } catch (error) {
      console.error("Error saving room:", error);
      alert("Error de conexión con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center sticky top-0 bg-zinc-900 z-20">
          <div>
            <h2 className="text-2xl font-bold text-white">{cabana ? 'Editar Habitación' : 'Nueva Habitación'}</h2>
            <p className="text-xs text-slate-500 uppercase tracking-tighter">Configuración de alojamiento</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-transform hover:rotate-90">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Info Básica */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="block text-[10px] uppercase font-bold text-lime-500 mb-2 ml-1">Nombre Comercial</label>
              <input 
                name="name" 
                defaultValue={cabana?.name} 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-lime-500 outline-none transition-all" 
                placeholder="Ej: Suite Imperial" 
                required 
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-lime-500 mb-2 ml-1">Capacidad Máx.</label>
              <div className="relative">
                <Users className="absolute left-3 top-3.5 text-slate-500" size={18} />
                <input 
                  type="number" 
                  value={capacity}
                  onChange={(e) => setCapacity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-lime-500 outline-none" 
                  min="1"
                />
              </div>
            </div>
          </div>

          {/* Precios Dinámicos */}
          <div className="bg-white/[0.02] border border-white/5 p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <DollarSign size={16} className="text-lime-500" /> Precios por cantidad de huéspedes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {prices.map((price, index) => (
                <div key={index} className="space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium">Tarifa para {index + 1} pers.</span>
                  <input 
                    type="number"
                    value={price}
                    onChange={(e) => {
                      const newPrices = [...prices];
                      newPrices[index] = parseFloat(e.target.value) || 0;
                      setPrices(newPrices);
                    }}
                    className="w-full bg-zinc-800/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-lime-500 outline-none text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Imágenes */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-lime-500 mb-2 ml-1">Fotos de la Habitación</label>
            <div className="relative group cursor-pointer border-2 border-dashed border-white/10 rounded-xl p-8 hover:border-lime-500/50 transition-colors text-center bg-white/5">
              <input 
                type="file" 
                name="images" 
                multiple 
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
              <ImageIcon className="mx-auto text-lime-500 mb-2" size={32} />
              <p className="text-sm text-white font-medium">Click o arrastra para subir fotos</p>
              <p className="text-[10px] text-slate-500 uppercase mt-1">Soporta múltiples archivos</p>
            </div>
          </div>

          {/* Servicios */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-lime-500 mb-3 ml-1">Servicios Incluidos</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {availableServices.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => handleServiceToggle(service.id)}
                  className={`flex items-center gap-2 p-3 rounded-xl border transition-all text-xs font-medium ${
                    selectedServiceIds.includes(service.id)
                      ? 'bg-lime-500/10 border-lime-500 text-lime-500'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                  }`}
                >
                  <CheckCircle2 size={14} className={selectedServiceIds.includes(service.id) ? 'opacity-100' : 'opacity-0'} />
                  {service.name}
                </button>
              ))}
            </div>
          </div>

          {/* Descripción y Estado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] uppercase font-bold text-lime-500 mb-2 ml-1">Descripción corta</label>
              <textarea 
                name="description" 
                defaultValue={cabana?.description} 
                rows={3} 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-lime-500 outline-none resize-none text-sm" 
              />
            </div>
            
            <div className="flex flex-col justify-center gap-4">
              <label className="block text-[10px] uppercase font-bold text-lime-500 ml-1">Estado de publicación</label>
              <div 
                onClick={() => setIsActive(!isActive)}
                className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                  isActive ? 'bg-lime-500/5 border-lime-500/50' : 'bg-red-500/5 border-red-500/50'
                }`}
              >
                <span className={`text-sm font-bold ${isActive ? 'text-lime-500' : 'text-red-500'}`}>
                  {isActive ? 'HABITACIÓN ACTIVA' : 'OCULTA / MANTENIMIENTO'}
                </span>
                <div className={`w-12 h-6 rounded-full relative transition-colors ${isActive ? 'bg-lime-500' : 'bg-slate-700'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isActive ? 'left-7' : 'left-1'}`} />
                </div>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-lime-500 hover:bg-lime-400 text-black font-black py-5 rounded-2xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] active:scale-95 disabled:opacity-50 shadow-lg shadow-lime-500/20"
          >
            {loading ? 'Procesando...' : <><Save size={20} /> Guardar Cambios</>}
          </button>
        </form>
      </div>
    </div>
  );
}