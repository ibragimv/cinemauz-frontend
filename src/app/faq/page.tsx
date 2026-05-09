'use client';

import React, { useState } from 'react';
import InfoPageLayout from '@/components/InfoPageLayout';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const FAQ_DATA = [
  {
    q: "CinemaUZ platformasida qanday ro'yxatdan o'tish mumkin?",
    a: "Ro'yxatdan o'tish juda oson! Telegram botimiz orqali bir marta kirish kifoya yoki saytning o'zida profil bo'limiga o'tib, ma'lumotlaringizni kiritishingiz mumkin."
  },
  {
    q: "Obuna narxlari qancha?",
    a: "Bizda bir nechta tariflar mavjud: 1 oylik (15,000 UZS), 3 oylik (40,000 UZS) va 1 yillik (120,000 UZS). Premium obuna barcha eksklyuziv kontentlarga cheksiz kirish imkonini beradi."
  },
  {
    q: "Bir vaqtning o'zida nechta qurilmada ko'rish mumkin?",
    a: "Bitta hisob orqali bir vaqtning o'zida 2 tagacha qurilmada (masalan, telefon va kompyuter) tomosha qilishingiz mumkin."
  },
  {
    q: "Videolar sifati qanday?",
    a: "Platformamizdagi deyarli barcha kontentlar Full HD (1080p) formatida. Internet tezligingizga qarab sifat avtomatik tarzda sozlanadi."
  },
  {
    q: "To'lovni qanday amalga oshirish mumkin?",
    a: "To'lovlarni Payme, Click yoki boshqa elektron hamyonlar orqali amalga oshirish mumkin. Shuningdek, Telegram bot orqali ham hisobingizni to'ldirishingiz mumkin."
  },
  {
    q: "Kinolarni yuklab olib, oflayn ko'rsa bo'ladimi?",
    a: "Hozirda biz faqat onlayn striming xizmatini taqdim etamiz. Yuklab olish funksiyasi ustida ish olib borilmoqda."
  }
];

const FAQItem = ({ q, a }: { q: string, a: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={cn(
      "border border-white/5 rounded-3xl overflow-hidden transition-all duration-300",
      isOpen ? "bg-white/5 border-white/10 shadow-xl" : "bg-white/[0.02] hover:bg-white/[0.04]"
    )}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 md:p-8 flex items-center justify-between text-left"
      >
        <span className="text-lg md:text-xl font-bold pr-8">{q}</span>
        <div className={cn(
          "w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center transition-transform duration-300",
          isOpen ? "rotate-180 bg-indigo-500/20 text-indigo-400" : ""
        )}>
          <ChevronDown className="w-5 h-5" />
        </div>
      </button>
      <div className={cn(
        "px-6 md:px-8 overflow-hidden transition-all duration-500 ease-in-out",
        isOpen ? "max-h-96 pb-8 opacity-100" : "max-h-0 opacity-0"
      )}>
        <p className="text-white/50 text-base md:text-lg leading-relaxed">
          {a}
        </p>
      </div>
    </div>
  );
};

export default function FAQPage() {
  return (
    <InfoPageLayout 
      title="FAQ" 
      subtitle="Ko'p beriladigan savollarga javoblar."
      iconName="help"
    >
      <div className="space-y-6">
        {FAQ_DATA.map((item, index) => (
          <FAQItem key={index} q={item.q} a={item.a} />
        ))}
      </div>
    </InfoPageLayout>
  );
}
