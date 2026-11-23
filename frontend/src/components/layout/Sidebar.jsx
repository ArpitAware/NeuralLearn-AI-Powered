import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, BarChart2, Calendar, Brain, Users, FileText,
  Briefcase, LogOut, ChevronLeft, Shield, Globe, ShoppingCart, Heart, Sparkles, BookOpen
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import useCartStore from '../../store/cartStore';

const NAV = [
  { path: '/dashboard',    icon: Home,      label: 'Dashboard'     },
  { path: '/courses',      icon: BookOpen,  label: 'Explore Courses'},
  { path: '/progress',     icon: BarChart2, label: 'My Progress'   },
  { path: '/calendar',     icon: Calendar,  label: 'Study Schedule'},
  { path: '/ai-assistant', icon: Brain,     label: 'AI Tutor (RAG)', badge: 'AI' },
  { path: '/community',    icon: Users,     label: 'Tech Community'},
  { path: '/resume',       icon: FileText,  label: 'AI Resume ATS' },
  { path: '/jobs',         icon: Briefcase, label: 'Job Opportunities' },
];

export default function Sidebar() {
  const { user, logout }            = useAuthStore();
  const { sidebarOpen, setSidebar } = useUIStore();
  const { cartCount, wishlist }     = useCartStore();
  const navigate   = useNavigate();
  const count      = cartCount();
  const wishCount  = wishlist.length;
  const initials   = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase() || 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebar(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className="fixed top-0 left-0 h-full w-64 bg-white/95 dark:bg-[#080c18]/95 backdrop-blur-2xl border-r border-slate-200 dark:border-white/[0.08] flex flex-col z-50 overflow-hidden shadow-2xl transition-colors duration-300"
        animate={{ x: sidebarOpen ? 0 : -256 }}
        transition={{ type: 'spring', stiffness: 350, damping: 35 }}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200 dark:border-white/[0.07] bg-slate-50/50 dark:bg-white/[0.01]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent via-indigo-500 to-accent2 flex items-center justify-center font-head font-extrabold text-white text-base shadow-lg shadow-indigo-500/30 border border-white/20">
              N
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-head font-bold text-slate-900 dark:text-white text-base tracking-tight">NeuralLearn</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 font-semibold">2.4</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">AI Engineering LMS</p>
            </div>
          </div>
          <button
            onClick={() => setSidebar(false)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1 scrollbar-hide">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] ${
                isActive 
                  ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-semibold' 
                  : 'text-slate-600 dark:text-slate-300'
              }`
            }
          >
            <Globe size={17} className="flex-shrink-0 text-slate-400" />
            <span className="flex-1">Explore Landing</span>
          </NavLink>

          <div className="my-2 border-t border-slate-200 dark:border-white/[0.06]" />

          {NAV.map(({ path, icon: Icon, label, badge }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-gradient-to-r dark:from-indigo-500/20 dark:to-purple-500/10 text-indigo-600 dark:text-white border border-indigo-200 dark:border-indigo-500/30 font-semibold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-100'
                }`
              }
            >
              <Icon size={17} className="flex-shrink-0 text-slate-400 group-hover:text-indigo-400" />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-md bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}

          <div className="my-2 border-t border-slate-200 dark:border-white/[0.06]" />

          {/* Cart & Wishlist */}
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <ShoppingCart size={17} className="flex-shrink-0 text-slate-400" />
            <span className="flex-1">My Cart</span>
            {count > 0 && (
              <span className="w-5 h-5 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center shadow-sm shadow-indigo-500/50">
                {count}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/wishlist"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <Heart size={17} className={`flex-shrink-0 ${wishCount > 0 ? 'text-red-400 fill-red-400' : 'text-slate-400'}`} />
            <span className="flex-1">Wishlist</span>
            {wishCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-red-500/15 text-red-500 dark:text-red-400 text-[10px] font-bold flex items-center justify-center border border-red-500/30">
                {wishCount}
              </span>
            )}
          </NavLink>

          {/* Admin panel if admin */}
          {user?.role === 'admin' && (
            <>
              <div className="my-2 border-t border-slate-200 dark:border-white/[0.06]" />
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-amber-50 dark:bg-gradient-to-r dark:from-amber-500/20 dark:to-red-500/10 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 font-semibold'
                      : 'text-amber-600 dark:text-amber-400/80 hover:bg-amber-500/10 hover:text-amber-500'
                  }`
                }
              >
                <Shield size={17} className="flex-shrink-0" />
                <span className="flex-1">Admin Portal</span>
                <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">Admin</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* User Card Footer */}
        <div className="p-3.5 border-t border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-[#05070e]/80">
          <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.07] shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-white/10" />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold border border-white/10">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user?.name || 'User'}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">{user?.role || 'Student'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
