import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
          } else {
            const data = await res.json().catch(() => ({}));
            localStorage.removeItem('auth_token');
            setUser(null);
            if (data.error === "Hesabınız askıya alındı.") {
              alert("Hesabınız sistem yöneticisi tarafından askıya alınmıştır.");
            }
          }
        } catch (e) {
          console.error("Oturum kontrolünde hata:", e);
        }
      }
      setIsLoading(false);
    };

    checkSession();

    // Oturum durumunu belirli aralıklarla kontrol et (ban/askıya alınma durumu için)
    const interval = setInterval(async () => {
       const token = localStorage.getItem('auth_token');
       if (token) {
         try {
           const res = await fetch('/api/auth/me', {
             headers: { 'Authorization': `Bearer ${token}` }
           });
           if (!res.ok) {
             const data = await res.json().catch(() => ({}));
             localStorage.removeItem('auth_token');
             setUser(null);
             if (data.error === "Hesabınız askıya alındı.") {
               alert("Hesabınız sistem yöneticisi tarafından askıya alınmıştır. Oturumunuz sonlandırılıyor.");
             }
           }
         } catch(e){}
       }
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    
    if (!res.ok) {
      throw new Error(data.error || "Giriş yaparken bir hata oluştu.");
    }

    localStorage.setItem('auth_token', data.token);
    setUser(data.user);
  };

  const loginWithGoogle = async () => {
      throw new Error("Sadece e-posta ve şifre ile giriş/kayıt desteklenmektedir.");
  }


  const register = async (name: string, email: string, password: string, title?: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, title })
    });
    const data = await res.json();
    
    if (!res.ok) {
      throw new Error(data.error || "Kayıt olurken bir hata oluştu.");
    }
  };

  const logout = async () => {
    localStorage.removeItem('auth_token');
    setUser(null);
  };

  const deleteAccount = async (password: string) => {
    const token = localStorage.getItem('auth_token');
    const res = await fetch('/api/auth/delete', {
      method: 'DELETE',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ password })
    });
    
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Hesap silinirken bir hata oluştu.");
    }

    await logout();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, loginWithGoogle, register, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
