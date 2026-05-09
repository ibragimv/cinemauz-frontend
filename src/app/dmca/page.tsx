import React from 'react';
import InfoPageLayout from '@/components/InfoPageLayout';
import { Copyright, Scale, AlertTriangle } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DMCA - Mualliflik huquqi | CinemaUZ',
  description: 'CinemaUZ mualliflik huquqlarini hurmat qiladi va qonunbuzarliklarga qarshi kurashadi.',
};

export default function DMCAPage() {
  return (
    <InfoPageLayout 
      title="DMCA" 
      subtitle="Mualliflik huquqlarini himoya qilish va DMCA siyosati."
      iconName="dmca"
    >
      <div className="space-y-10">
        <section className="space-y-6 p-8 bg-amber-500/5 border border-amber-500/10 rounded-3xl">
          <div className="flex items-center gap-4 text-amber-500">
            <AlertTriangle className="w-8 h-8" />
            <h2 className="text-2xl font-black">Muhim eslatma</h2>
          </div>
          <p className="text-white/60 leading-relaxed">
            CinemaUZ platformasi mualliflik huquqi egalarining huquqlarini hurmat qiladi. Biz platformamizda joylashtirilgan kontentlarning huquqiy holatiga jiddiy e'tibor qaratamiz.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">1. Umumiy qoidalar</h2>
          <p>
            Raqamli Ming yillik mualliflik huquqi to'g'risidagi qonunga (DMCA) muvofiq, biz mualliflik huquqi buzilganligi haqidagi asosli xabarnomalarga zudlik bilan javob beramiz. Agar siz platformamizdagi biron bir material sizning mualliflik huquqingizni buzadi deb hisoblasangiz, bizga rasmiy bildirishnoma yuborishingiz mumkin.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">2. Bildirishnoma yuborish tartibi</h2>
          <p>Bildirishnoma quyidagi ma'lumotlarni o'z ichiga olishi kerak:</p>
          <ul className="list-disc pl-6 space-y-3 text-white/60">
            <li>Mualliflik huquqi egasining yoki uning vakolatli vakilining imzosi (elektron yoki jismoniy).</li>
            <li>Buzilgan deb da'vo qilinayotgan asarning aniq tavsifi.</li>
            <li>Platformamizdagi qoidabuzar materialning aniq manzili (URL) yoki ID raqami.</li>
            <li>Sizning bog'lanish ma'lumotlaringiz (manzil, telefon va email).</li>
            <li>Ma'lumotlar to'g'riligi haqida rasmiy bayonot.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">3. Bizning harakatlarimiz</h2>
          <p>
            Asosli bildirishnoma olingandan so'ng, CinemaUZ ma'muriyati 24-48 soat ichida ko'rsatilgan materialni platformadan olib tashlash yoki unga kirishni cheklash choralarini ko'radi.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">4. Aloqa manzili</h2>
          <div className="p-6 bg-white/5 rounded-3xl border border-white/10 flex items-center gap-4">
             <Scale className="w-10 h-10 text-indigo-400" />
             <div>
               <p className="text-sm font-bold">Huquqiy masalalar bo'yicha:</p>
               <p className="text-lg font-black text-indigo-400">dmca@cinemauz.com</p>
             </div>
          </div>
        </section>

        <div className="pt-10 border-t border-white/5">
          <p className="text-xs text-white/20 italic">
            So'nggi yangilanish: 2024-yil may.
          </p>
        </div>
      </div>
    </InfoPageLayout>
  );
}
