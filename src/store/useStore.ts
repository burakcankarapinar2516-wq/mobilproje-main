import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import CryptoJS from 'crypto-js';
import { AppState, Transaction } from '../types';

const SECRET_KEY = 'gigpath-secure-key-123';

const encryptedStorage = {
  getItem: (name: string) => {
    const str = localStorage.getItem(name);
    if (!str) return null;
    try {
      const bytes = CryptoJS.AES.decrypt(str, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (e) {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(value), SECRET_KEY).toString();
    localStorage.setItem(name, encrypted);
  },
  removeItem: (name: string) => localStorage.removeItem(name),
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      userProfile: {
        name: 'Alex Developer',
        title: 'Freelance Software Engineer',
        bio: 'I build clean and scalable web applications.',
        hourlyRate: 80,
        skills: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
        avatarUrl: '',
        githubUrl: '',
        linkedinUrl: '',
        portfolioUrl: ''
      },

      updateUserProfile: (profile) => {
        set((state) => ({
          userProfile: state.userProfile ? { ...state.userProfile, ...profile } : {
            name: '', title: '', bio: '', hourlyRate: 0, skills: [], avatarUrl: '', ...profile
          }
        }));
        get().addToast('Profil güncellendi.', 'success');
      },

      transactions: [
        {
          id: '1',
          type: 'income',
          title: 'Web Sitesi Tasarımı',
          amount: 1500,
          date: new Date(Date.now() - 2 * 86400000).toISOString(),
          platform: 'Upwork',
          status: 'Tamamlandı',
          clientId: 'client-1'
        },
        {
          id: '2',
          type: 'income',
          title: 'Logo Tasarımı',
          amount: 350,
          date: new Date(Date.now() - 5 * 86400000).toISOString(),
          platform: 'Fiverr',
          status: 'Bekliyor',
        },
        {
          id: '3',
          type: 'expense',
          title: 'Figma Lisansı',
          amount: 15,
          date: new Date().toISOString(),
          category: 'Yazılım',
          status: 'Tamamlandı',
        },
        {
          id: '4',
          type: 'income',
          title: 'Danışmanlık (Saat)',
          amount: 800,
          date: new Date(Date.now() - 10 * 86400000).toISOString(),
          platform: 'Doğrudan Müşteri',
          status: 'Tamamlandı',
        },
      ],
      
      clients: [
        { id: 'client-1', name: 'Acme Corp', hourlyRate: 45 },
        { id: 'client-2', name: 'StartUp LLC', hourlyRate: 60 }
      ],
      
      projects: [
        { id: 'proj-1', clientId: 'client-1', name: 'Web Uygulaması MVP', budget: 15000, status: 'Aktif' },
        { id: 'proj-2', clientId: 'client-2', name: 'Mobil Uygulama Tasarımı', budget: 25000, status: 'Aktif' },
        { id: 'proj-3', clientId: 'client-1', name: 'E-Ticaret Entegrasyonu', budget: 8500, status: 'Bekliyor' },
        { id: 'proj-4', clientId: 'client-2', name: 'Kurumsal Kimlik Yenileme', budget: 12000, status: 'Tamamlandı' },
        { id: 'proj-5', clientId: 'client-1', name: 'SEO Optimizasyonu & İçerik', budget: 5000, status: 'Aktif' }
      ],
      tasks: [],
      timeEntries: [],
      invoices: [],
      notes: [],
      goals: [],
      leads: [],
      
      monthlyBudget: null,
      
      subscriptions: [
        { id: 'sub-1', name: 'Figma Pro', amount: 15, interval: 'Aylık', category: 'Yazılım', startDate: new Date(Date.now() - 30 * 86400000).toISOString() },
        { id: 'sub-2', name: 'Web Hosting', amount: 120, interval: 'Yıllık', category: 'Donanım', startDate: new Date(Date.now() - 180 * 86400000).toISOString() }
      ],

      currency: 'USD',
      
      setCurrency: (newCurrency) => {
        const oldCurrency = get().currency;
        if (oldCurrency === newCurrency) return;

        const rates: Record<string, number> = {
          USD: 1,
          EUR: 0.92,
          TRY: 32.5
        };

        const rate = rates[newCurrency] / rates[oldCurrency];
        const convert = (val: number) => Math.round(val * rate * 100) / 100;

        set((state) => ({
          currency: newCurrency,
          transactions: state.transactions.map(t => ({ ...t, amount: convert(t.amount) })),
          monthlyBudget: state.monthlyBudget !== null ? convert(state.monthlyBudget) : null,
          targetIncome: convert(state.targetIncome),
          fixedExpenses: convert(state.fixedExpenses),
          clients: state.clients.map(c => ({ ...c, hourlyRate: convert(c.hourlyRate) })),
          projects: state.projects.map(p => ({ ...p, budget: convert(p.budget) })),
          subscriptions: state.subscriptions.map(s => ({ ...s, amount: convert(s.amount) })),
          invoices: state.invoices.map(i => ({ ...i, amount: convert(i.amount) })),
          goals: state.goals.map(g => ({ ...g, targetAmount: convert(g.targetAmount), currentAmount: convert(g.currentAmount) })),
          leads: state.leads.map(l => ({ ...l, estimatedValue: l.estimatedValue ? convert(l.estimatedValue) : undefined }))
        }));
        get().addToast(`Değerler ${newCurrency} para birimine dönüştürüldü.`, 'success');
      },
      setMonthlyBudget: (amount) => set({ monthlyBudget: amount }),
      
      importData: (jsonStr) => {
        try {
          const data = JSON.parse(jsonStr);
          if (data && typeof data === 'object') {
            set((state) => ({ ...state, ...data }));
            get().addToast('Veriler başarıyla içe aktarıldı.', 'success');
          }
        } catch(e) {
          get().addToast('Geçersiz veri dosyası.', 'error');
        }
      },

      resetData: () => {
        set(() => ({
          transactions: [],
          clients: [],
          projects: [],
          tasks: [],
          timeEntries: [],
          subscriptions: [],
          invoices: [],
          notes: [],
          goals: [],
          leads: [],
          monthlyBudget: null,
          targetIncome: 5000,
          fixedExpenses: 1500,
          weeklyHours: 30,
          taxRate: 17,
          platformFee: 10,
        }));
        get().addToast('Tüm veriler sıfırlandı.', 'info');
      },

      addClient: (client) => {
        set((state) => ({ clients: [...state.clients, { ...client, id: Math.random().toString(36).substr(2, 9) }] }));
        get().addToast('Müşteri başarıyla eklendi.', 'success');
      },
      
      deleteClient: (id) => {
        set((state) => ({ 
          clients: state.clients.filter(c => c.id !== id),
          projects: state.projects.filter(p => p.clientId !== id)
        }));
        get().addToast('Müşteri silindi.', 'info');
      },

      updateClient: (id, updatedClient) => {
        set((state) => ({
          clients: state.clients.map((c) => (c.id === id ? { ...c, ...updatedClient } : c)),
        }));
        get().addToast('Müşteri güncellendi.', 'success');
      },

      addProject: (project) => {
        set((state) => ({ projects: [...state.projects, { ...project, id: Math.random().toString(36).substr(2, 9) }] }));
        get().addToast('Proje başarıyla eklendi.', 'success');
      },
      
      deleteProject: (id) => {
        set((state) => ({ projects: state.projects.filter(p => p.id !== id) }));
        get().addToast('Proje silindi.', 'info');
      },

      updateProject: (id, updates) => {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        }));
        get().addToast('Proje güncellendi.', 'success');
      },

      addTask: (task) => {
        set((state) => ({ tasks: [{ ...task, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() }, ...state.tasks] }));
        get().addToast('Görev eklendi.', 'success');
      },
      
      toggleTask: (id) => {
        set((state) => ({ tasks: state.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t) }));
      },
      
      deleteTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter(t => t.id !== id) }));
        get().addToast('Görev silindi.', 'info');
      },

      addTimeEntry: (entry) => {
        set((state) => ({ timeEntries: [{ ...entry, id: Math.random().toString(36).substr(2, 9), date: new Date().toISOString() }, ...state.timeEntries] }));
        get().addToast('Zaman kaydı eklendi.', 'success');
      },

      deleteTimeEntry: (id) => {
        set((state) => ({ timeEntries: state.timeEntries.filter(t => t.id !== id) }));
        get().addToast('Zaman kaydı silindi.', 'info');
      },

      addSubscription: (sub) => {
        set((state) => ({ subscriptions: [...state.subscriptions, { ...sub, id: Math.random().toString(36).substr(2, 9) }] }));
        get().addToast('Abonelik başarıyla eklendi.', 'success');
      },
      
      deleteSubscription: (id) => {
        set((state) => ({ subscriptions: state.subscriptions.filter(s => s.id !== id) }));
        get().addToast('Abonelik iptal edildi.', 'info');
      },

      addInvoice: (invoice) => {
        set((state) => ({ invoices: [{ ...invoice, id: Math.random().toString(36).substr(2, 9) }, ...state.invoices] }));
        get().addToast('Fatura eklendi.', 'success');
      },
      
      updateInvoiceStatus: (id, status) => {
        set((state) => ({ invoices: state.invoices.map(i => i.id === id ? { ...i, status } : i) }));
        get().addToast('Fatura durumu güncellendi.', 'success');
      },
      
      deleteInvoice: (id) => {
        set((state) => ({ invoices: state.invoices.filter(i => i.id !== id) }));
        get().addToast('Fatura silindi.', 'info');
      },

      addNote: (note) => {
        const now = new Date().toISOString();
        set((state) => ({ notes: [{ ...note, id: Math.random().toString(36).substr(2, 9), createdAt: now, updatedAt: now }, ...state.notes] }));
        get().addToast('Not eklendi.', 'success');
      },

      updateNote: (id, content) => {
        set((state) => ({ notes: state.notes.map(n => n.id === id ? { ...n, ...content, updatedAt: new Date().toISOString() } : n) }));
      },

      deleteNote: (id) => {
        set((state) => ({ notes: state.notes.filter(n => n.id !== id) }));
        get().addToast('Not silindi.', 'info');
      },

      addGoal: (goal) => {
        set((state) => ({ goals: [{ ...goal, id: Math.random().toString(36).substr(2, 9) }, ...state.goals] }));
        get().addToast('Hedef eklendi.', 'success');
      },

      updateGoal: (id, goal) => {
        set((state) => ({ goals: state.goals.map(g => g.id === id ? { ...g, ...goal } : g) }));
      },

      deleteGoal: (id) => {
        set((state) => ({ goals: state.goals.filter(g => g.id !== id) }));
        get().addToast('Hedef silindi.', 'info');
      },

      addLead: (lead) => {
        set((state) => ({ leads: [{ ...lead, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() }, ...state.leads] }));
        get().addToast('Aday müşteri eklendi.', 'success');
      },

      updateLead: (id, lead) => {
        set((state) => ({ leads: state.leads.map(l => l.id === id ? { ...l, ...lead } : l) }));
      },

      deleteLead: (id) => {
        set((state) => ({ leads: state.leads.filter(l => l.id !== id) }));
        get().addToast('Aday müşteri silindi.', 'info');
      },
      
      addTransaction: (tx) => {
        set((state) => ({
          transactions: [
            {
              ...tx,
              id: Math.random().toString(36).substr(2, 9),
              date: new Date().toISOString(),
            },
            ...state.transactions,
          ],
        }));
        get().addToast('Kayıt başarıyla eklendi.', 'success');
      },

      updateTransaction: (id, tx) => {
        set((state) => ({
          transactions: state.transactions.map((t) => (t.id === id ? { ...t, ...tx } : t)),
        }));
        get().addToast('Kayıt güncellendi.', 'success');
      },
      
      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter(t => t.id !== id),
        }));
        get().addToast('Kayıt silindi.', 'info');
      },
      
      targetIncome: 5000,
      fixedExpenses: 1500,
      weeklyHours: 30,
      taxRate: 17, // '%17 Tahmini Vergi Yükü'
      platformFee: 10,
      
      setTargetSettings: (settings) => set((state) => ({
        ...state,
        ...settings,
      })),

      toasts: [],
      addToast: (message, type = 'success') => {
        const id = Math.random().toString(36).substr(2, 9);
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }]
        }));
        setTimeout(() => get().removeToast(id), 2500);
      },
      removeToast: (id) => set((state) => ({
        toasts: state.toasts.filter(t => t.id !== id)
      })),
    }),
    {
      name: 'gigpath-storage',
      storage: createJSONStorage(() => encryptedStorage),
      partialize: (state) => Object.fromEntries(
        Object.entries(state).filter(([key]) => !['toasts'].includes(key))
      ) as AppState,
    }
  )
);
