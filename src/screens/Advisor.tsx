import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { BrainCircuit, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import clsx from 'clsx';

export default function Advisor() {
  const { transactions, targetIncome, fixedExpenses, currency } = useStore();
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { income, expense } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    transactions.forEach(t => {
      if (t.status === 'Tamamlandı') {
        if (t.type === 'income') inc += t.amount;
        else exp += t.amount;
      }
    });
    return { income: inc, expense: exp };
  }, [transactions]);

  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';

  const generateAdvice = async () => {
    setLoading(true);
    setError(null);
    try {
      const prompt = `Bir freelancer olarak, toplam aylık net gelirim ${currencySymbol}${income}, giderlerim ${currencySymbol}${expense}, ve aylık sabit (dış) giderlerim ${currencySymbol}${fixedExpenses}. Benim aylık hedefim ${currencySymbol}${targetIncome} tutarında net kazanca ulaşmak. Kalan miktarımı nasıl daha etkin yöneterek hedeflerime daha sağlam adımlarla ulaşabilirim? Cevabını maksimum 150 kelime ile, doğrudan konuya girerek, mobil uygulamaya uygun formatta, okunabilir madde imleriyle ve Türkçe yaz.`;

      const response = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Tavsiye oluşturulurken bir hata oluştu');
      }

      setAdvice(data.text);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 pt-8 bg-bg relative pb-12">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full blur-3xl -z-10" />
      <div className="absolute top-1/2 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl -z-10" />

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand/10 text-brand rounded-xl flex items-center justify-center">
          <BrainCircuit size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text">Yapay Zeka</h1>
          <p className="text-xs text-text-muted">Gemini AI ile güçlendirildi</p>
        </div>
      </div>

      <div className="bg-surface/50 border border-border backdrop-blur-sm p-4 rounded-xl mb-6">
        <p className="text-sm text-text-muted">
          Asistanınız, finansal hedeflerinize ulaşabilmeniz için güncel <span className="font-mono text-text">{currencySymbol}{income} </span> gelirinizi ve <span className="font-mono text-text">{currencySymbol}{expense} </span> giderinizi analiz ederek size stratejik tavsiyeler verir.
        </p>
      </div>

      <button
        onClick={generateAdvice}
        disabled={loading}
        className={clsx(
          "w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]",
          loading 
            ? "bg-surface border border-border text-text-muted cursor-not-allowed" 
            : "bg-gradient-to-r from-brand-dark to-brand text-white shadow-lg shadow-brand/20 border border-brand/50 hover:brightness-110"
        )}
      >
        {loading ? (
           <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            >
              <BrainCircuit size={20} />
            </motion.div>
            Finansal Analiz Yapılıyor...
           </>
        ) : (
          <>
            <Sparkles size={20} />
            Kişiselleştirilmiş Strateji Oluştur
          </>
        )}
      </button>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-danger/10 border border-danger/20 rounded-lg flex gap-2 items-start text-sm text-danger"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </motion.div>
      )}

      <div className="mt-6">
        <AnimatePresence mode="wait">
          {advice && !loading && (
            <motion.div
              key="advice"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4 }}
              className="bg-surface border border-border rounded-xl p-5 shadow-xl prose prose-invert prose-sm max-w-none text-text-muted"
            >
               <Markdown>{advice}</Markdown>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
