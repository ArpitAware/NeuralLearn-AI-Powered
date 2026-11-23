import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import founder from '../assets/founder.png';
import { motion, useScroll, useTransform, useMotionValue, useSpring, AnimatePresence, useInView } from 'framer-motion';
import {
  ArrowRight, Star, Zap, Users, Award, Briefcase, Code, BarChart2,
  ChevronDown, Brain, FileText, Calendar, MessageSquare, Lock,
  Play, CheckCircle2, Globe, Cpu, TrendingUp, Sparkles,
  Github, Linkedin, Twitter, MapPin, Mail, ShoppingCart, Terminal, Shield, Check
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { coursesAPI, jobsAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import useCartStore from '../store/cartStore';
import ThemeToggle from '../components/common/ThemeToggle';
import LuxuryShowcaseSection from '../components/landing/LuxuryShowcaseSection';

/* ─── Smooth Glowing Cursor ─────────────────────────────────── */
function CursorGlow() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 90, damping: 22 });
  const sy = useSpring(y, { stiffness: 90, damping: 22 });

  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-[999] hidden lg:block"
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
    >
      <div className="w-6 h-6 rounded-full border border-indigo-400/50 mix-blend-screen shadow-[0_0_15px_rgba(99,102,241,0.6)]" />
    </motion.div>
  );
}

/* ─── Animated Counter ──────────────────────────────────────── */
function Counter({ to, suffix = '', duration = 1.8 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const end = parseInt(to.replace(/[^0-9]/g, '')) || 0;
    const step = end / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, to, duration]);

  const display = to.includes('K')
    ? `${count >= 1000 ? Math.floor(count / 1000) : count}K`
    : to.includes('%')
    ? `${count}%`
    : to.includes('₹')
    ? `₹${count}K`
    : `${count}${suffix}`;

  return <span ref={ref}>{inView ? display : '0'}</span>;
}

/* ─── Magnetic Button ───────────────────────────────────────── */
function MagneticBtn({ children, className, onClick, to, style }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 20 });
  const sy = useSpring(y, { stiffness: 220, damping: 20 });

  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * 0.25);
    y.set((e.clientY - cy) * 0.25);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const El = to ? Link : motion.button;
  return (
    <El
      to={to}
      ref={ref}
      style={style}
      className={className}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.span style={{ x: sx, y: sy }} className="flex items-center gap-2">
        {children}
      </motion.span>
    </El>
  );
}

/* ─── Floating Ambient Orb ──────────────────────────────────── */
function Orb({ size, color, x, y, delay = 0, duration = 8 }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none opacity-40"
      style={{
        width: size,
        height: size,
        left: x,
        top: y,
        background: `radial-gradient(circle at 35% 35%, ${color}60, ${color}05)`,
        filter: 'blur(80px)',
      }}
      animate={{ y: [0, -35, 0], x: [0, 25, 0], scale: [1, 1.08, 1] }}
      transition={{ duration, repeat: Infinity, delay, ease: 'easeInOut' }}
    />
  );
}

/* ─── Modern Grid Background ────────────────────────────────── */
function GridBg() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div
        className="absolute inset-0 opacity-70 dark:opacity-100 transition-opacity"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(99, 102, 241, 0.15) 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 65% at 50% -10%, rgba(99, 102, 241, 0.18) 0%, transparent 75%)',
        }}
      />
    </div>
  );
}

/* ─── Section Reveal Animation ──────────────────────────────── */
function Reveal({ children, delay = 0, y = 35 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Interactive Neural Terminal Hero Widget ───────────────── */
function NeuralTerminalHero() {
  const [activeTab, setActiveTab] = useState('rag');
  const [streamProgress, setStreamProgress] = useState(100);

  const RAG_RESPONSE = `Neural query resolved via LangChain & Vector Retriever:
• Context Chunk #1 [ID: 9841]: Self-attention mechanisms map query, key, value projections via QKᵀ/√dₖ.
• Context Chunk #2 [ID: 1042]: Multi-head split enables parallel representation subspaces.
• Verification: Softmax normalization preserves distribution bounds with 99.8% semantic match.`;

  const FASTAPI_RESPONSE = `{
  "status": 200,
  "endpoint": "/api/courses/advanced-machine-learning",
  "latency": "14ms",
  "engine": "FastAPI + Async SQLAlchemy 2.0",
  "data": {
    "title": "Advanced Machine Learning",
    "students": 12847,
    "rating": 4.9,
    "curriculum_modules": 9
  }
}`;

  const PYTORCH_RESPONSE = `Epoch [24/30]  Loss: 0.0418  Validation Loss: 0.0422
GPU Memory: 4.8GB / 16.0GB (VRAM Allocated)
Optimizer: AdamW (lr=2e-5, weight_decay=0.01)
Convergence Rate: +99.4% Top-1 Accuracy achieved.`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="w-full max-w-4xl mx-auto rounded-3xl border border-white/[0.12] bg-[#090d1a]/85 backdrop-blur-2xl shadow-2xl shadow-indigo-500/10 overflow-hidden text-left"
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.08] bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="text-xs font-mono text-slate-400 ml-3 flex items-center gap-1.5">
            <Terminal size={12} className="text-indigo-400" /> neurallearn-engine // v2.0
          </span>
        </div>

        {/* Interactive Simulation Switcher Tabs */}
        <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06]">
          {[
            { id: 'rag', label: '🤖 AI RAG Tutor' },
            { id: 'fastapi', label: '⚡ FastAPI Engine' },
            { id: 'pytorch', label: '🚀 PyTorch Run' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-indigo-500 text-white font-semibold shadow-md shadow-indigo-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Body */}
      <div className="p-6 font-mono text-xs sm:text-sm text-slate-300 leading-relaxed overflow-x-auto min-h-[170px] bg-black/40">
        {activeTab === 'rag' && (
          <div>
            <div className="text-indigo-400 font-semibold mb-2 flex items-center gap-2">
              <span className="text-emerald-400">➜</span> user query: "How does Multi-Head Attention scale across sub-spaces?"
            </div>
            <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed">{RAG_RESPONSE}</pre>
          </div>
        )}

        {activeTab === 'fastapi' && (
          <div>
            <div className="text-cyan-400 font-semibold mb-2 flex items-center gap-2">
              <span className="text-emerald-400">HTTP GET</span> 127.0.0.1:5000/api/courses/advanced-machine-learning
            </div>
            <pre className="text-emerald-300 whitespace-pre-wrap">{FASTAPI_RESPONSE}</pre>
          </div>
        )}

        {activeTab === 'pytorch' && (
          <div>
            <div className="text-purple-400 font-semibold mb-2 flex items-center gap-2">
              <span className="text-emerald-400">⚡</span> torch.cuda.amp.autocast() in progress...
            </div>
            <pre className="text-amber-200 whitespace-pre-wrap">{PYTORCH_RESPONSE}</pre>
          </div>
        )}
      </div>

      {/* Terminal Footer Status Bar */}
      <div className="px-5 py-2.5 border-t border-white/[0.06] bg-white/[0.01] flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Production AI Cluster: Online</span>
        </div>
        <span className="hidden sm:inline-block text-slate-500">Latency: 14ms · Memory: 28%</span>
      </div>
    </motion.div>
  );
}

/* ─── Holographic Bento Card ────────────────────────────────── */
function HoloCard({ children, className = '', style }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -16;
    setTilt({ x, y });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      animate={{ rotateY: tilt.x, rotateX: tilt.y }}
      transition={{ type: 'spring', stiffness: 220, damping: 25 }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000, ...style }}
      className={`relative ${className}`}
    >
      {children}
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%)`,
        }}
      />
    </motion.div>
  );
}

/* ─── Testimonials Data ─────────────────────────────────────── */
const TESTIMONIALS = [
  {
    name: 'Leila Ahmadi',
    role: 'ML Engineer @ Google',
    text: 'NeuralLearn transformed my career. The interactive RAG tutor explains advanced architectures clearer than university lectures. Placed at Google in 6 months.',
    av: 'LA',
    rating: 5,
  },
  {
    name: 'Raj Patel',
    role: 'Senior Backend Engineer @ Stripe',
    text: 'The production-first curriculum with FastAPI, PyTorch, and Docker was a total game-changer. The ATS resume engine got me 3 callbacks in week one.',
    av: 'RP',
    rating: 5,
  },
  {
    name: 'Mei Zhou',
    role: 'AI Researcher @ Netflix',
    text: 'The personalized learning paths and real-time gap analysis made studying deep learning intuitive. Best career acceleration platform by far.',
    av: 'MZ',
    rating: 5,
  },
  {
    name: 'Carlos M.',
    role: 'Full-Stack Developer @ Vercel',
    text: 'World-class tech community. Code reviews, discussions, and hiring partners make this feel like a true Silicon Valley incubator.',
    av: 'CM',
    rating: 5,
  },
  {
    name: 'Yuki Tanaka',
    role: 'Cloud Architect @ AWS',
    text: 'Passed Solutions Architect cert on the first attempt. The practice labs and architecture diagrams were exceptional.',
    av: 'YT',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Data Engineer @ Airbnb',
    text: 'From writing basic scripts to shipping production pipelines at scale. NeuralLearn provided both the technical depth and confidence to make that leap.',
    av: 'PS',
    rating: 5,
  },
];

/* ─── Core Platform Features ────────────────────────────────── */
const PLATFORM_PILLARS = [
  {
    icon: Brain,
    title: 'RAG AI Tutor (24/7)',
    desc: 'Context-aware AI mentor indexing every course, code repo, and documentation.',
    tag: 'LangChain + Vector Search',
    color: '#6366f1',
  },
  {
    icon: Code,
    title: 'Interactive Code Lab',
    desc: 'Simulate neural network training, test API endpoints, and inspect tensor operations live.',
    tag: 'Python + GPU Sandbox',
    color: '#8b5cf6',
  },
  {
    icon: BarChart2,
    title: 'Real-Time Mastery Radar',
    desc: 'Deep analytics tracking learning hours, daily streaks, and categorical skill coverage.',
    tag: 'Adaptive Diagnostics',
    color: '#06b6d4',
  },
  {
    icon: FileText,
    title: 'AI ATS Resume Builder',
    desc: 'Automatically compile verified completed projects into an ATS-optimized tech resume.',
    tag: 'Instant Export',
    color: '#10b981',
  },
  {
    icon: Briefcase,
    title: 'Direct Hiring Pipeline',
    desc: '1,000+ verified tech roles with direct applications and hiring manager intros.',
    tag: 'FAANG & Top Startups',
    color: '#f59e0b',
  },
  {
    icon: Users,
    title: 'Engineering Community',
    desc: 'Peer code reviews, discussion forums, and weekly collaborative hack sessions.',
    tag: '50K+ Developers',
    color: '#ec4899',
  },
];

/* ════════════════════════════════════════════════════════════════
   MAIN MODERN LANDING PAGE
════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const { token } = useAuthStore();
  const cartCount = useCartStore(s => s.cartCount());
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [navSolid, setNavSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { data: coursesData } = useQuery({
    queryKey: ['featured-courses'],
    queryFn: () => coursesAPI.getFeatured().then(r => r.data),
  });

  const { data: jobsData } = useQuery({
    queryKey: ['landing-jobs'],
    queryFn: () => jobsAPI.getAll({ limit: 4 }).then(r => r.data),
  });

  const featured = coursesData?.courses?.slice(0, 3) || [];
  const jobs = jobsData?.jobs?.slice(0, 4) || [];

  return (
    <div className="min-h-screen bg-canvas text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white font-body overflow-x-hidden transition-colors duration-300">
      <CursorGlow />

      {/* ══ FLOATING MODERN GLASS NAVBAR ═════════════════════════ */}
      <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-3.5 pointer-events-none">
        <nav
          className={`max-w-6xl mx-auto pointer-events-auto rounded-full px-5 sm:px-7 py-3 transition-all duration-300 flex items-center justify-between border ${
            navSolid
              ? 'bg-white/90 dark:bg-[#080c18]/90 backdrop-blur-2xl border-slate-200 dark:border-white/[0.12] shadow-2xl shadow-slate-300/30 dark:shadow-black/80'
              : 'bg-white/40 dark:bg-white/[0.03] backdrop-blur-md border-slate-200/80 dark:border-white/[0.08]'
          }`}
        >
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-accent to-accent2 flex items-center justify-center font-head font-extrabold text-white text-sm shadow-md shadow-indigo-500/40 border border-white/20">
              N
            </div>
            <span className="font-head font-bold text-slate-900 dark:text-white tracking-tight text-base">NeuralLearn</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 font-semibold hidden sm:inline-block">
              v2.4
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1.5">
            <a href="#showcase" className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05]">
              Showcase
            </a>
            <a href="#features" className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05]">
              Features
            </a>
            <a href="#curriculum" className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05]">
              Curriculum
            </a>
            <a href="#jobs" className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05]">
              Job Portal
            </a>
            <Link to="/about" className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05]">
              Founder Story
            </Link>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Theme Toggle Pill Button */}
            <ThemeToggle variant="pill" />

            {token ? (
              <>
                <Link to="/cart" className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
                  <ShoppingCart size={16} />
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-accent text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <MagneticBtn
                  to="/dashboard"
                  className="btn btn-primary btn-sm rounded-full text-xs"
                >
                  Dashboard <ArrowRight size={13} />
                </MagneticBtn>
              </>
            ) : (
              <>
                <Link to="/login" className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white px-3 py-1.5 transition-colors">
                  Sign In
                </Link>
                <MagneticBtn
                  to="/register"
                  className="btn btn-primary btn-sm rounded-full text-xs shadow-md shadow-indigo-500/30"
                >
                  Get Started <ArrowRight size={13} />
                </MagneticBtn>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* ══ HERO SECTION ═════════════════════════════════════════ */}
      <section ref={heroRef} className="relative pt-36 pb-24 px-5 sm:px-8 overflow-hidden min-h-[92vh] flex flex-col justify-center">
        <GridBg />
        <Orb size={650} color="#6366f1" x="-10%" y="10%" delay={0} duration={9} />
        <Orb size={550} color="#8b5cf6" x="65%" y="25%" delay={2} duration={8} />
        <Orb size={400} color="#06b6d4" x="25%" y="60%" delay={4} duration={11} />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-semibold tracking-wide uppercase mb-7 shadow-[0_0_20px_rgba(99,102,241,0.2)]"
          >
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            <span>Next-Gen AI & Software Engineering LMS</span>
          </motion.div>

          {/* High-Impact Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-head font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-6 text-4xl sm:text-6xl md:text-7xl"
          >
            Master AI Engineering.<br />
            <span className="grad-text">From Foundational Models</span><br />
            to Scalable Production.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal"
          >
            The intelligent full-stack learning platform. Interactive GPU simulations, LangChain RAG mentor, and verified hiring pipelines designed for modern AI engineers.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-16"
          >
            <MagneticBtn
              to={token ? '/dashboard' : '/register'}
              className="btn btn-primary btn-lg shadow-xl shadow-indigo-500/40"
            >
              <span>{token ? 'Launch Dashboard' : 'Start Learning Free'}</span>
              <ArrowRight size={18} />
            </MagneticBtn>
            <a
              href="#showcase"
              className="btn btn-ghost btn-lg border-slate-300 dark:border-white/[0.12] hover:bg-slate-100 dark:hover:bg-white/[0.08]"
            >
              <Play size={16} fill="currentColor" /> Live Showcase
            </a>
          </motion.div>

          {/* ══ LUXURY REFERENCE SHOWCASE ══ */}
          <div id="showcase" className="mb-16">
            <LuxuryShowcaseSection />
          </div>

          {/* Interactive Simulation Console */}
          <div id="demo" className="mt-8">
            <NeuralTerminalHero />
          </div>

          {/* Social Proof Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-16 max-w-3xl mx-auto border-t border-slate-200 dark:border-white/[0.08] pt-10"
          >
            {[
              ['50K+', 'Active Engineers'],
              ['200+', 'Curated Modules'],
              ['87%', 'Placement Rate'],
              ['14ms', 'Inference Latency'],
            ].map(([v, l]) => (
              <div key={l} className="text-center">
                <div className="font-head font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">{v}</div>
                <div className="text-slate-500 dark:text-slate-400 text-xs mt-1 font-medium">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ BENTO GRID PLATFORM PILLARS ══════════════════════════ */}
      <section id="features" className="py-24 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Reveal>
            <span className="badge badge-purple mb-3 text-xs uppercase tracking-wider">Engineered for Excellence</span>
            <h2 className="font-head font-extrabold text-3xl sm:text-5xl tracking-tight text-slate-900 dark:text-white mb-4">
              Everything Needed to Ship <br />
              <span className="grad-text">Production AI Systems</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
              No toy tutorials. Learn by building real foundational architectures, RAG pipelines, fine-tuned models, and scalable APIs.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PLATFORM_PILLARS.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.07}>
              <HoloCard className="card card-hover p-6 h-full flex flex-col justify-between border-slate-200 dark:border-white/[0.08]">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center border shadow-md"
                      style={{ background: `${p.color}15`, borderColor: `${p.color}35`, color: p.color }}
                    >
                      <p.icon size={22} />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08]">
                      {p.tag}
                    </span>
                  </div>
                  <h3 className="font-head font-bold text-lg text-slate-900 dark:text-white mb-2">{p.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{p.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
                  <Link
                    to={token ? '/courses' : '/register'}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center gap-1.5 transition-colors"
                  >
                    Explore Pillar <ArrowRight size={13} />
                  </Link>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">0{i + 1}</span>
                </div>
              </HoloCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ══ FEATURED COURSES SHOWCASE ════════════════════════════ */}
      <section id="curriculum" className="py-24 px-5 sm:px-8 max-w-7xl mx-auto border-t border-slate-200 dark:border-white/[0.06]">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <Reveal>
            <div>
              <span className="badge badge-blue mb-2.5 text-xs">Curriculum</span>
              <h2 className="font-head font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
                High-Impact Engineering Tracks
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Structured modules from zero to production deployment</p>
            </div>
          </Reveal>
          <Link to={token ? '/courses' : '/register'} className="btn btn-ghost text-xs">
            View All Courses <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(featured.length ? featured : Array(3).fill(null)).map((course, i) =>
            course ? (
              <Reveal key={course._id || course.id} delay={i * 0.1}>
                <div
                  onClick={() => navigate(token ? `/courses/${course.slug}` : '/register')}
                  className="card card-hover overflow-hidden cursor-pointer group flex flex-col justify-between h-full"
                >
                  <div className="relative h-48 overflow-hidden rounded-t-2xl">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="badge badge-blue absolute top-3 left-3 text-[11px]">{course.category}</span>
                    <span className="badge bg-black/60 text-white border-white/10 absolute top-3 right-3 text-[11px]">
                      {course.level}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-head font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors mb-2 line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                        {course.shortDescription || course.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
                      <span className="font-head font-extrabold text-xl text-slate-900 dark:text-white">₹{course.price}</span>
                      <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Enroll Now →
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            ) : (
              <div key={i} className="card p-6 h-64 animate-pulse" />
            )
          )}
        </div>
      </section>

      {/* ══ JOB PORTAL PREVIEW ═══════════════════════════════════ */}
      <section id="jobs" className="py-24 px-5 sm:px-8 max-w-7xl mx-auto border-t border-slate-200 dark:border-white/[0.06]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <Reveal>
            <div>
              <span className="badge badge-green mb-2.5 text-xs">Direct Pipeline</span>
              <h2 className="font-head font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
                Active Hiring Opportunities
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Get matched with top startups and global enterprises</p>
            </div>
          </Reveal>
          <Link to={token ? '/jobs' : '/register'} className="btn btn-ghost text-xs">
            Browse All Roles <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(jobs.length ? jobs : Array(4).fill(null)).map((job, i) =>
            job ? (
              <Reveal key={job.id || job._id} delay={i * 0.08}>
                <div
                  onClick={() => navigate(token ? '/jobs' : '/register')}
                  className="card card-hover p-5 flex items-center justify-between gap-4 cursor-pointer group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-head font-bold text-lg flex-shrink-0">
                      {job.company?.[0] || 'C'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-head font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors truncate">
                        {job.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{job.company} · {job.location}</p>
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {job.tags?.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08]">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{job.salary}</p>
                    <span className="badge badge-green text-[10px] mt-1">{job.type}</span>
                  </div>
                </div>
              </Reveal>
            ) : (
              <div key={i} className="card p-5 h-24 animate-pulse" />
            )
          )}
        </div>
      </section>

      {/* ══ FOUNDER & ARCHITECT SECTION ══════════════════════════ */}
      <section className="py-24 px-5 sm:px-8 max-w-5xl mx-auto border-t border-slate-200 dark:border-white/[0.06]">
        <Reveal>
          <div className="text-center mb-12">
            <span className="badge badge-purple mb-3 text-xs uppercase tracking-wider">Meet the Architect</span>
            <h2 className="font-head font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
              Behind the NeuralLearn Ecosystem
            </h2>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="card p-8 sm:p-10 border-slate-200 dark:border-white/[0.12] bg-white/80 dark:bg-[#090d1a]/80 backdrop-blur-2xl">
            <div className="flex flex-col md:flex-row items-center gap-8 sm:gap-12">
              <div className="relative flex-shrink-0">
                <div className="w-48 h-56 rounded-3xl overflow-hidden border-2 border-indigo-500/40 shadow-2xl shadow-indigo-500/30">
                  <img src={founder} alt="Arpit Aware" className="w-full h-full object-cover object-top" />
                </div>
                <div className="absolute -bottom-3 -right-3 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white dark:bg-[#0e1424] border border-indigo-500/40 text-[11px] font-mono text-emerald-400 font-semibold shadow-xl flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> AI Engineer
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <h3 className="font-head font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white mb-1">Arpit Aware</h3>
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mb-4">Founder, AI Engineer & Full-Stack Architect</p>

                <div className="flex flex-wrap gap-2 mb-5 justify-center md:justify-start">
                  {['AI Engineering', 'Python / FastAPI', 'LangChain & RAG', 'React 18 & Vite', 'Async PostgreSQL'].map(tag => (
                    <span key={tag} className="badge badge-blue text-[11px]">{tag}</span>
                  ))}
                </div>

                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                  "I created NeuralLearn to bridge the gap between academic theory and real-world production engineering. Every module, interactive sandbox, and AI tutor on this platform is built using modern production architectures so developers master skills that top tech companies actually hire for."
                </p>

                <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start">
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm text-xs gap-1.5"
                  >
                    <Github size={14} /> GitHub
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm text-xs gap-1.5"
                  >
                    <Linkedin size={14} /> LinkedIn
                  </a>
                  <Link to="/about" className="btn btn-primary btn-sm text-xs gap-1.5">
                    Read Full Story <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ══ FINAL CALL TO ACTION ═════════════════════════════════ */}
      <section className="py-28 px-5 sm:px-8 relative overflow-hidden text-center border-t border-slate-200 dark:border-white/[0.06]">
        <Orb size={550} color="#6366f1" x="20%" y="10%" delay={0} duration={9} />
        <Orb size={450} color="#8b5cf6" x="55%" y="20%" delay={2} duration={8} />

        <div className="relative z-10 max-w-3xl mx-auto">
          <Reveal>
            <h2 className="font-head font-extrabold text-4xl sm:text-6xl text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
              Accelerate Your Career in<br />
              <span className="grad-text">Production AI Today</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
              Join thousands of engineers building real AI systems. Zero setup required to start.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <MagneticBtn
                to={token ? '/dashboard' : '/register'}
                className="btn btn-primary btn-lg rounded-2xl shadow-2xl shadow-indigo-500/40 text-base"
              >
                <span>{token ? 'Go to Dashboard' : 'Get Started Free'}</span>
                <ArrowRight size={18} />
              </MagneticBtn>
              {!token && (
                <Link to="/login" className="btn btn-ghost btn-lg text-base">
                  Member Sign In
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ LUXURY FOOTER ════════════════════════════════════════ */}
      <footer className="border-t border-slate-200 dark:border-white/[0.08] py-12 px-5 sm:px-8 bg-slate-50 dark:bg-[#04060c] transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-accent to-accent2 flex items-center justify-center font-head font-extrabold text-white text-xs shadow-md shadow-indigo-500/30">
              N
            </div>
            <span className="font-head font-bold text-slate-900 dark:text-white text-sm">NeuralLearn</span>
            <span className="text-slate-500 text-xs ml-2">© 2026 Developed by Arpit Aware</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/courses" className="hover:text-slate-900 dark:hover:text-white transition-colors">Courses</Link>
            <Link to="/ai-assistant" className="hover:text-slate-900 dark:hover:text-white transition-colors">AI Mentor</Link>
            <Link to="/jobs" className="hover:text-slate-900 dark:hover:text-white transition-colors">Jobs</Link>
            <Link to="/community" className="hover:text-slate-900 dark:hover:text-white transition-colors">Community</Link>
            <Link to="/about" className="hover:text-slate-900 dark:hover:text-white transition-colors">About</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
