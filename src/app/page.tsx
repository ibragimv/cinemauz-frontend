'use client';

import Navbar from "@/components/Navbar";
import HeroCarousel from "@/components/HeroCarousel";
import MovieSection from "@/components/MovieSection";
import { useEffect, useState } from "react";
import { Movie, fetchMovies, fetchCollections, Collection } from "@/lib/api";
import TrendingSection from "@/components/TrendingSection";
import Footer from "@/components/Footer";
import ContinueWatching from "@/components/ContinueWatching";
import React from "react";

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [movieData, collectionData] = await Promise.all([
          fetchMovies(),
          fetchCollections()
        ]);
        setMovies(movieData);
        setCollections(collectionData);
      } catch (err) {
        console.error('Page Load Error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <main className="relative min-h-screen bg-[#050505]">
      <Navbar />

      {/* Hero Carousel Section */}
      <HeroCarousel />

      {/* Continue Watching Section */}
      <ContinueWatching />

      {/* Collections Section */}
      <div className="relative z-10 pt-0 pb-10">
        {loading ? (
          <div className="space-y-12 py-10">
            <div className="w-full h-96 bg-white/5 animate-pulse rounded-3xl" />
            <div className="w-full h-96 bg-white/5 animate-pulse rounded-3xl" />
          </div>
        ) : (
          <>
            {collections.map((col, idx) => (
              <React.Fragment key={col.id || idx}>
                <div className="relative">
                  {idx % 2 === 1 && (
                    <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 blur-[150px] pointer-events-none rounded-full" />
                  )}
                  <MovieSection title={col.title} movies={col.items} />
                </div>
                {idx === 0 && <TrendingSection />}
              </React.Fragment>
            ))}

            {/* Fallback agar kolleksiyalar bo'sh bo'lsa */}
            {collections.length === 0 && (
              <MovieSection title="Barcha kinolar" movies={movies} />
            )}
          </>
        )}
      </div>

      {/* Footer Section */}
      <Footer />

      {/* Final Background Glow */}
      <div className="fixed bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none z-0" />
    </main>
  );
}
