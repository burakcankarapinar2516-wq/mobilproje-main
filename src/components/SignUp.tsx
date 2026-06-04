import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User as UserIcon, Mail, Lock, LockKeyhole, AlertCircle, ArrowRight, ArrowLeft, Coins, Globe, Wallet, Target, TrendingUp, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../store/useStore';

interface SignUpFormData {
  // Step 1: Account Info
  name: string;
  email: string;
  title: string;
  password: string;
  confirmPassword: string;
  // Step 2: Financial Preferences
  currency: 'TRY' | 'USD' | 'EUR';
  monthlyIncome: string;
  monthlyBudgetGoal: string;
}

export default function SignUp({ onSwitch, onSuccess }: { onSwitch: () => void, onSuccess: () => void }) {
  const { register } = useAuth();
  const { setCurrency, setMonthlyBudget, setTargetSettings } = useStore();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<SignUpFormData>({
    name: '',
    email: '',
    title: '',
    password: '',
    confirmPassword: '',
    currency: 'USD',
    monthlyIncome: '',
    monthlyBudgetGoal: ''
  });

  const updateForm = (key: keyof SignUpFormData, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNextStep = () => {
    setError(null);
    if (!formData.name || !formData.email || !formData.title || !formData.password || !formData.confirmPassword) {
      setError('Lütfen tüm hesap bilgilerini doldurun.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setStep(2);
  };

  const handlePrevStep = () => {
    setError(null);
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (step === 1) {
      handleNextStep();
      return;
    }

    if (!formData.currency || !formData.monthlyIncome || !formData.monthlyBudgetGoal) {
      setError('Lütfen finansal tercihlerinizi tamamlayın.');
      return;
    }

    setLoading(true);
    try {
      await register(formData.name, formData.email, formData.password, formData.title);
      
      // Update global store with financial preferences
      setCurrency(formData.currency);
      setMonthlyBudget(Number(formData.monthlyBudgetGoal));
      setTargetSettings({ targetIncome: Number(formData.monthlyIncome) });
      
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Kayıt başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full relative">
      {/* Steps Indicator */}
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className={`h-1.5 w-12 rounded-full transition-colors ${step >= 1 ? 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]' : 'bg-white/10'}`} />
        <div className={`h-1.5 w-12 rounded-full transition-colors ${step >= 2 ? 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]' : 'bg-white/10'}`} />
      </div>

      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-[24px] p-8 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden relative">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3.5 flex items-center gap-3"
            >
              <AlertCircle className="text-rose-500 shrink-0" size={18} />
              <p className="text-[13px] text-rose-400 font-bold">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="relative">
          <AnimatePresence mode="wait" custom={step}>
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Ad Soyad</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-purple-500 transition-colors">
                        <UserIcon size={18} />
                      </div>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={e => updateForm('name', e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                        placeholder="Adınız Soyadınız"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Ünvan / Pozisyon</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-purple-500 transition-colors">
                        <UserIcon size={18} />
                      </div>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={e => updateForm('title', e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                        placeholder="Örn: Freelance Developer"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">E-Posta</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-purple-500 transition-colors">
                        <Mail size={18} />
                      </div>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={e => updateForm('email', e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all flex items-center"
                        placeholder="ornek@sirket.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1"><Lock size={12}/> Şifre</label>
                      <div className="relative group">
                        <input
                          type="password"
                          value={formData.password}
                          onChange={e => updateForm('password', e.target.value)}
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all font-mono"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1"><LockKeyhole size={12}/> Şifre Onay</label>
                      <div className="relative group">
                        <input
                          type="password"
                          value={formData.confirmPassword}
                          onChange={e => updateForm('confirmPassword', e.target.value)}
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all font-mono"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleNextStep}
                  className="w-full mt-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl py-4 font-bold text-[15px] tracking-wide shadow-[0_0_20px_rgba(147,51,234,0.4)] flex justify-center items-center gap-2 transition-all"
                >
                  Sonraki Adım
                  <ArrowRight size={18} />
                </motion.button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="space-y-4">
                  
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Para Birimi</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-purple-500 transition-colors">
                        <Globe size={18} />
                      </div>
                      <select
                        value={formData.currency}
                        onChange={e => updateForm('currency', e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all font-bold appearance-none cursor-pointer"
                      >
                        <option value="USD" className="bg-[#0B0F19]">$ - USD (Amerikan Doları)</option>
                        <option value="EUR" className="bg-[#0B0F19]">€ - EUR (Euro)</option>
                        <option value="TRY" className="bg-[#0B0F19]">₺ - TRY (Türk Lirası)</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                        <Coins size={16} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Aylık Tahmini Geliriniz</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                        <Wallet size={18} />
                      </div>
                      <input
                        type="number"
                        value={formData.monthlyIncome}
                        onChange={e => updateForm('monthlyIncome', e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-mono"
                        placeholder="Örn: 5000"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Aylık Bütçe / Harcama Hedefi</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-sky-500 transition-colors">
                        <TrendingUp size={18} />
                      </div>
                      <input
                        type="number"
                        value={formData.monthlyBudgetGoal}
                        onChange={e => updateForm('monthlyBudgetGoal', e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-500 text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all font-mono"
                        placeholder="Örn: 2000"
                      />
                    </div>
                  </div>
                  
                </div>

                <div className="flex gap-3 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handlePrevStep}
                    className="w-14 shrink-0 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl flex justify-center items-center transition-all"
                  >
                    <ArrowLeft size={18} />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl py-4 font-bold text-[15px] tracking-wide shadow-[0_0_20px_rgba(147,51,234,0.4)] flex justify-center items-center gap-2 transition-all disabled:opacity-50 border border-purple-500/50"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        Kurulumu Tamamla
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      <p className="text-center text-[13px] font-medium text-slate-400 mt-8">
        Zaten hesabınız var mı?{' '}
        <button type="button" onClick={onSwitch} className="text-purple-400 font-bold hover:text-purple-300 transition-colors ml-1">
          Giriş Yapın
        </button>
      </p>
    </div>
  );
}
