import { motion } from 'framer-motion';
import { Clock, Users, Star, Play, Sparkles } from 'lucide-react';
import { ProgressBar, Badge } from './UI';
import { levelColor, categoryColor, formatNumber } from './utils';

export default function CourseCard({ course, progress, index = 0, onClick }) {
  const pct = progress?.progressPercent || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -5 }}
      className="card card-hover overflow-hidden cursor-pointer group relative flex flex-col justify-between"
      onClick={onClick}
    >
      {/* Thumbnail Container */}
      <div className="relative h-44 overflow-hidden rounded-t-2xl bg-slate-900">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070e] via-[#05070e]/20 to-transparent" />
        
        {/* Badges on Top */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/80 backdrop-blur-md text-white border border-white/20 shadow-md">
            {course.category}
          </span>
        </div>
        
        <div className="absolute top-3 right-3">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/60 backdrop-blur-md text-slate-200 border border-white/10">
            {course.level}
          </span>
        </div>

        {/* Progress bar on bottom edge if enrolled */}
        {pct > 0 && (
          <div className="absolute bottom-0 left-0 right-0">
            <ProgressBar value={pct} height="h-1.5" animate={false} />
          </div>
        )}

        {/* Play icon overlay on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/30 backdrop-blur-[2px]">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/90 flex items-center justify-center shadow-xl shadow-indigo-500/50 border border-white/30 transform group-hover:scale-110 transition-transform">
            <Play size={20} className="text-white ml-0.5" fill="currentColor" />
          </div>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-head font-bold text-base text-white leading-snug mb-1.5 line-clamp-2 group-hover:text-indigo-400 transition-colors">
            {course.title}
          </h3>
          <p className="text-xs text-slate-400 mb-3.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400/80" />
            <span>{course.instructor?.name || course.instructor}</span>
          </p>
        </div>

        <div>
          {/* Metadata chips */}
          <div className="flex items-center gap-3.5 text-xs text-slate-400 mb-4 pt-3 border-t border-white/[0.06]">
            <span className="flex items-center gap-1"><Clock size={12} className="text-slate-500" />{course.duration}</span>
            <span className="flex items-center gap-1"><Users size={12} className="text-slate-500" />{formatNumber(course.totalStudents)}</span>
            <span className="flex items-center gap-1 text-amber-400 font-semibold ml-auto">
              <Star size={12} fill="currentColor" />
              {course.rating?.toFixed(1)}
            </span>
          </div>

          {/* Pricing or Progress Section */}
          {pct > 0 ? (
            <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.06]">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Course Progress</span>
                <span className="font-bold text-indigo-400">{pct}%</span>
              </div>
              <ProgressBar value={pct} height="h-1.5" />
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-head font-extrabold text-xl text-white">₹{course.price}</span>
                {course.discountPrice && (
                  <span className="text-xs text-slate-500 line-through">₹{course.discountPrice}</span>
                )}
              </div>
              <span className="text-xs text-indigo-400 group-hover:translate-x-1 transition-transform font-semibold">
                Explore →
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
