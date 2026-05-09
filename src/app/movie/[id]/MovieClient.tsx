'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CommentSection from '@/components/CommentSection';
import MovieCard from '@/components/MovieCard';
import { Movie, fetchMovieById, getMoviePoster, getMovieBackdrop, fetchRelatedMovies } from '@/lib/api';
import VideoPlayer from '@/components/VideoPlayer';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import useEmblaCarousel from 'embla-carousel-react';
import {
  Play,
  Star,
  Heart,
  Bookmark,
  Share2,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Layers,
  CheckCircle2,
  Users,
  X,
  Share,
  MessageCircle,
  Sparkles,
  Crown,
  Lock
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import ShareModal from '@/components/ShareModal';

const formatTime = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const EpisodeProgress = ({ streamUrl }: { streamUrl: string }) => {
  const [progress, setProgress] = useState<{ current: number, total: number } | null>(null);

  useEffect(() => {
    const updateProgress = () => {
      const saved = localStorage.getItem(`video_progress_${streamUrl}`);
      if (saved) {
        try {
          setProgress(JSON.parse(saved));
        } catch (e) { console.error(e); }
      } else {
        setProgress(null);
      }
    };

    updateProgress();
    const interval = setInterval(updateProgress, 2000);
    return () => clearInterval(interval);
  }, [streamUrl]);

  if (!progress) return null;

  const percent = (progress.current / progress.total) * 100;

  return (
    <div className="absolute bottom-0 inset-x-0 z-30">
      <div className="absolute bottom-4 right-6 flex items-center gap-1.5 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 text-[9px] font-black tracking-widest text-white/80">
        <span className="text-indigo-400">{formatTime(progress.current)}</span>
        <span className="text-white/20">/</span>
        <span>{formatTime(progress.total)}</span>
      </div>
      <div className="h-[3px] w-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.8)]"
        />
      </div>
    </div>
  );
};

export default function MovieClient({ initialMovie, id }: { initialMovie?: Movie | null, id: string }) {
  const router = useRouter();
  const [movie, setMovie] = useState<Movie | null>(initialMovie || null);
  const [loading, setLoading] = useState(!initialMovie);
  const [selectedSeason, setSelectedSeason] = useState(0);
  const [activeEpisode, setActiveEpisode] = useState<any>(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activePart, setActivePart] = useState<any>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [activeTab, setActiveTab] = useState<'cast' | 'comments' | 'about'>('cast');
  const [commentsCount, setCommentsCount] = useState(0);
  const [relatedMovies, setRelatedMovies] = useState<Movie[]>([]);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const playerRef = useRef<HTMLDivElement>(null);
  const episodeRef = useRef<HTMLDivElement>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true
  });

  const scrollPrev = React.useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = React.useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);


  const { user, toggleMovieStatus } = useAuthStore();

  useEffect(() => {
    if (user && id) {
      setIsLiked(user.likedMovies?.includes(id as string) || false);
      setIsBookmarked(user.savedMovies?.includes(id as string) || false);
    }
  }, [user, id]);

  useEffect(() => {
    if (isMinimized && playerRef.current) {
      setTimeout(() => {
        playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 500);
    }
  }, [isMinimized]);

  const searchParams = useSearchParams();
  const autoplay = searchParams.get('autoplay') === 'true';
  const sParam = searchParams.get('s');
  const eParam = searchParams.get('e');

  useEffect(() => {
    const loadMovie = async () => {
      if (id) {
        const [data, related] = await Promise.all([
          initialMovie ? Promise.resolve(initialMovie) : fetchMovieById(id as string),
          fetchRelatedMovies(id as string)
        ]);

        if (data?.seasons) {
          data.seasons.sort((a: any, b: any) => a.num - b.num);
        }
        setMovie(data);
        setRelatedMovies(related);

        const savedState = sessionStorage.getItem(`player_state_${id}`);

        if (autoplay) {
          setShowPlayer(true);
          setIsMinimized(false);
          try { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(e => console.log(e)); } catch (err) { }
          if (sParam && eParam && data?.seasons) {
            const sNum = parseInt(sParam);
            const eNum = parseInt(eParam);
            const seasonIdx = data.seasons.findIndex((s: any) => s.num === sNum);
            if (seasonIdx !== -1) {
              setSelectedSeason(seasonIdx);
              const ep = data.seasons[seasonIdx].episodes.find((ep: any) => ep.ep === eNum);
              if (ep) setActiveEpisode({ ...ep, season_num: sNum });
            }
          }
        } else if (savedState) {
          try {
            const state = JSON.parse(savedState);
            if (state.activeEpisode) setActiveEpisode(state.activeEpisode);
            if (state.activePart) setActivePart(state.activePart);
            if (state.showPlayer) setShowPlayer(state.showPlayer);
            if (state.isMinimized) setIsMinimized(state.isMinimized);
            if (state.selectedSeason !== undefined) setSelectedSeason(state.selectedSeason);
          } catch (e) { console.error(e); }
        } else {
          if (data?.type === 'series' && data.seasons?.[0]?.episodes?.[0]) {
            setActiveEpisode({ ...data.seasons[0].episodes[0], season_num: data.seasons[0].num });
          } else if (data?.type === 'movie' && data.parts?.[0]) {
            setActivePart(data.parts[0]);
          }
        }
        setLoading(false);
      }
    };
    loadMovie();
  }, [id, autoplay, sParam, eParam, initialMovie]);

  useEffect(() => {
    if (movie && !loading) {
      const state = { activeEpisode, activePart, showPlayer, isMinimized, selectedSeason };
      sessionStorage.setItem(`player_state_${id}`, JSON.stringify(state));
    }
    let isRefreshing = false;
    const handleBeforeUnload = () => { isRefreshing = true; };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (!isRefreshing) sessionStorage.removeItem(`player_state_${id}`);
    };
  }, [id, movie, activeEpisode, activePart, showPlayer, isMinimized, selectedSeason, loading]);

  const handleShare = () => {
    setShareModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08080a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!movie) return null;

  const scrollEpisodes = (direction: 'left' | 'right') => {
    if (episodeRef.current) {
      const scrollAmount = direction === 'left' ? -400 : 400;
      episodeRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const streamUrl = movie.type === 'movie'
    ? `http://localhost:3000/stream/${movie.id}`
    : activeEpisode
      ? `http://localhost:3000/stream/${movie.id}?s=${activeEpisode.season_num || 1}&e=${activeEpisode.ep}`
      : null;

  return (
    <main className="min-h-screen bg-[#08080a] text-white selection:bg-primary selection:text-white overflow-x-hidden">
      <Navbar />

      <section className="relative w-full min-h-[60vh] md:min-h-[80vh] overflow-hidden flex items-end">
        <div className="absolute inset-0 z-0">
          <motion.div
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="w-full h-full"
          >
            <img src={getMovieBackdrop(movie.id)} alt="" className="w-full h-full object-cover opacity-60 md:opacity-50" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08080a]/40 via-transparent to-transparent md:hidden" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a] via-transparent to-[#08080a]/20" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#08080a]/40 via-transparent to-transparent hidden md:block" />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 md:px-12 pt-40 pb-12 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="hidden lg:block relative aspect-[2/3] rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl"
            >
              <img src={getMoviePoster(movie.id)} alt={movie.title} className="w-full h-full object-cover" />
            </motion.div>

            <div className="space-y-6 pt-2">
              <div className="space-y-1">
                <h1 className="text-3xl md:text-5xl font-black tracking-tight">{movie.title}</h1>
                {movie.original_title && (
                  <p className="text-base md:text-lg text-white/30 font-bold italic">{movie.original_title}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-black text-white/40 uppercase tracking-widest">
                <span className="bg-white/5 px-2 py-1 rounded-md">{movie.year}</span>
                <span className="w-1 h-1 bg-white/20 rounded-full" />
                <div className="flex gap-2">
                  {(Array.isArray(movie.genre) ? movie.genre : [movie.genre]).map((g, i) => (
                    <span key={i}>{g}</span>
                  ))}
                </div>
                {movie.country && (
                  <>
                    <span className="w-1 h-1 bg-white/20 rounded-full" />
                    <span>{movie.country}</span>
                  </>
                )}
                {movie.type === 'movie' && movie.runtime && (
                  <>
                    <span className="w-1 h-1 bg-white/20 rounded-full" />
                    <span className="flex items-center gap-1.5">
                      {Math.floor(movie.runtime / 60)}s {movie.runtime % 60}m
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm md:text-base text-white/50 leading-relaxed max-w-3xl font-medium">
                {movie.description}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                {movie.is_premiere && (
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-indigo-500 px-3 py-1.5 rounded-xl shadow-lg shadow-indigo-500/20">
                    <Sparkles className="w-3 h-3 text-white" />
                    <span className="text-white">Eksklyuziv</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span>{movie.quality || 'FULL HD'}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  <Layers className="w-3 h-3 text-cyan-400" />
                  <span>{movie.language || 'O\'zbek'}</span>
                </div>
              </div>

              <div className="flex flex-col gap-6 pt-0">
                {movie.is_exclusive && !user?.subscription?.isActive ? (
                  <div className="space-y-4 max-w-md">
                    <div className="flex items-center gap-4 bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl backdrop-blur-md">
                      <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                        <Crown className="w-5 h-5 text-amber-500 fill-amber-500/20" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-white uppercase tracking-tight">Eksklyuziv Kontent</p>
                        <p className="text-xs font-medium text-white/50">Ushbu {movie.type === 'series' ? 'serialni' : 'filmni'} tomosha qilish uchun Premium obuna talab qilinadi.</p>
                      </div>
                    </div>
                    <button onClick={() => router.push('/profile?tab=payment')} className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:brightness-110 active:scale-95 shadow-xl shadow-orange-600/20">
                      <Sparkles className="w-4 h-4 fill-current" /> Obuna sotib olish
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => {
                        if (movie.type === 'movie' && !activePart && movie.parts?.[0]) setActivePart(movie.parts[0]);
                        else if (movie.type === 'series' && !activeEpisode && movie.seasons?.[0]?.episodes?.[0]) setActiveEpisode(movie.seasons[0].episodes[0]);
                        setShowPlayer(true);
                        setIsMinimized(false);
                        try { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(e => console.log(e)); } catch (err) { }
                      }}
                      className="flex items-center gap-3 bg-white text-black px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:scale-105 active:scale-95 shadow-xl shadow-white/5"
                    >
                      <Play className="w-4 h-4 fill-current" /> Tomosha qilish
                    </button>
                    <div className="flex items-center gap-2">
                      <button onClick={async () => { if (!user) return useAuthStore.getState().setAuthModalOpen(true); await toggleMovieStatus(id as string, 'like'); }} className={`p-3.5 rounded-2xl border transition-all ${isLiked ? 'bg-red-500 border-red-500 text-white' : 'bg-white/5 border-white/10 text-white/40'}`}>
                        <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                      </button>
                      <button onClick={async () => { if (!user) return useAuthStore.getState().setAuthModalOpen(true); await toggleMovieStatus(id as string, 'save'); }} className={`p-3.5 rounded-2xl border transition-all ${isBookmarked ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-white/40'}`}>
                        <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                      <button onClick={handleShare} className="p-3.5 bg-white/5 border border-white/10 rounded-2xl text-white/40 hover:text-white transition-all"><Share2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence mode="wait">
        {showPlayer && streamUrl && (
          <div ref={playerRef} className={cn("transition-all duration-1000 ease-in-out", isMinimized ? "relative z-20 py-8 w-full max-w-[1440px] mx-auto px-4 md:px-12" : "fixed inset-0 z-[1000] bg-black")}>
            <VideoPlayer
              src={streamUrl}
              poster={movie.backdrop || movie.poster_path}
              title={movie.title}
              subtitle={movie.type === 'series' && activeEpisode ? `${movie.seasons?.[selectedSeason]?.num || selectedSeason + 1}-mavsum, ${activeEpisode.num || activeEpisode.ep}-qism` : undefined}
              isMinimized={isMinimized}
              onMinimize={() => setIsMinimized(true)}
              onClose={() => { setShowPlayer(false); setIsMinimized(false); }}
              seasons={movie.seasons}
              activeEpisode={activeEpisode}
              onEpisodeSelect={(ep, seasonNum) => {
                const seasonIdx = movie.seasons?.findIndex((s: any) => s.num === seasonNum) ?? 0;
                setSelectedSeason(seasonIdx);
                setActiveEpisode({ ...ep, season_num: seasonNum });
              }}
            />
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-12 pb-4 space-y-10">
        {movie.type === 'series' && (
          <div className="space-y-8">
            <div className="flex items-center gap-6 border-b border-white/5 overflow-x-auto no-scrollbar">
              {movie.seasons?.map((season, idx) => (
                <button key={idx} onClick={() => setSelectedSeason(idx)} className="relative pb-4 flex flex-col items-start min-w-fit group transition-all">
                  <span className={`text-lg font-black transition-colors ${selectedSeason === idx ? 'text-white' : 'text-white/20 group-hover:text-white/60'}`}>{season.num}-mavsum</span>
                  {selectedSeason === idx && <motion.div layoutId="seasonBar" className="absolute bottom-0 left-0 w-full h-[2px] bg-primary rounded-full" />}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">{movie.seasons?.[selectedSeason]?.episodes?.length || 0} ta qism mavjud</span>
              </div>
              <div className="relative group/carousel">
                <div ref={episodeRef} className="flex gap-6 overflow-x-auto no-scrollbar py-8 px-2 scroll-smooth">
                  {movie.seasons?.[selectedSeason]?.episodes?.map((ep: any, idx: number) => {
                    const currentEpNum = ep.num || ep.ep || idx + 1;
                    const activeEpNum = activeEpisode?.num || activeEpisode?.ep || -1;
                    const isActive = showPlayer && Number(activeEpNum) === Number(currentEpNum) && Number(activeEpisode?.season_num) === Number(movie.seasons?.[selectedSeason]?.num || selectedSeason + 1);
                    return (
                      <motion.div
                        key={idx}
                        whileHover={!(movie.is_exclusive && !user?.subscription?.isActive) ? { scale: 1.02 } : {}}
                        onClick={() => {
                          if (movie.is_exclusive && !user?.subscription?.isActive) { router.push('/profile?tab=payment'); return; }
                          setActiveEpisode({ ...ep, season_num: movie.seasons?.[selectedSeason]?.num || selectedSeason + 1 });
                          setShowPlayer(true);
                        }}
                        className={cn("relative flex-shrink-0 w-[260px] md:w-[320px] aspect-video rounded-3xl overflow-hidden cursor-pointer group/ep shadow-xl transition-all duration-500", isActive ? "border-4 border-indigo-500 shadow-[0_0_40px_rgba(79,70,229,0.6)] scale-[1.05] z-10" : cn("border-2 border-white/5", !(movie.is_exclusive && !user?.subscription?.isActive) && "hover:border-white/20"))}
                      >
                        <img src={getMovieBackdrop(movie.id)} alt="" className={cn("w-full h-full object-cover transition-all duration-700", isActive ? "opacity-100 blur-0" : (movie.is_exclusive && !user?.subscription?.isActive) ? "opacity-60 blur-[1px]" : "opacity-70 blur-[2px] group-hover/ep:blur-0")} />
                        <div className={cn("absolute inset-0 transition-all", isActive ? "bg-indigo-500/10" : (movie.is_exclusive && !user?.subscription?.isActive) ? "bg-black/40" : "bg-black/20 group-hover/ep:bg-black/10")} />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className={cn("text-7xl font-black transition-all", isActive ? "text-white opacity-100" : "text-white/40 group-hover/ep:text-white/60")}>{ep.num || idx + 1}</span>
                        </div>
                        {isActive && <div className="absolute top-4 right-6"><div className="bg-indigo-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg uppercase tracking-widest animate-pulse">Ko'rilmoqda</div></div>}
                        <div className={cn("absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-500 bg-primary/10", !(movie.is_exclusive && !user?.subscription?.isActive) && "group-hover/ep:opacity-100")}>
                          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-2xl">
                            {movie.is_exclusive && !user?.subscription?.isActive ? <Lock className="w-4 h-4 text-amber-500" /> : <Play className="w-4 h-4 fill-black text-black ml-0.5" />}
                          </div>
                        </div>
                        {movie.is_exclusive && !user?.subscription?.isActive && <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none"><div className="bg-amber-500/20 p-3 rounded-full border border-amber-500/30"><Lock className="w-6 h-6 text-amber-500" /></div></div>}
                        <div className="absolute bottom-4 left-6 z-20"><p className={cn("text-xs font-black tracking-widest uppercase transition-colors", isActive ? "text-indigo-400" : "text-white")}>{ep.num || idx + 1}-qism</p></div>
                        <EpisodeProgress streamUrl={movie.type === 'series' ? `http://localhost:3000/stream/${movie.id}?s=${movie.seasons?.[selectedSeason]?.num || selectedSeason + 1}&e=${ep.ep}` : `http://localhost:3000/stream/${movie.id}`} />
                      </motion.div>
                    );
                  })}
                </div>
                <button onClick={() => scrollEpisodes('left')} className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-all -ml-6 border border-white/10"><ChevronLeft className="w-6 h-6" /></button>
                <button onClick={() => scrollEpisodes('right')} className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-all -mr-6 border border-white/10"><ChevronRight className="w-6 h-6" /></button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-0">
        <div className="bg-transparent md:bg-white/[0.02] md:border border-white/5 rounded-[1.5rem] p-0 md:p-6 backdrop-blur-none md:backdrop-blur-2xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <Star className="w-6 h-6 text-indigo-500 fill-indigo-500" />
              <h3 className="text-[13px] font-black uppercase tracking-[0.2em] text-white whitespace-nowrap">Baho bering</h3>
            </div>
            <div className="flex items-center gap-0.5 md:gap-2.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                <button key={star} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} onClick={() => setUserRating(star)} className="relative group grid place-items-center w-9 h-9 md:w-10 md:h-10">
                  <Star className={`col-start-1 row-start-1 w-8 h-8 md:w-10 md:h-10 transition-all duration-300 ${(hoverRating || userRating) >= star ? 'fill-indigo-500 text-indigo-500 drop-shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'text-white/5 hover:text-white/10'}`} />
                  <span className={`col-start-1 row-start-1 relative z-10 text-[12px] md:text-[13px] font-black pointer-events-none transition-colors leading-none ${(hoverRating || userRating) >= star ? 'text-white' : 'text-white/40'}`}>{star}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 pl-6 border-l border-white/5 hidden md:flex">
              <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Reyting</span>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black text-white">{movie?.rating || '8.5'}</span>
                <span className="text-[17px] font-bold text-white/20 uppercase">/ 10</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-12 pb-0">
        <div className="grid grid-cols-1 xl:grid-cols-[850px_1fr] gap-16 items-start">
          <div className="space-y-12 order-2 xl:order-1">
            <div className="flex items-center gap-8 md:gap-12 border-b border-white/5 overflow-x-auto no-scrollbar">
              {[
                { id: 'cast', label: 'Ijodiy jamoa' },
                { id: 'comments', label: 'Izohlar', count: true },
                { id: 'about', label: movie.type === 'series' ? 'Serial haqida' : 'Kino haqida' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "relative pb-4 flex items-center gap-2 text-[10px] md:text-[12px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap",
                    activeTab === tab.id ? "text-white" : "text-white/20 hover:text-white/60"
                  )}
                >
                  {tab.label}
                  {tab.count && <span className="px-1.5 py-0.5 rounded-md bg-white/5 text-[9px] text-white/40">{tab.id === 'comments' ? commentsCount : '0'}</span>}
                  {activeTab === tab.id && <motion.div layoutId="tabUnderline" className="absolute bottom-0 left-0 w-full h-[3px] bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.5)]" />}
                </button>
              ))}
            </div>

            <div className="overflow-hidden w-full">
              <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.7}
                dragMomentum={false}
                animate={{ x: activeTab === 'cast' ? '0%' : activeTab === 'comments' ? '-33.333%' : '-66.666%' }}
                transition={{ type: "spring", stiffness: 400, damping: 40, mass: 0.8 }}
                onDragEnd={(e, { offset, velocity }) => {
                  const swipe = offset.x;
                  const swipeThreshold = 30;
                  const tabsOrder: ('cast' | 'comments' | 'about')[] = ['cast', 'comments', 'about'];
                  const currentIndex = tabsOrder.indexOf(activeTab);
                  if (swipe < -swipeThreshold && currentIndex < tabsOrder.length - 1) setActiveTab(tabsOrder[currentIndex + 1]);
                  else if (swipe > swipeThreshold && currentIndex > 0) setActiveTab(tabsOrder[currentIndex - 1]);
                }}
                className="flex w-[300%] cursor-grab active:cursor-grabbing touch-pan-y items-start"
              >
                <div className={cn("w-[33.333%] px-0.5", activeTab !== 'cast' && "h-0 overflow-hidden invisible")}>
                  <div className="space-y-6">
                    <div className="relative group/cast">
                      <div className="flex gap-8 py-6 overflow-x-auto no-scrollbar scroll-smooth">
                        {movie.cast?.map((person, idx) => (
                          <div key={idx} onClick={() => router.push(`/actor/${encodeURIComponent(person.name)}`)} className="flex-shrink-0 flex flex-col items-center gap-4 group/person w-28 cursor-pointer">
                            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-2 border-white/5 transition-all duration-300 group-hover/person:border-indigo-500 group-hover/person:scale-110 shadow-lg relative">
                              <div className="absolute inset-0 bg-indigo-500/20 opacity-0 group-hover/person:opacity-100 transition-opacity flex items-center justify-center"><Sparkles className="w-5 h-5 text-white" /></div>
                              {person.profile_path ? <img src={person.profile_path} alt={person.name} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-white/5 flex items-center justify-center text-[10px] font-black text-white/20 uppercase">Cast</div>}
                            </div>
                            <p className="text-[10px] md:text-[11px] font-black text-white/40 truncate w-full text-center group-hover/person:text-white transition-colors uppercase tracking-tight">{person.name}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className={cn("w-[33.333%] px-0.5", activeTab !== 'comments' && "h-0 overflow-hidden invisible")}>
                  <CommentSection movieId={id as string} onCountChange={setCommentsCount} />
                </div>

                <div className={cn("w-[33.333%] px-0.5", activeTab !== 'about' && "h-0 overflow-hidden invisible")}>
                  <div className="space-y-12">
                    <div className="space-y-12">
                      <div className="space-y-8">
                        <div className="space-y-4">
                          <h4 className="text-[10px] font-black uppercase text-indigo-400 tracking-[0.3em]">Hikoya mavzusi</h4>
                          <p className="text-lg md:text-xl leading-relaxed text-white/80 font-medium italic">"{movie.description}"</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {(Array.isArray(movie.genre) ? movie.genre : (movie.genre ? [movie.genre] : [])).map((g: string) => (
                            <span key={g} className="px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-black uppercase text-indigo-400 tracking-wider">{g}</span>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-8 py-12 border-y border-white/5">
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Mamlakat</span>
                          <p className="text-white font-bold">{Array.isArray(movie.country) ? movie.country.join(', ') : (movie.country || 'Noma\'lum')}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Yil</span>
                          <p className="text-white font-bold">{movie.year || 'Noma\'lum'}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Davomiyligi</span>
                          <p className="text-white font-bold">{(() => { const raw = movie.runtime || (typeof movie.duration === 'string' ? parseInt(movie.duration) : movie.duration); if (raw && !isNaN(raw)) { const h = Math.floor(raw / 60); const m = raw % 60; return `${h} s ${m} m`; } return movie.duration || 'Noma\'lum'; })()}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Sifati</span>
                          <p className="text-indigo-400 font-bold tracking-tighter">{movie.quality || 'HD'}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Tili</span>
                          <p className="text-white font-bold">{Array.isArray(movie.languages) ? movie.languages.join(', ') : (movie.languages || movie.language || 'O\'zbekcha')}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Yosh chegarasi</span>
                          <p className="text-white font-bold">{movie.age_limit ? `${movie.age_limit}+` : '12+'}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Rejissyor</span>
                          <p className="text-white font-bold">{movie.director || 'Noma\'lum'}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[12px] font-black uppercase text-white/20 tracking-widest">Studiyasi</span>
                          <p className="text-white font-bold">{movie.studio || 'Noma\'lum'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <aside className="sticky top-24 space-y-8 order-1 xl:order-2">
            <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-white/5 overflow-hidden relative group">
              <Sparkles className="absolute -right-4 -top-4 w-24 h-24 text-white/5 group-hover:scale-110 transition-transform" />
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">Premium</p>
              <h4 className="text-white font-bold leading-tight mb-4">Reklamasiz va yuqori sifatda tomosha qiling</h4>
              <button onClick={() => router.push('/profile?tab=payment')} className="text-[10px] font-black uppercase tracking-widest text-white underline underline-offset-4 hover:text-indigo-400 transition-colors">Batafsil</button>
            </div>
          </aside>
        </div>
      </div>

      {relatedMovies.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 md:px-12 pt-12 pb-24 space-y-10 group/related">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">Sizga yoqishi mumkin</h2>
          </div>

          <div className="relative group/carousel">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex -ml-6 py-4">
                {relatedMovies.map((m) => (
                  <div key={m.id} className="flex-[0_0_50%] sm:flex-[0_0_33.333%] md:flex-[0_0_25%] lg:flex-[0_0_20%] pl-6">
                    <MovieCard movie={m} />
                  </div>
                ))}
              </div>
            </div>

            {/* Carousel Arrows - Side Positioned */}
            <button
              onClick={scrollPrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 -ml-6 md:-ml-8 w-12 h-12 md:w-14 md:h-14 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 flex items-center justify-center transition-all opacity-0 group-hover/carousel:opacity-100 hover:bg-indigo-600 hover:border-indigo-500 hover:scale-110 active:scale-90 z-30 hidden md:flex"
            >
              <ChevronLeft className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 -mr-6 md:-mr-8 w-12 h-12 md:w-14 md:h-14 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 flex items-center justify-center transition-all opacity-0 group-hover/carousel:opacity-100 hover:bg-indigo-600 hover:border-indigo-500 hover:scale-110 active:scale-90 z-30 hidden md:flex"
            >
              <ChevronRight className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </button>
          </div>
        </section>
      )}

      <ShareModal 
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title={movie.title}
        url={typeof window !== 'undefined' ? window.location.href : ''}
      />
      <Footer />
    </main>
  );
}
