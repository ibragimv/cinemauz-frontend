'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Send, CheckCircle2, User as UserIcon, Loader2, KeyRound, ShieldQuestion, Eye, EyeOff, ChevronRight, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';

type AuthStep = 'select' | 'email' | 'otp' | 'pin-login' | 'profile-info' | 'profile-pin' | 'success';

export default function AuthModal() {
  const { isAuthModalOpen, setAuthModalOpen, login } = useAuthStore();
  
  const [step, setStep] = useState<AuthStep>('select');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form Data
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [pin, setPin] = useState(['', '', '', '']); // For Login
  const [createPin, setCreatePin] = useState(['', '', '', '']); // For Creation
  const [showPin, setShowPin] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [telegramData, setTelegramData] = useState<any>(null);
  
  // Profile Data
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    age: '',
    gender: 'erkak'
  });

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const pinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const createPinRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Reset state when opened
  useEffect(() => {
    if (isAuthModalOpen) {
      setStep('select');
      setEmail('');
      setOtp(['', '', '', '', '', '']);
      setPin(['', '', '', '']);
      setCreatePin(['', '', '', '']);
      setError('');
      setTempToken('');
      setTelegramData(null);
    }
  }, [isAuthModalOpen]);

  // Telegram Widget
  useEffect(() => {
    if (step === 'select' && isAuthModalOpen) {
      const container = document.getElementById('telegram-widget-container');
      if (container) container.innerHTML = '';

      window.onTelegramAuth = async (user) => {
        setLoading(true);
        setError('');
        try {
          const res = await fetch('http://localhost:3000/api/auth/telegram', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error);

          if (data.isNewUser) {
            setTelegramData(data.telegramData);
            setProfile(prev => ({ ...prev, firstName: data.telegramData.firstName, lastName: data.telegramData.lastName }));
            setStep('profile-info');
          } else {
            login(data.user, data.token);
            setStep('success');
            setTimeout(() => setAuthModalOpen(false), 2000);
          }
        } catch (err: any) { setError(err.message); } finally { setLoading(false); }
      };

      const script = document.createElement('script');
      script.src = 'https://telegram.org/js/telegram-widget.js?22';
      script.setAttribute('data-telegram-login', 'CinemaUzBot');
      script.setAttribute('data-size', 'large');
      script.setAttribute('data-radius', '16');
      script.setAttribute('data-onauth', 'onTelegramAuth(user)');
      script.setAttribute('data-request-access', 'write');
      container?.appendChild(script);
    }
  }, [step, isAuthModalOpen, login, setAuthModalOpen]);

  const handleEmailSubmit = async () => {
    if (!email.includes('@')) return setError("Noto'g'ri email format");
    setLoading(true);
    setError('');
    try {
      const checkRes = await fetch('http://localhost:3000/api/auth/check-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const checkData = await checkRes.json();
      if (checkData.exists && checkData.hasPin) setStep('pin-login');
      else await handleSendOTP();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleSendOTP = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!res.ok) throw new Error("OTP yuborishda xatolik");
      setStep('otp');
    } catch (err: any) { setError(err.message); }
  };

  const handleVerifyPIN = async () => {
    const code = pin.join('');
    if (code.length !== 4) return setError("PIN-kodni to'liq kiriting");
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3000/api/auth/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, pin: code })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      login(data.user, data.token);
      setStep('success');
      setTimeout(() => setAuthModalOpen(false), 2000);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleVerifyOTP = async () => {
    const code = otp.join('');
    if (code.length !== 6) return setError("Kodni to'liq kiriting");
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.isNewUser) {
        setTempToken(data.tempToken);
        setStep('profile-info');
      } else {
        login(data.user, data.token);
        setStep('success');
        setTimeout(() => setAuthModalOpen(false), 2000);
      }
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleCompleteProfile = async () => {
    const pinStr = createPin.join('');
    if (!profile.firstName || !profile.age || pinStr.length !== 4) {
      return setError("Barcha maydonlarni to'ldiring");
    }
    setLoading(true);
    setError('');
    try {
      const payload = { ...profile, pin: pinStr, tempToken, ...(telegramData || {}) };
      const res = await fetch('http://localhost:3000/api/auth/complete-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      login(data.user, data.token);
      setStep('success');
      setTimeout(() => setAuthModalOpen(false), 2000);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleInputCode = (index: number, value: string, type: 'otp' | 'pin' | 'createPin') => {
    if (isNaN(Number(value))) return;
    const items = type === 'otp' ? [...otp] : type === 'pin' ? [...pin] : [...createPin];
    items[index] = value.substring(value.length - 1);
    
    if (type === 'otp') setOtp(items); 
    else if (type === 'pin') setPin(items);
    else setCreatePin(items);

    const refs = type === 'otp' ? otpRefs : type === 'pin' ? pinRefs : createPinRefs;
    if (value && index < (type === 'otp' ? 5 : 3)) {
      refs.current[index + 1]?.focus();
    }
  };

  if (!isAuthModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/90 backdrop-blur-2xl" onClick={() => setAuthModalOpen(false)} />
      
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-md bg-[#0d0d11] border border-white/5 rounded-[2.5rem] p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-600/20 rounded-full blur-[80px]" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-600/20 rounded-full blur-[80px]" />

        <button onClick={() => setAuthModalOpen(false)} className="absolute top-8 right-8 p-2 text-white/20 hover:text-white transition-colors z-10"><X className="w-5 h-5" /></button>

        <AnimatePresence mode="wait">
          {step === 'select' && (
            <motion.div key="select" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10 pt-4">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-indigo-600/20 transform rotate-6">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Premium Kirish</h2>
                  <p className="text-white/40 text-sm font-bold tracking-wide">Kinolarni eng yuqori sifatda ko'ring</p>
                </div>
              </div>
              <div className="space-y-4">
                <button onClick={() => setStep('email')} className="w-full group flex items-center justify-between p-6 bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 rounded-3xl transition-all active:scale-[0.98]">
                  <div className="flex items-center gap-5"><div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform"><Mail className="w-6 h-6 text-indigo-400" /></div><span className="font-black tracking-tight text-lg">Email orqali</span></div>
                  <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </button>
                <div id="telegram-widget-container" className="flex justify-center" />
              </div>
            </motion.div>
          )}

          {(step === 'email' || step === 'pin-login') && (
            <motion.div key="email-pin" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10 pt-4">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black uppercase tracking-tighter">{step === 'email' ? 'Email' : 'Xavfsizlik'}</h2>
                <p className="text-white/40 text-sm font-bold">{step === 'email' ? 'Pochtangizni kiriting' : '4 xonali PIN-kodni kiriting'}</p>
              </div>
              <div className="space-y-6">
                {step === 'email' ? (
                  <div className="relative group">
                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                    <input autoFocus type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleEmailSubmit()} placeholder="email@manzil.com" className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white font-bold placeholder:text-white/20 focus:border-indigo-500/50 outline-none transition-all text-lg" />
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="flex justify-center gap-4 relative">
                      {pin.map((digit, i) => (
                        <input key={i} ref={el => pinRefs.current[i] = el} type={showPin ? "text" : "password"} maxLength={1} value={digit} onChange={e => handleInputCode(i, e.target.value, 'pin')} onKeyDown={e => { if (e.key === 'Backspace' && !pin[i] && i > 0) pinRefs.current[i-1]?.focus(); if (e.key === 'Enter') handleVerifyPIN(); }} className={cn("w-16 h-20 bg-white/[0.03] border border-white/10 rounded-2xl text-center text-3xl font-black focus:border-indigo-500 focus:bg-indigo-500/5 transition-all outline-none", digit && "border-indigo-500/50 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.15)]")} />
                      ))}
                      <button onClick={() => setShowPin(!showPin)} className="absolute -right-8 top-1/2 -translate-y-1/2 p-2 text-white/10 hover:text-white transition-colors">{showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                    </div>
                    <button onClick={() => handleSendOTP()} className="w-full flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/20 hover:text-indigo-400 transition-colors"><ShieldQuestion className="w-4 h-4" /> PIN-kodni unutdingizmi?</button>
                  </div>
                )}
                <button onClick={step === 'email' ? handleEmailSubmit : handleVerifyPIN} disabled={loading} className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-2xl font-black uppercase tracking-[0.15em] text-sm shadow-2xl shadow-indigo-600/30 active:scale-[0.97] transition-all">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : (step === 'email' ? 'Davom etish' : 'Tizimga kirish')}
                </button>
              </div>
            </motion.div>
          )}

          {step === 'otp' && (
            <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10 pt-4">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black uppercase tracking-tighter">Tasdiqlash</h2>
                <p className="text-white/40 text-sm font-bold">Pochtangizga yuborilgan 6 xonali kod</p>
              </div>
              <div className="space-y-8">
                <div className="flex justify-between gap-2">
                  {otp.map((digit, i) => (
                    <input key={i} ref={el => otpRefs.current[i] = el} type="text" maxLength={1} value={digit} onChange={e => handleInputCode(i, e.target.value, 'otp')} onKeyDown={e => { if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i-1]?.focus(); if (e.key === 'Enter') handleVerifyOTP(); }} className={cn("w-full h-16 bg-white/[0.03] border border-white/10 rounded-xl text-center text-2xl font-black focus:border-green-500 transition-all outline-none", digit && "border-green-500/50 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.1)]")} />
                  ))}
                </div>
                <button onClick={handleVerifyOTP} disabled={loading} className="w-full py-5 bg-green-600 hover:bg-green-500 disabled:opacity-50 rounded-2xl font-black uppercase tracking-[0.15em] text-sm transition-all shadow-2xl shadow-green-600/20">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Tasdiqlash'}
                </button>
              </div>
            </motion.div>
          )}

          {step === 'profile-info' && (
            <motion.div key="profile-info" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 pt-4">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black uppercase tracking-tighter">Profil</h2>
                <p className="text-white/40 text-sm font-bold">Ma'lumotlaringizni kiriting</p>
              </div>
              <div className="space-y-6">
                {/* Inputs Grid */}
                <div className="grid grid-cols-1 gap-5">
                  {/* First & Last Name */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 ml-1">Ism</label>
                      <div className="relative group">
                        <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/10 group-focus-within:text-indigo-400 transition-colors" />
                        <input 
                          value={profile.firstName} 
                          onChange={e => setProfile({...profile, firstName: e.target.value})} 
                          className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-4 pl-12 pr-5 outline-none focus:border-indigo-500/50 focus:bg-indigo-500/[0.02] font-bold transition-all"
                          placeholder="Ismingiz"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 ml-1">Familiya</label>
                      <div className="relative group">
                        <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/10 group-focus-within:text-indigo-400 transition-colors" />
                        <input 
                          value={profile.lastName} 
                          onChange={e => setProfile({...profile, lastName: e.target.value})} 
                          className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-4 pl-12 pr-5 outline-none focus:border-indigo-500/50 focus:bg-indigo-500/[0.02] font-bold transition-all"
                          placeholder="Familiyangiz"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Age and Gender */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 ml-1">Yosh</label>
                      <div className="relative group">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-sm font-black text-white/10 group-focus-within:text-indigo-400 transition-colors">18+</div>
                        <input 
                          type="number" 
                          value={profile.age} 
                          onChange={e => setProfile({...profile, age: e.target.value})} 
                          className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-4 pl-14 pr-5 outline-none focus:border-indigo-500/50 focus:bg-indigo-500/[0.02] font-bold transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="Yoshingiz"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 ml-1">Jins</label>
                      <div className="flex bg-white/[0.02] border border-white/5 rounded-2xl p-1.5 h-[58px]">
                        <button 
                          onClick={() => setProfile({...profile, gender: 'erkak'})}
                          className={cn(
                            "flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                            profile.gender === 'erkak' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-white/20 hover:text-white/40"
                          )}
                        >
                          Erkak
                        </button>
                        <button 
                          onClick={() => setProfile({...profile, gender: 'ayol'})}
                          className={cn(
                            "flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                            profile.gender === 'ayol' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-white/20 hover:text-white/40"
                          )}
                        >
                          Ayol
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setStep('profile-pin')} 
                  className="w-full group py-5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 rounded-3xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 shadow-2xl shadow-indigo-600/20 active:scale-[0.98] transition-all"
                >
                  Davom etish 
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'profile-pin' && (
            <motion.div key="profile-pin" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10 pt-4">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black uppercase tracking-tighter">PIN Yaratish</h2>
                <p className="text-white/40 text-sm font-bold">Kelgusida kirish uchun 4 xonali kod</p>
              </div>
              <div className="space-y-8">
                <div className="flex justify-center gap-4 relative">
                  {createPin.map((digit, i) => (
                    <input key={i} ref={el => createPinRefs.current[i] = el} type={showPin ? "text" : "password"} maxLength={1} value={digit} onChange={e => handleInputCode(i, e.target.value, 'createPin')} onKeyDown={e => { if (e.key === 'Backspace' && !createPin[i] && i > 0) createPinRefs.current[i-1]?.focus(); if (e.key === 'Enter') handleCompleteProfile(); }} className={cn("w-16 h-20 bg-white/[0.03] border border-white/10 rounded-2xl text-center text-3xl font-black focus:border-indigo-500 transition-all outline-none", digit && "border-indigo-500/50 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.15)]")} />
                  ))}
                  <button onClick={() => setShowPin(!showPin)} className="absolute -right-8 top-1/2 -translate-y-1/2 p-2 text-white/10 hover:text-white transition-colors">{showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setStep('profile-info')} className="flex-1 py-5 bg-white/5 hover:bg-white/10 rounded-2xl font-black uppercase tracking-widest text-xs transition-all">Orqaga</button>
                  <button onClick={handleCompleteProfile} disabled={loading} className="flex-[2] py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-black uppercase tracking-widest text-sm shadow-2xl shadow-indigo-600/30">{loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Ro\'yxatdan o\'tish'}</button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16 space-y-8">
              <div className="relative">
                <div className="w-32 h-32 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center mx-auto shadow-[0_0_80px_rgba(34,197,94,0.3)] animate-pulse">
                  <CheckCircle2 className="w-16 h-16 text-green-500" />
                </div>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }} className="absolute -top-4 -right-4 w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center shadow-xl border-4 border-[#0d0d11]">
                  <Sparkles className="w-6 h-6 text-white" />
                </motion.div>
              </div>
              <div className="space-y-3">
                <h2 className="text-4xl font-black uppercase tracking-tighter">Muvaffaqiyatli!</h2>
                <p className="text-white/40 font-bold tracking-wide">Xush kelibsiz, platformaga kirish tayyor.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0, x: [0, -10, 10, -10, 10, 0] }} 
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="mt-8 flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl relative z-20"
            >
              <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
              <p className="text-red-400 text-[11px] font-black uppercase tracking-wider">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
