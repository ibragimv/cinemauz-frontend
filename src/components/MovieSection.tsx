'use client';

import React, { useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Movie } from '@/lib/api';
import MovieCard from './MovieCard';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface MovieSectionProps {
  title: string;
  movies: Movie[];
}

const MovieSection = ({ title, movies }: MovieSectionProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true,
  });

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  if (!movies || movies.length === 0) return null;

  return (
    <section className="py-4 md:py-6 relative group/section overflow-hidden">
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 relative">
        <div className="flex items-center justify-between mb-6 md:mb-8 gap-4">
          <div className="flex items-center gap-3 md:gap-6 min-w-0">
            <div className="w-1 h-5 md:w-1.5 md:h-7 bg-primary rounded-full flex-shrink-0" />
            <h2 className="text-sm md:text-xl font-black text-white/85 uppercase truncate">{title}</h2>
          </div>

          <Link
            href="/movies"
            className="flex items-center gap-1 text-white/40 hover:text-primary transition-colors text-[10px] md:text-sm font-bold uppercase tracking-widest group/more flex-shrink-0"
          >
            <span className="hidden xs:inline">Ko'proq ko'rsatish</span>
            <span className="xs:hidden">Barchasi</span>
            <ChevronRight className="w-3 h-3 md:w-4 md:h-4 transition-transform group-hover/more:translate-x-1" />
          </Link>

          {/* Navigation Controls - Side Positioned */}
          <button
            onClick={scrollPrev}
            className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-40 p-3 md:p-3.5 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 text-white/70 hover:text-white hover:bg-primary transition-all duration-300 opacity-0 group-hover/section:opacity-100 active:scale-90"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-40 p-3 md:p-3.5 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 text-white/70 hover:text-white hover:bg-primary transition-all duration-300 opacity-0 group-hover/section:opacity-100 active:scale-90"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        {/* Carousel Container with Overflow Fix - Added pt-10 to prevent clipping */}
        <div className="embla overflow-hidden pt-10 -mt-10" ref={emblaRef}>
          <div className="embla__container flex gap-4 md:gap-6">
            {movies.map((movie, idx) => (
              <div
                key={movie.id}
                className="embla__slide flex-[0_0_40%] sm:flex-[0_0_40%] md:flex-[0_0_25%] lg:flex-[0_0_16.666%] overflow-visible"
              >
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MovieSection;
