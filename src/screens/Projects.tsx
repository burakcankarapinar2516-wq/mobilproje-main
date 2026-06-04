import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { Project } from '../types';

export default function Projects() {
  const { projects, clients, addProject, deleteProject, currency, transactions } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState<'Aktif' | 'Tamamlandı'>('Aktif');
  
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !clientId || !budget || isNaN(Number(budget))) return;
    
    addProject({
      name,
      clientId,
      budget: Number(budget),
      status,
    });
    setName('');
    setClientId('');
    setBudget('');
    setIsAdding(false);
  };

  const getProjectStats = (projectId: string) => {
    // Only matching income from these projects to see how much of budget is met
    const ptks = transactions.filter(t => t.projectId === projectId && t.type === 'income');
    const totalGained = ptks.reduce((s, tx) => s + tx.amount, 0);
    return totalGained;
  };

  return (
    <div className="p-4 pb-12">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Devam eden işlerinizi ve bütçeleri yönetin.</p>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={clsx(
             "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
             isAdding ? "bg-border text-text" : "bg-purple-500/10 text-purple-500 active:bg-purple-500/20"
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
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Müşteri</label>
                <select
                  required
                  value={clientId}
                  onChange={e => setClientId(e.target.value)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-purple-500"
                >
                  <option value="">Seçiniz</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {clients.length === 0 && (
                   <p className="text-xs text-warning mt-1">Önce bir müşteri eklemelisiniz.</p>
                )}
              </div>
              <div>
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Proje Adı</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-purple-500"
                  placeholder="Örn: E-ticaret Tasarımı"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Bütçe ({currencySymbol})</label>
                  <input
                    type="number"
                    required
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-purple-500"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Durum</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as any)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-purple-500"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Tamamlandı">Tamamlandı</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={clients.length === 0}
                className="w-full bg-purple-500 text-white text-sm font-medium py-2.5 rounded-lg active:scale-[0.98] transition-transform disabled:opacity-50"
              >
                Projeyi Kaydet
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {projects.length === 0 ? (
        <div className="text-center py-10 bg-surface/30 border border-dashed border-border rounded-xl">
          <Briefcase size={24} className="mx-auto text-border mb-2" />
          <p className="text-sm text-text-muted">Henüz proje eklenmemiş</p>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
          {(['Bekliyor', 'Aktif', 'Tamamlandı'] as const).map(colStatus => {
            const columnProjects = projects.filter(p => p.status === colStatus);
            
            return (
              <div key={colStatus} className="min-w-[280px] w-[85vw] sm:w-[320px] shrink-0 snap-center bg-surface/50 rounded-2xl border border-border/50 flex flex-col h-[60vh] min-h-[400px]">
                <div className="p-3 border-b border-border/50 flex justify-between items-center bg-surface rounded-t-2xl">
                  <h3 className="font-semibold text-text text-sm flex items-center gap-2">
                    <span className={clsx(
                      "w-2 h-2 rounded-full",
                      colStatus === 'Bekliyor' ? 'bg-orange-500' :
                      colStatus === 'Aktif' ? 'bg-purple-500' : 'bg-success'
                    )} />
                    {colStatus}
                  </h3>
                  <span className="bg-bg text-text-muted text-xs px-2 py-0.5 rounded-full border border-border">
                    {columnProjects.length}
                  </span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-3 hide-scrollbar hover:scrollbar-default">
                  {columnProjects.map(proj => {
                    const client = clients.find(c => c.id === proj.clientId);
                    const gained = getProjectStats(proj.id);
                    const percent = proj.budget > 0 ? Math.min((gained / proj.budget) * 100, 100) : 0;
                    
                    return (
                      <motion.div
                        key={proj.id}
                        layout
                        className="bg-surface border border-border p-4 rounded-xl shadow-sm hover:border-border/80 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-medium text-text text-sm">{proj.name}</h3>
                            <p className="text-xs text-text-muted mt-0.5">{client?.name || 'Bilinmeyen Müşteri'}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <select 
                              value={proj.status}
                              onChange={e => {
                                const store = useStore.getState();
                                if ('updateProject' in store) {
                                  (store as any).updateProject(proj.id, { status: e.target.value as any });
                                }
                              }}
                              className="text-[10px] bg-bg border border-border text-text rounded px-1.5 py-0.5 appearance-none cursor-pointer hover:border-brand"
                            >
                              <option value="Bekliyor">Bekliyor</option>
                              <option value="Aktif">Aktif</option>
                              <option value="Tamamlandı">Tamamlandı</option>
                            </select>
                            <button 
                              onClick={() => deleteProject(proj.id)}
                              className="text-text-muted hover:text-danger p-1 -mr-1 rounded-md transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 border-t border-border pt-3">
                          <div className="flex justify-between items-end mb-2">
                            <div>
                              <p className="text-[10px] text-text-muted uppercase">Tahsil Edilen</p>
                              <p className="text-sm font-medium text-success">{currencySymbol}{gained.toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-text-muted uppercase">Toplam Bütçe</p>
                              <p className="text-sm font-medium text-text">{currencySymbol}{proj.budget.toLocaleString()}</p>
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-bg rounded-full overflow-hidden border border-transparent">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${percent}%` }}
                              className={clsx(
                                "h-full rounded-full transition-all duration-1000",
                                percent >= 100 ? "bg-success" : colStatus === 'Tamamlandı' ? "bg-success/50" : "bg-purple-500"
                              )}
                            />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                  {columnProjects.length === 0 && (
                    <div className="h-full flex items-center justify-center pb-8">
                       <p className="text-xs text-text-muted/50 border border-dashed border-border/50 rounded-lg p-4 text-center w-full">Bu aşamada proje yok</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
