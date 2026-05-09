'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  Settings, RotateCcw, RotateCw, X, Camera, Monitor,
  Keyboard, Languages, Gauge, ArrowDownLeft, ChevronRight,
  SkipForward, List, Lock, Unlock, Headphones, ChevronLeft,
  Check, Info, FastForward, Rewind, AlertCircle, Clock,
  MoreVertical, Share2, Download, Subtitles, Activity,
  Maximize2, Zap, Shield, Heart, MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';

// --- TYPES ---
interface Episode {
  id: string;
  title: string;
  number: number;
  ep: number;
  num?: number;
  duration: number;
  streamUrl: string;
  backdrop?: string;
  description?: string;
}

interface Season {
  num: number;
  episodes: Episode[];
}

interface VideoPlayerProps {
  src: string;
  poster?: string;
  onClose: () => void;
  onMinimize?: () => void;
  isMinimized?: boolean;
  title?: string;
  subtitle?: string;
  seasons?: Season[];
  activeEpisode?: { ep: number; season_num: number; num?: number };
  onEpisodeSelect?: (ep: Episode, season_num: number) => void;
  nextEpisode?: Episode;
}

// --- MAIN COMPONENT ---
const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src, poster, onClose, onMinimize, isMinimized, title, subtitle,
  seasons, activeEpisode, onEpisodeSelect, nextEpisode
}) => {
  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const episodeScrollRef = useRef<HTMLDivElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  // Core Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  // UI State
  const [showControls, setShowControls] = useState(true);
  const [isWaiting, setIsWaiting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showEpisodes, setShowEpisodes] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showVolumeBadge, setShowVolumeBadge] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(activeEpisode?.season_num ? activeEpisode.season_num - 1 : 0);
  const [lastSeekAction, setLastSeekAction] = useState<{ type: 'prev' | 'next', show: boolean }>({ type: 'next', show: false });
  const [centerIcon, setCenterIcon] = useState<{ type: 'play' | 'pause', show: boolean }>({ type: 'play', show: false });
  const [showLockIcon, setShowLockIcon] = useState(false);
  const lockTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [hoverPos, setHoverPos] = useState<number>(0);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showNextPrompt, setShowNextPrompt] = useState(false);

  // --- AUDIO SYNTHESIS (NATURE SOUND) ---
  const playIntroSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;

      const ctx = new AudioContext();
      audioCtxRef.current = ctx;

      // Deep Cinematic Wind/Nature Sound
      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBuffer.length; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 2);
      filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 5);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 1.5);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 5);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start();
    } catch (e) {
      console.warn("Web Audio API not supported or blocked", e);
    }
  }, []);

  // --- INTRO & INITIALIZATION ---
  useEffect(() => {
    isMounted.current = true;
    setError(null);

    // Auto-Fullscreen & Landscape Orientation for Mobile
    const enterFullscreen = async () => {
      if (containerRef.current && !document.fullscreenElement) {
        try {
          await containerRef.current.requestFullscreen?.();
          setIsFullscreen(true);

          // Try to lock orientation to landscape
          if (window.screen?.orientation && (window.screen.orientation as any).lock) {
            await (window.screen.orientation as any).lock('landscape').catch((e: any) => console.log("Orientation lock ignored:", e));
          }
        } catch (e) {
          console.warn("Fullscreen request failed:", e);
        }
      }
    };

    // Trigger fullscreen immediately (since this is mounted via user click)
    if (window.innerWidth < 1024) {
      enterFullscreen();
    }

    // Resume Logic
    const savedProgress = localStorage.getItem(`video_progress_${src}`);
    let initialTime = 0;
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        initialTime = typeof parsed === 'object' ? parsed.current : parseFloat(savedProgress);
      } catch (e) {
        initialTime = parseFloat(savedProgress) || 0;
      }
    }

    // Intro Decision
    if (initialTime < 15) {
      if (isMounted.current) setShowIntro(true);
      const soundTimer = setTimeout(() => playIntroSound(), 600);
      const introTimer = setTimeout(() => {
        if (isMounted.current) {
          setShowIntro(false);
          videoRef.current?.play().catch(() => setIsPlaying(false));
        }
      }, 5500);

      return () => {
        clearTimeout(soundTimer);
        clearTimeout(introTimer);
        if (audioCtxRef.current) audioCtxRef.current.close();
      };
    } else {
      const playTimer = setTimeout(() => {
        videoRef.current?.play().catch(() => setIsPlaying(false));
      }, 500);
      return () => clearTimeout(playTimer);
    }
  }, [src, playIntroSound]);

  // --- VIDEO HANDLERS ---
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const vid = videoRef.current;
      setDuration(vid.duration);

      const savedProgress = localStorage.getItem(`video_progress_${src}`);
      if (savedProgress) {
        try {
          const parsed = JSON.parse(savedProgress);
          const time = typeof parsed === 'object' ? parsed.current : parseFloat(savedProgress);
          if (time < vid.duration - 5) vid.currentTime = time;
        } catch (e) {
          const time = parseFloat(savedProgress);
          if (time < vid.duration - 5) vid.currentTime = time;
        }
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const vid = videoRef.current;
      const current = vid.currentTime;
      const total = vid.duration;
      setCurrentTime(current);

      if (total > 0) {
        setProgress((current / total) * 100);
        if (vid.buffered.length > 0) {
          setBuffered((vid.buffered.end(vid.buffered.length - 1) / total) * 100);
        }

        // Save progress (debounced naturally by timeupdate frequency)
        if (current < total - 5) {
          localStorage.setItem(`video_progress_${src}`, JSON.stringify({ current, total }));
        } else {
          localStorage.removeItem(`video_progress_${src}`);
          if (nextEpisode) setShowNextPrompt(true);
        }

        // Auto-show next prompt 20s before end
        if (total - current < 20 && total > 60 && nextEpisode) {
          setShowNextPrompt(true);
        }
      }
    }
  };

  const handleError = () => {
    setError("Videoni yuklashda xatolik yuz berdi. Iltimos, internet aloqasini tekshiring.");
    setIsWaiting(false);
  };

  useEffect(() => {
    if (showEpisodes && episodeScrollRef.current) {
      setTimeout(() => {
        const activeCard = document.getElementById('active-episode-card');
        const container = episodeScrollRef.current;
        if (activeCard && container) {
          const scrollLeft = activeCard.offsetLeft - container.offsetWidth / 2 + activeCard.offsetWidth / 2;
          container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
        }
      }, 150);
    }
  }, [showEpisodes, selectedSeason]);

  // --- ACTIONS ---

  const skip = (amount: number) => {
    if (isLocked) return;
    if (videoRef.current) {
      videoRef.current.currentTime += amount;
      setLastSeekAction({ type: amount > 0 ? 'next' : 'prev', show: true });
      setTimeout(() => setLastSeekAction(prev => ({ ...prev, show: false })), 600);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const time = (parseFloat(e.target.value) / 100) * duration;
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setProgress(parseFloat(e.target.value));
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
    setShowVolumeBadge(true);
    setTimeout(() => setShowVolumeBadge(false), 2000);
  };

  const toggleFullscreen = () => {
    if (isLocked) return;
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(e => console.log(e));
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(e => console.log(e));
      }
      setIsFullscreen(false);
      onMinimize?.();
    }
  };

  // --- SCREENSHOT ---
  const takeScreenshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const link = document.createElement('a');
      link.download = `screenshot_${title}_${currentTime.toFixed(0)}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  // --- UI HELPERS ---
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return h > 0
      ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      : `${m}:${s.toString().padStart(2, '0')}`;
  };

  const scrollEpisodes = (direction: 'left' | 'right') => {
    if (episodeScrollRef.current) {
      const scrollAmount = 400;
      episodeScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // --- CONTROLS HIDING ---
  useEffect(() => {
    const activityHandler = () => {
      if (isLocked) {
        setShowLockIcon(true);
        if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current);
        lockTimeoutRef.current = setTimeout(() => setShowLockIcon(false), 2000);
        return;
      }
      setShowControls(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying && !showSettings && !showEpisodes && !showShortcuts) {
          setShowControls(false);
        }
      }, 3500);
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', activityHandler);
      container.addEventListener('touchstart', activityHandler);
    }
    return () => {
      if (container) {
        container.removeEventListener('mousemove', activityHandler);
        container.removeEventListener('touchstart', activityHandler);
      }
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying, showSettings, showEpisodes, showShortcuts, isLocked]);

  const touchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTapRef = useRef<{ time: number, x: number } | null>(null);

  const togglePlay = useCallback(() => {
    if (isLocked) return;
    const video = videoRef.current;
    if (video) {
      if (video.paused) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            if (err.name !== 'AbortError') console.error("Play error:", err);
          });
        }
        setIsPlaying(true);
        setCenterIcon({ type: 'play', show: true });
      } else {
        video.pause();
        setIsPlaying(false);
        setCenterIcon({ type: 'pause', show: true });
      }
      setTimeout(() => {
        if (isMounted.current) setCenterIcon(prev => ({ ...prev, show: false }));
      }, 600);
    }
  }, [isLocked]);

  const handleTouch = (e: React.TouchEvent | React.MouseEvent) => {
    if (isLocked) return;

    const now = Date.now();
    let x = 0;
    if ('changedTouches' in e) {
      x = e.changedTouches[0].clientX;
    } else {
      x = (e as React.MouseEvent).clientX;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relativeX = x - rect.left;
    const width = rect.width;

    if (lastTapRef.current && (now - lastTapRef.current.time) < 300) {
      // Double tap detected - clear single tap timer
      if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);

      if (relativeX < width * 0.35) {
        skip(-10);
      } else if (relativeX > width * 0.65) {
        skip(10);
      } else {
        togglePlay();
      }
      lastTapRef.current = null;
    } else {
      lastTapRef.current = { time: now, x: relativeX };
      // Start a timer for single tap action
      touchTimeoutRef.current = setTimeout(() => {
        setShowControls(prev => !prev);
        togglePlay(); // Bir marta bosganda Play/Pause bo'lishi uchun
        lastTapRef.current = null;
      }, 300);
    }
  };

  // --- KEYBOARD ---
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (isLocked && e.key.toLowerCase() !== 'l') return;
      const key = e.key.toLowerCase();

      if (key === ' ' || key === 'k') { e.preventDefault(); togglePlay(); }
      else if (key === 'f') toggleFullscreen();
      else if (key === 'm') { setIsMuted(!isMuted); if (videoRef.current) videoRef.current.muted = !isMuted; }
      else if (key === 'l') setIsLocked(!isLocked);
      else if (key === 'arrowright') skip(10);
      else if (key === 'arrowleft') skip(-10);
      else if (key === 'j') skip(-10);
      else if (key === 'l') skip(10);
      else if (key === 'arrowup') { e.preventDefault(); setVolume(v => Math.min(1, v + 0.1)); }
      else if (key === 'arrowdown') { e.preventDefault(); setVolume(v => Math.max(0, v - 0.1)); }
      else if (!isNaN(parseInt(key))) {
        const percent = parseInt(key) * 10;
        if (videoRef.current) videoRef.current.currentTime = (percent / 100) * duration;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [togglePlay, isMuted, isLocked, duration]);

  // --- RENDER ---
  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        "z-[300] bg-black flex items-center justify-center overflow-hidden group select-none transition-all duration-700 ease-in-out shadow-2xl",
        isMinimized && !isFullscreen
          ? "relative w-full max-w-[1200px] mx-auto aspect-video md:max-h-[650px] rounded-2xl md:rounded-[3rem] border border-white/5 my-4 md:my-10 bg-black/60 backdrop-blur-3xl"
          : "fixed inset-0"
      )}
      style={{ cursor: showControls || !isPlaying ? 'default' : 'none' }}
      onMouseDown={(e) => {
        // Desktop click handling
        if (e.detail === 1) { // Single click
          handleTouch(e);
        } else if (e.detail === 2) { // Double click
          handleTouch(e);
        }
      }}
      onTouchEnd={(e) => {
        e.preventDefault(); // Prevent ghost clicks
        handleTouch(e);
      }}
    >
      {/* Ambient Background Glow */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/10 via-transparent to-cyan-500/10" />
      </div>

      {/* Main Video Element */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className={cn(
          "w-full h-full object-contain relative z-10 transition-transform duration-1000",
          isLocked && "pointer-events-none"
        )}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onWaiting={() => setIsWaiting(true)}
        onPlaying={() => { setIsWaiting(false); setIsPlaying(true); }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => { setIsPlaying(false); if (nextEpisode) setShowNextPrompt(true); }}
        onError={handleError}
        crossOrigin="anonymous"
        playsInline
      />

      {/* Branded Watermark */}
      <div className="absolute top-6 left-6 md:top-14 md:left-14 z-[100] pointer-events-none flex items-center gap-2 md:gap-3">
        <div className="w-8 h-8 md:w-12 md:h-12 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-xl md:rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/30">
          <Play className="w-4 h-4 md:w-6 md:h-6 text-white fill-current" />
        </div>
        <div className="flex flex-col -space-y-1">
          <span className="text-lg md:text-3xl font-black tracking-tighter text-white uppercase">
            Cinema<span className="text-cyan-400">Uz</span>
          </span>
          <span className="text-[8px] md:text-[10px] font-black text-white/40 tracking-[0.4em] uppercase"></span>
        </div>
      </div>

      {/* Cinematic Intro */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 z-[1000] bg-black flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: 1.2 }}
                transition={{ duration: 8, ease: "linear" }}
                className="absolute inset-0"
              >
                <img src="/intro_bg.png" alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/80" />
              </motion.div>
            </motion.div>

            <div className="relative z-10 w-full px-6">
              <motion.div
                initial={{ y: 60, opacity: 0, filter: 'blur(20px)' }}
                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 3, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center gap-4 md:gap-10"
              >
                <div className="relative flex flex-col items-center">
                  <h1 className="text-[2.5rem] sm:text-6xl md:text-[8rem] lg:text-[11rem] font-black tracking-tighter text-white leading-none text-center">
                    <span className="inline-block hover:scale-105 transition-transform duration-700">CINEMA</span>
                    <span className="text-cyan-400 drop-shadow-[0_0_30px_rgba(34,211,238,0.5)]">UZ</span>
                  </h1>

                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: '80%', opacity: 1 }}
                    transition={{ delay: 1.2, duration: 2.5, ease: "circOut" }}
                    className="h-[2px] md:h-1.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mt-2 md:mt-4 shadow-[0_0_30px_rgba(34,211,238,1)]"
                  />
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 2, duration: 1.5 }}
                  className="flex flex-col items-center gap-2"
                >
                  <p className="text-white/40 text-[8px] sm:text-xs md:text-lg font-black uppercase tracking-[0.4em] md:tracking-[0.8em] text-center whitespace-nowrap">
                    Qulaylikning yorqin namunasi
                  </p>
                  <motion.div
                    animate={{ opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-8 h-px bg-white/20 hidden md:block"
                  />
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Visual Seek Feedback */}
      <AnimatePresence>
        {lastSeekAction.show && !isLocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.4, x: lastSeekAction.type === 'prev' ? '-25%' : '25%' }}
            animate={{ opacity: 1, scale: 1, x: lastSeekAction.type === 'prev' ? '-35%' : '35%' }}
            exit={{ opacity: 0, scale: 1.8 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] flex flex-col items-center gap-6 pointer-events-none"
          >
            <div className="w-24 h-24 md:w-32 md:h-32 bg-white/10 backdrop-blur-3xl rounded-full md:rounded-[3rem] border-2 border-white/20 flex items-center justify-center shadow-3xl">
              {lastSeekAction.type === 'prev' ? <RotateCcw className="w-10 h-10 md:w-14 md:h-14 text-white" /> : <RotateCw className="w-10 h-10 md:w-14 md:h-14 text-white" />}
            </div>
            <span className="text-white font-black text-2xl md:text-4xl tracking-widest">{lastSeekAction.type === 'prev' ? '-10s' : '+10s'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Central Play/Pause Feedback */}
      <AnimatePresence>
        {centerIcon.show && !isLocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[150] pointer-events-none"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 bg-black/40 backdrop-blur-xl rounded-full flex items-center justify-center border-2 border-white/20">
              {centerIcon.type === 'play' ? <Play className="w-10 h-10 md:w-12 md:h-12 text-white fill-current ml-1" /> : <Pause className="w-10 h-10 md:w-12 md:h-12 text-white fill-current" />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- UI CONTROLS --- */}
      <AnimatePresence>
        {showControls && !isLocked && (
          <>
            {/* Top Navigation */}
            <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="absolute top-0 inset-x-0 z-[200] p-4 md:p-8 flex items-start justify-between bg-gradient-to-b from-black/90 via-black/40 to-transparent">
              {/* Left Actions */}
              <div className="flex items-center gap-4 md:gap-6 z-10">
                <button
                  onClick={onClose}
                  className="p-2.5 md:p-3 bg-white/5 hover:bg-white/10 rounded-xl md:rounded-2xl border border-white/10 text-white transition-all hover:scale-110 active:scale-95 group/x"
                >
                  <X className="w-4 h-4 md:w-5 md:h-5 group-hover/x:rotate-90 transition-transform duration-500" />
                </button>
              </div>

              {/* Centered Title & Episode Badge */}
              <div className="absolute inset-x-0 top-6 md:top-10 flex flex-col items-center gap-1 pointer-events-none px-16">
                <h2 className="text-[10px] md:text-base font-bold text-white/90 tracking-wide line-clamp-1 text-center">{title}</h2>
                <div className="flex items-center justify-center">
                  {subtitle ? (
                    <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-[8px] md:text-[10px] font-black rounded uppercase tracking-wider border border-indigo-500/30">
                      {subtitle}
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 bg-white/10 text-white/60 text-[8px] md:text-[10px] font-black rounded uppercase tracking-wider border border-white/10">
                      FULL HD
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 md:gap-4">
                <button onClick={takeScreenshot} title="Screenshot olish" className="hidden md:flex p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 text-white/60 hover:text-white transition-all"><Camera className="w-5 h-5" /></button>
                <button onClick={() => setShowShortcuts(true)} title="Klaviatura yordamchisi" className="hidden md:flex p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 text-white/60 hover:text-white transition-all"><Keyboard className="w-5 h-5" /></button>
                <button onClick={() => setIsLocked(true)} title="Ekranni bloklash" className="p-2.5 md:p-3 bg-white/5 hover:bg-white/10 rounded-xl md:rounded-2xl border border-white/10 text-white/60 hover:text-white transition-all"><Unlock className="w-4 h-4 md:w-5 md:h-5" /></button>
              </div>
            </motion.div>

            {/* Bottom Controls Bar */}
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              className="absolute bottom-0 inset-x-0 z-[200] p-4 md:p-8 bg-gradient-to-t from-black/95 via-black/50 to-transparent"
              onClick={e => e.stopPropagation()}
            >
              {/* Ultra Modern Seek Bar */}
              <div
                className="relative h-1 md:h-1.5 mb-4 md:mb-6 group/seek cursor-pointer"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const percent = Math.min(Math.max((x / rect.width) * 100, 0), 100);
                  setHoverPos(percent);
                  setHoverTime((percent / 100) * duration);
                }}
                onMouseLeave={() => setHoverTime(null)}
              >
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-full bg-white/10 rounded-full overflow-hidden">
                  <div className="absolute inset-y-0 left-0 bg-white/15 transition-all duration-500" style={{ width: `${buffered}%` }} />
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-600 via-indigo-400 to-cyan-400"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <input
                  type="range" min="0" max="100" step="0.01" value={progress} onChange={handleSeek}
                  className="absolute inset-x-0 top-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 md:w-4 md:h-4 bg-white rounded-full shadow-2xl border-2 border-indigo-500 scale-100 md:scale-0 md:group-hover/seek:scale-100 transition-transform duration-300 pointer-events-none"
                  style={{ left: `calc(${progress}% - 8px)` }}
                />
                <div
                  className="absolute -top-12 px-3 py-1 bg-black/90 rounded-md text-xs md:text-sm font-black text-white opacity-0 md:group-hover/seek:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg"
                  style={{ left: `${hoverPos}%`, transform: 'translateX(-50%)' }}
                >
                  {hoverTime !== null && formatTime(hoverTime)}
                </div>
              </div>

              {/* Functional Row */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 md:gap-8">
                  {/* Playback Controls */}
                  <div className="flex items-center gap-2 md:gap-4">
                    <button onClick={() => skip(-10)} className="p-2 text-white/30 hover:text-white transition-all hover:scale-110 active:scale-90"><RotateCcw className="w-5 h-5 md:w-6 md:h-6" /></button>
                    <button
                      onClick={togglePlay}
                      className="w-10 h-10 md:w-12 md:h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
                    >
                      {isPlaying ? <Pause className="w-5 h-5 md:w-6 md:h-6 fill-current" /> : <Play className="w-5 h-5 md:w-6 md:h-6 fill-current ml-0.5" />}
                    </button>
                    <button onClick={() => skip(10)} className="p-2 text-white/30 hover:text-white transition-all hover:scale-110 active:scale-90"><RotateCw className="w-5 h-5 md:w-6 md:h-6" /></button>
                  </div>

                  {/* Volume System (Desktop Only) */}
                  <div className="hidden md:flex items-center gap-4 group/vol">
                    <button onClick={() => { setIsMuted(!isMuted); if (videoRef.current) videoRef.current.muted = !isMuted; }} className="text-white/50 hover:text-white transition-colors hover:scale-110 active:scale-95 transition-all">
                      {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                    </button>
                    <div className="w-0 group-hover/vol:w-24 transition-all duration-500 overflow-hidden">
                      <input type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume} onChange={handleVolumeChange} className="w-24 h-1 accent-white cursor-pointer" />
                    </div>
                  </div>

                  {/* Time Badge */}
                  <div className="px-3 py-1.5 md:px-4 md:py-2 bg-white/5 border border-white/10 rounded-lg md:rounded-xl flex items-center gap-1 md:gap-2 font-black text-[10px] md:text-sm tracking-widest tabular-nums">
                    <span className="text-white">{formatTime(currentTime)}</span>
                    <span className="text-white/20">/</span>
                    <span className="text-white/40">{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 md:gap-4">
                  {seasons && seasons.length > 0 && (
                    <button
                      onClick={() => setShowEpisodes(!showEpisodes)}
                      className={cn("p-2 md:p-2.5 rounded-xl md:rounded-2xl border-2 transition-all hover:scale-110 active:scale-95", showEpisodes ? "bg-white text-black border-white" : "bg-white/5 text-white/50 border-white/5 hover:border-white/20")}
                    >
                      <List className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className={cn("p-2 md:p-2.5 rounded-xl md:rounded-2xl border-2 transition-all hover:scale-110 active:scale-95", showSettings ? "bg-white text-black border-white" : "bg-white/5 text-white/50 border-white/5 hover:border-white/20")}
                  >
                    <Settings className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                  <button onClick={toggleFullscreen} className="p-2 md:p-2.5 bg-white/5 hover:bg-white/10 rounded-xl md:rounded-2xl border border-white/10 text-white/50 hover:text-white transition-all">
                    {isFullscreen ? <Minimize className="w-4 h-4 md:w-5 md:h-5" /> : <Maximize className="w-4 h-4 md:w-5 md:h-5" />}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- EPISODES SELECTION (RESPONSIVE BOTTOM SHEET) --- */}
      <AnimatePresence>
        {showEpisodes && seasons && seasons.length > 0 && seasons[selectedSeason] && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={cn(
              "absolute bottom-0 left-0 right-0 z-[500] bg-black/90 backdrop-blur-3xl border-t border-white/10 flex flex-col overflow-hidden transition-all duration-500",
              isFullscreen ? "h-[85%]" : "h-[70%] md:h-[50%]"
            )}
            onClick={e => e.stopPropagation()}
          >
            <div className="w-full h-full flex flex-col p-6 md:p-10">
              {/* Header */}
              <div className="flex flex-col gap-6 mb-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 md:gap-6">
                    <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/20">
                      <List className="w-5 h-5 md:w-6 md:h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Qismlar</h3>
                      <p className="text-white/40 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1">
                        {seasons[selectedSeason]?.num}-mavsum • {seasons[selectedSeason]?.episodes?.length} ta qism
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowEpisodes(false)}
                    className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-white/40 hover:text-white transition-all shadow-xl border border-white/5"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2 border-b border-white/5">
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mr-2 hidden md:block">Mavsumlar:</span>
                  {seasons.map((season, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedSeason(idx)}
                      className={cn(
                        "relative flex-shrink-0 px-6 py-2.5 rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all",
                        selectedSeason === idx
                          ? "bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]"
                          : "bg-white/5 text-white/40 hover:bg-white/10"
                      )}
                    >
                      {season.num}-mavsum
                    </button>
                  ))}
                </div>
              </div>

              {/* Episode Content */}
              <div className="relative flex-1 overflow-hidden">
                {/* Desktop Carousel */}
                <div
                  ref={episodeScrollRef}
                  className="hidden md:flex gap-6 overflow-x-auto no-scrollbar py-4 scroll-smooth h-full items-center"
                >
                  {seasons[selectedSeason]?.episodes?.map((ep, idx) => {
                    const currentEpNum = ep.num || ep.ep || idx + 1;
                    const isActive = Number(activeEpisode?.num || activeEpisode?.ep) === Number(currentEpNum) &&
                      Number(activeEpisode?.season_num) === Number(seasons[selectedSeason]?.num);

                    return (
                      <motion.div
                        key={idx}
                        id={isActive ? "active-episode-card" : undefined}
                        whileHover={{ scale: 1.05, y: -10 }}
                        onClick={() => { onEpisodeSelect?.(ep, seasons[selectedSeason].num); setShowEpisodes(false); }}
                        className={cn(
                          "relative flex-shrink-0 w-[320px] aspect-video rounded-[2rem] overflow-hidden cursor-pointer shadow-2xl transition-all duration-500 group",
                          isActive ? "border-4 border-indigo-500 ring-8 ring-indigo-500/10" : "border border-white/10 hover:border-white/30"
                        )}
                      >
                        <img src={poster || ''} alt="" className={cn("w-full h-full object-cover transition-transform duration-700 group-hover:scale-110", isActive ? "opacity-100" : "opacity-60")} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-6xl font-black text-white/20 group-hover:text-white/40 transition-colors">{currentEpNum}</span>
                        </div>
                        {isActive && (
                          <div className="absolute top-4 right-6 bg-indigo-500 text-white text-[10px] font-black px-3 py-1 rounded-full animate-pulse">HOZIR</div>
                        )}
                        <div className="absolute bottom-6 left-6">
                          <p className="text-xs font-black text-white/60 uppercase tracking-widest">{currentEpNum}-qism</p>
                          <h4 className="text-white font-bold mt-1 line-clamp-1">{ep.title || `Epizod ${currentEpNum}`}</h4>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Mobile Vertical List */}
                <div className="md:hidden flex flex-col gap-4 overflow-y-auto no-scrollbar h-full pb-10">
                  {seasons[selectedSeason]?.episodes?.map((ep, idx) => {
                    const currentEpNum = ep.num || ep.ep || idx + 1;
                    const isActive = Number(activeEpisode?.num || activeEpisode?.ep) === Number(currentEpNum) &&
                      Number(activeEpisode?.season_num) === Number(seasons[selectedSeason]?.num);

                    return (
                      <div
                        key={idx}
                        onClick={() => { onEpisodeSelect?.(ep, seasons[selectedSeason].num); setShowEpisodes(false); }}
                        className={cn(
                          "flex items-center gap-4 p-3 rounded-2xl border transition-all active:scale-95",
                          isActive ? "bg-indigo-600/20 border-indigo-500" : "bg-white/5 border-white/5"
                        )}
                      >
                        <div className="relative w-28 aspect-video rounded-xl overflow-hidden flex-shrink-0">
                          <img src={poster || ''} alt="" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Play className={cn("w-4 h-4", isActive ? "text-indigo-400 fill-current" : "text-white")} />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={cn("text-[10px] font-black uppercase tracking-widest", isActive ? "text-indigo-400" : "text-white/40")}>
                              {currentEpNum}-qism
                            </span>
                            {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />}
                          </div>
                          <h4 className="text-white font-bold text-sm truncate mt-0.5">{ep.title || `Epizod ${currentEpNum}`}</h4>
                          <p className="text-white/30 text-[10px] mt-1">Davomiyligi: {Math.floor(ep.duration / 60) || 45} min</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-white/10" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- SETTINGS MENU --- */}
      <AnimatePresence>
        {showSettings && !isLocked && (
          <>
            {/* Transparent Overlay for click-outside */}
            <div className="absolute inset-0 z-[490]" onClick={() => setShowSettings(false)} />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className={cn(
                "absolute right-4 md:right-8 z-[500] bg-black/60 backdrop-blur-3xl border border-white/10 overflow-hidden shadow-2xl",
                isMinimized ? "bottom-20 md:bottom-24 w-64 p-5 rounded-[2rem]" : "bottom-32 w-80 p-8 rounded-[2.5rem]"
              )}
              onClick={e => e.stopPropagation()}
            >
              <div className={isMinimized ? "space-y-5" : "space-y-8"}>
                <div className="flex items-center gap-3">
                  <div className={cn("bg-indigo-600/30", isMinimized ? "p-2.5 rounded-lg" : "p-3 rounded-xl")}><Settings className="w-5 h-5 text-indigo-400" /></div>
                  <h3 className={cn("font-black text-white tracking-tighter uppercase", isMinimized ? "text-base" : "text-xl")}>Sozlamalar</h3>
                </div>

                {/* Speed */}
                <div className="space-y-3">
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-2"><Gauge className="w-3 h-3" /> Tezlik</span>
                  <div className="grid grid-cols-4 gap-2">
                    {[0.5, 1, 1.5, 2].map(s => (
                      <button
                        key={s}
                        onClick={() => { setPlaybackSpeed(s); if (videoRef.current) videoRef.current.playbackRate = s; }}
                        className={cn("py-2.5 rounded-xl font-black text-[10px] transition-all", playbackSpeed === s ? "bg-indigo-600 text-white" : "bg-white/5 text-white/30 hover:bg-white/10")}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- SHORTCUTS MODAL --- */}
      <AnimatePresence>
        {showShortcuts && !isLocked && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[1000] bg-black/60 backdrop-blur-2xl flex items-center justify-center p-6"
            onClick={() => setShowShortcuts(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-2xl bg-black/60 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 md:p-14 flex flex-col gap-10 shadow-3xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-indigo-600/30 rounded-2xl flex items-center justify-center border border-indigo-500/30">
                    <Keyboard className="w-8 h-8 text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Klaviatura <span className="text-indigo-400">Yordamchisi</span></h2>
                    <p className="text-white/40 text-sm font-bold">Tezkor tugmalar ro'yxati</p>
                  </div>
                </div>
                <button onClick={() => setShowShortcuts(false)} className="p-4 bg-white/5 hover:bg-white/10 rounded-full text-white/20 hover:text-white transition-all"><X className="w-8 h-8" /></button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                {[
                  { key: 'Space / K', label: 'Play / Pause' },
                  { key: 'F', label: 'Fullscreen' },
                  { key: 'M', label: 'Ovozni o\'chirish' },
                  { key: 'L', label: 'Bloklash' },
                  { key: '← / →', label: 'O\'tkazish 10s' },
                  { key: '↑ / ↓', label: 'Ovoz balandligi' },
                  { key: '0-9', label: 'Progress %' },
                  { key: 'J / L', label: 'Tezkor o\'tkazish' }
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between border-b border-white/5 pb-4 group/item">
                    <span className="text-white/50 text-sm font-bold group-hover/item:text-white transition-colors">{item.label}</span>
                    <span className="px-4 py-1.5 bg-white/5 rounded-lg text-white font-black text-xs border border-white/5 group-hover/item:border-indigo-500 group-hover/item:bg-indigo-600/20 transition-all">{item.key}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- LOCK SYSTEM --- */}
      <AnimatePresence>
        {isLocked && showLockIcon && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 right-0 z-[2500] p-6 md:p-8 pointer-events-none"
          >
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => { setIsLocked(false); setShowControls(true); }}
              className="p-3 bg-white text-black rounded-2xl flex items-center justify-center shadow-3xl pointer-events-auto hover:bg-indigo-600 hover:text-white transition-all group"
              title="Blokdan chiqarish"
            >
              <Lock className="w-5 h-5 group-hover:hidden" />
              <Unlock className="hidden group-hover:block w-5 h-5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- ERROR OVERLAY --- */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[2000] bg-black/90 backdrop-blur-2xl flex flex-col items-center justify-center p-12 text-center gap-8">
            <div className="w-24 h-24 bg-rose-600/20 rounded-full flex items-center justify-center border-2 border-rose-500/50">
              <AlertCircle className="w-12 h-12 text-rose-500" />
            </div>
            <div className="space-y-4 max-w-xl">
              <h3 className="text-3xl font-black text-white uppercase tracking-tight">Kutilmagan xatolik</h3>
              <p className="text-white/40 text-lg font-medium">{error}</p>
            </div>
            <button onClick={onClose} className="px-10 py-5 bg-white text-black rounded-[2rem] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">Orqaga qaytish</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- LOADING --- */}
      <AnimatePresence>
        {isWaiting && !showIntro && !error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[150] flex flex-col items-center justify-center pointer-events-none">
            <div className="relative">
              <div className="w-20 h-20 border-6 border-white/5 border-t-indigo-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-white/5 border-b-cyan-500 rounded-full animate-spin [animation-direction:reverse]" />
              </div>
            </div>
            <p className="mt-6 text-white/40 font-black text-[10px] uppercase tracking-[0.6em] animate-pulse">Yuklanmoqda...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 0;
          height: 0;
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </motion.div>
  );
};

export default VideoPlayer;
