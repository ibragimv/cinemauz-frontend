'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Film, Loader2, Sparkles, Star } from 'lucide-react';
import Navbar from '@/components/Navbar';
import MovieCard from '@/components/MovieCard';
import { Movie, fetchMovies } from '@/lib/api';

export default function ActorPage() {
  const { name } = useParams();
  const actorName = decodeURIComponent(name as string);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [actorImage, setActorImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchActorMovies = async () => {
      try {
        setLoading(true);
        // Use the existing fetchMovies helper with the actor filter
        const fetchedMovies = await fetchMovies({ actor: actorName, limit: 100 });

        setMovies(fetchedMovies);

        // Try to find the actor's image from the cast list of any of their movies
        for (const movie of fetchedMovies) {
          const actor = movie.cast?.find((c: any) => c.name.toLowerCase() === actorName.toLowerCase());
          if (actor?.profile_path || actor?.img) {
            setActorImage(actor.profile_path || `https://image.tmdb.org/t/p/w500${actor.img}`);
            break;
          }
        }
      } catch (err) {
        console.error('Actor movies fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchActorMovies();
  }, [actorName]);

  return (
    <div className="min-h-screen bg-[#060608] text-white">
      <Navbar />

      <main className="pt-28 pb-20 px-6 md:px-12 max-w-7xl mx-auto">
        {/* Actor Profile Header - Compacted */}
        <section className="relative mb-16">
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
            {/* Avatar with Glow - Smaller */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-indigo-600 rounded-full blur-[40px] opacity-20" />
              <div className="relative w-36 h-36 md:w-48 md:h-48 rounded-full p-1.5 border border-white/10 bg-gradient-to-tr from-white/5 to-transparent overflow-hidden">
                <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#060608] shadow-2xl relative">
                  {actorImage ? (
                    <img
                      src={actorImage}
                      alt={actorName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-white/5 flex items-center justify-center">
                      <User className="w-12 h-12 text-white/10" />
                    </div>
                  )}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 p-2.5 bg-indigo-600 rounded-2xl shadow-xl">
                <Star className="w-4 h-4 text-white fill-current" />
              </div>
            </motion.div>

            {/* Info - Smaller Text */}
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="text-center md:text-left space-y-3"
            >
              <div className="flex items-center justify-center md:justify-start gap-3">
                <span className="px-3 py-1 bg-indigo-600/10 text-indigo-400 text-[9px] font-black uppercase tracking-[0.3em] rounded-full border border-indigo-500/20">
                  Aktyor
                </span>
              </div>
              <h1 className="text-4xl md:text-4xl font-black tracking-tighter uppercase leading-none">
                {actorName}
              </h1>
              <div className="flex items-center justify-center md:justify-start gap-8 pt-2">
                <div className="flex flex-col">
                  <span className="text-white/20 text-[9px] font-black uppercase tracking-widest">Filmlar</span>
                  <span className="text-2xl font-black text-indigo-500">{movies.length} ta</span>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <div className="flex flex-col">
                  <span className="text-white/20 text-[9px] font-black uppercase tracking-widest">Mashhur janr</span>
                  <span className="text-sm font-bold text-white/60">
                    {[...new Set(movies.flatMap(m => m.genre))].slice(0, 1).join(', ') || 'N/A'}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Movies Grid */}
        <section className="space-y-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/5 rounded-xl border border-white/10">
              <Film className="w-5 h-5 text-indigo-400" />
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tighter uppercase">U qatnashgan <span className="text-indigo-500">filmlar</span></h2>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              <p className="text-white/20 font-black text-[10px] uppercase tracking-[0.4em]">Yuklanmoqda...</p>
            </div>
          ) : movies.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {movies.map((movie, idx) => (
                <motion.div
                  key={movie.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <MovieCard movie={movie} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white/5 rounded-[2rem] p-16 text-center border border-white/5">
              <Sparkles className="w-10 h-10 text-white/5 mx-auto mb-4" />
              <p className="text-white/30 text-sm font-medium tracking-wide">Bu aktyor ishtirokidagi filmlar topilmadi.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
