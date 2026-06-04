/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Home, PlusCircle, List, BrainCircuit, Menu, ArrowLeft, LogOut } from 'lucide-react';
import Dashboard from './screens/Dashboard';
import AddTransaction from './screens/AddTransaction';
import Ledger from './screens/Ledger';
import Advisor from './screens/Advisor';
import More from './screens/More';
import Profile from './screens/Profile';
import ToastContainer from './components/ToastContainer';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { useAuth } from './context/AuthContext';
import AuthScreen from './screens/Auth';
import { useStore } from './store/useStore';
import { useEffect } from 'react';
import { GlobalAnnouncement } from './components/GlobalAnnouncement';

export default function App() {
  const { user, logout, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const { updateUserProfile } = useStore();

  useEffect(() => {
    if (user) {
      updateUserProfile({ name: user.name, title: user.title || '' });
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex justify-center min-h-screen inset-0 absolute bg-black/50 items-center">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const tabs = [
    { id: 'dashboard', icon: Home, label: 'Ana Sayfa' },
    { id: 'ledger', icon: List, label: 'Geçmiş' },
    { id: 'add', icon: PlusCircle, label: 'Ekle' },
    { id: 'advisor', icon: BrainCircuit, label: 'Danışman' },
    { id: 'more', icon: Menu, label: 'Diğer' },
  ];

  return (
    <div className="flex justify-center min-h-screen inset-0 absolute bg-black/50">
      {/* Mobile App Container */}
      <div className="w-full max-w-md bg-bg h-full flex flex-col relative overflow-hidden shadow-2xl isolate">
        
        <GlobalAnnouncement />
        <ToastContainer />

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth hide-scrollbar relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="min-h-full pb-28"
            >
              {activeTab === 'dashboard' && <Dashboard onNavigate={setActiveTab} />}
              {activeTab === 'add' && <AddTransaction onAdded={() => setActiveTab('dashboard')} />}
              {activeTab === 'ledger' && <Ledger />}
              {activeTab === 'advisor' && <Advisor />}
              {activeTab === 'more' && <More />}
              {activeTab === 'profile' && (
                <div className="flex flex-col min-h-full">
                  <div className="h-14 flex items-center px-4 border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-20">
                    <button 
                      onClick={() => setActiveTab('dashboard')}
                      className="w-8 h-8 flex items-center justify-center -ml-2 text-text-muted hover:text-text active:text-text transition-colors"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <h2 className="font-medium text-text ml-2">Profilim</h2>
                    <div className="ml-auto">
                      <button onClick={logout} className="flex items-center gap-2 text-[11px] font-bold text-rose-500 hover:text-white hover:bg-rose-500/20 px-3 py-1.5 rounded-full transition-colors uppercase tracking-wider">
                        <LogOut size={14} strokeWidth={2} /> Çıkış
                      </button>
                    </div>
                  </div>
                  <Profile />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-bg via-bg/80 to-transparent pointer-events-none z-50 flex justify-center pb-6">
          <div className="w-[95%] max-w-[360px] bg-[#111827]/80 backdrop-blur-2xl border border-white/10 rounded-full h-[68px] flex items-center justify-around px-2 shadow-[0_8px_32px_rgba(0,0,0,0.5)] pointer-events-auto">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex flex-col items-center justify-center w-[60px] h-[60px] relative group"
                  aria-label={tab.label}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-glow"
                      className="absolute inset-0 m-auto w-12 h-12 bg-blue-600/20 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                    />
                  )}
                  
                  <div className={clsx(
                    "relative z-10 flex flex-col items-center gap-1 transition-all duration-300",
                    isActive ? "translate-y-[-2px]" : "group-hover:translate-y-[-1px]"
                  )}>
                    <Icon 
                      size={22} 
                      strokeWidth={isActive ? 2 : 1.5}
                      className={clsx(
                        "transition-all duration-300",
                        isActive ? "text-blue-500" : "text-slate-400 group-hover:text-slate-300"
                      )} 
                    />
                    <span className={clsx(
                      "text-[9px] font-semibold tracking-wide transition-all duration-300",
                      isActive ? "text-blue-400 opacity-100" : "text-slate-500 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0"
                    )}>
                      {tab.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

