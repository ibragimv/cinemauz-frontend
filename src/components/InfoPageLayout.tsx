'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import { ChevronLeft, Info, MessageSquare, ShieldCheck, FileText, HelpCircle, LifeBuoy, Copyright, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface InfoPageLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  iconName?: string;
}

const ICON_MAP: Record<string, React.ElementType> = {
  info: Info,
  message: MessageSquare,
  shield: ShieldCheck,
  file: FileText,
  help: HelpCircle,
  support: LifeBuoy,
  dmca: Copyright,
  user: User
};

const NAV_LINKS = [
  { name: "Biz haqimizda", href: "/about", icon: Info },
  { name: "Aloqa", href: "/contact", icon: MessageSquare },
  { name: "Maxfiylik siyosati", href: "/privacy", icon: ShieldCheck },
  { name: "Foydalanish shartlari", href: "/terms", icon: FileText },
  { name: "FAQ", href: "/faq", icon: HelpCircle },
  { name: "Qo'llab-quvvatlash", href: "/support", icon: LifeBuoy },
  { name: "DMCA", href: "/dmca", icon: Copyright },
  { name: "Hisobingiz", href: "/profile", icon: User },
];

const InfoPageLayout = ({ children, title, subtitle, iconName }: InfoPageLayoutProps) => {
  const Icon = iconName ? ICON_MAP[iconName] : null;
  const pathname = usePathname();

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <Navbar />
      
      <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-28 md:pt-40">
        <div className="flex flex-col lg:grid lg:grid-cols-[300px_1fr] gap-10 lg:gap-16 items-start">
          
          {/* Sidebar */}
          <aside className="sticky top-20 md:top-32 lg:top-40 h-fit space-y-6 w-full z-40 bg-[#08080a]/90 backdrop-blur-2xl lg:bg-transparent lg:backdrop-blur-none py-4 lg:py-0 -mx-4 px-4 md:mx-0 md:px-0 self-start">
            <div className="hidden lg:block mb-8">
              <h1 className="text-xl md:text-2xl font-black tracking-tighter uppercase leading-none">
                Ma'lumot <span className="text-indigo-500">Markazi</span>
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mt-2">CinemaUZ Platformasi</p>
            </div>

            <nav className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "flex flex-col lg:flex-row items-center gap-2 p-3 rounded-xl transition-all font-black text-[11px] md:text-xs uppercase tracking-widest group",
                      isActive
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                        : "bg-white/[0.02] border border-white/5 text-white/30 hover:bg-white/5 hover:text-white/60"
                    )}
                  >
                    <div className={cn(
                      "w-7 h-7 rounded-lg flex items-center justify-center transition-all",
                      isActive ? "bg-white/20" : "bg-white/5 group-hover:bg-white/10"
                    )}>
                      <link.icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-center lg:text-left">{link.name}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Content Area */}
          <div className="w-full pb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl"
            >
              <div className="flex items-center gap-2.5 mb-3">
                {Icon && (
                  <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl">
                    <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-indigo-400" />
                  </div>
                )}
                <h2 className="text-lg md:text-2xl font-black tracking-tighter leading-none">
                  {title}
                </h2>
              </div>
              
              {subtitle && (
                <p className="text-white/40 text-[10px] md:text-sm font-medium max-w-xl leading-relaxed mb-8">
                  {subtitle}
                </p>
              )}

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 md:p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-indigo-500/5 blur-[100px] -z-10 pointer-events-none" />
                <div className="prose prose-invert prose-sm max-w-none prose-headings:font-black prose-headings:tracking-tighter prose-p:text-white/60 prose-p:leading-relaxed prose-strong:text-white prose-a:text-indigo-400">
                  {children}
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>

      <Footer />
    </main>
  );
};

export default InfoPageLayout;
