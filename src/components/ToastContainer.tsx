import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Info, XCircle, X } from 'lucide-react';
import clsx from 'clsx';

export default function ToastContainer() {
  const { toasts, removeToast } = useStore();

  return (
    <div className="absolute top-4 left-0 right-0 z-[100] flex flex-col gap-2 items-center px-4 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isSuccess = toast.type === 'success';
          
          return (
            <motion.div
              layout
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className={clsx(
                "pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border max-w-sm w-full",
                isError 
                  ? "bg-danger/10 border-danger/20 text-danger" 
                  : isSuccess 
                    ? "bg-success/10 border-success/20 text-success"
                    : "bg-surface border-border text-text"
              )}
            >
              <div className="shrink-0">
                {isError && <XCircle size={18} />}
                {isSuccess && <CheckCircle2 size={18} />}
                {!isError && !isSuccess && <Info size={18} className="text-text-muted" />}
              </div>
              <p className="flex-1 text-sm font-medium">{toast.message}</p>
              <button 
                onClick={() => removeToast(toast.id)}
                className="opacity-70 hover:opacity-100 transition-opacity p-1"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
