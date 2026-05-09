'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Globe, User, Menu, X, Play, Clapperboard, MonitorPlay, Sparkles, Home, Crown, LogOut, Bookmark, Monitor, CreditCard, ChevronDown, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import SearchModal from './SearchModal';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useSystemNotificationStore } from '@/store/useSystemNotificationStore';
import AuthModal from './AuthModal';

const Navbar = () => {
  const pathname = usePathname();
  const { t, i18n } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const { user, logout, setAuthModalOpen, checkAuth } = useAuthStore();
  const { showConfirm } = useNotificationStore();
  const { unreadCount, fetchNotifications } = useSystemNotificationStore();

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);


  const navLinks = [
    { name: "Bosh sahifa", href: "/", icon: Home },
    { name: "Filmlar", href: "/movies", icon: Clapperboard },
    { name: "Seriallar", href: "/series", icon: MonitorPlay },
    { name: "Multfilmlar", href: "/cartoons", icon: Sparkles },
    { name: "Eksklyuziv", href: "/exclusive", icon: Crown },
  ];

  useEffect(() => {
    setMounted(true);
    checkAuth();
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'uz' ? 'en' : 'uz';
    i18n.changeLanguage(nextLang);
  };

  const handleLogout = () => {
    showConfirm(
      "Tizimdan chiqasizmi?",
      "Profilingizdan chiqishni xohlaysizmi? Keyingi safar kirish uchun PIN-kod kerak bo'ladi.",
      () => logout()
    );
  };

  if (!mounted) return null;

  return (
    <>
      <nav
        onClick={() => searchOpen && setSearchOpen(false)}
        className={cn(
          'fixed top-0 left-0 w-full z-[200] transition-all duration-500 py-3 md:py-4',
          (isScrolled || mobileMenuOpen || searchOpen) ? 'bg-black/40 backdrop-blur-3xl border-b border-white/5' : 'bg-transparent'
        )}
      >
        <div className="w-full max-w-[1440px] mx-auto flex items-center justify-between px-4 md:px-8 xl:px-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group relative z-[120]">
            <div className="w-9 h-9 md:w-10 md:h-10 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-xl md:rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              <Play className="text-white fill-white w-4.5 h-4.5 md:w-6 md:h-6 ml-0.5" />
            </div>
            <span className="text-xl md:text-[24px] font-black tracking-tighter text-white block">
              CINEMA<span className="text-cyan-400">UZ</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden xl:flex items-center gap-8 ml-10">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "text-[15px] font-bold transition-all relative group",
                    isActive ? "text-white" : "text-white/60 hover:text-white"
                  )}
                >
                  {link.name}
                  <span className={cn(
                    "absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-500 transition-all rounded-full",
                    isActive ? "w-full" : "w-0 group-hover:w-full"
                  )} />
                </Link>
              );
            })}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-0.5 sm:gap-2 relative z-50">
            {!searchOpen && (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-3 text-white/50 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-all"
              >
                <Search className="w-7 h-7 md:w-5.5 md:h-5.5" />
              </button>
            )}
            {/* Notification Bell */}
            <Link href="/notifications" className="relative p-3 text-white/50 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-2xl transition-all">
              <Bell className="w-7 h-7 md:w-5.5 md:h-5.5" />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 border-2 border-background rounded-full animate-pulse" />
              )}
            </Link>

            <button
              onClick={toggleLanguage}
              className="hidden sm:flex p-3 text-white/50 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-2xl transition-all items-center gap-2"
            >
              <Globe className="w-7 h-7 md:w-5 md:h-5" />
              <span className="text-sm font-bold uppercase">{i18n.language}</span>
            </button>

            {user ? (
              <div className="relative">
                <div
                  className="hidden sm:flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-2xl cursor-pointer group hover:bg-white/10 transition-all"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center overflow-hidden relative">
                    {user.photoUrl ? <img src={user.photoUrl} alt="" className="w-full h-full object-cover" /> : <span className="text-sm font-bold uppercase">{user.firstName?.[0]}</span>}
                    {user.subscription?.isActive && (
                      <div className="absolute inset-0 border-2 border-yellow-500 rounded-full animate-pulse" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14px] font-bold text-white leading-tight">{user.firstName}</span>
                      {user.subscription?.isActive && <Crown className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />}
                    </div>
                    {user.subscription?.isActive && <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest leading-none">Premium</span>}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-white/50 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
                </div>

                <AnimatePresence>
                  {userDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setUserDropdownOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 top-full mt-3 w-56 bg-[#13131a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 flex flex-col p-2"
                      >
                        <Link href="/profile?tab=profile" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 w-full p-3 hover:bg-white/5 rounded-xl text-white/80 hover:text-white transition-all text-sm font-bold">
                          <User className="w-4 h-4 text-indigo-400" /> Profil
                        </Link>
                        <Link href="/profile?tab=saved" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 w-full p-3 hover:bg-white/5 rounded-xl text-white/80 hover:text-white transition-all text-sm font-bold">
                          <Bookmark className="w-4 h-4 text-indigo-400" /> Saqlanganlar
                        </Link>
                        <Link href="/profile?tab=devices" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 w-full p-3 hover:bg-white/5 rounded-xl text-white/80 hover:text-white transition-all text-sm font-bold">
                          <Monitor className="w-4 h-4 text-indigo-400" /> Qurilmalar
                        </Link>
                        <Link href="/profile?tab=payment" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 w-full p-3 hover:bg-white/5 rounded-xl text-white/80 hover:text-white transition-all text-sm font-bold">
                          <CreditCard className="w-4 h-4 text-indigo-400" /> To'lov
                        </Link>
                        <div className="h-px bg-white/10 my-1 mx-2" />
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            handleLogout();
                          }}
                          className="flex items-center gap-3 w-full p-3 hover:bg-red-500/10 rounded-xl text-red-400 hover:text-red-300 transition-all text-sm font-bold"
                        >
                          <LogOut className="w-4 h-4" /> Chiqish
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button onClick={() => setAuthModalOpen(true)} className="hidden sm:flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95 text-xs">
                <User className="w-4 h-4" />
                <span>{t('nav.login')}</span>
              </button>
            )}

            <button
              className="p-2 text-white/70 hover:text-white xl:hidden transition-all active:scale-90"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-0 z-[300] bg-[#08080a] xl:hidden flex flex-col"
          >
            {/* Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-6 right-6 p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-white transition-all active:scale-90 z-[310]"
            >
              <X className="w-7 h-7" />
            </button>

            <div className="flex flex-col h-full pt-24 px-6 pb-12 overflow-y-auto">

              {/* Profile Header for Mobile */}
              {user && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-8 p-6 bg-white/5 rounded-[2.5rem] border border-white/5 flex items-center gap-5"
                >
                  <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-600 overflow-hidden border-2 border-indigo-500/50 shadow-lg">
                    {user.photoUrl ? <img src={user.photoUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl font-black">{user.firstName?.[0]}</div>}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white">{user.firstName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={cn(
                        "px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded-md border",
                        user.subscription?.isActive
                          ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/20"
                          : "bg-white/5 text-white/40 border-white/10"
                      )}>
                        {user.subscription?.isActive ? 'Premium' : 'Bepul tarif'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="flex flex-col gap-3">
                {user && (
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <Link href="/profile?tab=profile" onClick={() => setMobileMenuOpen(false)} className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-3xl border border-white/5 text-white/60 hover:text-white transition-all">
                      <User className="w-5 h-5 text-indigo-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Profil</span>
                    </Link>
                    <Link href="/profile?tab=saved" onClick={() => setMobileMenuOpen(false)} className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-3xl border border-white/5 text-white/60 hover:text-white transition-all">
                      <Bookmark className="w-5 h-5 text-cyan-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Saqlanganlar</span>
                    </Link>
                  </div>
                )}

                {navLinks.map((link, idx) => {
                  const isActive = pathname === link.href;
                  return (
                    <motion.div
                      key={link.name}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + idx * 0.05 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-2xl transition-all group",
                          isActive ? "bg-indigo-500/10 border border-indigo-500/20" : "bg-white/5 border border-white/5 hover:bg-white/10"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-transform",
                            isActive ? "bg-indigo-500/20" : "bg-white/5 group-hover:scale-110"
                          )}>
                            <link.icon className={cn(
                              "w-5 h-5 transition-colors",
                              isActive ? "text-indigo-400" : "text-white/40 group-hover:text-indigo-400"
                            )} />
                          </div>
                          <span className={cn(
                            "text-lg font-bold",
                            isActive ? "text-white" : "text-white/90"
                          )}>{link.name}</span>
                        </div>
                        {!isActive && <ChevronDown className="w-4 h-4 text-white/10 -rotate-90" />}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-auto pt-10 flex flex-col gap-4">
                <div className="h-px bg-white/10 w-full mb-2" />
                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleLanguage}
                    className="flex-1 flex items-center justify-center gap-3 bg-white/5 border border-white/5 py-4 rounded-2xl font-bold text-white hover:bg-white/10 transition-all"
                  >
                    <Globe className="w-5 h-5 text-cyan-400" />
                    {i18n.language === 'uz' ? 'English' : "O'zbekcha"}
                  </button>
                  {user ? (
                    <button
                      onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                      className="flex-1 flex items-center justify-center gap-3 bg-red-500/10 border border-red-500/10 py-4 rounded-2xl font-bold text-red-500 hover:bg-red-500/20 transition-all"
                    >
                      <LogOut className="w-5 h-5" />
                      Chiqish
                    </button>
                  ) : (
                    <button
                      onClick={() => { setMobileMenuOpen(false); setAuthModalOpen(true); }}
                      className="flex-1 flex items-center justify-center gap-3 bg-indigo-600 py-4 rounded-2xl font-bold text-white shadow-lg active:scale-95 transition-all"
                    >
                      <User className="w-5 h-5" />
                      Kirish
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <AuthModal />
    </>
  );
};

export default Navbar;
