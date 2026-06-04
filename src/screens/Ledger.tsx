import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Trash2, ArrowUpRight, ArrowDownRight, Clock, Download, Camera, PieChart as PieChartIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import clsx from 'clsx';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TransactionType, TransactionStatus, Transaction } from '../types';
import EditTransactionModal from './EditTransactionModal';

type FilterStatus = 'Hepsi' | TransactionStatus;

export default function Ledger() {
  const { transactions, deleteTransaction, currency } = useStore();
  const [activeTab, setActiveTab] = useState<TransactionType>('income');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('Hepsi');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [showChart, setShowChart] = useState(false);
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';
  
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e'];

  const handleExportCSV = () => {
    const headers = ['Tarih,Tür,Başlık,Miktar,Platform/Kategori,Durum,Etiketler,Notlar,Müşteri ID,Proje ID'];
    const rows = transactions.map(tx => {
      const date = format(parseISO(tx.date), 'yyyy-MM-dd');
      const type = tx.type === 'income' ? 'Gelir' : 'Gider';
      const title = `"${tx.title.replace(/"/g, '""')}"`;
      const amount = tx.amount;
      const pc = tx.platform || tx.category || '';
      const status = tx.status;
      const tags = `"${(tx.tags || []).join(', ')}"`;
      const notes = tx.notes ? `"${tx.notes.replace(/"/g, '""')}"` : '';
      const clientId = tx.clientId || '';
      const projectId = tx.projectId || '';
      return `${date},${type},${title},${amount},${pc},${status},${tags},${notes},${clientId},${projectId}`;
    });
    
    const csvContent = headers.concat(rows).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `gigpath_kayitlar_${format(new Date(), 'yyyyMMdd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredData = useMemo(() => {
    return transactions.filter(tx => {
      // 1. Tab mismatch
      if (tx.type !== activeTab) return false;
      
      // 2. Status mismatch
      if (statusFilter !== 'Hepsi' && tx.status !== statusFilter) return false;
      
      // 3. Search mismatch
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchTitle = tx.title.toLowerCase().includes(query);
        const matchCategory = tx.category?.toLowerCase().includes(query);
        const matchPlatform = tx.platform?.toLowerCase().includes(query);
        const matchAmount = tx.amount.toString().includes(query);
        const matchTags = tx.tags?.some(tag => tag.toLowerCase().includes(query)) || false;
        const matchNotes = tx.notes?.toLowerCase().includes(query) || false;
        
        if (!matchTitle && !matchCategory && !matchPlatform && !matchAmount && !matchTags && !matchNotes) return false;
      }
      
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, activeTab, searchQuery, statusFilter]);

  const categoryData = useMemo(() => {
    const data: Record<string, number> = {};
    filteredData.forEach(tx => {
      const cat = tx.platform || tx.category || 'Diğer';
      data[cat] = (data[cat] || 0) + tx.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filteredData]);

  return (
    <div className="p-4 pt-8 bg-transparent relative pb-28">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[32px] font-extrabold text-white tracking-tight leading-tight">Kayıt Defteri</h1>
          <p className="text-slate-400 text-[13px] font-medium tracking-wide mt-1">Tüm finansal hareketleriniz.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowChart(!showChart)}
            className={clsx("flex items-center gap-2 text-[11px] font-bold px-4 py-2.5 rounded-full transition-all tracking-wider uppercase", showChart ? "bg-brand text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] border border-brand/50" : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10")}
          >
            <PieChartIcon size={16} strokeWidth={2} />
            Grafik
          </button>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 text-[11px] font-bold text-slate-300 bg-white/5 border border-white/10 px-4 py-2.5 rounded-full hover:bg-white/10 transition-all uppercase tracking-wider"
          >
            <Download size={16} strokeWidth={2} />
            CSV 
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showChart && categoryData.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="glass-panel p-5">
              <h3 className="text-[13px] font-bold text-white tracking-wide mb-4">Kategori Dağılımı ({activeTab === 'income' ? 'Gelir' : 'Gider'})</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={8}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${currencySymbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 'Miktar']}
                      contentStyle={{ backgroundColor: 'rgba(10, 15, 25, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', backdropFilter: 'blur(16px)' }}
                      itemStyle={{ color: '#ffffff', fontWeight: 'bold' }}
                      labelStyle={{ display: 'none' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {categoryData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2 text-[10px] font-semibold text-slate-400 uppercase tracking-widest align-middle">
                    <span className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: COLORS[index % COLORS.length], color: COLORS[index % COLORS.length] }}></span>
                    <span>{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Search & Filters */}
      <div className="space-y-4 mb-6">
        <div className="relative group">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors" />
          <input 
            type="text" 
            placeholder="Kayıtlarda ara..." 
            className="w-full bg-white/5 border border-white/10 rounded-[18px] pl-12 pr-4 py-3.5 text-sm text-white focus:outline-none focus:border-brand/50 focus:bg-white/10 transition-all font-medium placeholder:text-slate-500 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex bg-white/5 p-1 rounded-[16px] border border-white/10">
          {(['income', 'expense'] as const).map((t) => (
            <button
              key={t}
              className={clsx(
                "flex-1 py-2.5 text-[13px] font-bold uppercase tracking-wider rounded-[12px] transition-all duration-300",
                activeTab === t ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]" : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
              onClick={() => setActiveTab(t)}
            >
              {t === 'income' ? 'Gelirler' : 'Giderler'}
            </button>
          ))}
        </div>

        {activeTab === 'income' && (
          <div className="flex gap-2 hide-scrollbar overflow-x-auto pb-2">
            {(['Hepsi', 'Tamamlandı', 'Bekliyor'] as const).map(s => (
               <button
                 key={s}
                 onClick={() => setStatusFilter(s)}
                 className={clsx(
                   "px-4 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-all uppercase tracking-widest",
                   statusFilter === s ? "bg-brand text-white border-brand shadow-[0_0_15px_rgba(59,130,246,0.3)]" : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
                 )}
               >
                 {s}
               </button>
            ))}
          </div>
        )}
      </div>

      {/* List */}
      <div className="space-y-4 relative">
        <AnimatePresence mode="popLayout">
          {filteredData.length > 0 ? filteredData.map(tx => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              key={tx.id}
              onClick={() => setEditingTx(tx)}
              className="glass-panel glass-panel-hover p-4 flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={clsx(
                  "w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0 border",
                  tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[inset_0_0_15px_rgba(16,185,129,0.1)]' : 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[inset_0_0_15px_rgba(244,63,94,0.1)]'
                )}>
                  {tx.type === 'income' ? <ArrowUpRight size={24} strokeWidth={1.5} /> : <ArrowDownRight size={24} strokeWidth={1.5} />}
                </div>
                <div>
                  <div className="font-bold text-[15px] text-white tracking-wide">{tx.title}</div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1 font-medium flex-wrap">
                    <span>{format(parseISO(tx.date), 'MMM d, yyyy')}</span>
                    <span className="opacity-50">•</span>
                    <span>{tx.platform || tx.category}</span>
                  </div>
                  {tx.notes && (
                    <div className="text-[11px] text-slate-500 mt-1.5 italic font-medium leading-tight">
                      "{tx.notes}"
                    </div>
                  )}
                  {tx.tags && tx.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {tx.tags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  {tx.receiptPhoto && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className="px-2 py-0.5 bg-brand/10 border border-brand/20 rounded-full text-[9px] font-bold text-brand flex items-center gap-1 uppercase tracking-widest">
                        <Camera size={10} />
                        Fiş/Fatura
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right shrink-0">
                  <div className={clsx("font-extrabold font-mono text-lg tracking-tight", tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400')} style={{ fontVariantNumeric: "tabular-nums" }}>
                    {tx.type === 'income' ? '+' : '-'}{currencySymbol}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  {tx.status === 'Bekliyor' && (
                    <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-amber-400 mt-1 uppercase tracking-widest">
                      <Clock size={12} strokeWidth={2} /> Bekliyor
                    </div>
                  )}
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteTransaction(tx.id); }}
                  className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-full transition-colors active:scale-95 shrink-0 opacity-0 group-hover:opacity-100"
                  aria-label="Sil"
                >
                  <Trash2 size={18} strokeWidth={2} />
                </button>
              </div>
            </motion.div>
          )) : (
            <div className="flex flex-col items-center justify-center h-48 text-slate-500 border border-dashed border-white/10 rounded-[24px] mt-4">
              <span className="text-[13px] font-bold tracking-wider uppercase">Kayıt Bulunamadı</span>
            </div>
          )}
        </AnimatePresence>
      </div>

      <EditTransactionModal tx={editingTx} onClose={() => setEditingTx(null)} />
    </div>
  );
}
