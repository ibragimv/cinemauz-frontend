'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export const CardSkeleton = () => {
  return (
    <div className="w-full space-y-4">
      <div className="aspect-[2/3] w-full rounded-[1.2rem] md:rounded-[2rem] bg-white/5 animate-pulse relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
      </div>
      <div className="h-4 md:h-5 w-3/4 rounded-lg bg-white/5 animate-pulse mx-1" />
    </div>
  );
};

export const HeroSkeleton = () => {
  return (
    <div className="container mx-auto px-6 md:px-12 mt-28 mb-24">
      <div className="w-full h-[65vh] md:h-[70vh] rounded-[2rem] md:rounded-[3.5rem] bg-white/5 animate-pulse relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
        
        {/* Skeleton Content */}
        <div className="absolute bottom-16 left-16 space-y-6 max-w-2xl">
          <div className="flex gap-4">
            <div className="h-6 w-24 rounded-full bg-white/10" />
            <div className="h-6 w-20 rounded-lg bg-white/10" />
          </div>
          <div className="h-16 md:h-24 w-full rounded-2xl bg-white/10" />
          <div className="h-12 w-48 rounded-xl bg-white/10" />
        </div>
      </div>
    </div>
  );
};

export const SectionSkeleton = () => {
  return (
    <div className="pt-4 md:pt-6 pb-2 md:pb-6">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-1.5 h-7 bg-white/10 rounded-full animate-pulse" />
          <div className="h-6 w-48 bg-white/10 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const TrendingSkeleton = () => {
  return (
    <div className="py-20 container mx-auto px-6 md:px-12">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-12 bg-white/5 rounded-2xl animate-pulse" />
        <div className="space-y-2">
          <div className="w-48 h-8 bg-white/5 rounded-lg animate-pulse" />
          <div className="w-32 h-3 bg-white/5 rounded-lg animate-pulse" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="relative flex flex-col gap-6">
            <div className="h-[280px] w-full flex items-center">
               <div className="w-32 h-[200px] bg-white/5 rounded-2xl animate-pulse ml-32 md:ml-40" />
            </div>
            <div className="ml-32 md:ml-40 space-y-2">
              <div className="h-6 w-3/4 bg-white/5 rounded-lg animate-pulse" />
              <div className="h-4 w-1/2 bg-white/5 rounded-lg animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
