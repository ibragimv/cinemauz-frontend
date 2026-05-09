'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Calendar, ChevronRight, Play, Info, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useSystemNotificationStore } from '@/store/useSystemNotificationStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { format } from 'date-fns';
import { uz } from 'date-fns/locale';

export default function NotificationsPage() {
  const { notifications, loading, fetchNotifications, markAsRead } = useSystemNotificationStore();

  useEffect(() => {
    fetchNotifications();
    markAsRead();
  }, []);

  return (
    <div className="min-h-screen bg-[#05070a] text-white flex flex-col">
      <Navbar />
      
      <main className="flex-grow pt-32 pb-20 px-4 md:px-8 max-w-5xl mx-auto w-full">
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600/20 border border-indigo-500/30 rounded-2xl flex items-center justify-center">
              <Bell className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase">Bildirishnomalar</h1>
              <p className="text-white/40 font-bold text-sm">Siz uchun eng so'nggi yangiliklar va xabarlar</p>
            </div>
          </div>
        </header>

        <div className="space-y-4">
          {loading ? (
            Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-24 bg-white/5 rounded-3xl animate-pulse" />
            ))
          ) : notifications.length === 0 ? (
            <div className="py-32 text-center space-y-6">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8">
                <Bell className="w-10 h-10 text-white/20" />
              </div>
              <h2 className="text-2xl font-black text-white/60">Hozircha xabarlar yo'q</h2>
              <p className="text-white/30 max-w-xs mx-auto font-bold">Yangi xabarlar paydo bo'lganda shu yerda ko'rinadi.</p>
              <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-black transition-all">
                <ArrowLeft className="w-4 h-4" /> Bosh sahifaga qaytish
              </Link>
            </div>
          ) : (
            <AnimatePresence>
              {notifications.map((notif, idx) => (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group relative overflow-hidden bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 hover:border-white/10 rounded-[2rem] p-6 md:p-8 transition-all duration-500"
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Movie Poster if linked */}
                    {notif.type === 'movie' && notif.moviePoster && (
                      <div className="w-full md:w-32 h-48 md:h-44 flex-shrink-0 relative rounded-2xl overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-700">
                        <img 
                          src={notif.moviePoster} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      </div>
                    )}

                    <div className="flex-grow space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                            {notif.type === 'movie' ? 'Yangi kino' : 'Tizim'}
                          </span>
                          <div className="flex items-center gap-1.5 text-white/30 text-xs font-bold">
                            <Calendar className="w-3.5 h-3.5" />
                            {format(new Date(notif.date), 'd-MMMM, HH:mm', { locale: uz })}
                          </div>
                        </div>
                      </div>

                      <h3 className="text-xl md:text-2xl font-black tracking-tight group-hover:text-indigo-400 transition-colors">
                        {notif.title}
                      </h3>
                      
                      <p className="text-white/50 font-medium leading-relaxed line-clamp-3">
                        {notif.message}
                      </p>

                      {notif.type === 'movie' && notif.movieId && (
                        <div className="pt-4 flex flex-wrap items-center gap-3">
                          <Link 
                            href={`/movie/${notif.movieId}`}
                            className="flex items-center gap-2.5 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-black text-sm transition-all active:scale-95 shadow-xl shadow-primary/20"
                          >
                            <Play className="w-4 h-4 fill-white" /> Tomosha qilish
                          </Link>
                          {notif.movieGenre && (
                            <div className="flex gap-2">
                              {notif.movieGenre.slice(0, 2).map(g => (
                                <span key={g} className="px-3 py-3 bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-white/40">
                                  {g}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                       <ChevronRight className="w-6 h-6 text-white/20" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
