import { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { Check, CheckCircle2, Camera, X, SlidersHorizontal } from 'lucide-react';
import clsx from 'clsx';
import { TransactionType, IncomePlatform, ExpenseCategory } from '../types';

const PLATFORMS: IncomePlatform[] = ['Upwork', 'Doğrudan Müşteri', 'Fiverr'];
const CATEGORIES: ExpenseCategory[] = ['Yazılım', 'Donanım', 'Pazarlama', 'Diğer'];

export default function AddTransaction({ onAdded }: { onAdded: () => void }) {
  const [type, setType] = useState<TransactionType>('income');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [platform, setPlatform] = useState<IncomePlatform>('Upwork');
  const [clientId, setClientId] = useState<string>('');
  const [category, setCategory] = useState<ExpenseCategory>('Yazılım');
  const [status, setStatus] = useState<'Tamamlandı' | 'Bekliyor'>('Tamamlandı');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [projectId, setProjectId] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [receiptPhoto, setReceiptPhoto] = useState<string | undefined>(undefined);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { addTransaction, currency, clients, projects } = useStore();
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || isNaN(Number(amount))) return;

    const parsedTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);

    addTransaction({
      type,
      title,
      amount: Number(amount),
      status: type === 'expense' ? 'Tamamlandı' : status, // Expenses usually completed immediately
      tags: parsedTags.length > 0 ? parsedTags : undefined,
      notes: notes.trim() || undefined,
      projectId: projectId || undefined,
      clientId: type === 'income' && platform === 'Doğrudan Müşteri' && clientId ? clientId : undefined,
      receiptPhoto,
      ...(type === 'income' ? { platform } : { category })
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setTagsInput('');
      setNotes('');
      setProjectId('');
      setReceiptPhoto(undefined);
      onAdded();
    }, 1200);
  };

  return (
    <div className="p-4 pt-8 pb-32 relative bg-transparent h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-[32px] font-extrabold text-white tracking-tight leading-tight">Yeni Kayıt</h1>
        
        {/* Sleek Type Toggle */}
        <div className="flex bg-white/5 p-1 rounded-[20px] relative z-10 border border-white/10 shadow-lg">
          {['income', 'expense'].map((t) => (
            <button
              key={t}
              type="button"
              className="px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest relative z-20 rounded-[16px]"
              onClick={() => setType(t as TransactionType)}
            >
              {type === t && (
                <motion.div 
                  layoutId="type_toggle"
                  className={clsx("absolute inset-0 rounded-[16px] -z-10 shadow-[0_0_15px_currentColor]", type === 'income' ? "bg-emerald-500 text-emerald-500" : "bg-rose-500 text-rose-500")}
                />
              )}
              <span className={clsx(
                "transition-colors", 
                type === t ? 'text-white' : 'text-slate-400 hover:text-white'
              )}>
                {t === 'income' ? 'Gelir' : 'Gider'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isSuccess ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center gap-4 text-center mt-20"
          >
            <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center">
              <CheckCircle2 size={32} className="text-success" />
            </div>
            <h2 className="text-xl font-semibold">Hazır!</h2>
            <p className="text-text-muted">Kayıt başarıyla eklendi.</p>
          </motion.div>
        ) : (
          <motion.form 
            key={type}
            initial={{ opacity: 0, x: type === 'income' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: type === 'income' ? 20 : -20 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit} 
            className="flex flex-col gap-6"
          >
            
            <div className="flex flex-col items-center justify-center py-6">
              <label className="text-[11px] text-slate-400 mb-3 uppercase tracking-widest font-bold">İşlem Tutarı</label>
              <div className="flex items-baseline justify-center gap-1 w-full relative">
                <span className="text-3xl font-mono font-bold text-slate-500 absolute left-1/2 -ml-[120px] sm:-ml-[160px] top-1/2 -translate-y-1/2">{currencySymbol}</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="bg-transparent text-6xl sm:text-7xl font-extrabold text-white focus:outline-none w-56 sm:w-72 text-center"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-8 mt-4">
              <input
                type="text"
                placeholder={type === 'income' ? 'Başlık (Örn. Logo Tasarımı)' : 'Başlık (Örn. Figma Aboneliği)'}
                className="w-full bg-white/5 border border-white/10 rounded-[20px] px-6 py-5 text-xl font-bold text-white focus:outline-none focus:border-brand/50 focus:bg-white/10 transition-all placeholder:text-slate-500 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />

              <div>
                <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mb-4">{type === 'income' ? 'Platform' : 'Kategori'}</p>
                <div className="flex flex-wrap gap-2.5">
                  {(type === 'income' ? PLATFORMS : CATEGORIES).map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => type === 'income' ? setPlatform(val as IncomePlatform) : setCategory(val as ExpenseCategory)}
                      className={clsx(
                        "px-5 py-2.5 rounded-full text-[13px] font-bold transition-all border uppercase tracking-wider",
                        (type === 'income' ? platform === val : category === val) 
                          ? "bg-brand border-brand text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]" 
                          : "bg-white/5 border-white/10 text-slate-300 hover:border-brand/50 hover:bg-white/10"
                      )}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              {type === 'income' && platform === 'Doğrudan Müşteri' && clients.length > 0 && (
                <div className="glass-panel p-4 flex flex-col gap-3">
                  <select
                    value={clientId}
                    onChange={e => setClientId(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-brand transition-all font-medium appearance-none"
                  >
                    <option value="">İlgili Müşteri...</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  
                  {clientId && projects.filter(p => p.clientId === clientId).length > 0 && (
                    <div className="border-t border-white/10 pt-3">
                      <select
                        value={projectId}
                        onChange={e => setProjectId(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-brand transition-all font-medium appearance-none"
                      >
                        <option value="">İlgili Proje...</option>
                        {projects.filter(p => p.clientId === clientId).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {type === 'income' && (
                <div>
                  <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mb-4">Durum</p>
                  <div className="flex bg-white/5 p-1 rounded-[16px] border border-white/10 w-fit">
                    {['Tamamlandı', 'Bekliyor'].map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatus(s as any)}
                        className={clsx(
                          "px-5 py-2 text-[12px] font-bold uppercase tracking-wider rounded-[12px] transition-all",
                          status === s ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.2)]" : "text-slate-400 hover:text-white hover:bg-white/5"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Advanced Toggle */}
              <button 
                type="button" 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full flex items-center justify-between p-5 glass-panel text-[13px] font-bold text-white hover:bg-white/10 transition-colors cursor-pointer group"
              >
                <span className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-white/5 border border-white/10 group-hover:bg-brand/20 group-hover:text-brand transition-colors">
                    <SlidersHorizontal size={18} strokeWidth={2} />
                  </div>
                  Daha Fazla Detay
                </span>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-semibold border border-white/10 px-3 py-1 rounded-full">İsteğe Bağlı</span>
              </button>

              {/* Advanced Section */}
              <AnimatePresence>
                {showAdvanced && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden space-y-4"
                  >

            <div className="space-y-6 mt-4">
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 ml-1 uppercase tracking-widest font-bold">Etiketler (Virgülle Ayırın)</label>
                <input
                  type="text"
                  placeholder="Örn. web, tasarım"
                  className="w-full bg-black/20 border border-white/10 rounded-[16px] px-5 py-4 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 ml-1 uppercase tracking-widest font-bold">Notlar / Fatura No vb.</label>
                <textarea
                  placeholder="Bu işlemle ilgili ek detaylar..."
                  className="w-full bg-black/20 border border-white/10 rounded-[16px] px-5 py-4 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500 h-28 resize-none"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] text-slate-400 ml-1 uppercase tracking-widest font-bold">Fiş / Fatura Fotoğrafı</label>
                {receiptPhoto ? (
                  <div className="relative w-full h-40 rounded-[20px] overflow-hidden border border-white/10 shadow-lg">
                    <img src={receiptPhoto} alt="Receipt" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setReceiptPhoto(undefined)}
                      className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white p-2 rounded-full hover:bg-rose-500 transition-colors"
                    >
                      <X size={18} strokeWidth={2.5} />
                    </button>
                  </div>
                ) : (
                  <label className="w-full bg-white/5 border-2 border-dashed border-white/10 hover:border-brand/50 hover:bg-brand/5 rounded-[20px] px-4 py-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all">
                    <div className="p-3 bg-black/40 rounded-full border border-white/5">
                      <Camera size={26} className="text-slate-400" />
                    </div>
                    <span className="text-[13px] font-bold text-slate-300 tracking-wide">Fotoğraf Çek / Yükle</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      capture="environment" 
                      className="hidden" 
                      onChange={handlePhotoUpload}
                    />
                  </label>
                )}
              </div>
            </div>
            
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-8 pt-4 pb-8">
              <button
                type="submit"
                className="glow-button w-full bg-brand text-white rounded-[20px] py-4 font-bold text-[15px] active:scale-[0.98] transition-all flex items-center justify-center gap-2 tracking-wide border border-brand/50"
              >
                <Check size={20} strokeWidth={2.5} />
                {type === 'income' ? 'Geliri Kaydet' : 'Gideri Kaydet'}
              </button>
            </div>

          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
