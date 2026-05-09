import React from 'react';
import InfoPageLayout from '@/components/InfoPageLayout';
import { ShieldCheck } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Maxfiylik siyosati | CinemaUZ',
  description: 'CinemaUZ foydalanuvchilarining ma\'lumotlari xavfsizligi biz uchun ustuvor vazifadir.',
};

export default function PrivacyPage() {
  return (
    <InfoPageLayout 
      title="Maxfiylik siyosati" 
      subtitle="Sizning shaxsiy ma'lumotlaringiz xavfsizligi biz uchun ustuvor vazifadir."
      iconName="shield"
    >
      <div className="space-y-10">
        <section className="space-y-4">
          <h2 className="text-2xl font-black">1. Umumiy ma'lumotlar</h2>
          <p>
            Ushbu Maxfiylik siyosati CinemaUZ platformasi foydalanuvchilarining shaxsiy ma'lumotlarini qanday yig'ishi, 
            foydalanishi va himoya qilishi haqida ma'lumot beradi. Platformadan foydalanish orqali siz ushbu siyosat shartlariga rozilik bildirasiz.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">2. Ma'lumotlarni yig'ish</h2>
          <p>Biz quyidagi turdagi ma'lumotlarni yig'ishimiz mumkin:</p>
          <ul className="list-disc pl-6 space-y-2 text-white/60">
            <li>Ro'yxatdan o'tish paytida taqdim etilgan ma'lumotlar (ism, email, Telegram ID).</li>
            <li>Platformadan foydalanish tarixi (ko'rilgan filmlar, qidiruvlar).</li>
            <li>Qurilma haqidagi texnik ma'lumotlar (IP-manzil, brauzer turi, OS).</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">3. Ma'lumotlardan foydalanish</h2>
          <p>Yig'ilgan ma'lumotlar quyidagi maqsadlarda ishlatiladi:</p>
          <ul className="list-disc pl-6 space-y-2 text-white/60">
            <li>Xizmat ko'rsatish sifatini yaxshilash va shaxsiylashtirish.</li>
            <li>To'lovlarni amalga oshirish va obunalarni boshqarish.</li>
            <li>Xavfsizlikni ta'minlash va firibgarlikning oldini olish.</li>
            <li>Yangi kontent va yangiliklar haqida bildirishnomalar yuborish.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">4. Ma'lumotlarni himoya qilish</h2>
          <p>
            Biz sizning ma'lumotlaringizni ruxsatsiz kirishdan, o'zgartirishdan yoki yo'q qilishdan himoya qilish uchun zamonaviy shifrlash 
            (SSL) va xavfsizlik protokollaridan foydalanamiz. Shaxsiy ma'lumotlaringiz uchinchi shaxslarga sotilmaydi yoki ijaraga berilmaydi.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">5. Kuki (Cookies) fayllari</h2>
          <p>
            Platforma foydalanuvchi tajribasini yaxshilash uchun kuki fayllaridan foydalanadi. Siz brauzeringiz sozlamalari orqali kuki 
            fayllarini qabul qilishni rad etishingiz mumkin, biroq bu platformaning ayrim funksiyalari ishlashiga ta'sir qilishi mumkin.
          </p>
        </section>

        <div className="pt-10 border-t border-white/5">
          <p className="text-xs text-white/20 italic">
            Oxirgi yangilanish sanasi: 2024-yil 1-may.
          </p>
        </div>
      </div>
    </InfoPageLayout>
  );
}
