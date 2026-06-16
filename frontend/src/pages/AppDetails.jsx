import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Download, ArrowLeft, Shield, Zap,
  MessageSquare, AlertTriangle, CheckCircle, ChevronRight, Info, Award
} from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { getGradient, getCategoryIcon } from '../components/Navbar';

const STAR_COLORS = ['#ef4444','#f59e0b','#eab308','#10b981','#10b981'];

/* ─── Star display ──────────────────────────────────────────────────── */
const Stars = ({ rating, size = 14, interactive = false, onRate }) => (
  <div className="flex gap-1">
    {[1,2,3,4,5].map(s => (
      <Star
        key={s}
        size={size}
        fill={s <= rating ? STAR_COLORS[Math.min(Math.round(rating),5)-1] : 'transparent'}
        stroke={s <= rating ? STAR_COLORS[Math.min(Math.round(rating),5)-1] : 'rgba(255,255,255,0.2)'}
        className={interactive ? "cursor-pointer transition-transform hover:scale-125" : ""}
        onClick={() => interactive && onRate && onRate(s)}
      />
    ))}
  </div>
);

/* ─── Sentiment badge ───────────────────────────────────────────────── */
const SentimentBadge = ({ sentiment }) => {
  const map = {
    POSITIVE: { color:'text-emerald-400',  bg:'bg-emerald-500/10',  border:'border-emerald-500/20',  label:'Positive' },
    NEGATIVE: { color:'text-red-400',    bg:'bg-red-500/10',  border:'border-red-500/20',  label:'Negative' },
    NEUTRAL:  { color:'text-zinc-400', bg:'bg-white/5', border:'border-white/10',      label:'Neutral'  },
  };
  const s = map[sentiment] || map.NEUTRAL;
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${s.color} ${s.bg} ${s.border}`}>
      {s.label}
    </span>
  );
};

/* ─── Review card ───────────────────────────────────────────────────── */
const ReviewCard = ({ review, index }) => (
  <motion.div
    initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }}
    transition={{ delay: index * 0.05, duration: 0.4 }}
    className="glass-card p-6 border-white/5 group hover:border-white/10"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center text-[15px] font-bold text-white shadow-inner">
          {(review.userName || 'U')[0].toUpperCase()}
        </div>
        <div>
          <p className="text-[14px] font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{review.userName}</p>
          <Stars rating={review.rating || review.predictedRating || 3} size={12} />
        </div>
      </div>
      <div className="flex gap-2 items-center flex-wrap justify-end">
        {review.sentiment && <SentimentBadge sentiment={review.sentiment} />}
        {review.isFake && (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border text-orange-400 bg-orange-500/10 border-orange-500/20 flex items-center gap-1">
            <AlertTriangle size={10} /> Flagged
          </span>
        )}
        {review.predictedRating && (
          <span className="text-[10px] font-semibold text-zinc-500 bg-black/20 px-2 py-1 rounded-md border border-white/5">
            AI: {review.predictedRating}★
          </span>
        )}
      </div>
    </div>
    <p className="text-[14px] text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors">{review.reviewText}</p>
  </motion.div>
);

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
        api.get(`/apps/public/${id}`),
        api.get(`/reviews/app/${id}`),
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
      await api.post(`/downloads/app/${id}`);
      setDownloaded(true);
      setApp(prev => ({ ...prev, downloadCount: (prev.downloadCount || 0) + 1 }));
      showToast('success', `${app.name} downloaded successfully!`);
    } catch { showToast('error', 'Download failed. Please try again.'); }
    finally { setDownloading(false); }
  };

  const handleReviewSubmit = async e => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!reviewForm.text.trim()) { showToast('error', 'Please write a review.'); return; }
    setSubmitting(true);
    setReviewResult(null);
    try {
      const res = await api.post(
        `/reviews/add?appId=${id}&userId=${user.id}`,
        { reviewText: reviewForm.text, rating: reviewForm.rating }
      );
      setReviewResult(res.data.message);
      setReviewForm({ text:'', rating:5 });
      showToast('success', 'Review submitted with AI analysis!');
      // Reload reviews
      const revRes = await api.get(`/reviews/app/${id}`);
      setReviews(revRes.data);
    } catch { showToast('error', 'Failed to submit review.'); }
    finally { setSubmitting(false); }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s,r) => s + (r.rating || 3), 0) / reviews.length).toFixed(1)
    : '—';

  const sentimentCount = reviews.reduce((acc, r) => {
    const s = r.sentiment || 'NEUTRAL';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  if (loading) return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-12 h-12 rounded-full border-4 border-blue-500/30 border-t-blue-500 animate-spin" />
    </div>
  );

  if (!app) return (
    <div className="text-center py-32 text-zinc-500">
      <div className="text-6xl mb-6 opacity-50">🔍</div>
      <p className="text-2xl font-bold text-white mb-2">App not found</p>
      <p>The application you're looking for doesn't exist or has been removed.</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 pb-32">
      {/* ── Toast ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity:0, y:-20, scale: 0.95 }} 
            animate={{ opacity:1, y:0, scale: 1 }} 
            exit={{ opacity:0, y:-20, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl max-w-md w-full backdrop-blur-xl border shadow-2xl"
            style={{
              background: toast.type==='success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              borderColor: toast.type==='success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
            }}
          >
            {toast.type==='success'
              ? <CheckCircle size={18} className="text-emerald-400 shrink-0" />
              : <AlertTriangle size={18} className="text-red-400 shrink-0" />}
            <span className="text-[14px] font-medium text-white">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Back ──────────────────────────────────────────────── */}
      <motion.button
        initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }}
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 font-medium text-sm group"
      >
        <div className="p-1.5 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
          <ArrowLeft size={16} />
        </div>
        Back to Marketplace
      </motion.button>

      {/* ── Hero card ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
        className="relative overflow-hidden rounded-[32px] p-8 md:p-12 mb-10 border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.4)]"
        style={{ background: 'linear-gradient(135deg, rgba(20,20,35,0.9) 0%, rgba(10,10,20,0.95) 100%)' }}
      >
        {/* Ambient glows */}
        <div className="absolute inset-0 bg-blue-500/10 blur-[100px] pointer-events-none rounded-full scale-150 -translate-y-1/2 opacity-50" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
          {/* Icon */}
          <div
            className={`${getGradient(app.id)} flex items-center justify-center shadow-[0_20px_40px_rgba(0,0,0,0.5)] shrink-0`}
            style={{ width: 140, height: 140, borderRadius: 32, fontSize: 64 }}
          >
            {getCategoryIcon(app.category)}
            <div className="absolute inset-0 rounded-[32px] border border-white/20 pointer-events-none" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-2">
            <div className="flex items-center gap-4 mb-3 flex-wrap">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
                {app.name}
              </h1>
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 border border-white/10 text-zinc-300">
                v{app.version}
              </span>
            </div>

            <p className="text-lg text-zinc-400 mb-8 font-medium">
              Developed by <span className="text-blue-400 font-semibold">{app.developerName || 'Unknown'}</span>
              <span className="mx-2 opacity-50">•</span> 
              <span className="text-white">{app.category}</span>
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-8">
              <div className="flex items-center gap-4 p-3 rounded-2xl bg-black/30 border border-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 bg-yellow-500/10 text-yellow-500 px-3 py-1.5 rounded-xl border border-yellow-500/20">
                  <Stars rating={parseFloat(avgRating) || 4} size={16} />
                  <span className="text-[15px] font-bold ml-1">{avgRating}</span>
                </div>
                <span className="text-[14px] font-medium text-zinc-400 pr-2">{reviews.length} reviews</span>
              </div>
              
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/30 border border-white/5 backdrop-blur-sm">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <Download size={18} />
                </div>
                <div className="flex flex-col pr-2">
                  <span className="text-[15px] font-bold text-white">{(app.downloadCount||0).toLocaleString()}</span>
                  <span className="text-[12px] font-medium text-zinc-500 uppercase tracking-wider">Downloads</span>
                </div>
              </div>
            </div>

            <motion.button
              whileTap={{ scale:0.95 }}
              onClick={handleDownload}
              disabled={downloading || downloaded}
              className={`px-8 py-4 rounded-2xl font-bold text-[16px] flex items-center justify-center gap-3 transition-all duration-300 ${
                downloaded 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                  : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] border border-blue-400/50'
              }`}
              style={{ opacity: downloading ? 0.7 : 1, minWidth: 200 }}
            >
              {downloaded
                ? <><CheckCircle size={20} /> App Downloaded</>
                : downloading
                  ? <><div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Downloading…</>
                  : <><Download size={20} /> Get • Free</>
              }
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* ── Two-column layout ─────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

        {/* Description */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          className="glass-card p-8 md:col-span-2"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Info size={20} />
            </div>
            <h2 className="text-xl font-bold text-white">About this Application</h2>
          </div>
          <p className="text-[15px] text-zinc-300 leading-relaxed whitespace-pre-line">{app.description}</p>
        </motion.div>

        {/* Release Notes */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
          className="glass-card p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Zap size={20} />
            </div>
            <h2 className="text-xl font-bold text-white">What's New</h2>
          </div>
          {app.releaseNotes ? (
            <div className="p-4 rounded-xl bg-black/20 border border-white/5">
              <p className="text-[14px] text-zinc-300 leading-relaxed whitespace-pre-line">{app.releaseNotes}</p>
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-white/5 border-dashed text-center">
              <p className="text-[14px] text-zinc-500 font-medium">No release notes available for this version.</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Review sentiment summary ───────────────────────────── */}
      {reviews.length > 0 && (
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
          className="glass-card p-8 mb-10 overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <Award size={200} />
          </div>
          
          <div className="flex items-center gap-3 mb-8 relative z-10">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <MessageSquare size={20} />
            </div>
            <h2 className="text-xl font-bold text-white">AI Sentiment Analysis</h2>
            <span className="ml-2 text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">Powered by Gemini</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
            {[
              { label:'Positive', key:'POSITIVE', color:'text-emerald-400', bg:'bg-emerald-500/10', border:'border-emerald-500/20' },
              { label:'Neutral',  key:'NEUTRAL',  color:'text-zinc-300', bg:'bg-white/5', border:'border-white/10' },
              { label:'Negative', key:'NEGATIVE', color:'text-red-400',   bg:'bg-red-500/10', border:'border-red-500/20' },
            ].map(({ label, key, color, bg, border }) => (
              <div key={key} className={`p-6 rounded-2xl border ${border} ${bg} text-center transition-transform hover:-translate-y-1 duration-300`}>
                <p className={`text-4xl font-black ${color} tracking-tight mb-2`}>
                  {sentimentCount[key] || 0}
                </p>
                <p className="text-[13px] font-bold text-zinc-400 uppercase tracking-wider">{label}</p>
              </div>
            ))}
            <div className="p-6 rounded-2xl border border-orange-500/20 bg-orange-500/10 text-center transition-transform hover:-translate-y-1 duration-300">
              <p className="text-4xl font-black text-orange-400 tracking-tight mb-2">
                {reviews.filter(r => r.isFake).length}
              </p>
              <p className="text-[13px] font-bold text-orange-500/70 uppercase tracking-wider flex items-center justify-center gap-1">
                <AlertTriangle size={12} /> Flagged
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Reviews & Submit ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Reviews List */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }}
          className="md:col-span-2"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">User Reviews</h2>
            <span className="text-sm font-semibold text-zinc-500 bg-white/5 px-3 py-1 rounded-full border border-white/10">{reviews.length} total</span>
          </div>

          {reviews.length === 0 ? (
            <div className="glass-card p-12 text-center border-dashed">
              <div className="w-16 h-16 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={28} />
              </div>
              <p className="text-lg font-bold text-white mb-2">No reviews yet</p>
              <p className="text-zinc-400 text-[15px]">Be the first to share your experience with this application!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}
            </div>
          )}
        </motion.div>

        {/* Submit review */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
          className="md:col-span-1"
        >
          <div className="sticky top-24">
            <div className="glass-card p-6 md:p-8">
              <div className="flex flex-col gap-2 mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                    <Shield size={18} />
                  </div>
                  <h2 className="text-lg font-bold text-white">Write a Review</h2>
                </div>
                <p className="text-xs font-semibold text-zinc-500 flex items-center gap-1 mt-1">
                  <Zap size={12} className="text-blue-400" /> AI-Powered Analysis
                </p>
              </div>

              {!user ? (
                <div className="text-center py-8 px-4 rounded-xl bg-black/20 border border-white/5">
                  <p className="text-zinc-400 text-[14px] mb-6 font-medium">
                    Sign in to join the community and share your thoughts.
                  </p>
                  <button className="btn-primary w-full" onClick={() => navigate('/login')}>
                    Sign In to Review
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="flex flex-col gap-6">
                  <div>
                    <label className="text-[13px] font-bold uppercase tracking-wider text-zinc-400 block mb-3">
                      Your Rating
                    </label>
                    <div className="p-4 rounded-xl bg-black/20 border border-white/5 inline-block">
                      <Stars
                        rating={reviewForm.rating} size={28} interactive
                        onRate={r => setReviewForm(f => ({ ...f, rating:r }))}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-[13px] font-bold uppercase tracking-wider text-zinc-400 block mb-3">
                      Your Experience <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={5}
                      placeholder="What did you like or dislike? How can it improve?"
                      value={reviewForm.text}
                      onChange={e => setReviewForm(f => ({ ...f, text:e.target.value }))}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-[14px] text-white focus:outline-none focus:border-blue-500/50 resize-y transition-colors"
                      required
                    />
                  </div>

                  {reviewResult && (
                    <motion.div
                      initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
                      className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[13px] text-blue-300 leading-relaxed"
                    >
                      <div className="flex items-center gap-2 mb-1.5 text-blue-400 font-bold">
                        <Zap size={14} /> AI Analysis Result:
                      </div>
                      {reviewResult}
                    </motion.div>
                  )}

                  <motion.button
                    type="submit" whileTap={{ scale:0.98 }}
                    disabled={submitting}
                    className="btn-primary w-full py-3.5 mt-2 text-[15px]"
                    style={{ opacity: submitting ? 0.7 : 1 }}
                  >
                    {submitting ? 'Analyzing with AI…' : 'Submit Review'}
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
