'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp, Clock, Star, Play, Film, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { Movie, searchMovies, getMoviePoster } from '@/lib/api';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';
import MovieCard from './MovieCard';
import { Sparkles } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [actors, setActors] = useState<any[]>([]);

  const [canScrollMovies, setCanScrollMovies] = useState(false);
  const [canScrollActors, setCanScrollActors] = useState(false);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true
  });

  const [actorsRef, actorsApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true
  });

  const onSelect = useCallback((api: any, setter: (val: boolean) => void) => {
    if (!api) return;
    setter(api.canScrollPrev() || api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi, setCanScrollMovies);
    emblaApi.on('select', () => onSelect(emblaApi, setCanScrollMovies));
    emblaApi.on('reInit', () => onSelect(emblaApi, setCanScrollMovies));
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!actorsApi) return;
    onSelect(actorsApi, setCanScrollActors);
    actorsApi.on('select', () => onSelect(actorsApi, setCanScrollActors));
    actorsApi.on('reInit', () => onSelect(actorsApi, setCanScrollActors));
  }, [actorsApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  const actorPrev = useCallback(() => actorsApi && actorsApi.scrollPrev(), [actorsApi]);
  const actorNext = useCallback(() => actorsApi && actorsApi.scrollNext(), [actorsApi]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setActors([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchMovies(query);
        setResults(data || []);

        const allCast: any[] = [];
        data.forEach((movie: any) => {
          if (movie.cast && Array.isArray(movie.cast)) {
            allCast.push(...movie.cast);
          }
        });

        const actorMap = new Map();
        const lowerQuery = query.toLowerCase();

        allCast.forEach(actor => {
          if (actor && actor.name) {
            const name = actor.name.toLowerCase();
            if (name.includes(lowerQuery) && !actorMap.has(name)) {
              actorMap.set(name, actor);
            }
          }
        });

        setActors(Array.from(actorMap.values()));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-xl flex items-start justify-center p-4 md:p-8 pt-24 overflow-hidden"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="w-full max-w-5xl bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-6 md:p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,1)] relative flex flex-col gap-8 max-h-[85vh] overflow-y-auto overflow-x-hidden custom-scrollbar mt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

            <div className="relative flex items-center gap-4 border-b border-white/5 pb-6">
              <Search className="w-6 h-6 text-indigo-500" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Qidirish..."
                className="w-full bg-transparent text-xl md:text-3xl font-black text-white placeholder:text-white/10 outline-none"
              />
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X className="w-6 h-6 text-white/20 hover:text-white" />
              </button>
            </div>

            <div className="flex-1 flex flex-col gap-10">
              {query.trim() === '' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5" />
                      Trend
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {['Breaking Bad', 'Interstellar', 'John Wick'].map((item) => (
                        <button key={item} onClick={() => setQuery(item)} className="px-4 py-2 bg-white/5 hover:bg-indigo-500 border border-white/5 rounded-xl text-xs font-bold text-white/50 hover:text-white transition-all">
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-10">
                  {/* Kinolar - Faqat nomi mos kelsa chiqadi */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] flex items-center gap-2">
                        <Film className="w-3 h-3" />
                        {loading ? 'Yuklanmoqda...' : `Kinolar (${results.filter(m => m.title?.toLowerCase().includes(query.toLowerCase())).length})`}
                      </h4>
                      {results.filter(m => m.title?.toLowerCase().includes(query.toLowerCase())).length > 0 && canScrollMovies && (
                        <div className="flex gap-1">
                          <button onClick={scrollPrev} className="p-1.5 bg-white/5 rounded-lg text-white"><ChevronLeft className="w-4 h-4" /></button>
                          <button onClick={scrollNext} className="p-1.5 bg-white/5 rounded-lg text-white"><ChevronRight className="w-4 h-4" /></button>
                        </div>
                      )}
                    </div>

                    {results.filter(m => m.title?.toLowerCase().includes(query.toLowerCase())).length > 0 && (
                      <div className="embla overflow-hidden p-5 -m-5" ref={emblaRef}>
                        <div className="embla__container flex gap-5 p-5">
                          {results
                            .filter(m => m.title?.toLowerCase().includes(query.toLowerCase()))
                            .map((movie) => (
                            <div key={movie.id} className="embla__slide flex-[0_0_40%] md:flex-[0_0_180px] min-w-0">
                              <MovieCard movie={movie} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Aktyorlar - Kinolardan keyin */}
                  {actors.length > 0 && (
                    <div className={cn("space-y-5 pt-8 border-t border-white/5", results.filter(m => m.title?.toLowerCase().includes(query.toLowerCase())).length === 0 && "pt-0 border-t-0")}>
                      <div className="flex items-center justify-between px-2">
                        <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] flex items-center gap-2">
                          <User className="w-3 h-3" /> Aktyorlar ({actors.length})
                        </h4>
                        {canScrollActors && (
                          <div className="flex gap-1">
                            <button onClick={actorPrev} className="p-1.5 bg-white/5 rounded-lg text-white"><ChevronLeft className="w-4 h-4" /></button>
                            <button onClick={actorNext} className="p-1.5 bg-white/5 rounded-lg text-white"><ChevronRight className="w-4 h-4" /></button>
                          </div>
                        )}
                      </div>
                      <div className="embla overflow-hidden p-5 -m-5" ref={actorsRef}>
                        <div className="embla__container flex gap-6 md:gap-8 p-5">
                          {actors.map((actor, i) => (
                            <div 
                              key={i} 
                              onClick={() => { router.push(`/actor/${encodeURIComponent(actor.name)}`); onClose(); }}
                              className="embla__slide flex-[0_0_80px] md:flex-[0_0_100px] min-w-0 flex flex-col items-center gap-3 cursor-pointer group/actor"
                            >
                              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 border-white/5 relative shadow-xl transition-all duration-300 group-hover/actor:border-indigo-500 group-hover/actor:scale-110">
                                <div className="absolute inset-0 bg-indigo-500/20 opacity-0 group-hover/actor:opacity-100 transition-opacity flex items-center justify-center">
                                  <Sparkles className="w-6 h-6 text-white" />
                                </div>
                                {actor.profile_path ? (
                                  <img src={actor.profile_path} alt={actor.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full bg-white/5 flex items-center justify-center">
                                    <User className="w-6 h-6 text-white/10" />
                                  </div>
                                )}
                              </div>
                              <span className="text-[10px] font-black text-white/40 group-hover/actor:text-white text-center line-clamp-1 w-full uppercase transition-colors">
                                {actor.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {query.trim() !== '' && !loading && actors.length === 0 && results.filter(m => m.title?.toLowerCase().includes(query.toLowerCase())).length === 0 && (
                    <div className="text-center py-20 text-white/20 italic font-medium">Hech narsa topilmadi</div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
