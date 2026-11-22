import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

/* ── Spinner ── */
export function Spinner({ size = 20, className = '' }) {
  return <Loader2 size={size} className={`animate-spin text-accent ${className}`} />;
}

/* ── Page loader ── */
export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin shadow-lg shadow-indigo-500/20" />
        <p className="text-xs font-mono text-slate-400">Loading resources...</p>
      </div>
    </div>
  );
}

/* ── Skeleton ── */
export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} />;
}

/* ── CourseCard skeleton ── */
export function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="h-40 w-full rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}

/* ── Progress Bar ── */
export function ProgressBar({ value = 0, height = 'h-2', className = '', animate = true }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={`bg-white/[0.08] rounded-full overflow-hidden ${height} ${className} border border-white/[0.05]`}>
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-accent via-purple-500 to-accent3 shadow-sm shadow-indigo-500/50"
        initial={animate ? { width: 0 } : { width: `${clamped}%` }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

/* ── Star Rating ── */
export function StarRating({ rating = 0, max = 5, size = 'sm' }) {
  const sz = size === 'sm' ? 'text-xs' : 'text-sm';
  const cleanRating = Number(rating) || 0;
  return (
    <span className={`${sz} text-amber-400 inline-flex items-center gap-1`}>
      <span>{'★'.repeat(Math.min(5, Math.floor(cleanRating)))}{'☆'.repeat(Math.max(0, max - Math.floor(cleanRating)))}</span>
      <span className="text-slate-400 font-medium ml-0.5">{cleanRating.toFixed(1)}</span>
    </span>
  );
}

/* ── Empty State ── */
export function EmptyState({ icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="card flex flex-col items-center justify-center py-16 px-6 text-center border-dashed border-white/10"
    >
      <div className="text-5xl mb-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">{icon || '📭'}</div>
      <h3 className="font-head font-bold text-lg text-white mb-2">{title}</h3>
      {description && <p className="text-slate-400 text-sm mb-6 max-w-sm leading-relaxed">{description}</p>}
      {action}
    </motion.div>
  );
}

/* ── Stat Card ── */
export function StatCard({ label, value, icon: Icon, color = '#6366f1', delta, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="card card-hover p-5 relative overflow-hidden"
    >
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none opacity-20 -mr-6 -mt-6"
        style={{ background: `radial-gradient(circle, ${color}, transparent 70%)` }}
      />
      <div className="flex items-start justify-between mb-3 relative z-10">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm"
          style={{ background: `${color}18`, borderColor: `${color}35`, color }}
        >
          {Icon && <Icon size={18} />}
        </div>
      </div>
      <p className="font-head font-extrabold text-2xl text-white tracking-tight relative z-10">{value}</p>
      {delta !== undefined && (
        <p className={`text-xs mt-1.5 font-medium relative z-10 ${delta >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}% vs last month
        </p>
      )}
    </motion.div>
  );
}

/* ── Section Header ── */
export function SectionHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 ${className}`}>
      <div>
        <h2 className="font-head font-bold text-xl md:text-2xl tracking-tight text-white">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ── Badge ── */
export function Badge({ children, variant = 'blue', className = '' }) {
  return (
    <span className={`badge badge-${variant} ${className}`}>{children}</span>
  );
}

/* ── Tabs ── */
export function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div className={`flex gap-1.5 bg-[#0e1424] border border-white/[0.08] rounded-2xl p-1.5 w-fit ${className}`}>
      {tabs.map(t => (
        <button
          key={t.value || t}
          onClick={() => onChange(t.value || t)}
          className={`tab ${active === (t.value || t) ? 'active' : ''}`}
        >
          {t.label || t}
        </button>
      ))}
    </div>
  );
}

/* ── Modal ── */
export function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null;
  return (
    <motion.div
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className={`bg-[#0e1424] border border-white/[0.12] rounded-3xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto shadow-2xl`}
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/[0.07] bg-white/[0.02]">
          <h3 className="font-head font-bold text-lg text-white">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.08] text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </motion.div>
    </motion.div>
  );
}

/* ── Input ── */
export function Input({ label, error, className = '', ...props }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      <input className={`input ${error ? 'border-red-500/60 focus:border-red-500' : ''} ${className}`} {...props} />
      {error && <p className="text-red-400 text-xs mt-1 font-medium">{error}</p>}
    </div>
  );
}

/* ── Textarea ── */
export function Textarea({ label, error, className = '', ...props }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      <textarea className={`input resize-none ${error ? 'border-red-500/60' : ''} ${className}`} {...props} />
      {error && <p className="text-red-400 text-xs mt-1 font-medium">{error}</p>}
    </div>
  );
}

/* ── Confirm dialog ── */
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, danger = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
      <p className="text-slate-300 text-sm mb-6 leading-relaxed">{message}</p>
      <div className="flex gap-3">
        <button className="btn btn-ghost flex-1 justify-center" onClick={onClose}>
          Cancel
        </button>
        <button
          className={`btn flex-1 justify-center ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => { onConfirm(); onClose(); }}
        >
          Confirm
        </button>
      </div>
    </Modal>
  );
}
