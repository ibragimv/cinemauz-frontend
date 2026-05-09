'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Mail, MapPin } from 'lucide-react';

// Haqiqiy ijtimoiy tarmoq SVG ikonkalari
const Icons = {
  Instagram: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
  ),
  Telegram: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.14-.26.26-.526.26l.205-3.08 5.612-5.07c.243-.216-.054-.337-.374-.124l-6.93 4.362-2.984-.932c-.648-.203-.66-.648.135-.954l11.666-4.49c.54-.197 1.012.127.83.95z"/></svg>
  ),
  Youtube: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
  ),
  Facebook: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
  )
};

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: "Platforma",
      links: [
        { name: "Bosh sahifa", href: "/" },
        { name: "Filmlar", href: "/movies" },
        { name: "Seriallar", href: "/series" },
        { name: "Multfilmlar", href: "/cartoons" },
        { name: "Eksklyuziv", href: "/exclusive" },
      ]
    },
    {
      title: "Ma'lumot",
      links: [
        { name: "Biz haqimizda", href: "/about" },
        { name: "Aloqa", href: "/contact" },
        { name: "Maxfiylik siyosati", href: "/privacy" },
        { name: "Foydalanish shartlari", href: "/terms" },
      ]
    },
    {
      title: "Yordam",
      links: [
        { name: "FAQ", href: "/faq" },
        { name: "Qo'llab-quvvatlash", href: "/support" },
        { name: "DMCA", href: "/dmca" },
        { name: "Sizning hisobingiz", href: "/profile" },
      ]
    }
  ];

  return (
    <footer className="relative mt-20 border-t border-white/5 bg-[#050505] overflow-hidden">
      {/* Decorative Background Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 blur-[150px] -z-10 rounded-full" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 blur-[120px] -z-10 rounded-full" />

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-8 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand Section */}
          <div className="space-y-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 md:w-10 md:h-10 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-xl md:rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                <Play className="text-white fill-white w-4.5 h-4.5 md:w-6 md:h-6 ml-0.5" />
              </div>
              <span className="text-xl md:text-[24px] font-black tracking-tighter text-white block uppercase">
                CINEMA<span className="text-cyan-400">UZ</span>
              </span>
            </Link>
            <p className="text-white/40 text-sm md:text-base leading-relaxed max-w-xs">
              Eng sara filmlar va seriallar olami. Biz bilan sevimli kontentingizni istalgan vaqtda va istalgan joyda tomosha qiling.
            </p>
            <div className="flex items-center gap-4">
              {[
                { icon: Icons.Instagram, href: "#", color: "hover:text-pink-500" },
                { icon: Icons.Telegram, href: "#", color: "hover:text-blue-400" },
                { icon: Icons.Youtube, href: "#", color: "hover:text-red-500" },
                { icon: Icons.Facebook, href: "#", color: "hover:text-blue-600" },
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 transition-all border border-white/5 hover:border-white/20 hover:bg-white/10 ${social.color} hover:scale-110`}
                >
                  <social.icon />
                </a>
              ))}
            </div>
          </div>

          {/* Links Sections */}
          {footerLinks.map((section, idx) => (
            <div key={section.title} className={`space-y-6 ${idx === 0 ? 'lg:pl-12' : ''}`}>
              <h4 className="text-white font-black text-sm uppercase tracking-widest">{section.title}</h4>
              <ul className="space-y-4">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href} 
                      className="text-white/40 hover:text-primary transition-colors text-sm md:text-base font-medium flex items-center gap-2 group"
                    >
                      <div className="w-1 h-1 bg-white/10 rounded-full group-hover:bg-primary transition-colors" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 md:mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-white/30 text-xs md:text-sm font-medium">
            &copy; {currentYear} <span className="text-white font-bold">CINEMAUZ</span>. Barcha huquqlar himoyalangan.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8">
            <div className="flex items-center gap-2 text-white/30 text-xs md:text-sm">
              <MapPin className="w-4 h-4 text-primary" />
              <span>O'zbekiston, Toshkent</span>
            </div>
            <div className="flex items-center gap-2 text-white/30 text-xs md:text-sm">
              <Mail className="w-4 h-4 text-indigo-400" />
              <span>info@cinemauz.com</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
