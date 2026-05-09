import React from 'react';
import InfoPageLayout from '@/components/InfoPageLayout';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Aloqa | CinemaUZ',
  description: 'Savollaringiz bormi? Biz bilan bog\'laning, jamoamiz sizga yordam berishga tayyor.',
};

export default function ContactPage() {
  return (
    <InfoPageLayout 
      title="Aloqa" 
      subtitle="Savollaringiz bormi? Biz bilan bog'laning, jamoamiz sizga yordam berishga tayyor."
      iconName="message"
    >
      <div className="flex flex-col gap-12">
        {/* Contact Info - TOP */}
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-xl font-black text-white tracking-tight">Biz bilan bog'lanish</h2>
            <p className="text-white/60 text-sm">
              Texnik yordam, reklama yoki hamkorlik masalalari bo'yicha quyidagi manzillar orqali bog'lanishingiz mumkin.
            </p>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-4 p-5 bg-white/5 rounded-2xl border border-white/10 group hover:bg-white/10 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Email</p>
                <p className="text-xs md:text-sm font-bold">support@cinemauz.com</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5 bg-white/5 rounded-2xl border border-white/10 group hover:bg-white/10 transition-all">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Telefon</p>
                <p className="text-xs md:text-sm font-bold">+998 71 200 00 00</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5 bg-white/5 rounded-2xl border border-white/10 group hover:bg-white/10 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Manzil</p>
                <p className="text-xs md:text-sm font-bold">Toshkent, Yunusobod</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form - BOTTOM */}
        <div className="p-6 md:p-8 bg-white/5 rounded-3xl border border-white/10 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 blur-3xl -z-10" />
          
          <div className="space-y-4">
            <h3 className="text-lg font-black text-white">Xabar yuborish</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Ismingiz</label>
                <input type="text" placeholder="Ism..." className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-indigo-500 transition-all" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Email</label>
                <input type="email" placeholder="example@mail.com" className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-indigo-500 transition-all" />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Mavzu</label>
              <input type="text" placeholder="Mavzu..." className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-indigo-500 transition-all" />
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Xabar</label>
              <textarea rows={4} placeholder="Xabaringizni yozing..." className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-indigo-500 transition-all resize-none"></textarea>
            </div>

            <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black uppercase tracking-widest text-[10px] md:text-xs flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/20 active:scale-95 transition-all">
              <Send className="w-3.5 h-3.5" />
              Xabarni yuborish
            </button>
          </div>
        </div>
      </div>
    </InfoPageLayout>
  );
}
