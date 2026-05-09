'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Movie, getTrendingMovies } from '@/lib/api';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'framer-motion';
import { Trophy, Star } from 'lucide-react';
import { TrendingSkeleton } from './Skeletons';

const TrendingSection = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const directionRef = useRef(1); // 1: next, -1: prev

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true,
    breakpoints: {
      '(min-width: 1280px)': { active: false }
    }
  });

  useEffect(() => {
    const fetchTrending = async () => {
      const data = await getTrendingMovies();
      setMovies(data.slice(0, 3));
      setLoading(false);
    };
    fetchTrending();
  }, []);

  // Ping-Pong Autoplay Logic (1-2-3-2-1)
  useEffect(() => {
    if (!emblaApi || movies.length <= 1) return;

    const interval = setInterval(() => {
      if (!emblaApi.canScrollNext() && directionRef.current === 1) {
        directionRef.current = -1;
      } else if (!emblaApi.canScrollPrev() && directionRef.current === -1) {
        directionRef.current = 1;
      }

      if (directionRef.current === 1) {
        emblaApi.scrollNext();
      } else {
        emblaApi.scrollPrev();
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [emblaApi, movies]);

  if (loading) return <TrendingSkeleton />;
  if (movies.length === 0) return null;

  return (
    <section className="py-6 md:py-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 blur-[120px] -z-10" />

      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex items-center gap-4 mb-6 md:mb-4">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
            <Trophy className="w-5 h-5 md:w-6 md:h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl md:text-3xl font-black text-white tracking-tight uppercase">
              Haftalik <span className="text-primary">Trend</span>
            </h2>
            <p className="text-white/30 text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em]">Eng ko'p qidirilganlar</p>
          </div>
        </div>

        <div className="embla overflow-hidden" ref={emblaRef}>
          <div className="embla__container flex xl:grid xl:grid-cols-3 gap-4 xl:gap-8 mt-2 xl:mt-12">
            {movies.map((movie, index) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.8 }}
                className="embla__slide flex-[0_0_85%] sm:flex-[0_0_50%] lg:flex-[0_0_33.33%] xl:flex-none xl:w-full relative flex flex-col group"
              >
                <div className="relative flex items-center h-[280px]">
                  {/* Ranking Number - REFINED SIZE */}
                  <div className="absolute -left-2 md:-left-8 top-1/2 -translate-y-1/2 pointer-events-none select-none">
                    <span className="text-[220px] md:text-[300px] font-black leading-none tracking-tighter text-white/[0.05] group-hover:text-primary/20 transition-all duration-700 block drop-shadow-[0_0_40px_rgba(255,255,255,0.05)]">
                      {index + 1}
                    </span>
                  </div>

                  {/* Movie Poster - Custom Styled */}
                  <div className="relative z-10 ml-24 md:ml-32 transform group-hover:scale-105 group-hover:-translate-y-4 transition-all duration-700 w-[160px] md:w-[200px] aspect-[2/3] rounded-2xl overflow-hidden border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.9)]">
                    <img
                      src={movie.poster_path}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    {/* Rating Badge */}
                    <div className="absolute top-3 right-3 px-2.5 py-1.5 bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl flex items-center gap-1.5 shadow-2xl">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      <span className="text-[10px] font-black text-white">{movie.rating}</span>
                    </div>
                  </div>
                </div>

                {/* Movie Details - OUTSIDE THE CARD */}
                <div className="mt-8 ml-24 md:ml-32 space-y-1">
                  <h3 className="text-lg md:text-xl font-black text-white group-hover:text-primary transition-colors line-clamp-1 uppercase tracking-tighter">
                    {movie.title}
                  </h3>
                  <div className="flex items-center gap-3 text-[10px] font-black text-white/30 uppercase tracking-widest">
                    <span>{movie.year}</span>
                    <span className="w-1 h-1 bg-white/20 rounded-full" />
                    <span className="text-primary/60">{movie.genre?.[0]}</span>
                  </div>
                </div>

                {/* Decorative Glow behind each item */}
                <div className="absolute inset-0 bg-primary/5 blur-[80px] -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrendingSection;
