import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { X, Camera } from 'lucide-react';
import clsx from 'clsx';
import { Transaction, IncomePlatform, ExpenseCategory } from '../types';

const PLATFORMS: IncomePlatform[] = ['Upwork', 'Doğrudan Müşteri', 'Fiverr'];
const CATEGORIES: ExpenseCategory[] = ['Yazılım', 'Donanım', 'Pazarlama', 'Diğer'];

export default function EditTransactionModal({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  const { updateTransaction, currency, clients, projects } = useStore();
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [platform, setPlatform] = useState<IncomePlatform>('Upwork');
  const [categoryId, setCategory] = useState<ExpenseCategory>('Yazılım');
  const [status, setStatus] = useState<'Tamamlandı' | 'Bekliyor'>('Tamamlandı');
  const [tagsInput, setTagsInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [clientIdInput, setClientIdInput] = useState('');
  const [projectIdInput, setProjectIdInput] = useState('');
  const [receiptPhoto, setReceiptPhoto] = useState<string | undefined>(undefined);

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

  useEffect(() => {
    if (tx) {
      setTitle(tx.title);
      setAmount(tx.amount.toString());
      if (tx.type === 'income' && tx.platform) setPlatform(tx.platform);
      if (tx.type === 'expense' && tx.category) setCategory(tx.category);
      setStatus(tx.status);
      setTagsInput(tx.tags ? tx.tags.join(', ') : '');
      setNotesInput(tx.notes || '');
      setClientIdInput(tx.clientId || '');
      setProjectIdInput(tx.projectId || '');
      setReceiptPhoto(tx.receiptPhoto);
    }
  }, [tx]);

  if (!tx) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || isNaN(Number(amount))) return;

    const parsedTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);

    updateTransaction(tx.id, {
      title,
      amount: Number(amount),
      status: tx.type === 'expense' ? 'Tamamlandı' : status,
      tags: parsedTags.length > 0 ? parsedTags : undefined,
      notes: notesInput.trim() || undefined,
      projectId: projectIdInput || undefined,
      clientId: tx.type === 'income' && platform === 'Doğrudan Müşteri' && clientIdInput ? clientIdInput : undefined,
      receiptPhoto,
      ...(tx.type === 'income' ? { platform, category: undefined } : { category: categoryId, platform: undefined })
    });

    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="bg-surface w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="flex justify-between items-center p-4 border-b border-border bg-bg/50">
            <h2 className="text-lg font-semibold text-text">Kaydı Düzenle</h2>
            <button onClick={onClose} className="p-1 rounded-md text-text-muted hover:text-text hover:bg-border transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="p-4 overflow-y-auto hide-scrollbar">
            <form id="edit-tx-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="space-y-1">
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Başlık</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:outline-none focus:border-brand transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Miktar ({currencySymbol})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text font-mono focus:outline-none focus:border-brand transition-colors"
                />
              </div>

              {tx.type === 'income' ? (
                <>
                  <div className="space-y-1">
                    <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Platform</label>
                    <div className="grid grid-cols-3 gap-2">
                      {PLATFORMS.map(p => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPlatform(p)}
                          className={clsx(
                            "py-2 px-1 rounded-lg text-xs font-medium transition-all text-center border",
                            platform === p ? "bg-brand border-brand text-white" : "bg-bg border-border text-text-muted hover:border-text-muted"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {platform === 'Doğrudan Müşteri' && clients.length > 0 && (
                    <div className="space-y-1">
                      <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Müşteri Seçin</label>
                      <select
                        value={clientIdInput}
                        onChange={e => setClientIdInput(e.target.value)}
                        className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-brand transition-colors"
                      >
                        <option value="">Seçiniz...</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Durum</label>
                    <div className="flex gap-2">
                      {(['Tamamlandı', 'Bekliyor'] as const).map(s => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setStatus(s)}
                          className={clsx(
                            "flex-1 py-2 rounded-lg text-xs font-medium border transition-colors",
                            status === s ? "bg-text text-bg border-text" : "bg-bg border-border text-text-muted hover:border-text-muted"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-1">
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Kategori</label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={clsx(
                          "py-2 px-1 rounded-lg text-xs font-medium transition-all text-center border",
                          categoryId === c ? "bg-brand border-brand text-white" : "bg-bg border-border text-text-muted hover:border-text-muted"
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {projects.length > 0 && (
                <div className="space-y-1">
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Proje (Opsiyonel)</label>
                  <select
                    value={projectIdInput}
                    onChange={e => setProjectIdInput(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-brand transition-colors"
                  >
                    <option value="">Bağımsız Kayıt</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Etiketler</label>
                <input
                  type="text"
                  placeholder="tasarım, logo (virgülle ayırın)"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-brand transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Fiş / Fatura Fotoğrafı</label>
                {receiptPhoto ? (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-border">
                    <img src={receiptPhoto} alt="Receipt" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setReceiptPhoto(undefined)}
                      className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="w-full bg-bg border border-dashed border-border hover:border-brand/50 rounded-xl px-4 py-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors">
                    <Camera size={24} className="text-text-muted" />
                    <span className="text-sm text-text-muted">Fotoğraf Çek / Yükle</span>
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

              <div className="space-y-1">
                <label className="text-xs text-text-muted ml-1 uppercase tracking-wider">Notlar</label>
                <textarea
                  placeholder="İsteğe bağlı notlar..."
                  value={notesInput}
                  onChange={e => setNotesInput(e.target.value)}
                  rows={2}
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-brand transition-colors resize-none"
                />
              </div>
            </form>
          </div>
          
          <div className="p-4 border-t border-border bg-bg/50">
            <button
              type="submit"
              form="edit-tx-form"
              className="w-full bg-brand text-white font-medium py-3 rounded-xl hover:bg-brand/90 transition-colors active:scale-[0.98]"
            >
              Değişiklikleri Kaydet
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
