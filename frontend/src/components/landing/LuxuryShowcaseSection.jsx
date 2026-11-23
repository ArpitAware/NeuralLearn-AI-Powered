import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Radio, Users, ChevronDown, Search, Video, MoreVertical, 
  ArrowRight, Sparkles, ExternalLink, Moon, Sun, CheckCircle2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useThemeStore from '../../store/themeStore';

export default function LuxuryShowcaseSection() {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';
  const [activeMenu, setActiveMenu] = useState('Running');
  const [activeCard, setActiveCard] = useState(1);

  return (
    <section className="relative py-12 px-3 sm:px-6 max-w-7xl mx-auto transition-colors duration-300">
      {/* ── TOP MONOSPACE COORDINATES HEADER ── */}
      <div className="flex items-center justify-between text-[11px] font-mono tracking-widest uppercase mb-4 px-3 text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span>[ AN AWARD - WINNING</span>
          <span className="hidden sm:inline-block">LOCAL PERFORMANCE DUO & AI ARCHITECTURE ]</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline-block tracking-widest">2025 EDITION</span>
          <span>2025</span>
        </div>
      </div>

      {/* ── MAIN HUD STAGE WITH CORNER BRACKETS ── */}
      <div className={`relative rounded-3xl p-4 sm:p-8 transition-all duration-300 border ${
        isDark 
          ? 'bg-[#0f1117] border-white/10 shadow-2xl shadow-black/80' 
          : 'bg-white border-slate-200/90 shadow-2xl shadow-slate-300/40'
      }`}>
        
        {/* Architectural HUD Corner Crosshairs */}
        <div className={`absolute -top-[1px] -left-[1px] w-5 h-5 border-t-2 border-l-2 rounded-tl-lg pointer-events-none transition-colors ${
          isDark ? 'border-white/60' : 'border-slate-800'
        }`} />
        <div className={`absolute -top-[1px] -right-[1px] w-5 h-5 border-t-2 border-r-2 rounded-tr-lg pointer-events-none transition-colors ${
          isDark ? 'border-white/60' : 'border-slate-800'
        }`} />
        <div className={`absolute -bottom-[1px] -left-[1px] w-5 h-5 border-b-2 border-l-2 rounded-bl-lg pointer-events-none transition-colors ${
          isDark ? 'border-white/60' : 'border-slate-800'
        }`} />
        <div className={`absolute -bottom-[1px] -right-[1px] w-5 h-5 border-b-2 border-r-2 rounded-br-lg pointer-events-none transition-colors ${
          isDark ? 'border-white/60' : 'border-slate-800'
        }`} />

        {/* ── INTERNAL NAVIGATION BAR (MATCHING REFERENCE) ── */}
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-black/5 dark:border-white/[0.06]">
          {/* Logo Geometric Symbol */}
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center font-head font-extrabold text-base shadow-sm transition-colors ${
              isDark 
                ? 'bg-gradient-to-tr from-white via-slate-200 to-slate-400 text-black' 
                : 'bg-slate-900 text-white'
            }`}>
              ▲
            </div>
            <div className="hidden sm:block">
              <span className="font-head font-bold text-sm tracking-tight text-slate-900 dark:text-white">NeuralStudio</span>
            </div>
          </div>

          {/* Centered Pill Menu */}
          <div className={`hidden md:flex items-center gap-1 p-1 rounded-full text-xs font-medium transition-colors ${
            isDark ? 'bg-black/40 border border-white/[0.08]' : 'bg-slate-100 border border-slate-200'
          }`}>
            <button className="px-4 py-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
              Social Club
            </button>
            <button 
              onClick={() => setActiveMenu('Running')}
              className={`flex items-center gap-1 px-4 py-1.5 rounded-full font-semibold transition-all shadow-sm ${
                isDark 
                  ? 'bg-[#21242d] text-white border border-white/10' 
                  : 'bg-white text-slate-900 border border-slate-200'
              }`}
            >
              <span>Running</span>
              <ChevronDown size={12} className="opacity-60" />
            </button>
            <button className="px-4 py-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
              Application
            </button>
            <button className="flex items-center gap-1 px-4 py-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
              <span>Pricing</span>
              <ChevronDown size={12} className="opacity-60" />
            </button>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2">
            {/* High Contrast "Open App" Button */}
            <Link
              to="/dashboard"
              className={`px-5 py-2 rounded-full font-head font-bold text-xs tracking-wide shadow-md transition-all hover:scale-105 active:scale-95 ${
                isDark 
                  ? 'bg-white text-black hover:bg-slate-100 shadow-white/10' 
                  : 'bg-slate-900 text-white hover:bg-black shadow-slate-900/20'
              }`}
            >
              Open App
            </Link>

            {/* Quick Live Trigger */}
            <button 
              type="button"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors border ${
                isDark ? 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900'
              }`}
            >
              <Video size={14} />
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              type="button"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all border ${
                isDark 
                  ? 'bg-white/[0.06] border-white/15 text-amber-300 hover:text-amber-200 hover:bg-white/10' 
                  : 'bg-slate-100 border-slate-300 text-indigo-600 hover:bg-slate-200'
              }`}
            >
              <motion.div
                key={theme}
                initial={{ rotate: -90, scale: 0.7 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
              </motion.div>
            </button>

            {/* Avatar Pill */}
            <Link to="/profile" className="flex items-center">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/50"
              />
            </Link>
          </div>
        </div>

        {/* ── SUB-HEADER TELEMETRY ROW ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 pb-5">
          {/* Left Live Indicator */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
              </span>
              <span className="font-head font-semibold text-sm text-slate-900 dark:text-white">
                Live Channels (5)
              </span>
            </div>
            <span className="text-slate-400 dark:text-slate-500 text-xs font-mono">
              Saturday, May, 2024
            </span>
          </div>

          {/* Right Filter & Search */}
          <div className="flex items-center gap-2">
            <button className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              isDark 
                ? 'bg-white/[0.04] border-white/10 text-white/80' 
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&auto=format&fit=crop&q=80"
                alt=""
                className="w-4 h-4 rounded-full object-cover"
              />
              <span>Live channels</span>
              <ChevronDown size={12} className="opacity-60" />
            </button>

            <button className={`p-2 rounded-full border transition-colors ${
              isDark ? 'bg-white/[0.04] border-white/10 text-white/70' : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}>
              <Search size={13} />
            </button>
          </div>
        </div>

        {/* ── SIGNATURE HORIZONTAL SHOWCASE CAROUSEL (MATCHING EXACT REFERENCE) ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2 items-stretch">
          
          {/* ════ CARD 1: TECHNICAL DISCUSSION CARD (Matte Solid) ════ */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className={`md:col-span-4 rounded-3xl p-6 flex flex-col justify-between border relative overflow-hidden transition-all ${
              isDark 
                ? 'bg-[#15171e] border-white/[0.08] text-white shadow-xl' 
                : 'bg-white border-slate-200/90 text-slate-900 shadow-lg shadow-slate-200/50'
            }`}
          >
            {/* Top row: Crescent icon + GROUPS AND FORUMS pill */}
            <div className="flex items-center justify-between mb-8">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg">
                <span className="opacity-90">◐</span>
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wider font-semibold border ${
                isDark 
                  ? 'bg-white/[0.04] border-white/10 text-slate-300' 
                  : 'bg-slate-100 border-slate-200 text-slate-600'
              }`}>
                GROUPS AND FORUMS
              </span>
            </div>

            {/* Middle: Avatar Stack + Category + Big Bold Title */}
            <div>
              {/* Overlapping Avatar Stack */}
              <div className="flex items-center -space-x-2 mb-4">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
                  alt=""
                  className={`w-7 h-7 rounded-full object-cover border-2 ${isDark ? 'border-[#15171e]' : 'border-white'}`}
                />
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80"
                  alt=""
                  className={`w-7 h-7 rounded-full object-cover border-2 ${isDark ? 'border-[#15171e]' : 'border-white'}`}
                />
                <img
                  src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80&auto=format&fit=crop&q=80"
                  alt=""
                  className={`w-7 h-7 rounded-full object-cover border-2 ${isDark ? 'border-[#15171e]' : 'border-white'}`}
                />
              </div>

              {/* Category indicator */}
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold tracking-wider text-slate-400 uppercase mb-2">
                <span>◎</span>
                <span>DISCUSSION</span>
              </div>

              {/* Title */}
              <h3 className="font-head font-extrabold text-2xl sm:text-3xl leading-tight tracking-tight mb-6">
                The Evolution of Hip-Hop & Deep Audio Synthesis
              </h3>
            </div>

            {/* Bottom: Follower pill + Join Button */}
            <div className="flex items-center justify-between pt-4 border-t border-black/5 dark:border-white/[0.06]">
              <span className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                isDark 
                  ? 'bg-white/[0.04] border-white/10 text-slate-300' 
                  : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}>
                3.9m Followers
              </span>

              <Link
                to="/community"
                className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  isDark 
                    ? 'bg-white/10 hover:bg-white/20 text-white' 
                    : 'bg-slate-900 hover:bg-black text-white'
                }`}
              >
                <span>Join</span>
                <span className="text-[10px]">›</span>
              </Link>
            </div>
          </motion.div>

          {/* ════ CARD 2: HERO LIVE PERFORMANCE PHOTO CARD ════ */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="md:col-span-4 rounded-3xl overflow-hidden relative group min-h-[420px] flex flex-col justify-between p-6 shadow-2xl"
          >
            {/* Background Full Bleed Imagery */}
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80"
                alt="Masterclass Mentor"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/30" />
            </div>

            {/* Top Floating Badges */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white bg-red-600/90 backdrop-blur-md shadow-lg shadow-red-600/30">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE
              </span>

              <span className="px-3 py-1 rounded-full text-[11px] font-medium text-white/90 bg-black/50 backdrop-blur-md border border-white/20">
                2.9m Followers
              </span>
            </div>

            {/* Bottom Caption Overlay */}
            <div className="relative z-10">
              <h4 className="font-head font-extrabold text-2xl text-white tracking-tight mb-1">
                DJ Kelin, lessons
              </h4>
              <p className="text-white/70 text-sm font-medium">
                for aspiring DJs & Neural Producers
              </p>
            </div>
          </motion.div>

          {/* ════ CARD 3: CONCERT / LIVE WORKSHOP GRAPHIC CARD ════ */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="md:col-span-4 rounded-3xl overflow-hidden relative group min-h-[420px] flex flex-col justify-between p-6 shadow-2xl"
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80"
                alt="Event Performance"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/30" />
            </div>

            {/* Top Badges */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="w-8 h-8 rounded-full flex items-center justify-center bg-black/50 backdrop-blur-md border border-white/20 text-white text-xs">
                📹
              </span>

              <span className="px-3 py-1 rounded-full text-[11px] font-medium text-white/90 bg-black/50 backdrop-blur-md border border-white/20">
                1.6m Followers
              </span>
            </div>

            {/* Middle & Bottom Info */}
            <div className="relative z-10">
              <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-white/80 block mb-1">
                CONCERT TICKETS // LIVE LAB
              </span>

              <h4 className="font-head font-extrabold text-2xl text-white tracking-tight leading-tight mb-2">
                15 June<br />
                Local Performance
              </h4>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-white/60 font-mono flex items-center gap-1">
                  <span>◎</span> LOCATION
                </span>

                <Link
                  to="/courses"
                  className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white/20 hover:bg-white text-white hover:text-black backdrop-blur-md transition-all flex items-center gap-1"
                >
                  <span>Join</span>
                  <span>›</span>
                </Link>
              </div>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
