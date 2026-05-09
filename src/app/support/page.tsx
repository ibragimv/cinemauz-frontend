import React from 'react';
import InfoPageLayout from '@/components/InfoPageLayout';
import { LifeBuoy, MessageCircle, Mail, Clock, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Qo\'llab-quvvatlash | CinemaUZ',
  description: 'Biz har qanday texnik yoki moliyaviy muammolarda sizga yordam berishga tayyormiz.',
};

export default function SupportPage() {
  return (
    <InfoPageLayout 
      title="Qo'llab-quvvatlash" 
      subtitle="Biz har qanday texnik yoki moliyaviy muammolarda sizga yordam berishga tayyormiz."
      iconName="support"
    >
      <div className="space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-10 bg-indigo-500/5 border border-indigo-500/10 rounded-[3rem] space-y-6 relative group overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl -z-10 group-hover:bg-indigo-500/20 transition-all" />
             <MessageCircle className="w-12 h-12 text-indigo-400" />
             <h3 className="text-2xl font-black">Telegram Yordam</h3>
             <p className="text-white/50">
               Eng tezkor yordam olish uchun bizning Telegram botimizga yozing. Operatorlarimiz 24/7 rejimida ishlaydi.
             </p>
             <a 
               href="https://t.me/cinemauz_support" 
               target="_blank"
               className="inline-block px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-indigo-600/20"
             >
               Telegramga o'tish
             </a>
          </div>

          <div className="p-10 bg-cyan-500/5 border border-cyan-500/10 rounded-[3rem] space-y-6 relative group overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl -z-10 group-hover:bg-cyan-500/20 transition-all" />
             <Mail className="w-12 h-12 text-cyan-400" />
             <h3 className="text-2xl font-black">Email Orqali</h3>
             <p className="text-white/50">
               Agar muammoingiz shoshilinch bo'lmasa yoki rasmiy so'rov yubormoqchi bo'lsangiz, bizga email yozing.
             </p>
             <a 
               href="mailto:support@cinemauz.com" 
               className="inline-block px-8 py-4 bg-cyan-600 hover:bg-cyan-500 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-cyan-600/20"
             >
               Email yozish
             </a>
          </div>
        </div>

        <section className="space-y-8">
          <h2 className="text-3xl font-black text-white">Yordam Markazi Bo'limlari</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "To'lov muammolari", desc: "To'lov o'tmadi yoki hisob to'lmadi", icon: ShieldCheck },
              { title: "Profil xavfsizligi", desc: "PIN-kod yoki kirish muammolari", icon: ShieldCheck },
              { title: "Video pleer", desc: "Video qotishi yoki ochilmasligi", icon: ShieldCheck },
              { title: "Obuna boshqaruvi", desc: "Tarifni o'zgartirish yoki bekor qilish", icon: ShieldCheck },
              { title: "Hamkorlik", desc: "Reklama va hamkorlik takliflari", icon: ShieldCheck },
              { title: "Boshqa savollar", desc: "Umumiy yordam va ma'lumot", icon: ShieldCheck },
            ].map((item, i) => (
              <div key={i} className="p-6 bg-white/[0.03] border border-white/5 rounded-3xl hover:bg-white/5 transition-all cursor-pointer group">
                <item.icon className="w-8 h-8 text-white/20 group-hover:text-primary transition-colors mb-4" />
                <h4 className="text-lg font-bold mb-2">{item.title}</h4>
                <p className="text-sm text-white/40">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col md:flex-row items-center justify-between p-8 md:p-12 bg-white/[0.02] border border-white/10 rounded-[3rem] gap-8">
          <div className="flex items-center gap-6">
            <Clock className="w-12 h-12 text-white/20" />
            <div>
              <h3 className="text-xl font-bold">Ish vaqti</h3>
              <p className="text-white/40">Bizning qo'llab-quvvatlash xizmatimiz 24/7 ishlaydi.</p>
            </div>
          </div>
          <Link href="/faq" className="px-10 py-5 border border-white/10 hover:bg-white/5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all">
            FAQni ko'rish
          </Link>
        </div>
      </div>
    </InfoPageLayout>
  );
}
