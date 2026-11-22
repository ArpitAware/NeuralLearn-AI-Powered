import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, Mail, Lock, Sparkles, Shield, GraduationCap, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';

const DEMO_ACCOUNTS = [
  { label: 'Student', email: 'alex@neurallearn.io', pass: 'password123', icon: GraduationCap, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
  { label: 'Instructor', email: 'sarah@neurallearn.io', pass: 'password123', icon: UserCheck, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
  { label: 'Admin', email: 'admin@neurallearn.io', pass: 'password123', icon: Shield, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
];

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email || !form.email.includes('@')) e.email = 'Valid email required';
    if (!form.password || form.password.length < 6) e.password = 'Min 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validate()) return;
    try {
      await login(form.email, form.password);
      toast.success('Welcome back to NeuralLearn!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check credentials.');
    }
  };

  const fillDemo = (email, pass) => {
    setForm({ email, password: pass });
    setErrors({});
    toast('Demo credentials populated!', { icon: '🔑' });
  };

  return (
    <div className="min-h-screen bg-[#05070e] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient mesh */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute w-[500px] h-[500px] rounded-full bg-indigo-600/15 blur-[120px] top-[-10%] right-[-5%] animate-blob" />
        <div className="absolute w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[130px] bottom-[-10%] left-[-5%] animate-blob" style={{ animationDelay: '-4s' }} />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors group">
            <span className="transition-transform group-hover:-translate-x-1">←</span> Back to Home
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-white/40 bg-white/[0.03] border border-white/[0.08] px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            FastAPI v2.4
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="card p-8 border-white/[0.1] shadow-2xl relative overflow-hidden backdrop-blur-xl bg-[#090d1a]/80"
        >
          {/* Subtle top accent gradient */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500" />

          {/* Header */}
          <div className="text-center mb-7">
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 p-[1px] mx-auto mb-4 shadow-lg shadow-indigo-500/25">
              <div className="w-full h-full bg-[#070b16] rounded-2xl flex items-center justify-center font-head font-black text-white text-xl">
                N
              </div>
            </div>
            <h1 className="font-head font-black text-2xl tracking-tight text-white mb-1.5">Welcome back</h1>
            <p className="text-white/50 text-sm">Sign in to your NeuralLearn workspace</p>
          </div>

          {/* 1-Click Demo Accounts Quick Selector */}
          <div className="mb-6 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-white/50 uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} className="text-indigo-400" /> Quick Demo Login
              </span>
              <span className="text-[10px] text-white/40">1-click fill</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                const isSelected = form.email === acc.email;
                return (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => fillDemo(acc.email, acc.pass)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium border transition-all ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500/20 text-white shadow-sm'
                        : `${acc.color} hover:border-white/30 text-white/80`
                    }`}
                  >
                    <Icon size={12} />
                    <span>{acc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  className={`input pl-10 ${errors.email ? 'border-red-500/50' : ''}`}
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <span className="text-xs text-white/30 hover:text-white/60 cursor-pointer transition-colors">Forgot?</span>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  className={`input pl-10 pr-10 ${errors.password ? 'border-red-500/50' : ''}`}
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                  onClick={() => setShow(s => !s)}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full justify-center py-3 text-sm font-semibold mt-3 shadow-lg shadow-indigo-600/30"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <>Sign In to Workspace <ArrowRight size={15} /></>
              )}
            </button>
          </form>

          <p className="text-center text-white/40 text-xs mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Create account</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
