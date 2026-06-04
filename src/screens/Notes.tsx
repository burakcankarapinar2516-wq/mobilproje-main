import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, StickyNote, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title && !content) return;
    
    addNote({
      title: title || 'İsimsiz Not',
      content
    });
    
    setTitle('');
    setContent('');
    setIsAdding(false);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNoteId) return;
    updateNote(editingNoteId, { title, content });
    setEditingNoteId(null);
    setTitle('');
    setContent('');
  }

  const openEdit = (note: any) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setIsAdding(false);
  }
  
  const closeEdit = () => {
    setEditingNoteId(null);
    setTitle('');
    setContent('');
  }

  return (
    <div className="p-4 pb-12">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Toplantı notları, fikirler ve hızlı notlar.</p>
        <button 
           onClick={() => {
             if (editingNoteId) closeEdit();
             else setIsAdding(!isAdding);
           }}
           className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
            isAdding ? "bg-border text-text" : "bg-yellow-500/10 text-yellow-500 active:bg-yellow-500/20"
          )}
        >
          <Plus size={18} className={clsx("transition-transform", isAdding && "rotate-45")} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {(isAdding || editingNoteId) && (
          <motion.div
            key="editor"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-8"
          >
            <form onSubmit={editingNoteId ? handleUpdate : handleAdd} className="bg-surface border border-border rounded-2xl flex flex-col overflow-hidden shadow-xl shadow-bg/50">
               <div className="flex items-center justify-between border-b border-border p-2 px-4 bg-bg">
                 <input 
                   type="text" 
                   placeholder="Not Başlığı" 
                   value={title} 
                   onChange={e => setTitle(e.target.value)} 
                   className="bg-transparent border-none focus:outline-none text-text font-medium text-sm flex-1 py-1"
                 />
                 <button type="button" onClick={() => { setIsAdding(false); closeEdit(); }} className="p-1 rounded opacity-50 hover:opacity-100 hover:bg-border transition-all">
                    <X size={16} />
                 </button>
               </div>
               
               <textarea 
                  placeholder="Not içeriği... (Markdown desteklenmez, düz metin)" 
                  value={content} 
                  autoFocus
                  onChange={e => setContent(e.target.value)} 
                  className="w-full bg-transparent border-none focus:outline-none text-text text-sm p-4 min-h-[160px] resize-y placeholder-text-muted/50 leading-relaxed"
               />
               
               <div className="p-2 px-4 border-t border-border bg-bg/50 flex justify-end">
                 <button type="submit" className="bg-yellow-500 text-white font-medium text-xs px-4 py-1.5 rounded-lg active:scale-95 transition-transform">
                   {editingNoteId ? 'Güncelle' : 'Kaydet'}
                 </button>
               </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
         {notes.length === 0 ? (
           <div className="col-span-full text-center py-8 bg-surface/30 border border-dashed border-border rounded-xl">
             <StickyNote size={24} className="mx-auto text-border mb-2" />
             <p className="text-sm text-text-muted">Saklanan not bulunamadı.</p>
           </div>
         ) : (
           notes.map(note => (
             <motion.div 
               layoutId={`note-${note.id}`}
               key={note.id} 
               onClick={() => openEdit(note)}
               className="bg-surface/50 hover:bg-surface border border-border hover:border-yellow-500/30 p-4 rounded-xl cursor-pointer transition-all group flex flex-col h-full"
             >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-text text-sm pr-4 line-clamp-1">{note.title}</h4>
                   <button 
                     onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }} 
                     className="text-text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity p-1 -mr-2 -mt-2 rounded"
                   >
                     <Trash2 size={14} />
                   </button>
                </div>
                <p className="text-xs text-text-muted line-clamp-4 whitespace-pre-wrap flex-1 leading-relaxed">
                   {note.content}
                </p>
                <div className="mt-4 text-[10px] text-text-muted/70 pt-2 border-t border-border/50">
                  {format(parseISO(note.updatedAt), 'd MMM, HH:mm', { locale: tr })}
                </div>
             </motion.div>
           ))
         )}
      </div>
    </div>
  );
}
