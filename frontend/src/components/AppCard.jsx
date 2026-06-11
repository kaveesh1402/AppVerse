import React from 'react';
import { motion } from 'framer-motion';
import { Star, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getGradient, getCategoryIcon } from './Navbar';

const FMT_DL = (n) => n >= 1000 ? `${(n/1000).toFixed(0)}K` : String(n || 0);
const RATINGS = [4.9,4.7,4.5,4.8,4.6,4.7,4.9,4.5,4.3,4.8];

const AppCard = ({ app, index = 0 }) => {
  const navigate = useNavigate();
  const rating  = RATINGS[(app.id - 1) % RATINGS.length] ?? 4.5;
  const dl      = FMT_DL(app.downloadCount);
  const gradient = getGradient(app.id);
  const icon    = getCategoryIcon(app.category);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4) }}
      className="card group cursor-pointer flex flex-col"
      style={{ padding: '20px' }}
      whileHover={{ y: -3, transition: { duration: 0.18 } }}
      onClick={() => navigate(`/apps/${app.id}`)}
    >
      {/* Header row: icon + category badge */}
      <div className="flex items-start justify-between mb-4">
        <div
          className={`${gradient} flex items-center justify-center text-[28px] shadow-lg shrink-0`}
          style={{ width: 62, height: 62, borderRadius: 16 }}
        >
          {icon}
        </div>
        <span
          className="text-[11px] font-medium mt-1"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--border)',
            borderRadius: 999,
            padding: '3px 10px',
            color: 'var(--text-2)',
          }}
        >
          {app.category}
        </span>
      </div>

      {/* Name + description */}
      <div className="flex-1 mb-5">
        <h3
          className="font-semibold text-[15px] leading-snug mb-1.5 transition-colors"
          style={{ color: 'var(--text)' }}
          onMouseEnter={e => e.target.style.color = 'var(--blue-h)'}
          onMouseLeave={e => e.target.style.color = 'var(--text)'}
        >
          {app.name}
        </h3>
        <p
          className="text-[13px] leading-relaxed line-clamp-3"
          style={{ color: 'var(--text-2)' }}
        >
          {app.description}
        </p>
      </div>

      {/* Footer row: rating + GET */}
      <div className="flex items-center justify-between pt-4" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Star size={12} fill="var(--yellow)" stroke="none" />
            <span className="text-[12px] font-semibold" style={{ color: 'var(--text)' }}>{rating}</span>
          </div>
          <div className="flex items-center gap-1" style={{ color: 'var(--text-3)' }}>
            <Download size={11} />
            <span className="text-[12px]">{dl}</span>
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.9 }}
          className="btn-get"
        >
          GET
        </motion.button>
      </div>
    </motion.article>
  );
};

export default AppCard;
