import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, CalendarSync } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { ExpenseCategory } from '../types';

export default function Subscriptions() {
  const { subscriptions, addSubscription, deleteSubscription, currency } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [interval, setInterval] = useState<'Aylık' | 'Yıllık'>('Aylık');
  const [category, setCategory] = useState<ExpenseCategory>('Yazılım');

  const categories: ExpenseCategory[] = ['Yazılım', 'Donanım', 'Pazarlama', 'Diğer'];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !amount || isNaN(Number(amount))) return;
    
    addSubscription({
      name,
      amount: Number(amount),
      interval,
      category,
      startDate: new Date().toISOString()
    });
    setName('');
    setAmount('');
    setIsAdding(false);
  };

  const totalMonthly = subscriptions.reduce((sum, sub) => {
    return sum + (sub.interval === 'Aylık' ? sub.amount : sub.amount / 12);
  }, 0);

  const totalAnnually = subscriptions.reduce((sum, sub) => {
    return sum + (sub.interval === 'Yıllık' ? sub.amount : sub.amount * 12);
  }, 0);

  return (
    <div className="p-4 pb-20">
      
      {subscriptions.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-xl p-4 flex flex-col justify-center">
            <p className="text-[10px] text-blue-500 font-medium uppercase tracking-wider mb-1">Aylık Maliyet</p>
            <p className="text-xl font-bold text-text">
              {currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺'}
              {totalMonthly.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-xl p-4 flex flex-col justify-center">
            <p className="text-[10px] text-indigo-500 font-medium uppercase tracking-wider mb-1">Yıllık Projeksiyon</p>
            <p className="text-xl font-bold text-text">
              {currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺'}
              {totalAnnually.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Düzenli ödemelerinizi takip edin.</p>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={clsx(
             "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
             isAdding ? "bg-border text-text" : "bg-blue-500/10 text-blue-500 active:bg-blue-500/20"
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
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Abonelik Adı</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Örn: Figma Pro"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Tutar</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Periyot</label>
                  <select
                    value={interval}
                    onChange={e => setInterval(e.target.value as any)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="Aylık">Aylık</option>
                    <option value="Yıllık">Yıllık</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Kategori</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as any)}
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-500 text-white text-sm font-medium py-2.5 rounded-lg active:scale-[0.98] transition-transform"
              >
                Aboneliği Kaydet
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {subscriptions.length === 0 ? (
          <div className="text-center py-10 bg-surface/30 border border-dashed border-border rounded-xl">
            <CalendarSync size={24} className="mx-auto text-border mb-2" />
            <p className="text-sm text-text-muted">Hiç abonelik yok</p>
          </div>
        ) : (
          subscriptions.map(sub => (
            <motion.div
              key={sub.id}
              layout
              className="bg-surface border border-border p-4 rounded-xl flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center shrink-0 font-medium text-xs">
                {sub.name.substring(0,2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium text-text truncate pr-2">{sub.name}</h3>
                  <p className="font-medium text-text shrink-0">
                      {currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺'}{sub.amount}
                      <span className="text-xs text-text-muted font-normal"> / {sub.interval.substring(0,3)}</span>
                  </p>
                </div>
                <div className="flex justify-between items-center mt-1">
                   <p className="text-[10px] text-text-muted bg-bg px-2 py-0.5 rounded uppercase">{sub.category}</p>
                   <button 
                    onClick={() => deleteSubscription(sub.id)}
                    className="text-text-muted hover:text-danger p-1 -mr-1 rounded-md"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
