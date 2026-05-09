'use client';

import React, { useEffect, useState } from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MovieCard from "@/components/MovieCard";
import { Movie, fetchMovies } from "@/lib/api";
import { Crown, Sparkles, Star, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useRouter } from 'next/navigation';

export default function ExclusivePage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { showNotification } = useNotificationStore();
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchMovies({ is_exclusive: true, limit: 100 });
        setMovies(data);
      } catch (err) {
        console.error('Exclusive Load Error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleBuyPlan = async (planId: string) => {
    if (!user) {
       router.push('/profile');
       return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api')}/payments/buy-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, planId })
      });
      const data = await res.json();
      if (data.success) {
        showNotification("Tabriklaymiz! Premium obuna muvaffaqiyatli faollashtirildi.", "success");
        setTimeout(() => window.location.reload(), 2000);
      } else {
        showNotification(data.error || "Mablag' yetarli emas. Iltimos hisobingizni to'ldiring.", "error");
        router.push('/profile?tab=payment');
      }
    } catch (err) {
      showNotification("Tizimda xatolik yuz berdi. Iltimos keyinroq urinib ko'ring.", "error");
    } finally {
      setLoading(false);
    }
  };

  const PLANS = [
    { id: '1_month', duration: '1 Oy', price: 15000, desc: 'Barcha eksklyuziv kontentlarga 1 oy davomida kirish' },
    { id: '3_month', duration: '3 Oy', price: 40000, popular: true, desc: 'Eng ko\'p tanlangan tarif. 3 oy davomida to\'liq kirish' },
    { id: '1_year', duration: '1 Yil', price: 120000, desc: 'Eng manfaatli tarif. Butun yil davomida Premium' },
  ];

  return (
    <main className="relative min-h-screen bg-[#050505] text-white overflow-x-hidden">
      <Navbar />

      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-16 px-6 md:px-12 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-amber-500/10 blur-[150px] -mr-40 -mt-40 rounded-full" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-orange-600/5 blur-[120px] -ml-20 rounded-full" />
        
        <div className="max-w-[1440px] mx-auto relative z-10">
          <div className="flex flex-col items-center text-center space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-[0_0_50px_rgba(245,158,11,0.3)] mb-4"
            >
              <Crown className="w-10 h-10 text-white fill-white/20" />
            </motion.div>
            
            <div className="space-y-4">
              <h1 className="text-xl md:text-4xl font-black tracking-tight uppercase leading-none">
                Eksklyuziv <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Premium</span>
              </h1>
              <p className="text-sm md:text-base text-white/50 max-w-2xl mx-auto font-medium leading-relaxed">
                Platformadagi eng sara va yangi kontentlar to'plami. Faqatgina Premium obuna egalari uchun ochiq bo'lgan dunyo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --- TARIFLAR SECTION --- */}
      {!user?.subscription?.isActive && (
        <section className="relative z-10 px-6 md:px-12 pb-24">
          <div className="max-w-[1440px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {PLANS.map((plan) => (
                <div 
                  key={plan.id}
                  className={cn(
                    "relative p-8 rounded-[2.5rem] border transition-all duration-500 group overflow-hidden",
                    plan.popular 
                      ? "bg-amber-500/[0.03] border-amber-500/30 shadow-[0_0_50px_rgba(245,158,11,0.05)] scale-105 z-20" 
                      : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
                  )}
                >
                  {plan.popular && (
                    <div className="absolute top-6 right-6">
                      <span className="bg-amber-500 text-white text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full shadow-lg shadow-amber-500/20">Ommabop</span>
                    </div>
                  )}

                  <div className="space-y-6">
                    <div className="space-y-1">
                      <h3 className="text-2xl font-black uppercase tracking-tight">{plan.duration}</h3>
                      <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{plan.id === '1_year' ? 'Eng foydali' : 'Premium tarif'}</p>
                    </div>

                    <div className="flex items-baseline gap-2">
                       <span className="text-4xl font-black">{plan.price.toLocaleString()}</span>
                       <span className="text-xs font-bold text-white/40 uppercase">so'm</span>
                    </div>

                    <p className="text-xs font-medium text-white/50 leading-relaxed min-h-[40px]">
                      {plan.desc}
                    </p>

                    <div className="space-y-3">
                       {[
                         'Reklamasiz tomosha qilish',
                         'Full HD va 4K sifat',
                         'Barcha eksklyuziv kinolar',
                         '2 ta qurilmada kirish'
                       ].map((feat, i) => (
                         <div key={i} className="flex items-center gap-3 text-[10px] font-bold text-white/60 uppercase tracking-tight">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                            {feat}
                         </div>
                       ))}
                    </div>

                    <button 
                      onClick={() => handleBuyPlan(plan.id)}
                      className={cn(
                        "w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95",
                        plan.popular
                          ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-xl shadow-orange-600/20"
                          : "bg-white/10 text-white hover:bg-white/20"
                      )}
                    >
                      Tarifni tanlash
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* --- EXCLUSIVE CONTENT GRID --- */}
      <section className="relative z-10 px-6 md:px-12 pb-24">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl md:text-3xl font-black tracking-tight uppercase text-white">
                Premium Kontentlar
              </h2>
              <div className="h-1.5 w-32 bg-gradient-to-r from-amber-500 to-transparent rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                <div key={n} className="aspect-[2/3] bg-white/5 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
              
              {movies.length === 0 && (
                <div className="col-span-full py-20 text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto">
                    <Sparkles className="w-10 h-10 text-white/20" />
                  </div>
                  <h3 className="text-xl font-bold text-white/40 italic">Hozircha eksklyuziv kontentlar yo'q</h3>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <Footer />
      
      {/* Background Decorative Gradient */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-screen pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] bg-indigo-600/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-amber-500/5 blur-[150px] rounded-full" />
      </div>
    </main>
  );
}
