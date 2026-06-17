import React from 'react';
import { Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getGradient, getCategoryIcon } from './Navbar';

const RATINGS = [4.9, 4.7, 4.5, 4.8, 4.6, 4.7, 4.9, 4.5, 4.3, 4.8];

/**
 * AppCard — Compact vertical marketplace card.
 * Always has a visible surface so cards feel contained, not floating.
 * Internal padding: 12px. Fixed install button: 80x32px.
 */
const AppCard = ({ app }) => {
  const navigate = useNavigate();
  const rating   = RATINGS[(app.id - 1) % RATINGS.length] ?? 4.5;
  const gradient = getGradient(app.id);
  const icon     = getCategoryIcon(app.category);

  return (
    <div
      onClick={() => navigate(`/apps/${app.id}`)}
      className="group flex flex-col cursor-pointer select-none w-full box-border overflow-hidden rounded-xl p-3 bg-[#121821] border border-[#202a37] hover:border-[#2e3c4e] transition-colors duration-150"
    >
      {/* Icon — 48×48, proportional to card width */}
      <div
        className={`w-12 h-12 rounded-xl ${gradient} flex items-center justify-center text-[22px] shrink-0 mb-3`}
      >
        {icon}
      </div>

      {/* Text block — fills remaining vertical space */}
      <div className="flex-1 min-w-0 mb-3">
        <p
          className="text-[15px] font-semibold text-[#FFFFFF] leading-snug truncate"
          title={app.name}
        >
          {app.name}
        </p>
        <p
          className="text-[12px] text-[#9AA4B2] truncate mt-0.5"
          title={app.developerName || 'AppVerse Dev'}
        >
          {app.developerName || 'AppVerse Dev'}
        </p>
      </div>

      {/* Footer — rating left, install right. Pinned to card bottom. */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <Star size={11} className="fill-yellow-400 text-yellow-400 shrink-0" />
          <span className="text-[12px] font-semibold text-[#FFFFFF]">{rating}</span>
        </div>
        <button
          className="w-[80px] h-8 bg-[#1c3524] text-[#81c995] hover:bg-[#244a31] rounded-full text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center shrink-0"
          onClick={(e) => { e.stopPropagation(); navigate(`/apps/${app.id}`); }}
        >
          Install
        </button>
      </div>
    </div>
  );
};

export default AppCard;
