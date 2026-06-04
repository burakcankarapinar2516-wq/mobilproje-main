import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, CheckCircle2, Circle, Calendar, Briefcase, Clock, AlertCircle, Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { format, parseISO, isAfter, isBefore, startOfDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Task } from '../types';

export default function Tasks() {
  const { tasks, projects, clients, addTask, toggleTask, deleteTask } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [category, setCategory] = useState<Task['category']>('Genel');
  const [priority, setPriority] = useState<Task['priority']>('Orta');
  const [dueDate, setDueDate] = useState('');

  // Filters State
  const [filterProject, setFilterProject] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('active');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    // updateTask is not in the store for Task, I should check if it exists. Ah wait, updateTask is not in useStore. 
    // Wait, let's just use addTask.
    addTask({
      title,
      projectId: projectId || undefined,
      category,
      priority,
      dueDate: dueDate || undefined,
      completed: false
    });
    
    setTitle('');
    setProjectId('');
    setCategory('Genel');
    setPriority('Orta');
    setDueDate('');
    setIsAdding(false);
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Status
      if (filterStatus === 'active' && task.completed) return false;
      if (filterStatus === 'completed' && !task.completed) return false;
      
      // Project & Category
      if (filterProject && task.projectId !== filterProject) return false;
      if (filterCategory !== 'all' && task.category !== filterCategory) return false;

      return true;
    }).sort((a, b) => {
      // Sort by status first, then by priority (Yüksek > Orta > Düşük), then by due date
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      
      const pmap: Record<string, number> = { 'Kritik': 7, 'Acil': 6, 'Çok Yüksek': 5, 'Yüksek': 4, 'Orta': 3, 'Düşük': 2, 'En Düşük': 1 };
      const pa = pmap[a.priority || 'Orta'] || 3;
      const pb = pmap[b.priority || 'Orta'] || 3;
      
      if (pa !== pb) return pb - pa;
      
      if (a.dueDate && b.dueDate) {
         return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks, filterStatus, filterProject]);

  const activeCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="p-4 pb-12">
      <div className="flex justify-between items-end mb-6">
        <div>
           <h2 className="text-xl font-semibold text-text mb-1 flex items-center gap-2">
             Görev Yönetimi
             <span className="text-xs bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-medium">
               {activeCount} Aktif
             </span>
           </h2>
           <p className="text-sm text-text-muted">Aksiyon maddelerini ve işleri detaylı takip edin.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className={clsx(
              "p-2 rounded-xl border transition-colors flex items-center justify-center",
              isFiltersOpen || filterProject || filterStatus !== 'all' 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                : "bg-surface border-border text-text-muted hover:text-text"
            )}
            title="Filtreler"
          >
            <Filter size={18} />
          </button>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className={clsx(
               "flex items-center gap-2 px-3 py-2 rounded-xl transition-colors font-medium text-sm",
               isAdding ? "bg-bg border border-border text-text" : "bg-emerald-500 text-white active:scale-[0.98]"
            )}
          >
            <Plus size={16} className={clsx("transition-transform", isAdding && "rotate-45")} />
            <span className="hidden sm:inline">{isAdding ? 'Kapat' : 'Görev Ekle'}</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isFiltersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="overflow-hidden"
          >
             <div className="bg-surface border border-border p-4 rounded-xl flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[150px]">
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Durum</label>
                  <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value as any)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="all">Tümü</option>
                    <option value="active">Bağlı (Aktif)</option>
                    <option value="completed">Tamamlananlar</option>
                  </select>
                </div>
                <div className="flex-1 min-w-[150px]">
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Proje</label>
                  <select
                    value={filterProject}
                    onChange={e => setFilterProject(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Tüm Projeler</option>
                    {projects.map(p => {
                      const client = clients?.find(c => c.id === p.clientId);
                      return (
                        <option key={p.id} value={p.id}>
                          {p.name} {client ? `(${client.name})` : ''} - {p.status}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="flex-1 min-w-[150px]">
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Kategori</label>
                  <select
                    value={filterCategory}
                    onChange={e => setFilterCategory(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="all">Tüm Kategoriler</option>
                    <option value="Yazılım">Yazılım</option>
                    <option value="Tasarım">Tasarım</option>
                    <option value="Pazarlama">Pazarlama</option>
                    <option value="Müşteri İlişkileri">Müşteri İlişkileri</option>
                    <option value="İnsan Kaynakları">İnsan Kaynakları</option>
                    <option value="Muhasebe">Muhasebe</option>
                    <option value="Yönetim">Yönetim</option>
                    <option value="Genel">Genel</option>
                  </select>
                </div>
                {(filterProject !== '' || filterStatus !== 'all' || filterCategory !== 'all') && (
                  <button 
                    onClick={() => { setFilterProject(''); setFilterStatus('all'); setFilterCategory('all'); }}
                    className="text-xs text-text-muted hover:text-text px-2 py-2.5 flex items-center gap-1"
                  >
                    <X size={14} /> Temizle
                  </button>
                )}
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            className="mb-6 overflow-hidden"
          >
            <form onSubmit={handleAdd} className="bg-surface border border-border p-5 rounded-2xl shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Görev Açıklaması</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-text text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    placeholder="Örn: Landing page tasarımı yapılacak"
                  />
                </div>
                
                {projects.length > 0 && (
                  <div>
                    <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">İlgili Proje (Opsiyonel)</label>
                    <select
                      value={projectId}
                      onChange={e => setProjectId(e.target.value)}
                      className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-text text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">Proje Bağımsız</option>
                      {projects.map(p => {
                        const client = clients?.find(c => c.id === p.clientId);
                        return (
                          <option key={p.id} value={p.id}>
                            {p.name} {client ? `(${client.name})` : ''} - {p.status}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-text text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Yazılım">💻 Yazılım</option>
                    <option value="Tasarım">🎨 Tasarım</option>
                    <option value="Pazarlama">📈 Pazarlama</option>
                    <option value="Müşteri İlişkileri">🤝 Müşteri İlişkileri</option>
                    <option value="İnsan Kaynakları">👥 İnsan Kaynakları</option>
                    <option value="Muhasebe">📒 Muhasebe</option>
                    <option value="Yönetim">👑 Yönetim</option>
                    <option value="Genel">📌 Genel</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Öncelik</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as any)}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-text text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="En Düşük">En Düşük (Sıraya Alındı)</option>
                    <option value="Düşük">Düşük Görev</option>
                    <option value="Orta">Orta Öncelik</option>
                    <option value="Yüksek">Yüksek Öncelik</option>
                    <option value="Çok Yüksek">Çok Yüksek Öncelik</option>
                    <option value="Acil">🚨 Acil (Bugün İçinde!)</option>
                    <option value="Kritik">🔥 Kritik (İşleri Durdur)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Son Teslim Tarihi (Opsiyonel)</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-text text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  className="bg-emerald-500 text-white text-sm font-medium px-6 py-2.5 rounded-xl active:scale-[0.98] transition-all hover:bg-emerald-600 shadow-sm"
                >
                  Görevi Oluştur
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 bg-surface/30 border border-dashed border-border rounded-2xl">
             <CheckCircle2 size={40} className="mx-auto text-emerald-500/30 mb-3" />
             <p className="text-sm font-medium text-text">Gösterilecek görev bulunamadı</p>
             <p className="text-xs text-text-muted mt-1">Yeni bir görev ekleyerek başlayabilirsiniz.</p>
          </div>
        ) : (
          filteredTasks.map(task => {
            const project = projects.find(p => p.id === task.projectId);
            const isOverdue = task.dueDate && !task.completed && isBefore(parseISO(task.dueDate), startOfDay(new Date()));
            
            return (
              <motion.div
                key={task.id}
                layout // Animate sorting
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={clsx(
                  "bg-surface border p-4 flex gap-4 items-start rounded-2xl group transition-all",
                  task.completed ? "border-border/50 opacity-60 bg-bg" : "border-border hover:shadow-sm"
                )}
              >
                <button onClick={() => toggleTask(task.id)} className={clsx("mt-0.5 shrink-0 transition-colors", task.completed ? "text-emerald-500" : "text-text-muted hover:text-emerald-500")}>
                  {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <p className={clsx("text-base font-medium pr-2 break-words mt-0.5", task.completed ? "text-text-muted line-through" : "text-text")}>
                      {task.title}
                    </p>
                    
                    <div className="flex items-center gap-2 shrink-0">
                      {!task.completed && task.priority && (
                        <span className={clsx(
                          "text-[10px] font-medium px-2 py-0.5 rounded uppercase tracking-wider",
                          task.priority === 'Kritik' ? 'bg-red-600/20 text-red-600 dark:text-red-400 border border-red-600/30' :
                          task.priority === 'Acil' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                          task.priority === 'Çok Yüksek' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' :
                          task.priority === 'Yüksek' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 
                          task.priority === 'Orta' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' : 
                          task.priority === 'Düşük' ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-500/10 text-slate-500'
                        )}>
                          {task.priority}
                        </span>
                      )}
                      <button onClick={() => deleteTask(task.id)} className="text-text-muted hover:text-danger p-1.5 rounded-lg hover:bg-danger/10 opacity-0 group-hover:opacity-100 transition-all shrink-0">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-2.5 flex-wrap">
                    {task.category && task.category !== 'Genel' && (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">
                        <span className="truncate">{task.category}</span>
                      </div>
                    )}
                    {project && (
                      <div className="flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-1 rounded-md max-w-[200px]">
                        <Briefcase size={12} className="shrink-0" />
                        <span className="truncate">{project.name}</span>
                      </div>
                    )}
                    
                    {task.dueDate && (
                      <div className={clsx(
                        "flex items-center gap-1.5 text-xs px-2 py-1 rounded-md",
                        isOverdue ? "bg-red-500/10 text-red-500 font-medium" : "bg-bg text-text-muted"
                      )}>
                        {isOverdue ? <AlertCircle size={12} /> : <Clock size={12} />}
                        {format(parseISO(task.dueDate), 'd MMM yyyy', { locale: tr })}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  );
}
