'use client';

import React, { useEffect, Suspense } from 'react';
import { Inter } from "next/font/google";
import "./globals.css";
import "@/i18n"; // i18n initialization
import { cn } from "@/lib/utils";
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18n";
import Footer from '@/components/Footer';
import TopLoader from '@/components/TopLoader';
import NotificationProvider from '@/components/NotificationProvider';

import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('SW registered'))
        .catch(err => console.error('SW error', err));
    }
  }, []);

  return (
    <html lang="uz" className="dark" suppressHydrationWarning>
      <body className={cn(inter.className, "antialiased min-h-screen bg-background")}>
        <I18nextProvider i18n={i18n}>
          <Suspense fallback={null}>
            <TopLoader />
          </Suspense>
          <NotificationProvider />
          <div className="bg-mesh" />
          <div className="relative flex flex-col min-h-screen">
            {children}
          </div>
        </I18nextProvider>
      </body>
    </html>
  );
}
