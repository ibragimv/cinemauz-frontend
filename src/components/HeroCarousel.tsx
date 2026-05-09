'use client';

import React, { useEffect, useState, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, ChevronLeft, ChevronRight, Star, Calendar, Film } from 'lucide-react';
import { Movie, fetchMovies, fetchMovieById, getMovieBackdrop } from '@/lib/api';
import { cn } from '@/lib/utils';
import { HeroSkeleton } from './Skeletons';

const HeroCarousel = () => {
  const [mounted, setMounted] = useState(false);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 40, align: 'center' },
    [Autoplay({ delay: 8000, stopOnInteraction: false })]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    setMounted(true);
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  useEffect(() => {
    const load = async () => {
      try {
        // Premyeralarni maxsus so'rov bilan olamiz (limitni katta qilamizki hammasi kelsin)
        const premiereMovies = await fetchMovies({ is_premiere: true, limit: 100 });
        
        // Agar premyeralar bo'lmasa, eng yangi 10 ta kinoni olamiz
        const finalList = premiereMovies.length > 0 
          ? premiereMovies 
          : (await fetchMovies({ limit: 10 }));

        // Har bir kino uchun Backdropni olish uchun /movie/:id ga so'rov yuboramiz
        const detailedMovies = await Promise.all(
          finalList.map(async (m) => {
            const full = await fetchMovieById(m.id);
            return full || m;
          })
        );

        setMovies(detailedMovies);
      } catch (err) {
        console.error('Carousel Load Error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (!mounted) return null;
  if (loading) return <HeroSkeleton />;
  if (movies.length === 0) return null;

  return (
    <div className="relative w-full max-w-full h-auto z-30 select-none overflow-hidden group">
      {/* Atmospheric Background Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={movies[selectedIndex]?.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0"
          >
            {movies[selectedIndex] && (
              <img
                src={movies[selectedIndex].backdrop || getMovieBackdrop(movies[selectedIndex].id)}
                alt=""
                className="w-full h-full object-cover blur-[80px] opacity-40 scale-105"
              />
            )}
            <div className="absolute inset-0 bg-black/80" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Carousel Wrapper */}
      <div className="embla relative z-20 pt-32 md:pt-24 pb-8 md:pb-12 overflow-hidden" ref={emblaRef}>
        <div className="embla__container h-[55vh] md:h-[65vh] flex">
          {movies.map((movie, index) => (
            <div
              key={movie.id}
              className="embla__slide flex-[0_0_80%] md:flex-[0_0_75%] px-1.5 md:px-4 h-full relative"
            >
              <div className={cn(
                "w-full h-full relative rounded-[2rem] md:rounded-[3.5rem] overflow-hidden glass-card border border-white/10 transition-all duration-700",
                selectedIndex === index ? "scale-100 opacity-100 shadow-[0_0_100px_rgba(0,0,0,0.8)]" : "scale-[0.92] opacity-40"
              )}>
                {/* Slide Backdrop */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={movie.backdrop || getMovieBackdrop(movie.id)}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: 'center 20%' }}
                  />
                  {/* Cinematic Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent z-10" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent z-10" />
                </div>

                {/* Info Content Overlay */}
                <div className="absolute inset-0 z-20 flex flex-col justify-end p-5 md:p-16">
                  <div className="max-w-5xl">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={selectedIndex === index ? { opacity: 1, y: 0 } : {}}
                      className="flex flex-wrap items-center gap-2 mb-3 md:mb-6"
                    >
                      {movie.is_premiere && (
                        <div className="bg-primary/20 backdrop-blur-xl border border-primary/30 px-2 md:px-4 py-1 rounded-full flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                          <span className="text-white font-black text-[10px] md:text-xs uppercase tracking-widest">Premyera</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 bg-yellow-500/10 backdrop-blur-xl border border-yellow-500/20 px-2 md:px-3 py-1 md:py-1.5 rounded-lg">
                        <Star className="w-3 md:w-3.5 h-3 md:h-3.5 fill-yellow-500 text-yellow-500" />
                        <span className="text-white font-black text-xs md:text-base">{movie.rating || 'N/A'}</span>
                      </div>
                    </motion.div>

                    {/* Beautiful Meta (Optimized for mobile) */}
                    <div className="flex flex-col gap-2 md:gap-2.5">
                      <div className="flex items-center gap-2 md:gap-3">
                        <Calendar className="w-3 md:w-4 h-3 md:h-4 text-indigo-400" />
                        <span className="text-sm md:text-2xl font-black text-white/90 tracking-tighter">{movie.year}</span>
                      </div>

                      <div className="flex items-center gap-2 md:gap-3">
                        <Film className="w-3 md:w-4 h-3 md:h-4 text-cyan-400" />
                        <span className="text-xs md:text-lg font-bold text-white/70 line-clamp-1">
                          {Array.isArray(movie.genre) ? movie.genre.join('  •  ') : movie.genre}
                        </span>
                      </div>
                    </div>

                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mt-3 md:mt-6 mb-4 md:mb-8 tracking-tighter leading-[0.95] drop-shadow-2xl">
                      {movie.title}
                    </h1>

                    <div className="flex items-center gap-3 md:gap-4">
                      <button className="flex items-center gap-2.5 md:gap-3 bg-primary hover:bg-primary/90 text-white px-7 md:px-8 py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black text-sm md:text-[18px] transition-all active:scale-95 shadow-2xl shadow-primary/30">
                        <Play className="w-4 md:w-5 h-4 md:h-5 fill-white" />
                        Tomosha qilish
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Controls */}
      <button
        onClick={scrollPrev}
        className="absolute left-6 md:left-10 top-1/2 -translate-y-1/2 z-40 p-3.5 bg-white/5 hover:bg-primary/20 backdrop-blur-xl border border-white/10 rounded-full text-white transition-all duration-300 active:scale-90 hidden md:flex items-center justify-center group/btn hover:border-primary/50 opacity-0 group-hover:opacity-100"
      >
        <ChevronLeft className="w-5 h-5 group-hover/btn:-translate-x-0.5 transition-transform" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-6 md:right-10 top-1/2 -translate-y-1/2 z-40 p-3.5 bg-white/5 hover:bg-primary/20 backdrop-blur-xl border border-white/10 rounded-full text-white transition-all duration-300 active:scale-90 hidden md:flex items-center justify-center group/btn hover:border-primary/50 opacity-0 group-hover:opacity-100"
      >
        <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-0.5 transition-transform" />
      </button>

      {/* Progress Indicators */}
      <div className="absolute bottom-16 md:bottom-24 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 md:gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        {movies.map((_, index) => (
          <button
            key={index}
            onClick={() => emblaApi?.scrollTo(index)}
            className={cn(
              "h-1 md:h-1.5 transition-all duration-500 rounded-full",
              selectedIndex === index
                ? "w-8 md:w-12 bg-primary"
                : "w-2 md:w-3 bg-white/20 hover:bg-white/40"
            )}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;
