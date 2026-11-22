import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, User, Mail, Lock, Sparkles, GraduationCap, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'student' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name required';
    if (!form.email || !form.email.includes('@')) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Min 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register({ name: form.name, email: form.email, password: form.password, role: form.role });
      toast.success('Account created! Welcome to NeuralLearn 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
  };

  const roles = [
    { value: 'student', label: 'Learner / Student', desc: 'Master AI & engineering', icon: GraduationCap },
    { value: 'instructor', label: 'Instructor / Mentor', desc: 'Publish courses & mentor', icon: Briefcase },
  ];

  return (
    <div className="min-h-screen bg-[#05070e] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient mesh */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute w-[500px] h-[500px] rounded-full bg-cyan-600/15 blur-[120px] top-[-10%] left-[-5%] animate-blob" />
        <div className="absolute w-[450px] h-[450px] rounded-full bg-indigo-500/10 blur-[130px] bottom-[-10%] right-[-5%] animate-blob" style={{ animationDelay: '-5s' }} />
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
            <Sparkles size={11} className="text-cyan-400" />
            AI Workspace Ready
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="card p-8 border-white/[0.1] shadow-2xl relative overflow-hidden backdrop-blur-xl bg-[#090d1a]/80"
        >
          {/* Subtle top accent gradient */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500" />

          <div className="text-center mb-6">
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 p-[1px] mx-auto mb-4 shadow-lg shadow-cyan-500/25">
              <div className="w-full h-full bg-[#070b16] rounded-2xl flex items-center justify-center font-head font-black text-white text-xl">
                N
              </div>
            </div>
            <h1 className="font-head font-black text-2xl tracking-tight text-white mb-1.5">Create your account</h1>
            <p className="text-white/50 text-sm">Join modern AI engineers & learners</p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {roles.map(r => {
              const Icon = r.icon;
              const isSelected = form.role === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, role: r.value }))}
                  className={`p-3 rounded-xl border text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-sm'
                      : 'border-white/[0.08] bg-white/[0.02] text-white/50 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <Icon size={13} className={isSelected ? 'text-indigo-400' : 'text-white/40'} />
                    <span className="text-xs font-bold text-white">{r.label}</span>
                  </div>
                  <div className="text-[11px] opacity-60 leading-tight">{r.desc}</div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  className={`input pl-10 ${errors.name ? 'border-red-500/50' : ''}`}
                  placeholder="Alex Morgan"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                />
              </div>
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="label">Work or Personal Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  className={`input pl-10 ${errors.email ? 'border-red-500/50' : ''}`}
                  type="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    className={`input pl-10 pr-9 ${errors.password ? 'border-red-500/50' : ''}`}
                    type={show ? 'text' : 'password'}
                    placeholder="Min 6 chars"
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                    onClick={() => setShow(s => !s)}
                  >
                    {show ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-[11px] mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="label">Confirm</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    className={`input pl-10 ${errors.confirmPassword ? 'border-red-500/50' : ''}`}
                    type={show ? 'text' : 'password'}
                    placeholder="Repeat"
                    value={form.confirmPassword}
                    onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
                  />
                </div>
                {errors.confirmPassword && <p className="text-red-400 text-[11px] mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full justify-center py-3 text-sm font-semibold mt-3 shadow-lg shadow-indigo-600/30"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : (
                <>Create Workspace Account <ArrowRight size={15} /></>
              )}
            </button>
          </form>

          <p className="text-center text-white/40 text-xs mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
