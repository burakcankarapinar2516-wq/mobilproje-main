import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Announcement {
  id: string;
  message: string;
  createdAt: string;
}

export function GlobalAnnouncement() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [visible, setVisible] = useState(false);
  const { user } = useAuth(); // don't care if logged in just to show? actually only inside app

  useEffect(() => {
    if(!user) return; // Only fetch if we have an active user context

    const fetchAnnouncement = async () => {
      try {
        const res = await fetch('/api/announcement');
        if (res.ok) {
          const data = await res.json();
          if (data.announcement) {
            // Check if dismissed
            const dismissed = localStorage.getItem(`dismissed_announcement_${data.announcement.id}`);
            if (!dismissed) {
              setAnnouncement(data.announcement);
              setVisible(true);
            } else {
              setVisible(false);
            }
          }
        }
      } catch (error) {
        console.error(error);
      }
    };
    
    fetchAnnouncement();
    // Yeni duyuruları 15 saniyede bir kontrol et
    const intervalId = setInterval(fetchAnnouncement, 15000);
    
    return () => clearInterval(intervalId);
  }, [user]);

  const handleDismiss = () => {
    setVisible(false);
    if (announcement) {
      localStorage.setItem(`dismissed_announcement_${announcement.id}`, 'true');
    }
  };

  if (!visible || !announcement) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
           initial={{ opacity: 0, y: -50 }}
           animate={{ opacity: 1, y: 0 }}
           exit={{ opacity: 0, y: -50 }}
           className="w-full bg-indigo-600 border-b border-indigo-400 z-[60] relative"
        >
          <div className="px-4 py-3 flex items-center justify-between gap-3 text-white">
             <div className="flex items-center gap-2 flex-1 relative">
                <Bell size={16} className="shrink-0 text-indigo-200" />
                <p className="text-[12px] font-medium leading-tight">
                  {announcement.message}
                </p>
             </div>
             <button
               onClick={handleDismiss}
               className="p-1.5 hover:bg-white/10 rounded-lg shrink-0 transition-colors"
             >
               <X size={16} />
             </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
