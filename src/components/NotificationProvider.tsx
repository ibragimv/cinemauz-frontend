'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotificationStore } from '@/store/useNotificationStore';
import { CheckCircle2, AlertCircle, Info, X, LogOut, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function NotificationProvider() {
  const { notifications, removeNotification, confirmData, closeConfirm } = useNotificationStore();

  return (
    <>
      {/* Notifications (Toasts) */}
      <div className="fixed top-8 right-8 z-[10000] flex flex-col gap-4 w-full max-w-[400px]">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, x: 20 }}
              className={cn(
                "relative overflow-hidden p-5 rounded-[1.5rem] border backdrop-blur-2xl shadow-2xl flex items-center gap-4",
                n.type === 'success' ? "bg-green-500/10 border-green-500/20 text-green-400" :
                n.type === 'error' ? "bg-red-500/10 border-red-500/20 text-red-400" :
                "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
              )}
            >
              <div className="flex-shrink-0">
                {n.type === 'success' && <CheckCircle2 className="w-6 h-6" />}
                {n.type === 'error' && <AlertCircle className="w-6 h-6" />}
                {n.type === 'info' && <Info className="w-6 h-6" />}
              </div>
              <p className="font-bold text-sm leading-tight pr-8">{n.message}</p>
              <button 
                onClick={() => removeNotification(n.id)}
                className="absolute top-4 right-4 text-white/20 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              {/* Progress Bar */}
              <motion.div 
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 3, ease: "linear" }}
                className={cn(
                  "absolute bottom-0 left-0 h-1",
                  n.type === 'success' ? "bg-green-500/30" :
                  n.type === 'error' ? "bg-red-500/30" :
                  "bg-indigo-500/30"
                )}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmData?.isOpen && (
          <div className="fixed inset-0 z-[10001] flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
              onClick={closeConfirm}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-[#0d0d11] border border-white/5 rounded-[2.5rem] p-10 shadow-2xl text-center overflow-hidden"
            >
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-red-600/10 rounded-full blur-[80px]" />
              
              <div className="relative z-10">
                <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-[1.8rem] flex items-center justify-center mx-auto mb-8">
                  <LogOut className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter mb-4">{confirmData.title}</h2>
                <p className="text-white/40 font-bold mb-10 leading-relaxed">{confirmData.message}</p>
                
                <div className="flex gap-4">
                  <button 
                    onClick={closeConfirm}
                    className="flex-1 py-5 bg-white/5 hover:bg-white/10 rounded-2xl font-black uppercase tracking-widest text-xs transition-all"
                  >
                    Bekor qilish
                  </button>
                  <button 
                    onClick={() => {
                      confirmData.onConfirm();
                      closeConfirm();
                    }}
                    className="flex-1 py-5 bg-red-600 hover:bg-red-500 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-red-600/20 active:scale-95 transition-all"
                  >
                    Tasdiqlash
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
