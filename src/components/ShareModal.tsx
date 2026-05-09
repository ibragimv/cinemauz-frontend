'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, Send, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  url: string;
}

const ShareModal = ({ isOpen, onClose, title, url }: ShareModalProps) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[2001] w-[90%] max-w-md bg-[#13131a] border border-white/10 rounded-[2.5rem] p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl -mr-16 -mt-16 rounded-full" />
            
            <div className="relative z-10 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                    <Share2 className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-tight text-white">Ulashish</h3>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-all">
                  <X className="w-6 h-6 text-white/20 hover:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-black text-white/20 uppercase tracking-[0.2em] px-1">Havola orqali ulashish</p>
                <div className="relative flex items-center bg-white/[0.03] border border-white/5 rounded-2xl p-2 group hover:border-white/10 transition-all">
                  <input 
                    readOnly 
                    value={url} 
                    className="flex-1 bg-transparent border-none outline-none text-white/60 text-sm px-3 font-medium"
                  />
                  <button 
                    onClick={handleCopy}
                    className={cn(
                      "flex items-center gap-2 px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all active:scale-95",
                      copied ? "bg-green-500 text-white" : "bg-white/5 text-white hover:bg-white/10"
                    )}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Nusxalandi</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Nusxalash</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={shareToTelegram}
                  className="flex items-center justify-center gap-3 w-full py-4 bg-[#229ED9] hover:brightness-110 rounded-2xl text-white font-black uppercase text-xs tracking-widest transition-all active:scale-95 shadow-xl shadow-[#229ED9]/20"
                >
                  <Send className="w-4 h-4 fill-white" />
                  Telegram orqali yuborish
                </button>
              </div>

              <p className="text-[10px] text-center font-bold text-white/10 uppercase tracking-widest italic">
                CinemaUZ — Eng sara filmlar platformasi
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ShareModal;
