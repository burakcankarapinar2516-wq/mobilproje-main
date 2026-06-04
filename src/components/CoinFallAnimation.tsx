import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export function CoinFallAnimation({ onComplete }: { onComplete: () => void }) {
  const [coins, setCoins] = useState(() => Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100, // %
    delay: Math.random() * 0.5,
    duration: 1 + Math.random(),
    rotation: Math.random() * 360
  })));

  useEffect(() => {
    // Play mario coin sound
    try {
      const audio = new Audio('https://www.myinstants.com/media/sounds/mario-coin.mp3');
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio error', e));
    } catch {}

    const timer = setTimeout(() => {
      onComplete();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {coins.map((coin) => (
        <motion.div
          key={coin.id}
          initial={{ top: '-10%', left: `${coin.x}%`, rotate: 0, opacity: 1 }}
          animate={{ top: '110%', rotate: coin.rotation + 360 * 3, opacity: [1, 1, 0] }}
          transition={{ 
            duration: coin.duration, 
            delay: coin.delay,
            ease: "easeIn" 
          }}
          className="absolute"
        >
          <div className="w-8 h-8 md:w-12 md:h-12 bg-yellow-400 rounded-full border-4 border-yellow-500 shadow-xl flex items-center justify-center">
            <div className="w-4 h-6 md:w-6 md:h-8 border-2 border-yellow-500/50 rounded-sm"></div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
