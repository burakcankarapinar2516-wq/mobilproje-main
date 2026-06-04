import { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { Play, Square, Trash2, Clock, Briefcase, Calendar as CalendarIcon } from 'lucide-react';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function TimeTracker() {
  const { timeEntries, projects, addTimeEntry, deleteTimeEntry } = useStore();
  
  // Timer State
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const toggleTimer = () => {
    if (isRunning) {
      // Stop timer and prompt to save or just stop? Let's just stop and give option to save below.
      setIsRunning(false);
    } else {
      setIsRunning(true);
    }
  };
  
  const handleSave = () => {
    if (elapsedSeconds < 60) {
       alert("En az 1 dakikalık kayıt yapabilirsiniz.");
       return;
    }
    addTimeEntry({
      description: description || 'İsimsiz Çalışma',
      projectId: projectId || undefined,
      duration: elapsedSeconds
    });
    // Reset
    setIsRunning(false);
    setElapsedSeconds(0);
    setDescription('');
    setProjectId('');
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
  };

  // Format Helper
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    // Always show MM:SS, optionally HH
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-4 pb-12">
      
      {/* Active Timer Box */}
      <div className="bg-surface rounded-2xl border border-border p-6 mb-8 mt-2 shadow-lg shadow-indigo-500/5 relative overflow-hidden">
        {/* Glow effect */}
        {isRunning && (
            <motion.div 
               animate={{ opacity: [0.1, 0.3, 0.1] }} 
               transition={{ duration: 2, repeat: Infinity }}
               className="absolute inset-0 bg-indigo-500/10 -z-10 blur-xl"
            />
        )}
        
        <div className="text-center mb-6">
          <p className="text-sm text-text-muted mb-2 font-medium tracking-wide uppercase">Geçen Süre</p>
          <div className="text-6xl font-mono tracking-tight text-white mb-2" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatTime(elapsedSeconds)}
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <input
            type="text"
            placeholder="Ne üzerinde çalışıyorsun?"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full bg-bg border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
          {projects.length > 0 && (
            <select
              value={projectId}
              onChange={e => setProjectId(e.target.value)}
              className="w-full bg-bg border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">Proje (Opsiyonel)</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={toggleTimer}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-all",
              isRunning 
                ? "bg-warning/10 text-warning hover:bg-warning/20 border border-warning/20" 
                : "bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg shadow-indigo-500/25"
            )}
          >
            {isRunning ? (
                <><Square fill="currentColor" size={16} /> Durdur</>
            ) : (
                <><Play fill="currentColor" size={16} /> {elapsedSeconds > 0 ? "Devam Et" : "Başla"}</>
            )}
          </button>
          
          {(elapsedSeconds > 0 && !isRunning) && (
            <>
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                onClick={handleReset}
                className="w-12 flex items-center justify-center rounded-xl bg-surface border border-border text-text-muted hover:text-text transition-colors"
              >
                <Trash2 size={16} />
              </motion.button>
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                onClick={handleSave}
                className="flex-[0.5] flex items-center justify-center rounded-xl bg-success text-white font-medium text-sm transition-colors shadow-lg shadow-success/20"
              >
                Kaydet
              </motion.button>
            </>
          )}
        </div>
      </div>

      {/* Header */}
      <h3 className="font-medium text-text mb-4 text-sm">Önceki Kayıtlar</h3>
      
      {/* Logs */}
      <div className="space-y-3">
        {timeEntries.length === 0 ? (
           <div className="text-center py-8 bg-surface/30 border border-dashed border-border rounded-xl">
             <Clock size={24} className="mx-auto text-border mb-2" />
             <p className="text-sm text-text-muted">Geçmiş çalışma süresi bulunamadı.</p>
           </div>
        ) : (
           timeEntries.map(entry => {
             const project = projects.find(p => p.id === entry.projectId);
             return (
               <div key={entry.id} className="bg-surface border border-border p-3.5 rounded-xl flex gap-3 items-center group">
                 <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                    <Clock size={18} />
                 </div>
                 <div className="flex-1 min-w-0">
                   <h4 className="font-medium text-text text-sm truncate">{entry.description}</h4>
                   <div className="flex items-center gap-3 mt-1 text-[10px] text-text-muted flex-wrap">
                     {project && (
                         <div className="flex items-center gap-1 text-purple-400">
                           <Briefcase size={10} />
                           <span className="truncate max-w-[100px]">{project.name}</span>
                         </div>
                     )}
                     <div className="flex items-center gap-1">
                        <CalendarIcon size={10} />
                        {format(parseISO(entry.date), 'd MMM yyyy, HH:mm', { locale: tr })}
                     </div>
                   </div>
                 </div>
                 <div className="text-right shrink-0 pr-1">
                   <div className="font-mono text-text font-medium" style={{ fontVariantNumeric: 'tabular-nums' }}>
                     {formatTime(entry.duration)}
                   </div>
                 </div>
                 <button onClick={() => deleteTimeEntry(entry.id)} className="text-text-muted hover:text-danger p-1.5 -mr-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={14} />
                 </button>
               </div>
             )
           })
        )}
      </div>
    
    </div>
  );
}
