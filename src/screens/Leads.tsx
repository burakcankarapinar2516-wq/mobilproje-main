import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, Building2, Mail, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function Leads() {
  const { leads, addLead, updateLead, deleteLead } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    addLead({
      name,
      company,
      email,
      status: 'Yeni',
    });
    
    setName('');
    setCompany('');
    setEmail('');
    setIsAdding(false);
  };

  const statusOptions = ['Yeni', 'Görüşüldü', 'Teklif Verildi', 'Kazanıldı', 'Kaybedildi'];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Yeni': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Görüşüldü': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'Teklif Verildi': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Kazanıldı': return 'bg-success/10 text-success border-success/20';
      case 'Kaybedildi': return 'bg-danger/10 text-danger border-danger/20';
      default: return 'bg-surface text-text border-border';
    }
  };

  return (
    <div className="p-4 pb-12">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Olası satışları ve müşteri adaylarını takip edin.</p>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
            isAdding ? "bg-border text-text" : "bg-rose-500/10 text-rose-500 active:bg-rose-500/20"
          )}
        >
          <Plus size={18} className={clsx("transition-transform", isAdding && "rotate-45")} />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            className="mb-6 overflow-hidden"
          >
            <form onSubmit={handleAdd} className="bg-surface border border-border p-4 rounded-xl space-y-4">
              <div>
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Ad Soyad (Veya Firma)</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Şirket/Proje Adı</label>
                  <input
                    type="text"
                    value={company}
                    onChange={e => setCompany(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">E-posta / İletişim</label>
                  <input
                    type="text"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="w-full bg-rose-500 text-white text-sm font-medium py-2.5 rounded-lg active:scale-[0.98] transition-transform"
              >
                Aday Ekle
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {leads.length === 0 ? (
          <div className="text-center py-8 bg-surface/30 border border-dashed border-border rounded-xl">
             <Users size={24} className="mx-auto text-border mb-2" />
             <p className="text-sm text-text-muted">CRM veritabanınız boş.</p>
          </div>
        ) : (
          leads.map(lead => (
            <div key={lead.id} className="bg-surface border border-border p-4 rounded-xl shadow-sm">
              <div className="flex justify-between items-start mb-3">
                 <div>
                   <h4 className="font-medium text-text text-sm">{lead.name}</h4>
                   {(lead.company || lead.email) && (
                     <div className="flex flex-col gap-1 mt-1.5">
                       {lead.company && (
                         <div className="flex items-center gap-1.5 text-xs text-text-muted">
                           <Building2 size={12} /> {lead.company}
                         </div>
                       )}
                       {lead.email && (
                         <div className="flex items-center gap-1.5 text-xs text-text-muted">
                           <Mail size={12} /> {lead.email}
                         </div>
                       )}
                     </div>
                   )}
                 </div>
                 <div className="flex flex-col items-end gap-2">
                   <button onClick={() => deleteLead(lead.id)} className="text-text-muted hover:text-danger p-1 -mr-1">
                     <Trash2 size={16} />
                   </button>
                   <span className="text-[10px] text-text-muted/60">
                      {format(parseISO(lead.createdAt), 'd MMM yyyy', { locale: tr })}
                   </span>
                 </div>
              </div>

              <div className="pt-3 border-t border-border/50 flex flex-wrap gap-2">
                 <select
                   value={lead.status}
                   onChange={e => updateLead(lead.id, { status: e.target.value as any })}
                   className={clsx(
                     "text-xs px-2.5 py-1 rounded-md border focus:outline-none appearance-none cursor-pointer",
                     getStatusColor(lead.status)
                   )}
                 >
                   {statusOptions.map(opt => (
                     <option key={opt} value={opt} className="bg-bg text-text">{opt}</option>
                   ))}
                 </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
