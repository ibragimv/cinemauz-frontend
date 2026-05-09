import React from 'react';
import InfoPageLayout from '@/components/InfoPageLayout';
import { Info, Target, Users, Zap } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Biz haqimizda | CinemaUZ',
  description: 'CinemaUZ — O\'zbekistondagi eng zamonaviy va premium video striming platformasi.',
};

export default function AboutPage() {
  return (
    <InfoPageLayout 
      title="Biz haqimizda" 
      subtitle="CinemaUZ — O'zbekistondagi eng zamonaviy va premium video striming platformasi."
      iconName="info"
    >
      <div className="space-y-12">
        <section className="space-y-6">
          <h2 className="text-3xl font-black text-white">Bizning Missiyamiz</h2>
          <p>
            CinemaUZ platformasi 2024-yilda o'zbek tomoshabinlariga jahon darajasidagi striming tajribasini taqdim etish maqsadida tashkil etilgan. 
            Bizning asosiy maqsadimiz — yuqori sifatli kontentni, qulay interfeys va hamyonbop narxlarda har bir xonadonga yetkazib berishdir.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-white/5 rounded-3xl border border-white/10 space-y-4">
            <Zap className="w-10 h-10 text-yellow-400" />
            <h3 className="text-xl font-bold">Tezkorlik</h3>
            <p className="text-sm text-white/50">Eng so'nggi texnologiyalar yordamida videolarni yuklanishsiz tomosha qilish imkoniyati.</p>
          </div>
          <div className="p-8 bg-white/5 rounded-3xl border border-white/10 space-y-4">
            <Target className="w-10 h-10 text-indigo-400" />
            <h3 className="text-xl font-bold">Sifat</h3>
            <p className="text-sm text-white/50">Barcha filmlar va seriallar HD va 4K formatlarda, professional dublyaj bilan.</p>
          </div>
          <div className="p-8 bg-white/5 rounded-3xl border border-white/10 space-y-4">
            <Users className="w-10 h-10 text-cyan-400" />
            <h3 className="text-xl font-bold">Hamjamiyat</h3>
            <p className="text-sm text-white/50">Foydalanuvchilar fikri biz uchun muhim. Biz doimo sizning takliflaringiz asosida rivojlanamiz.</p>
          </div>
        </div>

        <section className="space-y-6">
          <h2 className="text-3xl font-black text-white">Nega aynan CinemaUZ?</h2>
          <p>
            Biz faqatgina kino ko'rish maydoni emas, balki san'at va texnologiya birlashgan ekotizimmiz. 
            Eksklyuziv premyeralar, haftalik yangilanishlar va reklamasiz tomosha qilish imkoniyati bizni boshqalardan ajratib turadi.
          </p>
        </section>
      </div>
    </InfoPageLayout>
  );
}
