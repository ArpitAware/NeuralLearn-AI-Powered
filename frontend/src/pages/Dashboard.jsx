import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  BookOpen, Clock, Award, TrendingUp, ArrowRight, Play, Zap, CheckCircle2, 
  Sparkles, Terminal, Compass, Flame, ShieldAlert, Cpu, ExternalLink 
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import { analyticsAPI, progressAPI, communityAPI } from '../services/api';
import { StatCard, ProgressBar, PageLoader, SectionHeader, Skeleton } from '../components/common/UI';
import { formatDistanceToNow } from '../components/common/utils';

export default function Dashboard() {
  const { user }  = useAuthStore();
  const navigate  = useNavigate();
  const firstName = user?.name?.split(' ')[0] || 'Engineer';
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey:  ['student-analytics'],
    queryFn:   () => analyticsAPI.getStudent().then(r => r.data),
    staleTime: 30_000,
  });

  const { data: progressData, isLoading: progressLoading } = useQuery({
    queryKey:  ['my-progress'],
    queryFn:   () => progressAPI.getAll().then(r => r.data),
    staleTime: 30_000,
  });

  const { data: postsData } = useQuery({
    queryKey:  ['recent-posts-dashboard'],
    queryFn:   () => communityAPI.getPosts({ limit: 3, sort: 'newest' }).then(r => r.data),
    staleTime: 60_000,
  });

  const analytics   = analyticsData?.data   || {};
  const progresses  = progressData?.progress || [];
  const inProgress  = progresses.filter(p => p.progressPercent > 0 && !p.completed);
  const notStarted  = progresses.filter(p => p.progressPercent === 0);
  const completed   = progresses.filter(p => p.completed);
  const recentPosts = postsData?.posts || [];

  const stats = [
    { label: 'Active Courses', value: analytics.enrolled ?? progresses.length, icon: BookOpen, color: '#6366f1' },
    { label: 'Study Hours',    value: `${analytics.totalHours ?? 0}h`,         icon: Clock,    color: '#06b6d4' },
    { label: 'Completed',      value: analytics.completed ?? 0,                icon: Award,    color: '#10b981' },
    { label: 'Avg Mastery',    value: `${analytics.avgProgress ?? 0}%`,        icon: TrendingUp, color: '#8b5cf6' },
  ];

  const weeklyActivity = analytics.weeklyActivity || Array(7).fill(0);
  const maxActivity    = Math.max(...weeklyActivity, 1);
  const dayLabels      = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const skillList = Object.entries(analytics.skillMap || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (analyticsLoading) return <PageLoader />;

  const courseList = [...inProgress, ...notStarted].slice(0, 4);

  return (
    <div className="space-y-7 pb-10">
      {/* SYSTEM TELEMETRY PILL */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs text-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-white/80">FastAPI Async Core</span>
          </div>
          <span className="text-white/20">•</span>
          <span className="text-white/40">Latency: 14ms</span>
          <span className="text-white/20">•</span>
          <span className="text-indigo-400 font-mono text-[11px]">RAG Vector Context: Ready</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[11px] font-mono">
            ROLE: {user?.role?.toUpperCase() || 'STUDENT'}
          </span>
        </div>
      </div>

      {/* HERO BANNER */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl p-8 border border-white/[0.08] shadow-2xl backdrop-blur-xl bg-gradient-to-br from-[#0c1224]/90 via-[#080d1c]/90 to-[#05070e]/95"
      >
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3">
              <Sparkles size={12} /> Adaptive AI Learning Workspace
            </div>
            <h1 className="font-head font-black text-3xl md:text-4xl tracking-tight text-white mb-2">
              {greeting}, <span className="grad-text">{firstName}</span> 👋
            </h1>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              {completed.length > 0
                ? `You've conquered ${completed.length} milestone course${completed.length > 1 ? 's' : ''}! Continue training your neural capabilities today.`
                : inProgress.length > 0
                ? `You have ${inProgress.length} track${inProgress.length > 1 ? 's' : ''} in flight. Ready to push your next breakthrough?`
                : 'Welcome to NeuralLearn. Explore deep learning, full-stack AI pipelines, and high-performance system design.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/courses" className="btn btn-primary btn-sm px-4 py-2 text-xs">
                {inProgress.length > 0 ? 'Resume Active Course' : 'Explore AI Curriculum'} <ArrowRight size={13} />
              </Link>
              <Link to="/ai-assistant" className="btn btn-ghost btn-sm px-4 py-2 text-xs border border-white/[0.1]">
                <Zap size={13} className="text-cyan-400" /> Consult Neural Tutor
              </Link>
              <Link to="/jobs" className="btn btn-ghost btn-sm px-4 py-2 text-xs border border-white/[0.1]">
                <Compass size={13} className="text-amber-400" /> Explore Matched Jobs
              </Link>
            </div>
          </div>

          {/* Quick Streak & Velocity Card */}
          <div className="flex md:flex-col gap-3 min-w-[200px]">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] backdrop-blur-md flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-2xl flex-shrink-0">
                🔥
              </div>
              <div>
                <div className="text-xs text-white/40 font-medium">Learning Streak</div>
                <div className="text-lg font-head font-black text-amber-400">{user?.streak || 1} Days Active</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] backdrop-blur-md flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <Cpu size={20} />
              </div>
              <div>
                <div className="text-xs text-white/40 font-medium">AI Readiness</div>
                <div className="text-lg font-head font-black text-indigo-300">Tier 1 · Production</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* STATS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => <StatCard key={s.label} {...s} index={i} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ACTIVE COURSES / RESUME */}
        <div className="lg:col-span-2 space-y-4">
          <SectionHeader
            title="Continue Learning"
            subtitle={inProgress.length > 0 ? `${inProgress.length} track${inProgress.length > 1 ? 's' : ''} in flight` : 'Recommended tracks'}
            action={<Link to="/courses" className="btn btn-ghost btn-sm text-xs text-indigo-400 hover:text-indigo-300">All Tracks <ArrowRight size={13} /></Link>}
          />

          {progressLoading ? (
            Array(2).fill(null).map((_, i) => (
              <div key={i} className="card p-4 flex gap-4 items-center">
                <Skeleton className="w-20 h-14 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-2 w-full" />
                </div>
              </div>
            ))
          ) : courseList.length === 0 ? (
            <div className="card p-10 text-center border-dashed border-white/[0.1] bg-white/[0.01]">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-3 text-indigo-400">
                <BookOpen size={20} />
              </div>
              <h3 className="font-head font-bold text-white text-base mb-1">No enrolled tracks yet</h3>
              <p className="text-white/40 text-xs mb-4 max-w-sm mx-auto">Enroll in Deep Learning, LangChain RAG, or PyTorch courses to ignite your portfolio.</p>
              <Link to="/courses" className="btn btn-primary btn-sm inline-flex">Browse Catalog</Link>
            </div>
          ) : (
            courseList.map((p, i) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="card card-hover p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center cursor-pointer group border-white/[0.08]"
                onClick={() => navigate(`/courses/${p.course?.slug || p.course?._id || ''}/learn`)}
              >
                {p.course?.thumbnail ? (
                  <img
                    src={p.course.thumbnail}
                    alt=""
                    className="w-full sm:w-24 h-16 object-cover rounded-xl flex-shrink-0 group-hover:scale-102 transition-transform"
                  />
                ) : (
                  <div className="w-full sm:w-24 h-16 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                    <BookOpen size={20} className="text-indigo-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0 w-full">
                  <div className="flex items-center gap-2 mb-1">
                    {p.course?.category && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                        {p.course.category}
                      </span>
                    )}
                    <span className="text-[10px] text-white/30">{p.course?.level || 'All levels'}</span>
                  </div>
                  <p className="font-semibold text-sm text-white mb-2 truncate group-hover:text-indigo-300 transition-colors">
                    {p.course?.title || 'Advanced Machine Learning Track'}
                  </p>
                  <div className="flex items-center gap-3">
                    <ProgressBar value={p.progressPercent} height="h-1.5" className="flex-1" />
                    <span className="text-xs text-indigo-400 font-mono font-semibold flex-shrink-0">{p.progressPercent}%</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm flex-shrink-0 w-full sm:w-auto justify-center">
                  <Play size={12} /> {p.progressPercent > 0 ? 'Resume' : 'Start'}
                </button>
              </motion.div>
            ))
          )}

          {/* Completed Tracks */}
          {completed.length > 0 && (
            <div className="card p-5 border-white/[0.08]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-white/50 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-emerald-400" /> Completed Milestones ({completed.length})
                </span>
              </div>
              <div className="space-y-2">
                {completed.slice(0, 3).map(p => (
                  <div key={p._id} className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.02]">
                    {p.course?.thumbnail && <img src={p.course.thumbnail} alt="" className="w-10 h-7 object-cover rounded-lg flex-shrink-0" />}
                    <p className="text-xs flex-1 truncate text-white/70 font-medium">{p.course?.title}</p>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-mono">100% Mastered</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR WIDGETS */}
        <div className="space-y-4">
          {/* Weekly goal */}
          <div className="card p-5 border-white/[0.08]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-head font-bold text-sm text-white">Weekly Focus Target</h3>
              <span className="text-xs font-mono text-cyan-400">{analytics.totalHours ?? 0}/20h</span>
            </div>
            <p className="text-xs text-white/40 mb-3">Target: 20 hours of hands-on coding & study</p>
            <ProgressBar value={Math.min(((analytics.totalHours ?? 0) / 20) * 100, 100)} height="h-2" />
            <div className="flex justify-between items-center text-[11px] text-white/30 mt-2">
              <span>Progress: {Math.round(Math.min(((analytics.totalHours ?? 0) / 20) * 100, 100))}%</span>
              <span>{Math.max(0, 20 - (analytics.totalHours ?? 0))}h remaining</span>
            </div>
          </div>

          {/* Real Skill Breakdown */}
          {skillList.length > 0 ? (
            <div className="card p-5 border-white/[0.08]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-head font-bold text-sm text-white">Domain Competencies</h3>
                <Link to="/progress" className="text-xs text-indigo-400 hover:underline">Analysis</Link>
              </div>
              <div className="space-y-3">
                {skillList.map(([cat, pct]) => (
                  <div key={cat}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/70">{cat}</span>
                      <span className="font-mono text-xs text-indigo-400 font-semibold">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} height="h-1.5" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card p-5 border-white/[0.08] text-center">
              <p className="text-xs text-white/40">Enroll in courses to generate live skill metrics.</p>
            </div>
          )}

          {/* Community Snippets */}
          {recentPosts.length > 0 && (
            <div className="card p-5 border-white/[0.08]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-head font-bold text-sm text-white">Developer Forum</h3>
                <Link to="/community" className="text-xs text-indigo-400 hover:underline">View Feed</Link>
              </div>
              <div className="space-y-2.5">
                {recentPosts.map(post => (
                  <Link key={post._id} to={`/community/${post._id}`} className="block p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] transition-colors group">
                    <p className="text-xs font-medium text-white/80 group-hover:text-indigo-400 transition-colors line-clamp-1">
                      {post.title}
                    </p>
                    <p className="text-[10px] text-white/40 mt-1 flex items-center justify-between">
                      <span>{post.author?.name || 'Engineer'}</span>
                      <span>{formatDistanceToNow(new Date(post.createdAt))}</span>
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* WEEKLY ACTIVITY CHART */}
      <div className="card p-6 border-white/[0.08]">
        <SectionHeader
          title="Telemetry: Daily Study Velocity"
          subtitle="Hours committed per calendar day"
          action={<Link to="/progress" className="btn btn-ghost btn-sm text-xs text-indigo-400">Full Analytics <ArrowRight size={13} /></Link>}
        />
        {weeklyActivity.every(v => v === 0) ? (
          <div className="h-28 flex flex-col items-center justify-center text-white/30 text-xs">
            <span className="mb-1">📊 No session data logged for this week</span>
            <span className="text-white/20">Complete any course lesson to activate activity telemetry</span>
          </div>
        ) : (
          <div className="flex items-end gap-2 sm:gap-4 h-24 mt-4 pt-2">
            {weeklyActivity.map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <span className="text-[10px] font-mono text-white/40 group-hover:text-indigo-400 transition-colors">
                  {h > 0 ? `${h}h` : '—'}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max((h / maxActivity) * 60, 4)}px` }}
                  transition={{ delay: i * 0.08, duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
                  className={`w-full rounded-t-lg transition-all ${
                    h > 0
                      ? 'bg-gradient-to-t from-indigo-600 via-indigo-500 to-cyan-400 shadow-[0_0_12px_rgba(99,102,241,0.3)]'
                      : 'bg-white/[0.05]'
                  }`}
                />
                <span className="text-[11px] font-medium text-white/40">{dayLabels[i]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
