import React from 'react';
import { motion } from 'framer-motion';
import { Star, Download, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getGradient, getCategoryIcon } from './Navbar';

const FMT_DL = (n) => n >= 1000 ? `${(n/1000).toFixed(1)}K` : String(n || 0);
const RATINGS = [4.9,4.7,4.5,4.8,4.6,4.7,4.9,4.5,4.3,4.8];

const AppCard = ({ app, index = 0 }) => {
  const navigate = useNavigate();
  const rating  = RATINGS[(app.id - 1) % RATINGS.length] ?? 4.5;
  const dl      = FMT_DL(app.downloadCount);
  const gradient = getGradient(app.id);
  const icon    = getCategoryIcon(app.category);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: Math.min(index * 0.05, 0.5) }}
      className="glass-card group flex flex-col cursor-pointer relative overflow-hidden"
      style={{ padding: '24px' }}
      onClick={() => navigate(`/apps/${app.id}`)}
    >
      {/* Background glow on hover */}
      <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Header row: icon + category badge */}
      <div className="flex items-start justify-between mb-5 relative z-10">
        <div
          className={`${gradient} flex items-center justify-center text-[32px] shadow-lg shrink-0 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}
          style={{ width: 68, height: 68, borderRadius: 20 }}
        >
          {icon}
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm group-hover:text-white transition-colors">
          {app.category}
        </span>
      </div>

      {/* Name + description */}
      <div className="flex-1 mb-6 relative z-10">
        <h3 className="font-bold text-[18px] leading-tight mb-2 text-white group-hover:text-blue-400 transition-colors flex items-center justify-between">
          <span className="truncate pr-2">{app.name}</span>
          <ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 translate-y-2 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300 text-blue-400" />
        </h3>
        <p className="text-[14px] leading-relaxed text-zinc-400 line-clamp-3 group-hover:text-zinc-300 transition-colors">
          {app.description}
        </p>
      </div>

      {/* Footer row: rating + GET */}
      <div className="flex items-center justify-between pt-5 border-t border-white/10 relative z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
            <Star size={12} className="fill-yellow-500 text-yellow-500" />
            <span className="text-[13px] font-bold text-white">{rating}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-500">
            <Download size={14} />
            <span className="text-[13px] font-medium">{dl}</span>
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="bg-blue-500/10 hover:bg-blue-500 text-blue-400 hover:text-white border border-blue-500/20 hover:border-blue-500 font-bold text-[12px] px-4 py-1.5 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(59,130,246,0)] hover:shadow-[0_0_15px_rgba(59,130,246,0.4)]"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/apps/${app.id}`);
          }}
        >
          GET
        </motion.button>
      </div>
    </motion.article>
  );
};

export default AppCard;
