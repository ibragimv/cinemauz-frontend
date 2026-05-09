'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MovieCard from '@/components/MovieCard';
import { Movie, fetchMovies, fetchFilters, FilterOptions } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, RotateCcw, X, Check } from 'lucide-react';

const CustomDropdown = ({ label, options, selected, onSelect }: any) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between gap-3 px-4 md:px-6 py-4 rounded-2xl border transition-all duration-300 w-full lg:w-auto lg:min-w-[180px] ${isOpen ? 'bg-white/10 border-primary shadow-[0_0_20px_rgba(99,102,241,0.2)]' : 'bg-white/5 border-white/10 hover:border-white/20'
          }`}
      >
        <span className={`text-sm font-bold truncate pr-2 ${selected ? 'text-white' : 'text-white/40'}`}>
          {selected || label}
        </span>
        <ChevronDown className={`w-4 h-4 text-white/40 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full left-0 mt-2 w-full bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl p-2 z-50 backdrop-blur-xl"
            >
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                {options.map((opt: any) => (
                  <button
                    key={opt}
                    onClick={() => {
                      onSelect(opt.toString() === selected?.toString() ? null : opt);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${selected?.toString() === opt.toString() ? 'bg-primary text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
                      }`}
                  >
                    {opt}
                    {selected?.toString() === opt.toString() && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function SeriesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);

  const [filters, setFilters] = useState({
    year: null,
    genre: null,
    country: null,
    language: null,
    quality: null,
    is_exclusive: null
  });

  // Load Filter Options
  useEffect(() => {
    const loadFilters = async () => {
      const data = await fetchFilters();
      setFilterOptions(data);
    };
    loadFilters();
  }, []);

  // Main Load Movies Logic
  const loadMovies = useCallback(async (currentFilters: any, query: string) => {
    setLoading(true);
    const data = await fetchMovies({
      q: query,
      type: 'series', // Faqat seriallarni yuklash
      year: currentFilters.year,
      genre: currentFilters.genre,
      country: currentFilters.country,
      language: currentFilters.language,
      quality: currentFilters.quality,
      is_exclusive: currentFilters.is_exclusive === 'Obuna' ? true : currentFilters.is_exclusive === 'Obunasiz' ? false : null,
      limit: 50
    });
    setMovies(data);
    setLoading(false);
  }, []);

  // Effect for filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      loadMovies(filters, searchQuery);
    }, searchQuery ? 500 : 0); // Debounce search

    return () => clearTimeout(timer);
  }, [filters, searchQuery, loadMovies]);

  // Global loading bar trigger
  useEffect(() => {
    if (loading) {
      window.dispatchEvent(new Event('topLoaderStart'));
    } else {
      window.dispatchEvent(new Event('topLoaderStop'));
    }
  }, [loading]);

  const resetFilters = () => {
    setFilters({
      year: null,
      genre: null,
      country: null,
      language: null,
      quality: null,
      is_exclusive: null
    });
    setSearchQuery('');
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== null) || searchQuery !== '';

  return (
    <main className="min-h-screen bg-[#050505]">
      <Navbar />

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-32 pb-20">
        {/* Search Header */}
        <div className="space-y-4 mb-6">
          <div className="space-y-1">
            <h1 className="text-xl md:text-3xl font-black text-white tracking-tighter uppercase">
              Barcha <span className="text-primary">Seriallar</span>
            </h1>
            <p className="text-white/40 text-xs md:text-sm font-medium tracking-wide">Eng sara seriallar katalogimizdan o'zingizga yoqqanini qidiring va filtrlang</p>
          </div>

          <div className="relative group">
            <div className="absolute inset-0 bg-primary/5 blur-[40px] opacity-0 group-focus-within:opacity-100 transition-opacity duration-1000" />
            <div className="relative flex items-center bg-white/5 border border-white/10 rounded-xl px-5 py-3 group-focus-within:border-primary/50 transition-all duration-500 backdrop-blur-xl h-[56px]">
              <Search className="w-5 h-5 text-white/20 group-focus-within:text-primary transition-colors flex-shrink-0" />
              <input
                type="text"
                placeholder="Serial nomini kiriting..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none text-base md:text-lg font-bold text-white placeholder:text-white/10 px-4 min-w-0"
              />
              <div className="flex items-center justify-center w-8 h-8 flex-shrink-0">
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white/40 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="flex flex-col gap-6 mb-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:flex lg:flex-wrap items-center gap-3 md:gap-4">
            <CustomDropdown
              label="Yil"
              options={filterOptions?.years || []}
              selected={filters.year}
              onSelect={(val: any) => setFilters({ ...filters, year: val })}
            />
            <CustomDropdown
              label="Janr"
              options={filterOptions?.genres || []}
              selected={filters.genre}
              onSelect={(val: any) => setFilters({ ...filters, genre: val })}
            />
            <CustomDropdown
              label="Davlat"
              options={filterOptions?.countries || []}
              selected={filters.country}
              onSelect={(val: any) => setFilters({ ...filters, country: val })}
            />
            <CustomDropdown
              label="Til"
              options={filterOptions?.languages || []}
              selected={filters.language}
              onSelect={(val: any) => setFilters({ ...filters, language: val })}
            />
            <CustomDropdown
              label="Sifat"
              options={filterOptions?.qualities || []}
              selected={filters.quality}
              onSelect={(val: any) => setFilters({ ...filters, quality: val })}
            />
            <CustomDropdown
              label="Obuna"
              options={['Obuna', 'Obunasiz']}
              selected={filters.is_exclusive}
              onSelect={(val: any) => setFilters({ ...filters, is_exclusive: val })}
            />
          </div>

          {hasActiveFilters && (
            <div className="flex lg:inline-flex">
              <button
                onClick={resetFilters}
                className="flex items-center justify-center lg:justify-start gap-2 px-4 py-2 text-primary hover:text-white transition-colors text-sm font-black uppercase tracking-wider w-full lg:w-auto"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Saralashni bekor qilish</span>
              </button>
            </div>
          )}
        </div>

        {/* Movies Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-10">
          {loading ? (
            Array(12).fill(0).map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-white/5 animate-pulse rounded-2xl" />
            ))
          ) : (
            movies.map((movie) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <MovieCard movie={movie} />
              </motion.div>
            ))
          )}
        </div>

        {!loading && movies.length === 0 && (
          <div className="text-center py-20 space-y-4">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto">
              <Search className="w-10 h-10 text-white/20" />
            </div>
            <p className="text-white/40 font-bold">Hech qanday serial topilmadi</p>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
