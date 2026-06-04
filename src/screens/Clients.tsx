import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Building2, Trash2, Edit2, Check, X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { Client } from '../types';

function ClientItem({ client, stats, currencySymbol }: { client: Client, stats: any, currencySymbol: string }) {
  const { deleteClient, updateClient } = useStore();
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState(client.notes || '');
  const [showNotes, setShowNotes] = useState(false);

  const handleSaveNotes = () => {
    updateClient(client.id, { notes });
    setIsEditingNotes(false);
  };

  return (
    <motion.div
      layout
      className="bg-surface border border-border p-4 rounded-xl flex items-start gap-3"
    >
      <div className="w-10 h-10 rounded-lg bg-brand/5 border border-brand/10 flex items-center justify-center shrink-0">
        <Building2 size={20} className="text-brand" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-medium text-text truncate">{client.name}</h3>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setShowNotes(!showNotes)}
              className={clsx("p-1 rounded-md transition-colors", showNotes ? "text-brand bg-brand/10" : "text-text-muted hover:text-text")}
              title="Notlar"
            >
              <FileText size={14} />
            </button>
            <button 
              onClick={() => deleteClient(client.id)}
              className="text-text-muted hover:text-danger p-1 rounded-md"
              title="Sil"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        
        <div className="flex gap-4 mt-2">
          <div>
            <p className="text-[10px] text-text-muted uppercase">Toplam Ciro</p>
            <p className="text-sm font-medium text-text">
              {currencySymbol}{stats.totalBilled.toLocaleString()}
            </p>
          </div>
          {stats.pendingAmount > 0 && (
            <div>
              <p className="text-[10px] text-brand uppercase">Bekleyen</p>
              <p className="text-sm font-medium text-brand">
                {currencySymbol}{stats.pendingAmount.toLocaleString()}
              </p>
            </div>
          )}
          {client.hourlyRate && (
            <div>
              <p className="text-[10px] text-text-muted uppercase">Saatlik</p>
              <p className="text-sm text-text-muted">
                 {currencySymbol}{client.hourlyRate}/sa
              </p>
            </div>
          )}
        </div>

        <AnimatePresence>
          {showNotes && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-3 pt-3 border-t border-border"
            >
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] text-text-muted uppercase font-medium">Müşteri Notları</p>
                {!isEditingNotes && (
                  <button onClick={() => setIsEditingNotes(true)} className="text-text-muted hover:text-text text-xs flex items-center gap-1">
                    <Edit2 size={10} /> Düzenle
                  </button>
                )}
                {isEditingNotes && (
                  <div className="flex items-center gap-2">
                    <button onClick={handleSaveNotes} className="text-success hover:bg-success/10 p-1 rounded">
                      <Check size={14} />
                    </button>
                    <button onClick={() => { setIsEditingNotes(false); setNotes(client.notes || ''); }} className="text-danger hover:bg-danger/10 p-1 rounded">
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
              
              {isEditingNotes ? (
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Müşteriyle ilgili notlar, kararlar, spesifik istekler..."
                  className="w-full bg-bg border border-border rounded-lg p-2 text-sm text-text focus:outline-none focus:border-brand resize-none min-h-[80px]"
                />
              ) : (
                <p className="text-sm text-text-muted whitespace-pre-wrap">
                  {client.notes || 'Henüz not eklenmedi.'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function Clients() {
  const { clients, transactions, addClient, deleteClient, currency } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    addClient({
      name,
      hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
    });
    setName('');
    setHourlyRate('');
    setIsAdding(false);
  };

  const getClientStats = (clientId: string) => {
    const clientTxs = transactions.filter(t => t.clientId === clientId && t.type === 'income');
    const totalBilled = clientTxs.reduce((sum, tx) => sum + tx.amount, 0);
    const pendingAmount = clientTxs.filter(t => t.status === 'Bekliyor').reduce((sum, tx) => sum + tx.amount, 0);
    return { totalBilled, pendingAmount };
  };

  return (
    <div className="p-4 pb-20">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Müşteri portföyünüzü ve bekleyen faturalarınızı yönetin.</p>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={clsx(
             "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
             isAdding ? "bg-border text-text" : "bg-brand/10 text-brand active:bg-brand/20"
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
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Müşteri/Firma Adı</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-brand"
                  placeholder="Örn: Acme Corp"
                />
              </div>
              <div>
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Saatlik Ücret (Opsiyonel)</label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={e => setHourlyRate(e.target.value)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-brand"
                  placeholder="Örn: 45"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-brand text-white text-sm font-medium py-2.5 rounded-lg active:scale-[0.98] transition-transform"
              >
                Müşteriyi Kaydet
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {clients.length === 0 ? (
          <div className="text-center py-10 bg-surface/30 border border-dashed border-border rounded-xl">
            <Building2 size={24} className="mx-auto text-border mb-2" />
            <p className="text-sm text-text-muted">Henüz müşteri eklenmemiş</p>
          </div>
        ) : (
          clients.map(client => {
            const stats = getClientStats(client.id);
            const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';
            return <ClientItem key={client.id} client={client} stats={stats} currencySymbol={currencySymbol} />;
          })
        )}
      </div>
    </div>
  );
}
