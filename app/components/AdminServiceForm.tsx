'use client';
import { useState } from 'react';
import { Save, X, Upload, Info } from 'lucide-react';

export default function AdminServiceForm({ service, onClose, onRefresh }: any) {
  const [loading, setLoading] = useState(false);
  // Estado para controlar el switch de "extra"
  const [isExtra, setIsExtra] = useState(service?.extra || false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    // Forzamos el valor a string "true" o "false" para que el API lo reciba bien
    formData.set("extra", String(isExtra));

    const url = service ? `/api/services/${service.id}` : '/api/services';
    const method = service ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, { method, body: formData });
      if (res.ok) {
        onRefresh();
        onClose();
      }
    } catch (error) {
      console.error("Error saving service", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">{service ? 'Editar Servicio' : 'Nuevo Servicio'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-slate-500 mb-2">Nombre del Servicio</label>
            <input 
              name="name" 
              defaultValue={service?.name} 
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-lime-500 outline-none transition-all" 
              required 
            />
          </div>

          {/* CAMBIO: Campo Extra vs Incluido */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">¿Viene incluído con el pago en alguna habitación?</p>
              </div>
              <button
                type="button"
                onClick={() => setIsExtra(!isExtra)}
                className={`w-12 h-6 rounded-full transition-colors relative ${isExtra ? 'bg-lime-500' : 'bg-slate-700'}`}
              >
                {isExtra ? <p>Si</p> : <p>No</p>}
              </button>
            </div>
          </div>

    <div>
  <label className="block text-xs uppercase tracking-widest font-semibold text-slate-500 mb-2">
    Precio (COP) {isExtra ? "(Gratis / Incluido)" : ""}
  </label>
  <input 
    name="price" 
    type="number" 
    // Si isExtra es true, el valor es 0, si no, el precio del servicio o vacío
    value={isExtra ? 0 : undefined} 
    defaultValue={!isExtra ? service?.price : 0}
    disabled={isExtra} 
    className={`w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-lime-500 outline-none transition-all ${isExtra ? 'opacity-50 cursor-not-allowed' : ''}`} 
    // Solo es requerido si NO es un servicio incluido
    required={!isExtra} 
    min="0"
  />
</div>
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-slate-500 mb-2">Descripción</label>
            <textarea 
              name="description" 
              defaultValue={service?.description} 
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-lime-500 outline-none resize-none" 
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-slate-500 mb-2">Imagen</label>
            <div className="relative group cursor-pointer border-2 border-dashed border-white/10 rounded-xl p-4 hover:border-lime-500/50 transition-colors text-center bg-white/5">
              <input type="file" name="images" className="absolute inset-0 opacity-0 cursor-pointer" />
              <Upload className="mx-auto text-lime-500 mb-2" size={20} />
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">Subir Imagen</p>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-lime-500 hover:bg-lime-400 text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Procesando...' : <><Save size={18} /> Guardar Servicio</>}
          </button>
        </form>
      </div>
    </div>
  );
}