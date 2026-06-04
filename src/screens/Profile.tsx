import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { useAuth } from '../context/AuthContext';
import { Camera, Save, User as UserIcon, Code, Edit2, Github, Linkedin, Globe, TrendingUp, Users, CheckCircle, AlertTriangle, Key } from 'lucide-react';
import { motion } from 'motion/react';
import clsx from 'clsx';

export default function Profile() {
  const { userProfile, updateUserProfile, currency, transactions, clients } = useStore();
  const { deleteAccount } = useAuth();
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₺';
  
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmPassword, setDeleteConfirmPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const stats = useMemo(() => {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const completedProjects = transactions.filter(t => t.type === 'income' && t.status === 'Tamamlandı').length;
    const clientCount = clients.length;
    return { totalIncome, completedProjects, clientCount };
  }, [transactions, clients]);
  
  const [formData, setFormData] = useState({
    name: userProfile?.name || '',
    title: userProfile?.title || '',
    bio: userProfile?.bio || '',
    hourlyRate: userProfile?.hourlyRate?.toString() || '0',
    skills: userProfile?.skills?.join(', ') || '',
    avatarUrl: userProfile?.avatarUrl || '',
    githubUrl: userProfile?.githubUrl || '',
    linkedinUrl: userProfile?.linkedinUrl || '',
    portfolioUrl: userProfile?.portfolioUrl || ''
  });

  const handleSave = () => {
    updateUserProfile({
      name: formData.name,
      title: formData.title,
      bio: formData.bio,
      hourlyRate: parseFloat(formData.hourlyRate) || 0,
      skills: formData.skills.split(',').map(s => s.trim()).filter(s => s.length > 0),
      avatarUrl: formData.avatarUrl,
      githubUrl: formData.githubUrl,
      linkedinUrl: formData.linkedinUrl,
      portfolioUrl: formData.portfolioUrl
    });
  };

  const handleDeleteAccount = async () => {
    setDeleteError('');
    if (!deletePassword || !deleteConfirmPassword) {
      setDeleteError('Lütfen şifrenizi girin.');
      return;
    }
    if (deletePassword !== deleteConfirmPassword) {
      setDeleteError('Şifreler eşleşmiyor.');
      return;
    }
    try {
      setIsDeleting(true);
      await deleteAccount(deletePassword);
    } catch (error: any) {
      setDeleteError(error.message || 'Hesap silinirken bir hata oluştu.');
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-4 pt-4 bg-transparent pb-32 flex-1">
      {/* Profile Header */}
      <div className="relative mb-10">
        <div className="h-32 bg-gradient-to-r from-blue-600/20 via-indigo-500/20 to-purple-600/20 rounded-[28px] relative overflow-hidden flex items-end justify-end p-2 border border-white/10 shadow-lg">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand/10 rounded-full blur-3xl" />
        </div>
        <div className="absolute -bottom-10 left-6">
          <div className="w-24 h-24 rounded-[20px] bg-black border-4 border-[#04070e] flex items-center justify-center overflow-hidden relative shadow-[0_0_20px_rgba(0,0,0,0.5)]">
            {formData.avatarUrl ? (
              <img src={formData.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">{formData.name ? formData.name.charAt(0).toUpperCase() : 'U'}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center cursor-pointer transition-opacity opacity-0 hover:opacity-100">
              <Camera size={24} className="text-white drop-shadow-md" />
            </div>
          </div>
        </div>
        <div className="flex justify-end pt-4 pr-2">
          <button 
            onClick={handleSave}
            className="glow-button flex items-center gap-2 text-[11px] font-bold bg-brand text-white border border-brand/50 px-4 py-2.5 rounded-full active:scale-95 transition-all uppercase tracking-wider shadow-[0_0_15px_rgba(59,130,246,0.3)]"
          >
            <Save size={14} strokeWidth={2} />
            Kaydet
          </button>
        </div>
      </div>

      <div className="mt-10">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="space-y-5 glass-panel p-5">
              <h3 className="text-[13px] font-bold text-white tracking-wide mb-2">Kişisel Bilgiler</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-2 ml-1">Ad Soyad</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                    placeholder="Adınız Soyadınız"
                  />
                </div>
                
                <div>
                  <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-2 ml-1">Ünvan / Pozisyon</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                    placeholder="Freelance Özgün Tasarımcı"
                  />
                </div>
                
                <div>
                  <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-2 ml-1">Avatar URL (Opsiyonel)</label>
                  <input
                    type="url"
                    value={formData.avatarUrl}
                    onChange={e => setFormData({ ...formData, avatarUrl: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-2 ml-1">Hakkımda</label>
                  <textarea
                    value={formData.bio}
                    onChange={e => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500 resize-none"
                    placeholder="Kısaca kendinizden bahsedin..."
                    rows={4}
                  />
                </div>
              </div>
            </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="glass-panel p-4 flex flex-col justify-center border-t-2 border-t-brand relative overflow-hidden group">
              <div className="absolute -bottom-2 -right-2 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <TrendingUp size={36} />
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 z-10 w-full">Toplam Ciro</p>
              <div className="flex items-baseline gap-1 z-10 w-full">
                <span className="text-xl font-extrabold text-white font-mono tracking-tighter truncate max-w-full">{currencySymbol}{stats.totalIncome.toLocaleString()}</span>
              </div>
            </div>

            <div className="glass-panel p-4 flex flex-col justify-center border-t-2 border-t-emerald-500 relative overflow-hidden group">
              <div className="absolute -bottom-2 -right-2 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <CheckCircle size={36} />
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 z-10 w-full">Tamamlanan İş</p>
              <div className="flex items-baseline gap-1 z-10 w-full">
                <span className="text-xl font-extrabold text-white font-mono tracking-tighter shrink-0">{stats.completedProjects}</span>
                <span className="text-[9px] font-bold text-slate-500 uppercase">Adet</span>
              </div>
            </div>

            <div className="glass-panel p-4 flex flex-col justify-center border-t-2 border-t-purple-500 relative overflow-hidden group">
               <div className="absolute -bottom-2 -right-2 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <Users size={36} />
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 z-10 w-full">Müşteriler</p>
              <div className="flex items-baseline gap-1 z-10 w-full">
                <span className="text-xl font-extrabold text-white font-mono tracking-tighter shrink-0">{stats.clientCount}</span>
                <span className="text-[9px] font-bold text-slate-500 uppercase">Kişi</span>
              </div>
            </div>

            <div className="glass-panel p-4 flex flex-col justify-center border-t-2 border-t-sky-500 relative overflow-hidden group">
              <div className="absolute -bottom-2 -right-2 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <Code size={36} />
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 z-10 w-full">Saatlik Ücret</p>
              <div className="flex items-baseline gap-1 z-10 w-full">
                <span className="text-xl font-extrabold text-white font-mono tracking-tighter truncate max-w-full">{currencySymbol}{userProfile?.hourlyRate || '0'}</span>
              </div>
            </div>
          </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="glass-panel p-5">
                <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-2 ml-1">Saatlik Ücret ({currencySymbol})</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{currencySymbol}</span>
                  <input
                    type="number"
                    value={formData.hourlyRate}
                    onChange={e => setFormData({ ...formData, hourlyRate: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] pl-10 pr-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500 font-mono"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="glass-panel p-5">
                <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-2 ml-1">Yetenekler</label>
                <input
                  type="text"
                  value={formData.skills}
                  onChange={e => setFormData({ ...formData, skills: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                  placeholder="React, Tasarım, Pazarlama..."
                />
                <p className="text-[10px] text-slate-500 font-medium ml-1 mt-2">Yetenekleri virgül ile ayırın.</p>
              </div>
            </div>

            <div className="glass-panel p-5 space-y-4">
              <h4 className="text-[13px] font-bold text-white tracking-wide mb-2">Sosyal & Portfolyo Linkleri</h4>
              
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Github size={18} strokeWidth={2} />
                  </div>
                  <input
                    type="url"
                    value={formData.githubUrl}
                    onChange={e => setFormData({ ...formData, githubUrl: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                    placeholder="https://github.com/username"
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Linkedin size={18} strokeWidth={2} />
                  </div>
                  <input
                    type="url"
                    value={formData.linkedinUrl}
                    onChange={e => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Globe size={18} strokeWidth={2} />
                  </div>
                  <input
                    type="url"
                    value={formData.portfolioUrl}
                    onChange={e => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[16px] pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-brand/50 transition-colors font-medium placeholder:text-slate-500"
                    placeholder="https://myportfolio.com"
                  />
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="border border-red-500/20 rounded-3xl p-5 space-y-4 relative overflow-hidden bg-red-500/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-3xl -z-10" />
              
              <div className="flex items-start gap-4">
                <div className="p-3 bg-red-500/10 rounded-2xl text-red-500">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-red-400 tracking-wide mb-1">Tehlikeli Bölge</h4>
                  <p className="text-[11px] text-slate-400">
                    Hesabınızı sildiğinizde, tüm verileriniz (projeler, müşteriler, işlemler vb.) kalıcı olarak silinir. Bu işlem geri alınamaz.
                  </p>
                </div>
              </div>

              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full mt-4 flex items-center justify-center gap-2 text-[11px] font-bold bg-transparent text-red-400 border border-red-500/50 hover:bg-red-500/10 px-4 py-3.5 rounded-[16px] active:scale-95 transition-all uppercase tracking-wider"
                >
                  <AlertTriangle size={14} />
                  Hesabımı Sil
                </button>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 pt-4 border-t border-red-500/20 space-y-4"
                >
                  <p className="text-[11px] font-medium text-red-300">
                    Hesabınızı kalıcı olarak silmek istediğinize eminseniz, lütfen şifrenizi girin.
                  </p>
                  
                  {deleteError && (
                    <div className="bg-red-500/10 text-red-500 text-[11px] font-medium p-3 rounded-xl border border-red-500/20">
                      {deleteError}
                    </div>
                  )}

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Key size={16} className="text-slate-400" />
                    </div>
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      className="w-full bg-black/40 border border-red-500/30 text-white text-sm rounded-[16px] focus:ring-2 focus:ring-red-500/50 focus:border-transparent block pl-12 p-3.5 transition-all outline-none placeholder:text-slate-500"
                      placeholder="Şifreniz"
                    />
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Key size={16} className="text-slate-400" />
                    </div>
                    <input
                      type="password"
                      value={deleteConfirmPassword}
                      onChange={(e) => setDeleteConfirmPassword(e.target.value)}
                      className="w-full bg-black/40 border border-red-500/30 text-white text-sm rounded-[16px] focus:ring-2 focus:ring-red-500/50 focus:border-transparent block pl-12 p-3.5 transition-all outline-none placeholder:text-slate-500"
                      placeholder="Şifrenizi Tekrar Girin"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeletePassword('');
                        setDeleteConfirmPassword('');
                        setDeleteError('');
                      }}
                      disabled={isDeleting}
                      className="flex-1 text-[11px] font-bold bg-transparent text-slate-300 border border-white/10 hover:bg-white/5 px-4 py-3.5 rounded-[16px] active:scale-95 transition-all uppercase tracking-wider disabled:opacity-50"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleDeleteAccount}
                      disabled={isDeleting || !deletePassword || !deleteConfirmPassword}
                      className="flex-1 flex items-center justify-center gap-2 text-[11px] font-bold bg-red-500 text-white px-4 py-3.5 rounded-[16px] active:scale-95 transition-all uppercase tracking-wider disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      ) : (
                        'Kalıcı Olarak Sil'
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
      </div>
    </div>
  );
}
