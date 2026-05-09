'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MonitorOff, Home, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#08080a] text-white flex flex-col">
      <Navbar />
      
      <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden px-6 pt-20">
        {/* Background Decorative Glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-full -z-10 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 blur-[150px] rounded-full" />
          <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-cyan-600/5 blur-[100px] rounded-full animate-pulse" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-8 max-w-md"
        >
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full" />
            <div className="relative w-32 h-32 md:w-40 md:h-40 bg-white/5 border border-white/10 rounded-[2.5rem] md:rounded-[3rem] flex items-center justify-center shadow-2xl backdrop-blur-sm">
              <MonitorOff className="w-16 h-16 md:w-20 md:h-20 text-indigo-400 opacity-80" />
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-7xl md:text-9xl font-black tracking-tighter text-white/10 select-none">
              404
            </h1>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white mt-[-2rem] md:mt-[-3rem]">
              Sahifa topilmadi
            </h2>
            <p className="text-white/40 text-sm md:text-base font-medium leading-relaxed">
              Kechirasiz, siz qidirayotgan sahifa mavjud emas yoki o'chirib tashlangan bo'lishi mumkin.
            </p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/" 
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Bosh sahifaga
            </Link>
            <button 
              onClick={() => window.history.back()}
              className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Orqaga qaytish
            </button>
          </div>
        </motion.div>
      </div>

      <Footer />
    </main>
  );
}
