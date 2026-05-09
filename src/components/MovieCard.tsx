'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Play, Star, Crown } from 'lucide-react';
import { Movie, getMoviePoster, fetchMovieById } from '@/lib/api';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface MovieCardProps {
  movie: Movie;
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const [fullData, setFullData] = React.useState<Movie | null>(null);

  React.useEffect(() => {
    const getDetails = async () => {
      const hasGenre = movie.genre && (Array.isArray(movie.genre) ? movie.genre.length > 0 : true);
      const hasCountry = movie.country && (Array.isArray(movie.country) ? movie.country.length > 0 : true);

      if (!hasGenre || !hasCountry || !movie.language) {
        const data = await fetchMovieById(movie.id);
        if (data) setFullData(data);
      }
    };
    getDetails();
  }, [movie.id, movie.genre, movie.country, movie.language]);

  const displayMovie = fullData || movie;

  const formatList = (val: any) => {
    if (!val) return '';
    const list = Array.isArray(val) ? val : [val];
    const normalized = list.map(item => {
      const lower = item.toString().toLowerCase();
      if (
        lower.includes('united states') ||
        lower === 'usa' ||
        lower.includes('amerika') ||
        lower.includes('shtat') ||
        lower === 'us'
      ) {
        return 'AQSH';
      }
      return item;
    });
    return normalized.join(', ');
  };

  return (
    <div className="group/card cursor-pointer relative hover:z-50">
      <Link href={`/movie/${movie.id}`}>
        <motion.div
          whileHover={{ y: -10, scale: 1.05 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="relative aspect-[2/3] rounded-[1.2rem] md:rounded-[2rem] overflow-hidden group/poster z-10 shadow-2xl"
        >
          {/* Poster */}
          <div className="relative w-full h-full rounded-[1.2rem] md:rounded-[2rem] overflow-hidden border border-white/10">
            <img
              src={getMoviePoster(movie.id)}
              alt={movie.title}
              className="w-full h-full object-cover transform group-hover/card:scale-110 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-60 group-hover/card:opacity-40 transition-opacity duration-500" />
          </div>

          {/* Rating Badge */}
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xl border border-white/10 px-2.5 py-1.5 rounded-xl z-20 flex items-center gap-1.5 shadow-2xl transition-transform group-hover/card:scale-110">
            <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
            <span className="text-[10px] md:text-xs font-black text-white">
              {displayMovie.rating || '0.0'}
            </span>
          </div>

          {/* Exclusive Ribbon */}
          {displayMovie.is_exclusive && (
            <div className="absolute top-0 left-0 overflow-hidden w-20 h-20 z-20 pointer-events-none">
              <div className="absolute top-[12px] left-[-32px] w-[110px] bg-gradient-to-r from-amber-500 to-orange-600 -rotate-45 py-1 shadow-xl border-y border-white/20 flex items-center justify-center">
                <Crown className="w-[18px] h-[18px] text-white fill-white drop-shadow-md" />
              </div>
            </div>
          )}

          {/* Hover Info Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover/card:opacity-100 transition-all duration-500 flex flex-col justify-end p-4 md:p-6 z-20">
            <div className="transform translate-y-6 group-hover/card:translate-y-0 transition-transform duration-500 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-indigo-600 px-2 py-0.5 rounded text-[9px] md:text-[10px] font-black text-white uppercase shadow-lg shadow-indigo-600/20">{displayMovie.quality || 'HD'}</span>
                <span className="text-white/90 text-[10px] md:text-xs font-bold">{displayMovie.year}</span>
              </div>

              <div className="space-y-1">
                <p className="text-white/80 text-[10px] md:text-[12px] font-bold line-clamp-2 leading-tight">
                  {formatList(displayMovie.genre) || 'Janr yuklanmoqda...'}
                </p>

                <div className="flex flex-col gap-0.5">
                  {displayMovie.country && (
                    <p className="text-cyan-400 text-[9px] md:text-[11px] font-black uppercase tracking-wider line-clamp-1">
                      {formatList(displayMovie.country)}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-1">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/40 group-hover/card:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Title */}
        <div className="mt-3 px-1">
          <h3 className="text-sm md:text-base font-black text-white/90 leading-tight line-clamp-1 group-hover/card:text-indigo-400 transition-colors duration-300">
            {movie.title}
          </h3>
        </div>
      </Link>
    </div>
  );
};

export const MovieCardSkeleton = () => {
  return (
    <div className="space-y-3">
      <div className="relative aspect-[2/3] bg-white/5 rounded-[1.2rem] md:rounded-[2rem] overflow-hidden border border-white/10 animate-pulse">
        <div className="absolute top-3 right-3 w-10 h-6 bg-white/5 rounded-xl" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>
      <div className="px-1 space-y-2">
        <div className="h-4 bg-white/5 rounded-md w-3/4 animate-pulse" />
      </div>
    </div>
  );
};

export default MovieCard;
