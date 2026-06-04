import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Users, Activity, Mail, Send, Ban, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface UserData {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  banned?: boolean;
}

interface AdminStats {
  totalUsers: number;
  users: UserData[];
}

export function AdminPanel() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [announcementMsg, setAnnouncementMsg] = useState('');
  const [sendingMssg, setSendingMssg] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!res.ok) {
        throw new Error('Admin verisi alınamadı veya yetkisizsiniz.');
      }
      
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleToggleBan = async (userId: string, isBanned: boolean) => {
    setDeletingUserId(userId);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`/api/admin/users/${userId}/toggle-ban`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        await fetchStats();
      } else {
        const errData = await res.json();
        alert(errData.error || 'İşlem gerçekleştirilemedi.');
      }
    } catch (error) {
      console.error(error);
      alert('İşlem sırasında bir hata oluştu.');
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleSendAnnouncement = async () => {
    if (!announcementMsg.trim()) return;
    setSendingMssg(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/admin/announcement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: announcementMsg })
      });
      if (res.ok) {
        setSendSuccess(true);
        setAnnouncementMsg('');
        setTimeout(() => setSendSuccess(false), 3000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSendingMssg(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center pt-20">
        <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center pt-20 text-center">
        <Shield size={48} className="text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Erişim Reddedildi</h2>
        <p className="text-slate-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-4 pt-4 bg-transparent pb-32 flex-1">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-6"
      >
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Shield size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Geliştirici Paneli</h1>
          <p className="text-sm text-indigo-200">Sistem yönetimi ve istatistikler</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.1 }}
           className="bg-black/40 border border-white/10 p-5 rounded-[24px] backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Users size={16} />
            <span className="text-[11px] font-bold uppercase tracking-wider">Toplam Kullanıcı</span>
          </div>
          <div className="text-3xl font-bold text-white">{stats?.totalUsers || 0}</div>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.15 }}
           className="bg-black/40 border border-white/10 p-5 rounded-[24px] backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Activity size={16} />
            <span className="text-[11px] font-bold uppercase tracking-wider">Sistem Durumu</span>
          </div>
          <div className="text-xl font-bold text-emerald-400 flex items-center gap-2 mt-1.5 z-[1]">
             <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
             Online
          </div>
        </motion.div>
      </div>

      <motion.div
         initial={{ opacity: 0, y: 10 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: 0.18 }}
         className="bg-black/40 border border-white/10 p-5 rounded-[24px] mb-6 backdrop-blur-xl"
      >
        <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wider pl-1 flex items-center gap-2">
          <Send size={16} className="text-indigo-400" />
          Sistem Duyurusu
        </h3>
        <p className="text-[11px] text-slate-400 mb-4 pl-1">Tüm kullanıcılara ekranın üstünde görünecek bir duyuru gönderin.</p>
        <div className="relative">
          <textarea
            value={announcementMsg}
            onChange={(e) => setAnnouncementMsg(e.target.value)}
            className="w-full bg-black/40 border border-indigo-500/30 text-white text-sm rounded-[16px] focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent block p-4 transition-all outline-none placeholder:text-slate-500 resize-none h-24"
            placeholder="Duyuru mesajınız..."
          />
        </div>
        <button
          onClick={handleSendAnnouncement}
          disabled={!announcementMsg.trim() || sendingMssg}
          className="w-full mt-4 flex items-center justify-center gap-2 text-[12px] font-bold bg-indigo-600 text-white px-4 py-3.5 rounded-[16px] hover:bg-indigo-500 transition-colors uppercase tracking-widest disabled:opacity-50"
        >
          {sendingMssg ? (
             <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
             <>Gönder</>
          )}
        </button>
        {sendSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-emerald-400 text-xs font-semibold text-center"
          >
            Duyuru başarıyla yayınlandı!
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider pl-1">Kayıtlı Kullanıcılar</h3>
        <div className="space-y-3">
          {stats?.users.map((u, i) => (
             <motion.div
               key={u.id}
               initial={{ opacity: 0, x: -10 }}
               animate={{ opacity: 1, x: 0 }}
               transition={{ delay: 0.2 + (i * 0.05) }}
               className="bg-black/40 border border-white/10 rounded-2xl p-4 flex items-center justify-between"
             >
               <div>
                 <h4 className="text-sm font-bold text-white flex items-center gap-2">
                   {u.name}
                   {u.email === 'burakcankarapinar2516@gmail.com' && (
                     <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[9px] uppercase tracking-wider">Kurucu</span>
                   )}
                 </h4>
                 <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                   <Mail size={12} />
                   {u.email}
                 </div>
               </div>
               <div className="flex items-center gap-2">
                 <div className="text-[10px] text-slate-500 bg-white/5 px-2.5 py-1 rounded-lg">
                   {new Date(u.createdAt).toLocaleDateString('tr-TR')}
                 </div>
                 {u.email !== 'burakcankarapinar2516@gmail.com' && (
                   <button
                     onClick={() => handleToggleBan(u.id, !!u.banned)}
                     disabled={deletingUserId === u.id}
                     className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${u.banned ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'}`}
                     title={u.banned ? "Banı Kaldır" : "Kullanıcıyı Banla"}
                   >
                     {deletingUserId === u.id ? (
                        <div className={`w-4 h-4 border-2 rounded-full animate-spin ${u.banned ? 'border-emerald-500/30 border-t-emerald-500' : 'border-red-500/30 border-t-red-500'}`} />
                     ) : u.banned ? (
                        <CheckCircle size={16} />
                     ) : (
                        <Ban size={16} />
                     )}
                   </button>
                 )}
               </div>
             </motion.div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}
