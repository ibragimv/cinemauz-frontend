import React from 'react';
import InfoPageLayout from '@/components/InfoPageLayout';
import { FileText } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Foydalanish shartlari | CinemaUZ',
  description: 'CinemaUZ platformasidan foydalanish bo\'yicha asosiy qoidalar va shartlar.',
};

export default function TermsPage() {
  return (
    <InfoPageLayout 
      title="Foydalanish shartlari" 
      subtitle="CinemaUZ platformasidan foydalanish bo'yicha huquqiy kelishuv."
      iconName="file"
    >
      <div className="space-y-10">
        <section className="space-y-4">
          <h2 className="text-2xl font-black">1. Kelishuvning qabul qilinishi</h2>
          <p>
            CinemaUZ xizmatlaridan foydalanish orqali siz ushbu Foydalanish shartlariga to'liq rozilik bildirasiz. Agar siz shartlarga rozi bo'lmasangiz, platformadan foydalanmasligingizni so'raymiz.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">2. Xizmat tavsifi</h2>
          <p>
            CinemaUZ foydalanuvchilarga filmlar, seriallar va boshqa video kontentlarni striming formatida tomosha qilish imkonini beruvchi platformadir. Kontentga kirish obuna turiga qarab cheklangan bo'lishi mumkin.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">3. Foydalanuvchi hisobi</h2>
          <p>
            Foydalanuvchi o'z hisob ma'lumotlarining xavfsizligi uchun shaxsan javobgardir. Bir hisobdan faqat ruxsat etilgan miqdordagi qurilmalarda foydalanish mumkin. Hisobni uchinchi shaxslarga berish taqiqlanadi.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">4. To'lov va obunalar</h2>
          <p>
            Premium xizmatlar uchun to'lovlar oldindan amalga oshiriladi. Obuna muddati tugagandan so'ng xizmatlar avtomatik to'xtatiladi (agar avtomatik uzaytirish yoqilmagan bo'lsa). To'langan mablag'lar xizmat ko'rsatilganidan so'ng qaytarilmaydi.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">5. Kontentdan foydalanish cheklovlari</h2>
          <p>
            Platformadagi barcha kontent mualliflik huquqi bilan himoyalangan. Foydalanuvchilarga kontentni nusxalash, ko'chirib olish (agar ruxsat berilmagan bo'lsa), tarqatish yoki tijorat maqsadlarida foydalanish qat'iyan man etiladi.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black">6. Mas'uliyatning cheklanishi</h2>
          <p>
            Platforma "boricha" (as is) tamoyili asosida ishlaydi. Biz internet aloqasi yoki foydalanuvchi qurilmasi tufayli yuzaga keladigan texnik nosozliklar uchun javobgar emasmiz.
          </p>
        </section>

        <div className="pt-10 border-t border-white/5">
          <p className="text-xs text-white/20 italic">
            Oxirgi tahrir: 2024-yil may.
          </p>
        </div>
      </div>
    </InfoPageLayout>
  );
}
