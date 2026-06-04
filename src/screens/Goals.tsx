import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, Flag, CheckCircle2, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function Goals() {
  const { goals, currency, addGoal, updateGoal, deleteGoal } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetAmount || !deadline) return;
    
    addGoal({
      title,
      targetAmount: parseFloat(targetAmount),
      currentAmount: 0,
      deadline: new Date(deadline).toISOString()
    });
    
    setTitle('');
    setTargetAmount('');
    setDeadline('');
    setIsAdding(false);
  };

  const handleUpdateAmount = (id: string, currentAmount: number, targetAmount: number) => {
    const amount = prompt(`Yeni güncel tutarı girin (Hedef: ${targetAmount}):`, currentAmount.toString());
    if (amount !== null && !isNaN(parseFloat(amount))) {
      updateGoal(id, { currentAmount: parseFloat(amount) });
    }
  };

  return (
    <div className="p-4 pb-12">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Finansal ve kişisel kilometre taşlarını belirleyin.</p>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
            isAdding ? "bg-border text-text" : "bg-teal-500/10 text-teal-500 active:bg-teal-500/20"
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
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Hedef Adı</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-teal-500"
                  placeholder="Örn: Yeni Bilgisayar, 100k Ciro"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Hedef Tutar ({currency})</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={targetAmount}
                    onChange={e => setTargetAmount(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-teal-500"
                    placeholder="25000"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Hedef Tarih</label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-teal-500 cursor-pointer"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="w-full bg-teal-500 text-white text-sm font-medium py-2.5 rounded-lg active:scale-[0.98] transition-transform"
              >
                Hedefi Ekle
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {goals.length === 0 ? (
          <div className="text-center py-8 bg-surface/30 border border-dashed border-border rounded-xl">
             <Flag size={24} className="mx-auto text-border mb-2" />
             <p className="text-sm text-text-muted">Görünürde bir hedefiniz yok.</p>
          </div>
        ) : (
          goals.map(goal => {
             const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
             const isCompleted = progress >= 100;

             return (
               <div key={goal.id} className={clsx("bg-surface border p-4 rounded-xl transition-colors", isCompleted ? "border-success/30" : "border-border")}>
                 <div className="flex justify-between items-start mb-3">
                   <div className="flex items-center gap-2">
                     <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", isCompleted ? "bg-success/10 text-success" : "bg-teal-500/10 text-teal-500")}>
                        {isCompleted ? <CheckCircle2 size={16} /> : <TrendingUp size={16} />}
                     </div>
                     <div>
                       <h4 className="font-medium text-text text-sm">{goal.title}</h4>
                       <span className="text-[10px] text-text-muted">
                         Son Tarih: {format(parseISO(goal.deadline), 'd MMM yyyy', { locale: tr })}
                       </span>
                     </div>
                   </div>
                   <button onClick={() => deleteGoal(goal.id)} className="text-text-muted hover:text-danger p-1">
                      <Trash2 size={16} />
                   </button>
                 </div>

                 <div className="flex justify-between items-end mb-1.5 flex-wrap gap-2">
                   <div className="font-mono text-sm font-medium" style={{ fontVariantNumeric: "tabular-nums" }}>
                     {currency}{goal.currentAmount.toLocaleString()} <span className="text-text-muted font-normal text-xs">/ {currency}{goal.targetAmount.toLocaleString()}</span>
                   </div>
                   <button 
                     onClick={() => handleUpdateAmount(goal.id, goal.currentAmount, goal.targetAmount)}
                     className="text-xs bg-bg border border-border px-2 py-1 rounded-md text-text-muted hover:text-text transition-colors"
                   >
                     Güncelle
                   </button>
                 </div>

                 <div className="h-2 w-full bg-bg rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${progress}%` }}
                     transition={{ duration: 1, ease: 'easeOut' }}
                     className={clsx("h-full rounded-full relative", isCompleted ? "bg-success" : "bg-teal-500")}
                   >
                     {!isCompleted && progress > 0 && (
                        <div className="absolute top-0 right-0 bottom-0 left-0 bg-gradient-to-r from-transparent to-white/20 animate-pulse" />
                     )}
                   </motion.div>
                 </div>
               </div>
             )
          })
        )}
      </div>
    </div>
  );
}
