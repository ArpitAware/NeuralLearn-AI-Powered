import { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Bell, ShoppingCart, BookOpen, Search, Sparkles, User, ExternalLink } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import useCartStore from '../../store/cartStore';
import { usersAPI } from '../../services/api';
import { formatDistanceToNow } from '../common/utils';
import ThemeToggle from '../common/ThemeToggle';

const PAGE_TITLES = {
  '/dashboard':    'Neural Dashboard',
  '/courses':      'Explore Courses',
  '/progress':     'Learning Analytics',
  '/calendar':     'Study Schedule',
  '/ai-assistant': 'AI Neural Mentor',
  '/community':    'Developer Community',
  '/resume':       'ATS Resume Builder',
  '/jobs':         'Career Opportunities',
  '/cart':         'Shopping Cart',
  '/wishlist':     'Saved Wishlist',
  '/profile':      'My Profile',
  '/admin':        'Admin Control Center',
};

export default function TopBar() {
  const { user }                    = useAuthStore();
  const { sidebarOpen, setSidebar } = useUIStore();
  const cartCount                   = useCartStore(s => s.cartCount());
  const [notifOpen, setNotifOpen]   = useState(false);
  const location                    = useLocation();
  const navigate                    = useNavigate();
  const qc                          = useQueryClient();

  const title = PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/courses/') ? 'Course Curriculum' : 'NeuralLearn AI');

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn:  () => usersAPI.getNotifications().then(r => r.data),
    refetchInterval: 30000,
  });

  const markAllMut = useMutation({
    mutationFn: usersAPI.markAllRead,
    onSuccess:  () => qc.invalidateQueries(['notifications']),
  });

  const notifications = notifData?.notifications || [];
  const unread        = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-30 h-16 flex items-center justify-between px-6 bg-white/80 dark:bg-[#05070e]/80 backdrop-blur-2xl border-b border-slate-200 dark:border-white/[0.08] shadow-sm transition-colors duration-300">
      {/* Left side */}
      <div className="flex items-center gap-3">
        {!sidebarOpen && (
          <button
            onClick={() => setSidebar(true)}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <Menu size={18} />
          </button>
        )}
        <div className="flex items-center gap-2">
          <h1 className="font-head font-bold text-base md:text-lg tracking-tight text-slate-900 dark:text-white">{title}</h1>
        </div>

        {/* Quick link pills */}
        <div className="hidden lg:flex items-center gap-2 ml-4">
          <Link
            to="/courses"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-colors border border-transparent hover:border-indigo-500/20"
          >
            <BookOpen size={13} /> All Courses
          </Link>
          <Link
            to="/ai-assistant"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-purple-300 bg-purple-500/10 border border-purple-500/25 rounded-lg transition-colors hover:bg-purple-500/20 shadow-sm shadow-purple-500/15"
          >
            <Sparkles size={13} /> Ask AI Mentor
          </Link>
        </div>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2.5">
        {/* Theme Switcher Button */}
        <ThemeToggle />

        {/* Cart Button */}
        <Link
          to="/cart"
          className="relative p-2 rounded-xl hover:bg-white/[0.08] text-slate-400 hover:text-white transition-colors"
          title="Cart"
        >
          <ShoppingCart size={18} />
          {cartCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-accent text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-md shadow-indigo-500/50">
              {cartCount}
            </span>
          )}
        </Link>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(o => !o)}
            className="relative p-2 rounded-xl hover:bg-white/[0.08] text-slate-400 hover:text-white transition-colors"
            title="Notifications"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full animate-ping" />
            )}
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-80 bg-[#0e1424] border border-white/[0.12] rounded-2xl shadow-2xl overflow-hidden z-50 backdrop-blur-2xl"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
                  <div className="flex items-center gap-2">
                    <span className="font-head font-bold text-sm text-white">Notifications</span>
                    {unread > 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">
                        {unread} new
                      </span>
                    )}
                  </div>
                  {unread > 0 && (
                    <button
                      onClick={() => markAllMut.mutate()}
                      className="text-xs text-indigo-400 hover:underline font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.04]">
                  {notifications.length === 0 ? (
                    <p className="text-center py-8 text-xs text-slate-500">No notifications yet</p>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id || n._id}
                        className={`p-3.5 flex items-start gap-3 transition-colors ${
                          !n.read ? 'bg-indigo-500/[0.08]' : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <span className="text-lg flex-shrink-0">{n.icon || '📌'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-200 leading-relaxed">{n.text}</p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            {n.createdAt ? formatDistanceToNow(n.createdAt) : 'Just now'}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Avatar Pill */}
        <Link
          to="/profile"
          className="flex items-center gap-2 p-1.5 pr-3 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all duration-200 ml-1"
        >
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover border border-white/20" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-accent to-accent2 flex items-center justify-center text-white text-[11px] font-bold">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
          <span className="text-xs font-medium text-slate-200 max-w-[100px] truncate hidden sm:inline-block">
            {user?.name?.split(' ')[0] || 'Account'}
          </span>
        </Link>
      </div>
    </header>
  );
}
