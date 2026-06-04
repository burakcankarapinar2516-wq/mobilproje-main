export type TransactionType = 'income' | 'expense';

export type IncomePlatform = 'Upwork' | 'Doğrudan Müşteri' | 'Fiverr';
export type ExpenseCategory = 'Yazılım' | 'Donanım' | 'Pazarlama' | 'Diğer';
export type TransactionStatus = 'Tamamlandı' | 'Bekliyor';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export type Currency = 'USD' | 'EUR' | 'TRY';

export interface Client {
  id: string;
  name: string;
  email?: string;
  hourlyRate?: number;
  notes?: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  budget: number;
  status: 'Bekliyor' | 'Aktif' | 'Tamamlandı';
}

export interface Task {
  id: string;
  title: string;
  projectId?: string;
  category?: 'Yazılım' | 'Tasarım' | 'Pazarlama' | 'Müşteri İlişkileri' | 'İnsan Kaynakları' | 'Muhasebe' | 'Yönetim' | 'Genel';
  priority?: 'En Düşük' | 'Düşük' | 'Orta' | 'Yüksek' | 'Çok Yüksek' | 'Acil' | 'Kritik';
  dueDate?: string;
  completed: boolean;
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  description: string;
  projectId?: string;
  duration: number; // in seconds
  date: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  interval: 'Aylık' | 'Yıllık';
  category: ExpenseCategory;
  startDate: string; // ISO string
}

export interface Invoice {
  id: string;
  clientId: string;
  projectId?: string;
  amount: number;
  date: string;
  dueDate: string;
  status: 'Bekliyor' | 'Ödendi' | 'Gecikti';
  invoiceNumber: string;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

export interface Lead {
  id: string;
  name: string;
  company?: string;
  email?: string;
  status: 'Yeni' | 'Görüşüldü' | 'Teklif Verildi' | 'Kazanıldı' | 'Kaybedildi';
  notes?: string;
  estimatedValue?: number;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  date: string; // ISO string
  tags?: string[];
  notes?: string;
  clientId?: string; // Optional relationship
  projectId?: string; // Optional relationship
  
  // Specific to income
  platform?: IncomePlatform;
  
  // Specific to expense
  category?: ExpenseCategory;
  
  status: TransactionStatus;
  receiptPhoto?: string;
}

export interface UserProfile {
  name: string;
  title: string;
  bio: string;
  hourlyRate: number;
  skills: string[];
  avatarUrl: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
}

export interface AppState {
  userProfile: UserProfile | null;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  transactions: Transaction[];
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  timeEntries: TimeEntry[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  notes: Note[];
  goals: Goal[];
  leads: Lead[];
  currency: Currency;
  monthlyBudget: number | null;
  
  addTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
  updateTransaction: (id: string, tx: Partial<Omit<Transaction, 'id' | 'date'>>) => void;
  deleteTransaction: (id: string) => void;
  
  addClient: (client: Omit<Client, 'id'>) => void;
  deleteClient: (id: string) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  
  addProject: (project: Omit<Project, 'id'>) => void;
  deleteProject: (id: string) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  addTimeEntry: (entry: Omit<TimeEntry, 'id' | 'date'>) => void;
  deleteTimeEntry: (id: string) => void;
  
  addSubscription: (sub: Omit<Subscription, 'id'>) => void;
  deleteSubscription: (id: string) => void;

  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  updateInvoiceStatus: (id: string, status: Invoice['status']) => void;
  deleteInvoice: (id: string) => void;

  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, content: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, goal: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  addLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => void;
  updateLead: (id: string, lead: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  
  setCurrency: (currency: Currency) => void;
  setMonthlyBudget: (amount: number | null) => void;
  importData: (data: string) => void;
  resetData: () => void;

  // Calculator target state
  targetIncome: number;
  fixedExpenses: number;
  weeklyHours: number;
  taxRate: number;
  platformFee: number;
  
  setTargetSettings: (settings: Partial<Pick<AppState, 'targetIncome' | 'fixedExpenses' | 'weeklyHours' | 'taxRate' | 'platformFee'>>) => void;

  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}
