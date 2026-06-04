import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, FileText, CheckCircle2, Clock, AlertCircle, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { CoinFallAnimation } from '../components/CoinFallAnimation';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function Invoices() {
  const { invoices, clients, projects, currency, addInvoice, updateInvoiceStatus, deleteInvoice } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [showCoinAnim, setShowCoinAnim] = useState(false);
  
  // Form State
  const [clientId, setClientId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !amount || !dueDate || !invoiceNumber) return;
    
    addInvoice({
      clientId,
      projectId: projectId || undefined,
      amount: parseFloat(amount),
      date: new Date().toISOString(),
      dueDate: new Date(dueDate).toISOString(),
      status: 'Bekliyor',
      invoiceNumber
    });
    
    setClientId('');
    setProjectId('');
    setAmount('');
    setDueDate('');
    setInvoiceNumber('');
    setIsAdding(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ödendi': return 'text-success bg-success/10';
      case 'Bekliyor': return 'text-warning bg-warning/10';
      case 'Gecikti': return 'text-danger bg-danger/10';
      default: return 'text-text-muted bg-surface';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
       case 'Ödendi': return <CheckCircle2 size={12} />;
       case 'Bekliyor': return <Clock size={12} />;
       case 'Gecikti': return <AlertCircle size={12} />;
       default: return null;
    }
  }

  const generatePDF = (invoice: any) => {
    const doc = new jsPDF();
    const client = clients.find(c => c.id === invoice.clientId);
    const project = projects.find(p => p.id === invoice.projectId);

    // Header
    doc.setFontSize(20);
    doc.text('FATURA', 14, 22);
    
    // Details
    doc.setFontSize(10);
    doc.text(`Fatura No: ${invoice.invoiceNumber}`, 14, 30);
    doc.text(`Tarih: ${format(new Date(), 'dd.MM.yyyy')}`, 14, 35);
    doc.text(`Son Odeme: ${format(parseISO(invoice.dueDate), 'dd.MM.yyyy')}`, 14, 40);
    doc.text(`Durum: ${invoice.status}`, 14, 45);

    // Client Info
    doc.setFontSize(12);
    doc.text('Musteri Bilgileri:', 14, 60);
    doc.setFontSize(10);
    doc.text(`Isim: ${client?.name || 'Bilinmeyen'}`, 14, 65);
    if (client?.email) doc.text(`E-posta: ${client.email}`, 14, 70);

    // Table
    (doc as any).autoTable({
      startY: 80,
      head: [['Aciklama', 'Tutar']],
      body: [
        [
          project ? `Proje: ${project.name}` : 'Hizmet Bedeli',
          `${currency}${invoice.amount.toFixed(2)}`
        ]
      ],
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;
    doc.setFontSize(12);
    doc.text(`Toplam: ${currency}${invoice.amount.toFixed(2)}`, 14, finalY + 10);

    doc.save(`Fatura-${invoice.invoiceNumber}.pdf`);
  };

  const sendEmail = (invoice: any) => {
    const client = clients.find(c => c.id === invoice.clientId);
    const project = projects.find(p => p.id === invoice.projectId);
    const email = client?.email || '';
    const subject = `Fatura: ${invoice.invoiceNumber} - ${project ? project.name : 'Hizmet Bedeli'}`;
    const body = `Merhaba ${client?.name || ''},\n\nEkteki faturanızı (Fatura No: ${invoice.invoiceNumber}) iletiyorum.\n\nTutar: ${currency}${invoice.amount.toFixed(2)}\nSon Ödeme Tarihi: ${format(parseISO(invoice.dueDate), 'dd.MM.yyyy')}\n\nLütfen PDF makbuzunuzu sistem üzerinden indirerek kontrol ediniz.\n\nİyi çalışmalar.`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="p-4 pb-12">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Faturalarınızı ve alacak durumlarını takip edin.</p>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
            isAdding ? "bg-border text-text" : "bg-blue-500/10 text-blue-500 active:bg-blue-500/20"
          )}
        >
          <Plus size={18} className={clsx("transition-transform", isAdding && "rotate-45")} />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            className="mb-6 overflow-hidden"
          >
            <form onSubmit={handleAdd} className="bg-surface border border-border p-4 rounded-xl space-y-4">
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Müşteri Seçimi</label>
                   <select required value={clientId} onChange={e => setClientId(e.target.value)} className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500 cursor-pointer">
                     <option value="">Seçiniz...</option>
                     {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                   </select>
                 </div>
                 <div>
                   <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Proje (Opsiyonel)</label>
                   <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500 cursor-pointer">
                     <option value="">Seçiniz...</option>
                     {projects.filter(p => !clientId || p.clientId === clientId).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                   </select>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Fatura Numarası</label>
                   <input type="text" required placeholder="INV-001" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500" />
                 </div>
                 <div>
                   <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Tutar ({currency})</label>
                   <input type="number" step="0.01" required placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500" />
                 </div>
              </div>

               <div>
                 <label className="text-xs text-text-muted ml-1 uppercase tracking-wider block mb-1">Son Ödeme Tarihi</label>
                 <input type="date" required value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-blue-500" />
               </div>
              
              <button type="submit" className="w-full bg-blue-500 text-white text-sm font-medium py-2.5 rounded-lg active:scale-[0.98] transition-transform">
                Fatura Oluştur
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
         {invoices.length === 0 ? (
           <div className="text-center py-8 bg-surface/30 border border-dashed border-border rounded-xl">
             <FileText size={24} className="mx-auto text-border mb-2" />
             <p className="text-sm text-text-muted">Henüz fatura eklenmemiş.</p>
           </div>
         ) : (
           invoices.map(invoice => {
             const client = clients.find(c => c.id === invoice.clientId);
             const project = projects.find(p => p.id === invoice.projectId);
             return (
               <div key={invoice.id} className="bg-surface border border-border p-4 rounded-xl space-y-3">
                 <div className="flex justify-between items-start">
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-text-muted font-medium bg-bg px-1.5 py-0.5 rounded">{invoice.invoiceNumber}</span>
                        <div className={clsx("flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider", getStatusColor(invoice.status))}>
                          {getStatusIcon(invoice.status)}
                          {invoice.status}
                        </div>
                     </div>
                     <h4 className="font-medium text-text text-sm">{client?.name || 'Bilinmeyen Müşteri'}</h4>
                     {project && <p className="text-xs text-text-muted mt-0.5">{project.name}</p>}
                   </div>
                   <div className="text-right">
                     <div className="font-bold text-text mb-0.5 font-mono" style={{ fontVariantNumeric: "tabular-nums" }}>
                        {currency}{invoice.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                     </div>
                     <div className="text-[10px] text-text-muted flex items-center gap-1 justify-end">
                       <Clock size={10} />
                       Son: {format(parseISO(invoice.dueDate), 'd MMM yyyy', { locale: tr })}
                     </div>
                   </div>
                 </div>
                 
                 <div className="flex items-center justify-between pt-3 gap-2 border-t border-border/50">
                    <div className="flex gap-2">
                      <select 
                        value={invoice.status}
                        onChange={(e) => {
                          const newStatus = e.target.value as any;
                          updateInvoiceStatus(invoice.id, newStatus);
                          if (newStatus === 'Ödendi') {
                            setShowCoinAnim(true);
                          }
                        }}
                        className="text-xs bg-bg border border-border text-text-muted rounded-md px-2 py-1 focus:outline-none"
                      >
                         <option value="Bekliyor">Bekliyor</option>
                         <option value="Ödendi">Ödendi</option>
                         <option value="Gecikti">Gecikti</option>
                      </select>
                      <button onClick={() => generatePDF(invoice)} className="text-xs flex items-center gap-1 bg-bg border border-border text-text-muted rounded-md px-2 py-1 hover:text-text">
                        PDF
                      </button>
                      <button onClick={() => sendEmail(invoice)} className="text-xs flex items-center gap-1 bg-blue-500/10 border border-blue-500/20 text-blue-500 rounded-md px-2 py-1 hover:bg-blue-500 hover:text-white transition-colors">
                        <Mail size={12} /> E-posta
                      </button>
                    </div>
                    <button onClick={() => deleteInvoice(invoice.id)} className="text-text-muted hover:text-danger p-1">
                      <Trash2 size={16} />
                    </button>
                 </div>
               </div>
             )
           })
         )}
      </div>
      {showCoinAnim && <CoinFallAnimation onComplete={() => setShowCoinAnim(false)} />}
    </div>
  );
}
