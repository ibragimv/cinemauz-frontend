'use client';

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Bookmark, Monitor, CreditCard, Settings, LogOut,
  ChevronRight, Camera, Shield, Bell, Smartphone, Globe,
  Plus, Play, Trash2, Zap, Clock, ShieldCheck, Check,
  Laptop, Tablet, Tv, Info, Crown, ChevronDown, Star
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import Navbar from '@/components/Navbar';
import MovieCard, { MovieCardSkeleton } from '@/components/MovieCard';
import Footer from '@/components/Footer';
import { cn } from '@/lib/utils';

// --- Assets ---
const AVATARS = [
  '/avatars/1.png',
  '/avatars/2.png',
  '/avatars/3.png',
  '/avatars/4.png',
  '/avatars/5.png',
];

// --- Sub-components ---

const AvatarModal = ({ isOpen, onClose, onSelect, currentAvatar }: any) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/90 backdrop-blur-md"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg bg-[#0f0f13] border border-white/10 rounded-[3rem] p-8 shadow-2xl"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Avatar Tanlang</h2>
            <p className="text-white/40 text-sm">Profilingiz uchun yangi obrazni tanlang</p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {AVATARS.map((url, i) => (
              <button
                key={i}
                onClick={() => { onSelect(url); onClose(); }}
                className={cn(
                  "relative group aspect-square rounded-[2rem] overflow-hidden border-4 transition-all duration-300",
                  currentAvatar === url ? "border-indigo-500 scale-105 shadow-[0_0_20px_rgba(79,70,229,0.4)]" : "border-white/5 hover:border-white/20"
                )}
              >
                <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                {currentAvatar === url && (
                  <div className="absolute inset-0 bg-indigo-500/20 flex items-center justify-center">
                    <Check className="w-8 h-8 text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const ProfileTab = ({ user, updateProfile }: any) => {
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    age: user?.age || '',
    gender: user?.gender || 'erkak'
  });

  const handleSave = async () => {
    await updateProfile(formData);
    setEditing(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-col md:flex-row items-center gap-5 p-5 bg-white/[0.03] rounded-3xl border border-white/5 relative overflow-hidden group">
        <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        <div className="relative z-10 group/avatar">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-2xl font-bold overflow-hidden border-2 border-white/10 shadow-xl">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              user?.firstName?.[0]
            )}
          </div>
          <button
            onClick={() => setIsAvatarModalOpen(true)}
            className="absolute -bottom-1 -right-1 p-1.5 bg-indigo-600 rounded-lg border-2 border-[#08080a] text-white hover:scale-110 active:scale-95 transition-all shadow-lg"
          >
            <Camera className="w-3 h-3" />
          </button>
        </div>

        <div className="relative z-10 text-center md:text-left space-y-1 flex-grow">
          {editing ? (
            <div className="flex flex-col sm:flex-row gap-2">
              <input value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-white focus:border-indigo-500 outline-none w-full sm:w-auto" placeholder="Ism" />
              <input value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-white focus:border-indigo-500 outline-none w-full sm:w-auto" placeholder="Familiya" />
            </div>
          ) : (
            <h2 className="text-xl font-bold tracking-tight">{user?.firstName} {user?.lastName}</h2>
          )}
          <p className="text-white/30 text-[11px] md:text-xs font-medium">{user?.email || 'Telegram orqali ulangan'}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-1">
            <span className={cn(
              "px-2.5 py-1 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-wider border",
              user?.subscription?.isActive
                ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                : "bg-white/5 border-white/5 text-white/20"
            )}>
              {user?.subscription?.isActive ? 'Premium' : 'Oddiy'}
            </span>
            <span className="px-2.5 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-wider text-green-400">Balans: {(user?.balance || 0).toLocaleString()} UZS</span>
            <span className="px-2.5 py-1 bg-white/5 border border-white/5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-wider text-white/20">ID: {user?.id}</span>
          </div>
        </div>

        <button
          onClick={() => editing ? handleSave() : setEditing(true)}
          className="relative z-10 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg font-bold uppercase tracking-widest text-[9px] transition-all"
        >
          {editing ? 'Saqlash' : 'Tahrirlash'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold">Ma'lumotlar</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-black text-white/20 uppercase tracking-widest ml-1">Yosh</label>
              {editing ? (
                <input type="number" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} className="w-full mt-1.5 bg-white/5 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-indigo-500 transition-all" />
              ) : (
                <div className="mt-1.5 p-3.5 bg-white/[0.02] rounded-xl border border-white/5 text-white/70 text-sm font-bold">{user?.age || 'Kiritilmagan'} yosh</div>
              )}
            </div>
            <div>
              <label className="text-[9px] font-black text-white/20 uppercase tracking-widest ml-1">Jins</label>
              <div className="mt-1.5 p-3.5 bg-white/[0.02] rounded-xl border border-white/5 text-white/70 text-sm font-bold capitalize">{user?.gender || 'erkak'}</div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold">Bildirishnomalar</h3>
          </div>
          <div className="space-y-2.5">
            {[
              { id: 'newMovies', label: "Yangi filmlar haqida", active: user?.notificationSettings?.newMovies },
              { id: 'system', label: "Tizim yangiliklari", active: user?.notificationSettings?.system },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3.5 bg-white/[0.02] rounded-xl border border-white/5 group hover:bg-white/10 transition-all">
                <span className="text-[13px] font-bold text-white/60">{item.label}</span>
                <button
                  onClick={() => updateProfile({ notificationSettings: { ...user?.notificationSettings, [item.id]: !item.active } })}
                  className={cn("w-10 h-5 rounded-full p-0.5 transition-all duration-300", item.active ? "bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.4)]" : "bg-white/10")}
                >
                  <div className={cn("w-4 h-4 bg-white rounded-full transition-transform shadow-md", item.active ? "translate-x-5" : "translate-x-0")} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AvatarModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        onSelect={(url: string) => updateProfile({ photoUrl: url })}
        currentAvatar={user?.photoUrl}
      />
    </motion.div>
  );
};

const DevicesTab = ({ sessions }: any) => {
  const getIcon = (icon: string) => {
    switch (icon) {
      case 'smartphone': return <Smartphone className="w-7 h-7" />;
      case 'monitor': return <Laptop className="w-7 h-7" />;
      case 'tv': return <Tv className="w-7 h-7" />;
      case 'tablet': return <Tablet className="w-7 h-7" />;
      default: return <Globe className="w-7 h-7" />;
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold uppercase tracking-tight">Qurilmalar</h2>
        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-lg">5 ta seans</span>
      </div>
      <div className="space-y-3">
        {sessions?.length > 0 ? sessions.map((s: any, i: number) => {
          const isCurrent = i === 0;
          return (
            <div
              key={i}
              className={cn(
                "flex items-center justify-between p-4 rounded-2xl border transition-all",
                isCurrent
                  ? "bg-green-500/[0.02] border-green-500/10"
                  : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border",
                  isCurrent
                    ? "bg-green-500/5 text-green-500 border-green-500/10"
                    : "bg-white/5 text-indigo-400 border-white/5"
                )}>
                  {getIcon(s.icon)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-sm md:text-base">{s.os} Device</h3>
                    {isCurrent && (
                      <span className="px-2 py-0.5 bg-green-500/20 text-green-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest rounded-lg">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] md:text-[11px] text-white/30 font-bold flex items-center gap-2 mt-0.5">
                    {s.ip} • {new Date(s.lastActive).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                disabled={isCurrent}
                className={cn(
                  "p-2.5 transition-all rounded-lg",
                  isCurrent
                    ? "text-white/5 cursor-not-allowed"
                    : "text-white/20 hover:text-red-400 hover:bg-red-500/5"
                )}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        }) : (
          <div className="text-center py-12 text-white/10 text-xs italic">Seanslar yo'q</div>
        )}
      </div>
    </motion.div>
  );
};

const SavedTab = ({ user }: any) => {
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!user?.savedMovies || user.savedMovies.length === 0) {
        setMovies([]);
        setLoading(false);
        return;
      }
      try {
        const api_url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
        const res = await fetch(`${api_url}/movies`);
        const response = await res.json();
        const allMovies = response.data || [];
        const saved = allMovies.filter((m: any) =>
          user.savedMovies.some((savedId: any) => savedId.toString() === m.id.toString())
        );
        setMovies(saved);
      } catch (e) {
        console.error("Fetch saved movies error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [user?.savedMovies]);


  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black uppercase tracking-tight">Saqlanganlar</h2>
        <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg">Jami: {movies.length} ta</span>
      </div>
      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 bg-white/5 rounded-[3rem] border border-white/10 border-dashed">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 shadow-xl">
            <Bookmark className="w-10 h-10 text-white/10" />
          </div>
          <p className="text-white/40 font-bold text-lg mb-6">Ro'yxatingiz hozircha bo'sh</p>
          <button className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">
            Kinolarni ko'rish
          </button>
        </div>
      )}
    </motion.div>
  );
};

const PaymentTab = ({ user }: any) => {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const handleTopUpClick = async () => {
    // Click orqali to'lov (hozircha statik summa yoki tanlov)
    const amount = 15000; // Default summa
    setLoadingAction('click');
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
      const response = await fetch(`${apiUrl}/payments/create-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, userId: user.id })
      });
      const data = await response.json();
      if (data.success && data.invoiceLink) {
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.openInvoice(data.invoiceLink, (status: string) => {
            if (status === 'paid') {
              useNotificationStore.getState().showNotification("To'lov qabul qilindi!", 'success');
              window.location.reload();
            }
          });
        } else {
          window.open(data.invoiceLink, '_blank');
        }
      } else {
        useNotificationStore.getState().showNotification(data.error || "Xatolik yuz berdi", "error");
      }
    } catch (err) {
      console.error(err);
      useNotificationStore.getState().showNotification("Aloqa xatosi", "error");
    } finally {
      setLoadingAction(null);
    }
  };

  const isPremium = user?.subscription?.isActive;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
      {/* Mini Stats */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[200px] p-6 bg-white/[0.03] border border-white/5 rounded-[2rem] flex items-center gap-4 group hover:bg-white/[0.05] transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-white/30 font-black uppercase tracking-wider">Hisob balansingiz</p>
            <h3 className="text-xl font-black">{(user?.balance || 0).toLocaleString()} <span className="text-[10px] opacity-40 font-bold uppercase ml-1">so'm</span></h3>
          </div>
        </div>

        <div className="flex-1 min-w-[200px] p-6 bg-white/[0.03] border border-white/5 rounded-[2rem] flex items-center gap-4 group hover:bg-white/[0.05] transition-all">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all group-hover:scale-110",
            isPremium ? "bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.1)]" : "bg-white/5 text-white/20 border-white/5"
          )}>
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-white/30 font-black uppercase tracking-wider">Obuna holati</p>
            <h3 className="text-xl font-black uppercase tracking-tight">{isPremium ? 'Premium' : 'A' + 'ktiv emas'}</h3>
          </div>
        </div>
      </div>

      {/* Payment Methods Grid */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-1">
          <Zap className="w-5 h-5 text-indigo-400" />
          <h2 className="text-xl font-black uppercase tracking-tight">To'lov Usullari</h2>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-10 justify-items-start">
          <div 
            onClick={handleTopUpClick}
            className="group cursor-pointer flex flex-col items-center gap-4 transition-all"
          >
            <div className="relative w-32 h-32 md:w-44 md:h-44 rounded-[2rem] overflow-hidden border border-white/5 transition-all shadow-xl group-hover:scale-105 active:scale-95 duration-500">
               <img 
                 src="https://podrobno.uz/upload/iblock/14c/umhajfmt9hj14i98jsh2o6hxuyfpkdvj/photo_2025_12_13_19_33_24.jpg" 
                 alt="Click" 
                 className="w-full h-full object-contain"
               />
               
               {loadingAction === 'click' && (
                 <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center">
                   <div className="w-8 h-8 border-2 border-[#00AEEF] border-t-transparent rounded-full animate-spin" />
                 </div>
               )}
            </div>
            
            <div className="text-center">
              <h3 className="text-sm font-black uppercase text-white/40 group-hover:text-white transition-colors tracking-widest">Click</h3>
            </div>
          </div>

          {/* Placeholder for future methods */}
          <div className="flex flex-col items-center gap-4 opacity-10 grayscale cursor-not-allowed">
            <div className="w-32 h-32 md:w-44 md:h-44 rounded-[2rem] bg-white/5 flex items-center justify-center border-2 border-dashed border-white/10">
               <Plus className="w-8 h-8 text-white/20" />
            </div>
            <h3 className="text-sm font-black uppercase text-white/20 tracking-widest">Tez kunda</h3>
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
             <Clock className="w-5 h-5 text-white/20" />
             <h2 className="text-xl font-black uppercase tracking-tight text-white/60">To'lov Tarixi</h2>
          </div>
        </div>

        {user?.payments && user.payments.length > 0 ? (
          <div className="space-y-3">
            {user.payments.map((payment: any) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-5 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-white/80 uppercase tracking-tight">{payment.plan ? payment.plan.replace('_', ' ') : 'Balans'} To'ldirildi</p>
                    <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{new Date(payment.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-white">+{payment.amount.toLocaleString()} <span className="text-[10px] text-white/30 uppercase font-bold">so'm</span></p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white/[0.01] border border-white/5 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center shadow-xl">
              <CreditCard className="w-8 h-8 text-white/10" />
            </div>
            <p className="text-xs font-bold text-white/20 uppercase tracking-widest italic">Sizda hali to'lovlar tarixi mavjud emas</p>
          </div>
        )}
      </div>
      {/* Simple Footer */}
      <div className="flex justify-center gap-6 pt-8 opacity-10">
        <ShieldCheck className="w-4 h-4" />
        <Globe className="w-4 h-4" />
        <Zap className="w-4 h-4" />
      </div>
    </motion.div>
  );
};

const ProfilePageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const { user, logout, updateProfile, loading, fetchUser, checkAuth } = useAuthStore();
  const { showConfirm } = useNotificationStore();

  useEffect(() => {
    const init = async () => {
      await checkAuth();
    };
    init();
  }, [checkAuth]);

  useEffect(() => {
    if (user && !loading) {
      // User yuklangan, boshqa narsa qilish shart emas
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08080a] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-white/40 font-black uppercase tracking-widest text-[10px]">Ma'lumotlar yangilanmoqda...</p>
      </div>
    );
  }

  if (!user) {
    if (typeof window !== 'undefined') router.push('/');
    return null;
  }

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'saved', label: 'Saqlanganlar', icon: Bookmark },
    { id: 'devices', label: 'Qurilmalar', icon: Monitor },
    { id: 'payment', label: 'To\'lov', icon: CreditCard },
  ];

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <Navbar />
      <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-28 md:pt-40">
        <div className="flex flex-col lg:grid lg:grid-cols-[320px_1fr] gap-10 lg:gap-16 items-start">
          {/* Sidebar / Mobile Tabs */}
          <aside className="sticky top-16 md:top-24 lg:top-32 self-start h-fit space-y-6 w-full z-50 bg-[#08080a]/90 backdrop-blur-2xl lg:bg-transparent lg:backdrop-blur-none py-4 lg:py-0 -mx-4 px-4 md:mx-0 md:px-0 transition-all duration-300">
            <div className="flex flex-col md:block items-center text-center md:text-left">
              <h1 className="text-xl md:text-2xl font-bold tracking-tighter uppercase leading-[1.1]">
                Mening <span className="text-indigo-500">Profilim</span>
              </h1>
            </div>

            {/* Navigation Tabs */}
            <nav className="grid grid-cols-2 lg:flex lg:flex-col gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => router.push(`/profile?tab=${tab.id}`)}
                  className={cn(
                    "flex flex-col lg:flex-row items-center gap-2 p-3 rounded-xl transition-all font-black text-[11px] md:text-xs uppercase tracking-widest group",
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                      : "bg-white/[0.02] border border-white/5 text-white/30 hover:bg-white/5 hover:text-white/60"
                  )}
                >
                  <div className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center transition-all",
                    activeTab === tab.id ? "bg-white/20" : "bg-white/5"
                  )}>
                    <tab.icon className="w-4 h-4" />
                  </div>
                  <span className="text-center lg:text-left">{tab.label}</span>
                </button>
              ))}
              <button
                onClick={() => showConfirm("Chiqish?", "Tizimdan chiqasizmi?", () => logout())}
                className="col-span-2 flex flex-col lg:flex-row items-center gap-2 p-3 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 font-black text-[11px] md:text-xs uppercase tracking-widest mt-2 transition-all hover:bg-red-500/10"
              >
                <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center">
                  <LogOut className="w-4 h-4" />
                </div>
                <span className="text-center lg:text-left">Chiqish</span>
              </button>
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="relative min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                {activeTab === 'profile' && <ProfileTab key="profile" user={user} updateProfile={updateProfile} />}
                {activeTab === 'saved' && <SavedTab key="saved" user={user} />}
                {activeTab === 'devices' && <DevicesTab key="devices" sessions={user?.sessions} />}
                {activeTab === 'payment' && <PaymentTab key="payment" user={user} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
};

export default function ProfilePage() {
  return (
    <Suspense fallback={<div>Yuklanmoqda...</div>}>
      <ProfilePageContent />
    </Suspense>
  );
}
