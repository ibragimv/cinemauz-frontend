'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname, useSearchParams } from 'next/navigation';

const TopLoader = () => {
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Sahifa o'zgarganda loadingni ko'rsatish
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  // Maxsus eventlarni tinglash (filtrlar va qidiruv uchun)
  useEffect(() => {
    const startLoading = () => setLoading(true);
    const stopLoading = () => setLoading(false);

    window.addEventListener('topLoaderStart', startLoading);
    window.addEventListener('topLoaderStop', stopLoading);

    return () => {
      window.removeEventListener('topLoaderStart', startLoading);
      window.removeEventListener('topLoaderStop', stopLoading);
    };
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ width: '0%', opacity: 1 }}
          animate={{ 
            width: ['0%', '40%', '80%', '95%'],
            transition: { 
              duration: 5, // Qidiruv uzoqroq davom etsa, sekinroq to'ladi
              times: [0, 0.2, 0.5, 1],
              ease: "linear"
            }
          }}
          exit={{ 
            width: '100%',
            opacity: 0,
            transition: { duration: 0.3 }
          }}
          className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-indigo-600 via-primary to-cyan-400 z-[9999] shadow-[0_0_15px_rgba(99,102,241,0.8)]"
        />
      )}
    </AnimatePresence>
  );
};

export default TopLoader;
