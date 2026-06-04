import { useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { useAuth } from '../context/AuthContext';
import { Target, Users, CalendarSync, Settings, ChevronRight, ArrowLeft, Download, Upload, Briefcase, CheckSquare, Clock, FileText, StickyNote, Flag, Building2, Trash2, UserCircle, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import Calculator from './Calculator';
import Clients from './Clients';
import Subscriptions from './Subscriptions';
import Projects from './Projects';
import Tasks from './Tasks';
import TimeTracker from './TimeTracker';
import Invoices from './Invoices';
import Notes from './Notes';
import Goals from './Goals';
import Leads from './Leads';
import { AdminPanel } from './AdminPanel';

export default function More() {
  const { currency, setCurrency, importData } = useStore();
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<'menu' | 'calculator' | 'clients' | 'subscriptions' | 'projects' | 'tasks' | 'timetracker' | 'invoices' | 'notes' | 'goals' | 'leads' | 'profile' | 'admin'>('menu');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.email === 'burakcankarapinar2516@gmail.com';

  const menuItems = [
    { id: 'clients', label: 'Müşteriler', icon: Users, color: 'text-brand', bg: 'bg-brand/10', desc: 'Müşterilerinizi takip edin' },
    { id: 'leads', label: 'CRM (Adaylar)', icon: Building2, color: 'text-rose-500', bg: 'bg-rose-500/10', desc: 'Satış kanalı ve adaylar' },
    { id: 'projects', label: 'Projeler', icon: Briefcase, color: 'text-purple-500', bg: 'bg-purple-500/10', desc: 'Süregelen projeleriniz' },
    { id: 'invoices', label: 'Faturalar', icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10', desc: 'Fatura ve alacak yönetimi' },
    { id: 'tasks', label: 'Görevler', icon: CheckSquare, color: 'text-emerald-500', bg: 'bg-emerald-500/10', desc: 'İşlerini takip et' },
    { id: 'timetracker', label: 'Zaman İzleyici', icon: Clock, color: 'text-indigo-500', bg: 'bg-indigo-500/10', desc: 'Çalışma sürelerini kaydet' },
    { id: 'goals', label: 'Hedefler', icon: Flag, color: 'text-teal-500', bg: 'bg-teal-500/10', desc: 'Finansal kilometre taşları' },
    { id: 'notes', label: 'Notlar', icon: StickyNote, color: 'text-yellow-500', bg: 'bg-yellow-500/10', desc: 'Hızlı fikirler ve taslaklar' },
    { id: 'subscriptions', label: 'Sabit Giderler', icon: CalendarSync, color: 'text-pink-500', bg: 'bg-pink-500/10', desc: 'Abonelik & ödemeler' },
    { id: 'calculator', label: 'Hesaplayıcılar', icon: Target, color: 'text-orange-500', bg: 'bg-orange-500/10', desc: 'Hedef & Vergi hesabı' },
    ...(isAdmin ? [{ id: 'admin', label: 'Geliştirici', icon: Shield, color: 'text-indigo-500', bg: 'bg-indigo-500/10', desc: 'Sistem yönetimi paneli' }] : []),
  ];

  const handleExport = () => {
    const data = localStorage.getItem('gigpath-storage');
    const blob = new Blob([data || '{}'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gigpath-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        try {
          const parsed = JSON.parse(content);
          if (parsed.state) {
            importData(JSON.stringify(parsed.state));
          } else {
            importData(content);
          }
        } catch (e) {
          console.error("Invalid file");
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className={clsx("relative min-h-full pb-8", activeView === 'menu' ? "bg-gradient-to-br from-[#0a1122] via-[#04070e] to-[#020306]" : "bg-bg")}>
      <AnimatePresence mode="wait">
        {activeView === 'menu' && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="p-5 pt-8"
          >
            <div className="mb-8">
              <h1 className="text-[32px] font-extrabold text-white tracking-tight leading-tight mb-1">Diğer</h1>
              <p className="text-sm font-medium text-slate-400">Projenizi ve hesaplarınızı yönetin</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {menuItems.map((item, index) => (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  key={item.id}
                  onClick={() => setActiveView(item.id as any)}
                  className="group relative flex flex-col p-4 bg-white/5 hover:bg-white/[0.08] active:scale-95 border border-white/10 rounded-[24px] transition-all duration-300 overflow-hidden text-left"
                >
                  {/* Subtle Glow */}
                  <div className={clsx("absolute -inset-4 opacity-0 group-hover:opacity-20 blur-2xl transition-opacity duration-500", item.bg.replace('/10', ''))} />
                  
                  <div className="flex w-full items-start justify-between mb-3 relative z-10">
                    <div className={clsx("w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 border border-white/[0.05] shadow-lg", item.bg, item.color)}>
                      <item.icon size={20} strokeWidth={1.5} />
                    </div>
                    <ChevronRight size={16} strokeWidth={2} className="text-slate-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 mt-1" />
                  </div>
                  
                  <div className="relative z-10">
                    <h3 className="font-semibold text-white text-[13px] tracking-wide mb-0.5">{item.label}</h3>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">{item.desc}</p>
                  </div>
                </motion.button>
              ))}
            </div>
            
            <div className="mb-4">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-slate-500 mb-4 pl-1 flex items-center gap-2">
                <Settings size={14} strokeWidth={2} /> Ayarlar
              </h3>
              
              <div className="space-y-3">
                <div className="group bg-white/5 hover:bg-white/[0.08] border border-white/10 p-4 rounded-[24px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 backdrop-blur-md">
                  <div>
                    <h4 className="text-sm text-white font-semibold mb-0.5">Birim Dönüştürücü</h4>
                    <p className="text-xs text-slate-400">Tüm finansal verileri dönüştürün</p>
                  </div>
                  <div className="flex bg-black/40 rounded-xl p-1 border border-white/5 w-max">
                    {(['USD', 'EUR', 'TRY'] as const).map(c => (
                      <button
                        key={c}
                        onClick={() => {
                          if (confirm(`Tüm verileriniz ${c} para birimine dönüştürülecektir. Onaylıyor musunuz?`)) {
                            setCurrency(c);
                          }
                        }}
                        className={clsx(
                          "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300",
                          currency === c ? "bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.5)]" : "text-slate-400 hover:text-white"
                        )}
                      >
                        {c === 'USD' ? '$' : c === 'EUR' ? '€' : '₺'} {c}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="group bg-white/5 hover:bg-white/[0.08] border border-white/10 p-4 rounded-[24px] flex items-center justify-between transition-all duration-300 backdrop-blur-md">
                  <div>
                    <h4 className="text-sm text-white font-semibold mb-0.5">Veri Yönetimi</h4>
                    <p className="text-xs text-slate-400">Yedekle veya Geri Yükle</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={handleExport} title="Dışa Aktar" className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all">
                      <Download size={16} strokeWidth={1.5} />
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} title="İçe Aktar" className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all">
                      <Upload size={16} strokeWidth={1.5} />
                    </button>
                    <button 
                      onClick={() => {
                        if(confirm("Tüm verileriniz silinecektir! Bu işlem geri alınamaz. Onaylıyor musunuz?")) {
                          useStore.getState().resetData();
                        }
                      }} 
                      title="Verileri Sıfırla" 
                      className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white hover:shadow-[0_0_12px_rgba(244,63,94,0.4)] transition-all"
                    >
                      <Trash2 size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeView !== 'menu' && (
          <motion.div
            key="subview"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex flex-col"
          >
            <div className="h-14 flex items-center px-4 border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-20">
              <button 
                onClick={() => setActiveView('menu')}
                className="w-8 h-8 flex items-center justify-center -ml-2 text-text-muted hover:text-text active:text-text transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <h2 className="font-medium text-text ml-2">
                {menuItems.find(i => i.id === activeView)?.label}
              </h2>
            </div>
            
            <div className="relative bg-bg">
              {activeView === 'calculator' && <Calculator />}
              {activeView === 'clients' && <Clients />}
              {activeView === 'subscriptions' && <Subscriptions />}
              {activeView === 'projects' && <Projects />}
              {activeView === 'tasks' && <Tasks />}
              {activeView === 'timetracker' && <TimeTracker />}
              {activeView === 'invoices' && <Invoices />}
              {activeView === 'notes' && <Notes />}
              {activeView === 'goals' && <Goals />}
              {activeView === 'leads' && <Leads />}
              {activeView === 'admin' && <AdminPanel />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
