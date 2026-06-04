import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Target, Zap, Clock, DollarSign, Percent, ShieldBan } from 'lucide-react';
import { motion } from 'motion/react';
import clsx from 'clsx';

export default function Calculator() {
  const { targetIncome, fixedExpenses, weeklyHours, taxRate, platformFee, setTargetSettings, currency } = useStore();
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';

  const hourlyRate = useMemo(() => {
    // Formula: Gross - (Gross * platform/100) - (Gross * tax/100) - FixedExp = Target
    // Gross = (Target + FixedExp) / (1 - (platform + tax)/100)
    const combinedRate = (taxRate + platformFee) / 100;
    
    // Prevent division by zero or negative if rate >= 100%
    if (combinedRate >= 1 || weeklyHours <= 0) return 0;

    const requiredGross = (targetIncome + fixedExpenses) / (1 - combinedRate);
    
    // Assume 4.33 weeks per month
    const hoursPerMonth = weeklyHours * 4.33;
    
    return requiredGross / hoursPerMonth;
  }, [targetIncome, fixedExpenses, weeklyHours, taxRate, platformFee]);

  const handleChange = (key: string, value: string) => {
    const num = Math.max(0, Number(value));
    setTargetSettings({ [key]: num });
  };

  return (
    <div className="p-4 pt-8 pb-12 bg-bg relative">
      <h1 className="text-2xl font-bold text-text mb-6">Ücret Hesaplayıcı</h1>

      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-brand text-white rounded-3xl p-6 shadow-xl shadow-brand/25 relative overflow-hidden mb-6"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mt-10 -mr-10" />
        <div className="flex items-center gap-2 text-white/80 font-medium text-sm mb-2">
          <Zap size={16} /> Minimum Saatlik Ücret
        </div>
        <div className="flex items-end gap-1">
          <span className="text-5xl font-bold tracking-tight">{currencySymbol}{hourlyRate.toFixed(2)}</span>
          <span className="text-white/70 mb-2 font-medium">/sa</span>
        </div>
      </motion.div>

      <div className="space-y-4">
        <InputRow 
          label="Aylık Net Hedef Kazanç" 
          icon={Target} 
          val={targetIncome} 
          onChange={(v: any) => handleChange('targetIncome', v)} 
          prefix={currencySymbol} 
        />
        <InputRow 
          label="Aylık Sabit Giderler" 
          icon={DollarSign} 
          val={fixedExpenses} 
          onChange={(v: any) => handleChange('fixedExpenses', v)} 
          prefix={currencySymbol} 
        />
        <InputRow 
          label="Haftalık Çalışma Saati" 
          icon={Clock} 
          val={weeklyHours} 
          onChange={(v: any) => handleChange('weeklyHours', v)} 
          suffix="sa" 
        />
        <div className="grid grid-cols-2 gap-4">
          <InputRow 
            label="Vergi Oranı" 
            icon={ShieldBan} 
            val={taxRate} 
            onChange={(v: any) => handleChange('taxRate', v)} 
            suffix="%" 
          />
          <InputRow 
            label="Platform Komisyonu" 
            icon={Percent} 
            val={platformFee} 
            onChange={(v: any) => handleChange('platformFee', v)} 
            suffix="%" 
          />
        </div>
      </div>
      <div className="mt-8 mb-4 text-center">
        <p className="text-xs text-text-muted leading-relaxed max-w-[280px] mx-auto">
          Bu hesaplama, vergiler ve komisyonları düşüldükten sonra net <span className="font-bold text-text">${targetIncome}</span> kazancına ulaşabilmeniz için çalışmanız gereken minimum saatlik ücreti temsil eder.
        </p>
      </div>
    </div>
  );
}

function InputRow({ label, icon: Icon, val, onChange, prefix, suffix }: any) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-xs font-medium text-text-muted">
        <Icon size={14} /> {label}
      </label>
      <div className="relative">
        {prefix && (
           <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted font-medium">{prefix}</span>
        )}
        <input 
          type="number"
          value={val || ''}
          onChange={(e) => onChange(e.target.value)}
          className={clsx(
            "w-full bg-surface border border-border rounded-xl py-3.5 text-text font-mono focus:outline-none focus:border-brand transition-colors text-lg",
            prefix ? "pl-8 pr-4" : "px-4",
            suffix ? "pr-12" : ""
          )}
        />
        {suffix && (
           <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted font-medium">{suffix}</span>
        )}
      </div>
    </div>
  );
}
