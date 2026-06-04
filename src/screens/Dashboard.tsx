import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Target, Info } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { format, parseISO, subMonths, isSameMonth, isSameDay, subDays } from 'date-fns';
import { tr } from 'date-fns/locale';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export default function Dashboard({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { transactions, targetIncome, taxRate, currency, monthlyBudget, setMonthlyBudget, subscriptions, invoices, userProfile } = useStore();
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';

  const { totalIncome, totalExpense, netIncome, platformData, expenseData, monthlyData, dailyData, todayExpense } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let todayExp = 0;
    const platformTotals: Record<string, number> = {};
    const categoryTotals: Record<string, number> = {};
    
    // Generate last 6 months basic template
    const months = Array.from({ length: 6 }).map((_, i) => {
      const date = subMonths(new Date(), 5 - i);
      return {
        date,
        name: format(date, 'MMM', { locale: tr }),
        Gelir: 0,
        Gider: 0,
        Net: 0
      };
    });

    const days = Array.from({ length: 14 }).map((_, i) => {
      const date = subDays(new Date(), 13 - i);
      return {
        date,
        name: format(date, 'd MMM', { locale: tr }),
        Gelir: 0,
        Gider: 0,
        Net: 0
      };
    });

    const now = new Date();

    transactions.forEach(tx => {
      if (tx.status === 'Tamamlandı') {
        const txDate = parseISO(tx.date);
        
        if (tx.type === 'income') {
          income += tx.amount;
          if (tx.platform) {
            platformTotals[tx.platform] = (platformTotals[tx.platform] || 0) + tx.amount;
          }
        } else {
          expense += tx.amount;
          if (tx.category) {
            categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
          }
          if (isSameDay(now, txDate)) {
            todayExp += tx.amount;
          }
        }
        
        // Month aggregation
        const monthMatch = months.find(m => isSameMonth(m.date, txDate));
        if (monthMatch) {
          if (tx.type === 'income') {
            monthMatch.Gelir += tx.amount;
            monthMatch.Net += tx.amount;
          } else {
            monthMatch.Gider += tx.amount;
            monthMatch.Net -= tx.amount;
          }
        }
        
        // Day aggregation
        const dayMatch = days.find(d => isSameDay(d.date, txDate));
        if (dayMatch) {
          if (tx.type === 'income') {
            dayMatch.Gelir += tx.amount;
            dayMatch.Net += tx.amount;
          } else {
            dayMatch.Gider += tx.amount;
            dayMatch.Net -= tx.amount;
          }
        }
      }
    });

    const pData = Object.entries(platformTotals).map(([name, value]) => ({
      name,
      value,
    })).sort((a, b) => b.value - a.value);

    const cData = Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value,
    })).sort((a, b) => b.value - a.value);

    return {
      totalIncome: income,
      totalExpense: expense,
      todayExpense: todayExp,
      netIncome: income - expense,
      platformData: pData,
      expenseData: cData,
      monthlyData: months,
      dailyData: days
    };
  }, [transactions]);

  const taxEstimate = netIncome > 0 ? (netIncome * (taxRate / 100)) : 0;
  const targetProgress = Math.min((netIncome / targetIncome) * 100, 100);

  return (
    <div className="p-4 space-y-6 pb-28">
      {/* Header */}
      <header className="pt-2 pb-2 flex items-start justify-between">
        <div>
          <h1 className="text-[32px] font-extrabold text-white tracking-tight leading-tight">Genel Bakış</h1>
          <p className="text-slate-400 text-[13px] font-medium tracking-wide mt-1">Bu ayki finansal özetiniz.</p>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <button 
            onClick={() => window.print()}
            className="hidden sm:block glow-button bg-brand/20 text-brand border border-brand/50 text-[11px] font-bold px-4 py-2 mt-1 rounded-full hover:bg-brand hover:text-white transition-all uppercase tracking-wider"
          >
            PDF Çıktısı
          </button>
          <button 
            onClick={() => onNavigate?.('profile')}
            className="w-10 h-10 rounded-full border-2 border-white/10 overflow-hidden bg-surface flex items-center justify-center hover:border-brand/50 transition-colors cursor-pointer shrink-0 mt-1"
          >
            {userProfile?.avatarUrl ? (
              <img src={userProfile.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                {userProfile?.name?.charAt(0) || 'U'}
              </div>
            )}
          </button>
        </div>
      </header>

      {/* Today's Spending Card */}
      <div className="glass-panel p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-[16px] bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
            <TrendingDown size={28} strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Bugünün Harcaması</p>
            <div className="text-3xl font-bold text-white tracking-tight font-mono" style={{ fontVariantNumeric: "tabular-nums" }}>
              {currencySymbol}{todayExpense.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          className="col-span-2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-[28px] p-6 shadow-[0_8px_32px_rgba(37,99,235,0.3)] border border-white/20 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 rounded-full blur-3xl -mt-10 -mr-10 transition-transform duration-700 group-hover:scale-150" />
          <h2 className="text-white/80 text-xs font-semibold tracking-wider uppercase mb-2 relative z-10">Net Kazanç</h2>
          <div className="text-5xl font-extrabold text-white tracking-tighter relative z-10">
            {currencySymbol}{netIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
        </motion.div>

        <Card title="Toplam Gelir" amount={totalIncome} icon={TrendingUp} iconColor="text-brand" currencySymbol={currencySymbol} />
        <Card title="Toplam Gider" amount={totalExpense} icon={TrendingDown} iconColor="text-danger" currencySymbol={currencySymbol} />
      </div>

      {/* Monthly Budget Goal */}
      <div className="glass-panel p-5 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[13px] font-bold text-white tracking-wide">Aylık Bütçe Hedefi</h3>
          <button 
           onClick={() => {
              const current = monthlyBudget;
              const val = prompt('Aylık bütçe hedefinizi girin:', current ? current.toString() : '');
              if (val !== null) {
                 const num = parseFloat(val);
                 if (!isNaN(num) && num > 0) {
                    setMonthlyBudget(num);
                 } else if (val === '') {
                    setMonthlyBudget(null);
                 }
              }
           }}
           className="text-[10px] font-semibold text-slate-300 hover:text-white bg-white/5 border border-white/10 px-3 py-1.5 rounded-full transition-all hover:bg-white/10 uppercase tracking-widest"
          >
            {monthlyBudget ? 'Düzenle' : 'Belirle'}
          </button>
        </div>
        
        {monthlyBudget ? (
          <div>
            <div className="flex justify-between items-end mb-2.5 flex-wrap gap-2">
              <div className="font-mono text-lg font-bold text-white" style={{ fontVariantNumeric: "tabular-nums" }}>
                {currencySymbol}{(monthlyData[monthlyData.length - 1]?.Gider || 0).toLocaleString()} 
                <span className="text-slate-400 font-medium text-sm ml-1">/ {currencySymbol}{monthlyBudget.toLocaleString()}</span>
              </div>
              <span className="text-xs font-semibold text-slate-400 bg-white/5 px-2 py-1 rounded-md border border-white/5">
                 %{(( (monthlyData[monthlyData.length - 1]?.Gider || 0) / monthlyBudget) * 100).toFixed(1)} kullanıldı
              </span>
            </div>
            <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
               <div 
                 className={clsx(
                    "h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_currentColor]", 
                    (monthlyData[monthlyData.length - 1]?.Gider || 0) > monthlyBudget ? "bg-rose-500 text-rose-500" : "bg-amber-400 text-amber-400"
                 )} 
                 style={{ width: `${Math.min(((monthlyData[monthlyData.length - 1]?.Gider || 0) / monthlyBudget) * 100, 100)}%` }}
               />
            </div>
            {(monthlyData[monthlyData.length - 1]?.Gider || 0) > monthlyBudget && (
              <p className="text-[11px] font-medium text-rose-400 mt-3 flex items-center gap-1">
                <Info size={12} /> Aylık bütçenizi aştınız!
              </p>
            )}
          </div>
        ) : (
          <p className="text-[12px] text-slate-400 font-medium">Aylık harcama limitinizi takip etmek için bir bütçe belirleyin.</p>
        )}
      </div>

      {/* Monthly Trend Graph */}
      <div className="glass-panel p-5">
        <h3 className="text-[13px] font-bold text-white tracking-wide mb-6">Aylık Trend</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={10} fontFamily="var(--font-sans)" />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `${value >= 1000 ? (value / 1000) + 'k' : value}`} fontFamily="font-mono" />
              <Tooltip 
                cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                     const data = payload[0].payload;
                     return (
                       <div className="glass-panel p-4 shadow-2xl text-[12px] space-y-2 min-w-[150px]">
                           <p className="font-bold text-white tracking-wider uppercase opacity-80 mb-3">{label}</p>
                           <div className="flex justify-between gap-4 text-blue-400 font-medium">
                               <span>Gelir:</span>
                               <span className="font-mono">{currencySymbol}{data.Gelir.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                           </div>
                           <div className="flex justify-between gap-4 text-rose-400 font-medium">
                               <span>Gider:</span>
                               <span className="font-mono">{currencySymbol}{data.Gider.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                           </div>
                           <div className="flex justify-between gap-4 text-white font-bold pt-2 border-t border-white/10 mt-2">
                               <span>Net:</span>
                               <span className="font-mono">{currencySymbol}{data.Net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                           </div>
                       </div>
                     );
                  }
                  return null;
                }}
              />
              <Bar dataKey="Gelir" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={12} />
              <Bar dataKey="Gider" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Yaklaşanlar Widget */}
      {(subscriptions.length > 0 || invoices.length > 0) && (
        <div className="glass-panel p-5">
          <h3 className="text-[13px] font-bold text-white tracking-wide mb-4">Yaklaşanlar</h3>
          <div className="space-y-3">
            {invoices.filter(i => i.status === 'Bekliyor').slice(0, 3).map(inv => (
              <div key={inv.id} className="flex items-center justify-between p-3.5 rounded-[16px] bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-[12px] bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
                    <Target size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-white">Bekleyen Fatura</p>
                    <p className="text-[10px] text-slate-400 font-medium">#{inv.invoiceNumber} • Son: {format(parseISO(inv.dueDate), 'd MMM')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold text-emerald-400 font-mono">+{currencySymbol}{inv.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
            ))}
            {subscriptions.slice(0, 3).map(sub => (
              <div key={sub.id} className="flex items-center justify-between p-3.5 rounded-[16px] bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-[12px] bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                    <TrendingDown size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-white">{sub.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{sub.interval} Abonelik</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold text-rose-400 font-mono">-{currencySymbol}{sub.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Daily Trend Graph (AreaChart) */}
      <div className="glass-panel p-5">
        <h3 className="text-[13px] font-bold text-white tracking-wide mb-6">Son 14 Günlük Aktivite</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorDailyNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} minTickGap={20} dy={10} fontFamily="var(--font-sans)" />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `${value >= 1000 ? (value / 1000) + 'k' : value}`} fontFamily="font-mono" />
              <Tooltip 
                cursor={{ stroke: 'rgba(255, 255, 255, 0.1)', strokeWidth: 1, strokeDasharray: '3 3' }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="glass-panel p-4 shadow-2xl text-[12px] space-y-2 min-w-[150px]">
                          <p className="font-bold text-white tracking-wider uppercase opacity-80 mb-3">{label}</p>
                          <div className="flex justify-between gap-4 text-blue-400 font-medium">
                              <span>Gelir:</span>
                              <span className="font-mono">{currencySymbol}{data.Gelir.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between gap-4 text-rose-400 font-medium">
                              <span>Gider:</span>
                              <span className="font-mono">{currencySymbol}{data.Gider.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between gap-4 text-white font-bold pt-2 border-t border-white/10 mt-2">
                              <span>Net:</span>
                              <span className="font-mono">{currencySymbol}{data.Net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                          </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="Net" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorDailyNet)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Financial Growth Graph (AreaChart) */}
      <div className="glass-panel p-5">
        <h3 className="text-[13px] font-bold text-white tracking-wide mb-6">Finansal Büyüme (Net Kazanç)</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={10} fontFamily="var(--font-sans)" />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `${value >= 1000 ? (value / 1000) + 'k' : value}`} fontFamily="font-mono" />
              <Tooltip 
                cursor={{ stroke: 'rgba(255, 255, 255, 0.1)', strokeWidth: 1, strokeDasharray: '3 3' }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="glass-panel p-4 shadow-2xl text-[12px] space-y-2 min-w-[150px]">
                          <p className="font-bold text-white tracking-wider uppercase opacity-80 mb-3">{label}</p>
                          <div className="flex justify-between gap-4 text-blue-400 font-medium">
                              <span>Gelir:</span>
                              <span className="font-mono">{currencySymbol}{data.Gelir.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between gap-4 text-rose-400 font-medium">
                              <span>Gider:</span>
                              <span className="font-mono">{currencySymbol}{data.Gider.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between gap-4 text-white font-bold pt-2 border-t border-white/10 mt-2">
                              <span>Net:</span>
                              <span className="font-mono">{currencySymbol}{data.Net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                          </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="Net" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorNet)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Income vs Expense Graph */}
      <div className="glass-panel p-5">
        <h3 className="text-[13px] font-bold text-white tracking-wide mb-4">Gelir / Gider Karşılaştırması</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  { name: 'Gelir', value: totalIncome },
                  { name: 'Gider', value: totalExpense }
                ]}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={85}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                <Cell key="cell-0" fill="#3b82f6" />
                <Cell key="cell-1" fill="#f43f5e" />
              </Pie>
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="glass-panel p-3 shadow-2xl text-[12px] flex flex-col gap-1 min-w-[120px]">
                          <div className="flex items-center gap-2 mb-1">
                             <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: payload[0].payload.fill, color: payload[0].payload.fill }}></div>
                             <span className="font-bold text-white tracking-wider uppercase">{data.name}</span>
                          </div>
                          <div className="font-mono font-bold text-slate-300">{currencySymbol}{data.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4 flex-wrap">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
              <span className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
              Gelir
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
              <span className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]"></span>
              Gider
            </div>
          </div>
        </div>
      </div>

      {/* Tax Bar */}
      <div className="glass-panel p-5 flex items-center justify-between hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-amber-500/10 border border-amber-500/20 flex flex-col items-center justify-center">
            <Info size={20} className="text-amber-400" strokeWidth={1.5} />
          </div>
          <div>
            <div className="text-[13px] font-bold text-white mb-0.5">Tahmini Vergi ({taxRate}%)</div>
            <div className="text-[11px] text-slate-400 font-medium">Vergi yükümlülüğü</div>
          </div>
        </div>
        <div className="font-bold text-amber-400 font-mono text-lg">
           {currencySymbol}{taxEstimate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>

      {/* Expense Distribution */}
      <div className="glass-panel p-5">
        <h3 className="text-[13px] font-bold text-white tracking-wide mb-4">Kategorilere Göre Gider</h3>
        {expenseData.length > 0 ? (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="glass-panel p-3 shadow-2xl text-[12px] flex flex-col gap-1 min-w-[120px]">
                            <div className="flex items-center gap-2 mb-1">
                               <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: payload[0].payload.fill, color: payload[0].payload.fill }}></div>
                               <span className="font-bold text-white tracking-wider uppercase">{data.name}</span>
                            </div>
                            <div className="font-mono font-bold text-slate-300">{currencySymbol}{data.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4 flex-wrap">
              {expenseData.map((entry, index) => (
                 <div key={entry.name} className="flex items-center gap-2 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                   <span className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: COLORS[(index + 1) % COLORS.length], color: COLORS[(index + 1) % COLORS.length] }}></span>
                   {entry.name}
                 </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-500 text-sm font-medium py-8 border border-dashed border-white/10 rounded-[16px]">Gider verisi bulunmuyor.</div>
        )}
      </div>

      {/* Income Distribution */}
      <div className="glass-panel p-5">
        <h3 className="text-[13px] font-bold text-white tracking-wide mb-4">Platformlara Göre Gelir</h3>
        {platformData.length > 0 ? (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={platformData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="glass-panel p-3 shadow-2xl text-[12px] flex flex-col gap-1 min-w-[120px]">
                            <div className="flex items-center gap-2 mb-1">
                               <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: payload[0].payload.fill, color: payload[0].payload.fill }}></div>
                               <span className="font-bold text-white tracking-wider uppercase">{data.name}</span>
                            </div>
                            <div className="font-mono font-bold text-slate-300">{currencySymbol}{data.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4 flex-wrap">
              {platformData.map((entry, index) => (
                 <div key={entry.name} className="flex items-center gap-2 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                   <span className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: COLORS[index % COLORS.length], color: COLORS[index % COLORS.length] }}></span>
                   {entry.name}
                 </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-500 text-sm font-medium py-8 border border-dashed border-white/10 rounded-[16px]">Gelir verisi bulunmuyor.</div>
        )}
      </div>

      {/* Target Progress */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target size={18} className="text-blue-500" strokeWidth={2} />
            <span className="text-[13px] font-bold text-white tracking-wide">Aylık Hedef</span>
          </div>
          <span className="text-sm font-bold font-mono text-white">{currencySymbol}{targetIncome.toLocaleString()}</span>
        </div>
        <div className="w-full bg-black/40 rounded-full h-3.5 mb-3 overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${targetProgress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="bg-blue-500 h-full rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"
          />
        </div>
        <div className="flex justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
          <span>{currencySymbol}{netIncome.toLocaleString()} ulaşıldı</span>
          <span className="text-white">{Math.round(targetProgress)}%</span>
        </div>
      </div>

    </div>
  );
}

function Card({ title, amount, icon: Icon, iconColor, currencySymbol }: { title: string, amount: number, icon: any, iconColor: string, currencySymbol: string }) {
  return (
    <div className="glass-panel glass-panel-hover p-5 flex flex-col gap-3 min-w-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className={clsx("p-2.5 rounded-[14px] bg-white/5 border border-white/5 shrink-0", iconColor)}>
          <Icon size={18} strokeWidth={2} />
        </div>
        <span className="text-[11px] text-slate-400 font-semibold tracking-wider uppercase truncate">{title}</span>
      </div>
      <div className="text-2xl font-bold tracking-tight text-white truncate w-full">
        {currencySymbol}{amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </div>
    </div>
  );
}
