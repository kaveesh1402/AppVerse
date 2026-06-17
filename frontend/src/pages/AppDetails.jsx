import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Download, ArrowLeft, Shield, Zap,
  MessageSquare, AlertTriangle, CheckCircle, Info, Award, Share2
} from 'lucide-react';
import appService from '../services/appService';
import reviewService from '../services/reviewService';
import { AuthContext } from '../context/AuthContext';
import { getGradient, getCategoryIcon } from '../components/Navbar';

const STAR_COLORS = ['#ea4335','#fbbc04','#fbbc04','#34a853','#34a853'];

/* ─── Star display ──────────────────────────────────────────────────── */
const Stars = ({ rating, size = 14, interactive = false, onRate }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(s => (
      <Star
        key={s}
        size={size}
        fill={s <= rating ? STAR_COLORS[Math.min(Math.round(rating), 5) - 1] : 'transparent'}
        stroke={s <= rating ? STAR_COLORS[Math.min(Math.round(rating), 5) - 1] : '#3e4750'}
        className={interactive ? "cursor-pointer transition-transform hover:scale-125" : ""}
        onClick={() => interactive && onRate && onRate(s)}
      />
    ))}
  </div>
);

/* ─── Sentiment badge ───────────────────────────────────────────────── */
const SentimentBadge = ({ sentiment }) => {
  const map = {
    POSITIVE: { color: 'text-[#81c995]', bg: 'bg-[#1c3524]', border: 'border-[#244a31]', label: 'Positive' },
    NEGATIVE: { color: 'text-[#f28b82]', bg: 'bg-[#3c1e21]', border: 'border-[#4e2225]', label: 'Negative' },
    NEUTRAL: { color: 'text-[#9aa0a6]', bg: 'bg-[#202427]', border: 'border-[#2a3036]', label: 'Neutral' },
  };
  const s = map[sentiment] || map.NEUTRAL;
  return (
    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border ${s.color} ${s.bg} ${s.border} inline-block`}>
      {s.label}
    </span>
  );
};

/* ─── Review card ───────────────────────────────────────────────────── */
const ReviewCard = ({ review }) => (
  <div className="py-6 border-b border-[#2a3036] flex flex-col gap-2.5">
    <div className="flex items-start justify-between flex-wrap gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-full bg-[#202427] text-[#f1f3f4] flex items-center justify-center text-[13px] font-bold shrink-0">
          {(review.userName || 'U')[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-bold text-[#f1f3f4] mb-0.5 truncate">{review.userName}</p>
          <div className="flex items-center gap-2">
            <Stars rating={review.rating || review.predictedRating || 3} size={11} />
            <span className="text-[11px] text-[#9aa0a6]">Oct 14, 2024</span>
          </div>
        </div>
      </div>
      <div className="flex gap-2 items-center flex-wrap justify-end shrink-0">
        {review.sentiment && <SentimentBadge sentiment={review.sentiment} />}
        {review.isFake && (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border text-orange-400 bg-orange-950/20 border-orange-900/40 flex items-center gap-1">
            <AlertTriangle size={10} /> Flagged
          </span>
        )}
        {review.predictedRating && (
          <span className="text-[10px] font-semibold text-[#9aa0a6] bg-[#202427] px-2 py-0.5 rounded border border-[#2a3036]">
            AI: {review.predictedRating}★
          </span>
        )}
      </div>
    </div>
    <p className="text-[14px] text-[#9aa0a6] leading-relaxed break-words pl-11">{review.reviewText}</p>
  </div>
);

/* ScreenshotsCarousel removed — was entirely placeholder content with no real data */

/* ─── App Details Page ──────────────────────────────────────────────── */
const AppDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [app, setApp]                   = useState(null);
  const [reviews, setReviews]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [downloading, setDownloading]   = useState(false);
  const [downloaded, setDownloaded]     = useState(false);
  const [submitting, setSubmitting]     = useState(false);
  const [reviewForm, setReviewForm]     = useState({ text:'', rating:5 });
  const [reviewResult, setReviewResult] = useState(null);
  const [toast, setToast]               = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = async () => {
    try {
      const [appRes, revRes] = await Promise.all([
        appService.getAppById(id),
        reviewService.getReviewsByApp(id),
      ]);
      setApp(appRes.data);
      setReviews(revRes.data);
    } catch {
      showToast('error', 'Failed to load app details.');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleDownload = async () => {
    if (!user) { navigate('/login'); return; }
    setDownloading(true);
    try {
      await appService.recordDownload(id);
      setDownloaded(true);
      setApp(prev => ({ ...prev, downloadCount: (prev.downloadCount || 0) + 1 }));
      showToast('success', `${app.name} installed successfully!`);
    } catch { showToast('error', 'Installation failed. Please try again.'); }
    finally { setDownloading(false); }
  };

  const handleReviewSubmit = async e => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!reviewForm.text.trim()) { showToast('error', 'Please write a review.'); return; }
    if (reviewForm.text.trim().length < 10) { showToast('error', 'Review must be at least 10 characters.'); return; }
    setSubmitting(true);
    setReviewResult(null);
    try {
      const res = await reviewService.submitReview({
        appIdRequest: parseInt(id),
        userId: user.id,
        reviewText: reviewForm.text,
        rating: reviewForm.rating
      });
      const data = res.data;
      setReviewResult(`Sentiment: ${data.sentiment} | Predicted Rating: ${data.predictedRating}★ | Fake: ${data.isFake ? '⚠️ Flagged' : '✅ Genuine'}`);
      setReviewForm({ text:'', rating:5 });
      showToast('success', 'Review submitted with AI analysis!');
      const revRes = await reviewService.getReviewsByApp(id);
      setReviews(revRes.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit review.';
      showToast('error', msg);
    }
    finally { setSubmitting(false); }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s,r) => s + (r.rating || 3), 0) / reviews.length).toFixed(1)
    : '4.5';

  const sentimentCount = reviews.reduce((acc, r) => {
    const s = r.sentiment || 'NEUTRAL';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  if (loading) return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-4 border-green-200 border-t-[var(--primary)] animate-spin" />
    </div>
  );

  if (!app) return (
    <div className="text-center py-32 text-[#9aa0a6]">
      <div className="text-6xl mb-6 opacity-40">🔍</div>
      <p className="text-2xl font-bold text-[#f1f3f4] mb-2">App not found</p>
      <p className="text-sm">The application you're looking for doesn't exist or has been removed.</p>
    </div>
  );

  return (
    <div className="global-container py-8 pb-32 animate-fade-in text-[#f1f3f4] min-w-0">
      {/* ── Toast ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity:0, y:-20, scale: 0.95 }} 
            animate={{ opacity:1, y:0, scale: 1 }} 
            exit={{ opacity:0, y:-20, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-lg max-w-md w-full bg-[#171b1e] border border-[#2a3036] shadow-lg"
            style={{
              borderColor: toast.type==='success' ? '#34a853' : '#ea4335',
            }}
          >
            {toast.type==='success'
              ? <CheckCircle size={18} className="text-green-500 shrink-0" />
              : <AlertTriangle size={18} className="text-red-500 shrink-0" />}
            <span className="text-[14px] font-medium text-[#f1f3f4]">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Hero / Header ─────────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
        className="flex flex-col md:flex-row gap-6 md:gap-10 items-start mb-8 min-w-0"
      >
        {/* Icon */}
        <div
          className={`${getGradient(app.id)} flex items-center justify-center shadow-md shrink-0 border border-[#2a3036]`}
          style={{ width: 140, height: 140, borderRadius: 32, fontSize: 64 }}
        >
          {getCategoryIcon(app.category)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 pt-2 w-full">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#f1f3f4] mb-1.5 truncate min-w-0">
            {app.name}
          </h1>
          <p className="text-[16px] text-[var(--primary)] font-semibold mb-2 cursor-pointer hover:underline inline-block">
            {app.developerName || 'AppVerse Dev'}
          </p>
          <p className="text-[13px] text-[#9aa0a6] mb-6">
            Contains ads · In-app purchases
          </p>

          {/* Stats Bar */}
          <div className="flex items-center gap-6 md:gap-10 mb-8 text-center flex-wrap min-w-0">
            <div className="flex flex-col items-center shrink-0">
              <div className="flex items-center justify-center gap-1 font-bold text-[#f1f3f4] text-[15px]">
                {avgRating} <Star size={12} className="fill-[#f1f3f4] text-[#f1f3f4]" />
              </div>
              <span className="text-[12px] text-[#9aa0a6] mt-0.5">{reviews.length} reviews</span>
            </div>
            
            <div className="w-px h-8 bg-[#2a3036] shrink-0"></div>
            
            <div className="flex flex-col items-center shrink-0">
              <div className="font-bold text-[#f1f3f4] text-[15px]">
                {(app.downloadCount||0).toLocaleString()}+
              </div>
              <span className="text-[12px] text-[#9aa0a6] mt-0.5">Downloads</span>
            </div>

            <div className="w-px h-8 bg-[#2a3036] hidden sm:block shrink-0"></div>

            <div className="flex flex-col items-center hidden sm:flex shrink-0">
              <div className="font-bold text-[var(--primary)] text-[15px] flex items-center justify-center h-5">
                <Shield size={16} className="text-[var(--primary)]"/>
              </div>
              <span className="text-[12px] text-[#9aa0a6] mt-0.5">Editors' Choice</span>
            </div>
            
            <div className="w-px h-8 bg-[#2a3036] shrink-0"></div>

            <div className="flex flex-col items-center shrink-0">
              <div className="font-bold text-[#f1f3f4] text-[15px]">
                {app.category}
              </div>
              <span className="text-[12px] text-[#9aa0a6] mt-0.5">Category</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <motion.button
              whileTap={{ scale:0.95 }}
              onClick={handleDownload}
              disabled={downloading || downloaded}
              className={`w-full md:w-auto px-10 py-2.5 rounded-full font-bold text-[14px] flex items-center justify-center gap-2 transition-all shrink-0 whitespace-nowrap ${
                downloaded 
                  ? 'bg-[#202427] text-[#5f6368] border border-[#2a3036] cursor-default'
                  : 'bg-[var(--primary)] hover:bg-[var(--primary-h)] text-[#0f1214] shadow-[0_4px_12px_rgba(52,168,83,0.3)]'
              }`}
              style={{ opacity: downloading ? 0.7 : 1 }}
            >
              {downloaded
                ? <><CheckCircle size={18} /> Installed</>
                : downloading
                  ? <><div className="w-4 h-4 rounded-full border-2 border-slate-900/30 border-t-slate-950 animate-spin" /> Installing…</>
                  : 'Install'
              }
            </motion.button>
            <button className="hidden sm:flex text-[var(--primary)] hover:bg-[#202427] p-2.5 rounded-full transition-colors border border-transparent hover:border-[#2a3036] shrink-0">
              <Share2 size={22} />
            </button>
          </div>
        </div>
      </motion.div>



      {/* ── Two-column layout ─────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10 min-w-0">

        {/* Description */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          className="md:col-span-2 min-w-0"
        >
          <div className="flex items-center justify-between mb-4 min-w-0">
            <h2 className="text-[18px] font-semibold text-[#f1f3f4]">About this app</h2>
            <ArrowLeft size={20} className="rotate-180 text-gray-400 cursor-pointer hover:text-white shrink-0" />
          </div>
          <p className="text-[14px] text-[#9aa0a6] leading-relaxed whitespace-pre-line break-words min-w-0">{app.description}</p>
          <div className="mt-6 flex flex-wrap gap-2.5 shrink-0">
             <span className="px-3.5 py-1.5 bg-[#202427] text-[#9aa0a6] rounded-full text-xs font-semibold border border-[#2a3036]">{app.category}</span>
             <span className="px-3.5 py-1.5 bg-[#202427] text-[#9aa0a6] rounded-full text-xs font-semibold border border-[#2a3036]">Editors' Choice</span>
          </div>
        </motion.div>

        {/* Release Notes */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
          className="min-w-0"
        >
          <div className="flex items-center justify-between mb-4 min-w-0">
            <h2 className="text-[18px] font-semibold text-[#f1f3f4]">What's new</h2>
            <ArrowLeft size={20} className="rotate-180 text-gray-400 cursor-pointer hover:text-white shrink-0" />
          </div>
          <p className="text-[14px] text-[#f1f3f4] font-medium mb-2">Version {app.version}</p>
          {app.releaseNotes ? (
            <p className="text-[14px] text-[#9aa0a6] leading-relaxed whitespace-pre-line break-words min-w-0">{app.releaseNotes}</p>
          ) : (
            <p className="text-[14px] text-[#5f6368] font-semibold italic min-w-0">No release notes available for this version.</p>
          )}
        </motion.div>
      </div>

      {/* ── Review sentiment summary ───────────────────────────── */}
      {reviews.length > 0 && (
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
          className="mb-16 border-t border-b border-[#2a3036] py-8 min-w-0"
        >
          <div className="flex items-center gap-3 mb-6 relative z-10 min-w-0">
            <h2 className="text-[18px] font-semibold text-[#f1f3f4]">AI Sentiment Analysis</h2>
            <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-950/40 px-2.5 py-1 rounded-md border border-blue-900/40 shrink-0">Powered by Gemini</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 min-w-0">
            {[
              { label:'Positive', key:'POSITIVE', color:'text-green-400', bg:'bg-green-950/40', border:'border-green-900/40' },
              { label:'Neutral',  key:'NEUTRAL',  color:'text-gray-400', bg:'bg-[#202427]', border:'border-[#2a3036]' },
              { label:'Negative', key:'NEGATIVE', color:'text-red-400',   bg:'bg-red-950/40', border:'border-red-900/40' },
            ].map(({ label, key, color, bg, border }) => (
              <div key={key} className={`p-4 rounded-xl border ${border} ${bg} text-center min-w-0`}>
                <p className={`text-3xl font-black ${color} tracking-tight mb-1`}>
                  {sentimentCount[key] || 0}
                </p>
                <p className="text-[12px] font-bold text-[#9aa0a6] uppercase tracking-wider">{label}</p>
              </div>
            ))}
            <div className="p-4 rounded-xl border border-orange-900/40 bg-orange-950/40 text-center min-w-0">
              <p className="text-3xl font-black text-orange-400 tracking-tight mb-1">
                {reviews.filter(r => r.isFake).length}
              </p>
              <p className="text-[12px] font-bold text-orange-400 uppercase tracking-wider flex items-center justify-center gap-1">
                <AlertTriangle size={12} /> Flagged
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Reviews & Submit ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 min-w-0">
        
        {/* Reviews List */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }}
          className="md:col-span-2 min-w-0"
        >
          <div className="flex items-center justify-between mb-6 min-w-0">
            <h2 className="text-[18px] font-semibold text-[#f1f3f4]">Ratings and reviews</h2>
            <ArrowLeft size={20} className="rotate-180 text-gray-400 cursor-pointer hover:text-white shrink-0" />
          </div>

          {reviews.length === 0 ? (
            <div className="p-12 text-center bg-[#171b1e] rounded-2xl border border-[#2a3036] shadow-sm min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#202427] text-gray-400 flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={24} />
              </div>
              <p className="text-lg font-bold text-[#f1f3f4] mb-1">No reviews yet</p>
              <p className="text-[#9aa0a6] text-[14px]">Be the first to share your experience.</p>
            </div>
          ) : (
            <div className="flex flex-col min-w-0">
              {reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}
            </div>
          )}
        </motion.div>

        {/* Submit review */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
          className="md:col-span-1 min-w-0"
        >
          <div className="sticky top-24 min-w-0">
            <div className="min-w-0">
              <div className="mb-6 min-w-0">
                <h2 className="text-[16px] font-semibold text-[#f1f3f4] mb-1">Rate this app</h2>
                <p className="text-[13px] text-[#9aa0a6] flex items-center gap-1">
                  Tell others what you think
                </p>
              </div>

              {!user ? (
                <div className="text-center py-6 min-w-0">
                  <p className="text-[#9aa0a6] text-[14px] mb-4">
                    Sign in to join the community and share your thoughts.
                  </p>
                  <button className="btn-primary w-full" onClick={() => navigate('/login')}>
                    Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="flex flex-col gap-5 min-w-0">
                  <div className="flex justify-center mb-2 shrink-0">
                    <Stars
                      rating={reviewForm.rating} size={32} interactive
                      onRate={r => setReviewForm(f => ({ ...f, rating:r }))}
                    />
                  </div>
                  
                  <div className="min-w-0">
                    <textarea
                      rows={4}
                      placeholder="Describe your experience (optional)"
                      value={reviewForm.text}
                      onChange={e => setReviewForm(f => ({ ...f, text:e.target.value }))}
                      className="w-full border border-[#2a3036] bg-[#202427] rounded-lg p-3 text-[14px] text-[#f1f3f4] placeholder-[#9aa0a6]/50 focus:outline-none focus:border-[var(--primary)] resize-y min-w-0"
                    />
                  </div>

                  {reviewResult && (
                    <motion.div
                      initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
                      className="p-3 rounded-lg bg-blue-955/30 border border-blue-900/60 text-[12px] text-blue-300 break-words min-w-0"
                    >
                      <div className="font-bold flex items-center gap-1 mb-1">
                         <Zap size={12} /> AI Result:
                      </div>
                      {reviewResult}
                    </motion.div>
                  )}

                  <motion.button
                    type="submit" whileTap={{ scale:0.98 }}
                    disabled={submitting || !reviewForm.text.trim()}
                    className="btn-primary w-full py-2.5 rounded-full shrink-0"
                    style={{ opacity: (submitting || !reviewForm.text.trim()) ? 0.7 : 1 }}
                  >
                    {submitting ? 'Posting…' : 'Post'}
                  </motion.button>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      </div>

    </div>
  );
};

export default AppDetails;
