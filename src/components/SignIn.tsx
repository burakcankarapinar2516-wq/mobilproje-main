import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, AlertCircle, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignIn({ onSwitch, successMessage }: { onSwitch: () => void, successMessage?: string | null }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(successMessage || null);

  useEffect(() => {
    if (successMessage) {
      setSuccess(successMessage);
      const timer = setTimeout(() => {
        setSuccess(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Giriş başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full relative">
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <AnimatePresence mode="wait">
          {success && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="mb-5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3.5 flex items-center gap-3"
            >
              <CheckCircle className="text-emerald-500 shrink-0" size={18} />
              <p className="text-[13px] text-emerald-400 font-bold">{success}</p>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="mb-5 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3.5 flex items-center gap-3"
            >
              <AlertCircle className="text-rose-500 shrink-0" size={18} />
              <p className="text-[13px] text-rose-400 font-bold">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">E-Posta</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                <Mail size={18} />
              </div>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-sans"
                placeholder="ornek@sirket.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-end pl-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Şifre</label>
              <a href="#" className="hover:underline text-[11px] text-blue-400 font-bold tracking-wide transition-colors">Şifremi unuttum</a>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-sans"
                placeholder="••••••••"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl py-4 font-bold text-[15px] tracking-wide shadow-[0_0_20px_rgba(37,99,235,0.4)] flex justify-center items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Giriş Yap
                <ArrowRight size={18} />
              </>
            )}
          </motion.button>
        </form>
      </div>

      <p className="text-center text-[13px] font-medium text-slate-400 mt-8">
        Hesabınız yok mu?{' '}
        <button type="button" onClick={onSwitch} className="text-blue-400 font-bold hover:text-blue-300 transition-colors ml-1">
          Hemen Kayıt Olun
        </button>
      </p>
    </div>
  );
}
