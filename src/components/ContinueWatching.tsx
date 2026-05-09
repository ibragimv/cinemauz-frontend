'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Movie, fetchMovieById, getMovieBackdrop } from '@/lib/api';
import { motion } from 'framer-motion';
import { Play, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';

interface ContinueItem {
  movieId: string;
  season?: number;
  episode?: number;
  current: number;
  total: number;
  movie?: Movie;
}

const ContinueWatching = () => {
  const { user } = useAuthStore();
  const [items, setItems] = useState<ContinueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    const loadItems = async () => {
      try {
        const continueData: Record<string, ContinueItem> = {};

        const keys: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key?.startsWith('video_progress_')) {
            keys.push(key);
          }
        }

        for (const key of keys) {
          const urlStr = key.replace('video_progress_', '');
          try {
            const url = new URL(urlStr);
            const pathParts = url.pathname.split('/');
            const movieId = pathParts[pathParts.length - 1];

            if (!movieId) continue;

            const s = url.searchParams.get('s');
            const e = url.searchParams.get('e');
            const season = s ? parseInt(s) : undefined;
            const episode = e ? parseInt(e) : undefined;

            const rawProgress = localStorage.getItem(key);
            if (rawProgress) {
              const progress = JSON.parse(rawProgress);
              const newItem: ContinueItem = {
                movieId,
                season,
                episode,
                current: progress.current,
                total: progress.total
              };

              if (!continueData[movieId]) {
                continueData[movieId] = newItem;
              } else {
                const existing = continueData[movieId];
                const isNewer = (season || 0) > (existing.season || 0) ||
                  ((season || 0) === (existing.season || 0) && (episode || 0) > (existing.episode || 0));

                if (isNewer) {
                  continueData[movieId] = newItem;
                }
              }
            }
          } catch (e) {
            continue;
          }
        }

        const itemsList = Object.values(continueData);
        if (itemsList.length === 0) {
          if (isMounted) setLoading(false);
          return;
        }

        const enrichedItems: ContinueItem[] = [];
        for (const item of itemsList) {
          const movie = await fetchMovieById(item.movieId);
          if (movie && isMounted) {
            enrichedItems.push({ ...item, movie });
          }
        }

        if (isMounted) {
          setItems(enrichedItems);
          setLoading(false);
        }
      } catch (err) {
        console.error("ContinueWatching Load Error:", err);
        if (isMounted) setLoading(false);
      }
    };

    loadItems();
    return () => { isMounted = false; };
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!loading && items.length === 0) return null;

  return (
    <section className="relative py-12 space-y-6 overflow-hidden group/section">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
          <h2 className="text-lg md:text-xl font-black text-white uppercase tracking-tight">Ko'rishda davom eting</h2>
        </div>
      </div>

      <div className="relative">
        {items.length > 3 && (
          <>
            <button
              onClick={() => scroll('left')}
              className="absolute left-4 top-1/2 -translate-y-1/2 -mt-10 md:-mt-12 z-40 p-4 bg-black/40 backdrop-blur-xl rounded-full border border-white/5 text-white opacity-0 group-hover/section:opacity-100 transition-all hover:bg-indigo-500 hover:scale-110"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="absolute right-4 top-1/2 -translate-y-1/2 -mt-10 md:-mt-12 z-40 p-4 bg-black/40 backdrop-blur-xl rounded-full border border-white/5 text-white opacity-0 group-hover/section:opacity-100 transition-all hover:bg-indigo-500 hover:scale-110"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        <div
          ref={scrollRef}
          className="flex gap-4 md:gap-8 overflow-x-auto no-scrollbar scroll-smooth px-4 md:px-12 pb-8"
        >
          {loading ? (
            [1, 2, 3].map(i => (
              <div key={i} className="flex-shrink-0 w-[280px] md:w-[450px] aspect-video bg-white/5 animate-pulse rounded-[2rem] md:rounded-[2.5rem]" />
            ))
          ) : (
            items.map((item, idx) => {
              const isPremium = item.movie?.is_exclusive;
              const hasAccess = user?.subscription?.isActive;
              const href = (isPremium && !hasAccess)
                ? `/movie/${item.movieId}`
                : `/movie/${item.movieId}?autoplay=true${item.season ? `&s=${item.season}` : ''}${item.episode ? `&e=${item.episode}` : ''}`;

              return (
                <Link
                  key={idx}
                  href={href}
                  className="flex-shrink-0 w-[260px] md:w-[420px] group/card"
                >
                  <div className="relative aspect-video rounded-[1.8rem] md:rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl transition-all duration-500 group-hover/card:scale-[1.02] group-hover/card:border-white/20 group-hover/card:shadow-indigo-500/10">
                    <img
                      src={getMovieBackdrop(item.movieId)}
                      alt={item.movie?.title}
                      className="w-full h-full object-cover opacity-60 group-hover/card:opacity-90 transition-all duration-700 group-hover/card:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />

                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-white/10 backdrop-blur-md text-white rounded-full flex items-center justify-center border border-white/20 shadow-2xl transition-all duration-500 group-hover/card:bg-white group-hover/card:text-black group-hover/card:scale-110">
                        <Play className="w-5 h-5 md:w-6 md:h-6 fill-current ml-1" />
                      </div>
                    </div>

                    {/* Progress Bar - Minimalist Glow */}
                    <div className="absolute bottom-0 inset-x-0 h-1 md:h-1.5 bg-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(item.current / item.total) * 100}%` }}
                        className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 shadow-[0_0_15px_rgba(79,70,229,1)]"
                      />
                    </div>

                    {/* Time Badge */}
                    <div className="absolute top-4 right-4 px-2.5 py-1 md:px-3 md:py-1.5 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 flex items-center gap-1.5 md:gap-2">
                      <Clock className="w-2.5 h-2.5 md:w-3 h-3 text-indigo-400" />
                      <span className="text-[9px] md:text-[10px] font-black text-white tracking-widest">{formatTime(item.current)}</span>
                    </div>
                  </div>

                  <div className="mt-4 md:mt-6 px-2 md:px-4 space-y-1">
                    <h3 className="text-sm md:text-lg font-black text-white uppercase tracking-tight truncate group-hover/card:text-indigo-400 transition-colors">
                      {item.movie?.title}
                    </h3>
                    <div className="flex items-center gap-2 md:gap-3">
                      {item.season && (
                        <span className="text-[9px] md:text-[11px] font-black text-indigo-500 uppercase tracking-widest truncate max-w-[150px]">
                          {item.season}-fasl, {item.episode}-qism
                        </span>
                      )}
                      <span className="text-[8px] md:text-[10px] font-bold text-white/20 uppercase tracking-widest">
                        {Math.round((item.current / item.total) * 100)}%
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default ContinueWatching;
