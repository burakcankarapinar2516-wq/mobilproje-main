import { useState } from 'react';
import SignIn from '../components/SignIn';
import SignUp from '../components/SignUp';
import { motion, AnimatePresence } from 'motion/react';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleRegistrationSuccess = () => {
    setIsLogin(true);
    setSuccessMsg('Kayıt başarıyla tamamlandı! Lütfen hesap bilgilerinizle giriş yapın.');
  };

  const clearSuccessMsgAndSwitch = () => {
    setIsLogin(false);
    setSuccessMsg(null);
  };

  return (
    <div className="flex justify-center min-h-screen inset-0 absolute bg-[#04070e]">
      <div className="w-full max-w-md bg-[#0B0F19] h-full flex flex-col relative overflow-hidden shadow-2xl isolate p-8 justify-center">
        {/* Glow Effects */}
        <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-72 h-72 bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="z-10 w-full relative -mt-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-3">
              {isLogin ? 'Hoş Geldiniz' : 'Aramıza Katılın'}
            </h1>
            <p className="text-slate-400 font-medium text-[15px]">
              {isLogin ? 'Finansal yönetiminize kaldığınız yerden devam edin' : 'Premium deneyime bugün adım atın'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? 'login' : 'register'}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              {isLogin ? (
                <SignIn onSwitch={clearSuccessMsgAndSwitch} successMessage={successMsg} />
              ) : (
                <SignUp onSwitch={() => setIsLogin(true)} onSuccess={handleRegistrationSuccess} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
