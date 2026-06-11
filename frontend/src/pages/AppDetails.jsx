import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Download, ArrowLeft, Shield, Zap,
  MessageSquare, AlertTriangle, CheckCircle, ChevronRight, Info
} from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { getGradient, getCategoryIcon } from '../components/Navbar';

const STAR_COLORS = ['#ff453a','#ff9f0a','#ffd60a','#32d74b','#32d74b'];

/* ─── Star display ──────────────────────────────────────────────────── */
const Stars = ({ rating, size = 14, interactive = false, onRate }) => (
  <div style={{ display:'flex', gap:2 }}>
    {[1,2,3,4,5].map(s => (
      <Star
        key={s}
        size={size}
        fill={s <= rating ? STAR_COLORS[Math.min(rating,5)-1] : 'transparent'}
        stroke={s <= rating ? STAR_COLORS[Math.min(rating,5)-1] : 'var(--border-h)'}
        style={{ cursor: interactive ? 'pointer' : 'default', transition:'all .12s' }}
        onClick={() => interactive && onRate && onRate(s)}
        onMouseEnter={e => { if(interactive) e.currentTarget.style.transform='scale(1.2)'; }}
        onMouseLeave={e => { if(interactive) e.currentTarget.style.transform='scale(1)'; }}
      />
    ))}
  </div>
);

/* ─── Sentiment badge ───────────────────────────────────────────────── */
const SentimentBadge = ({ sentiment }) => {
  const map = {
    POSITIVE: { color:'var(--green)',  bg:'rgba(50,215,75,.1)',  border:'rgba(50,215,75,.25)',  label:'Positive' },
    NEGATIVE: { color:'var(--red)',    bg:'rgba(255,69,58,.1)',  border:'rgba(255,69,58,.25)',  label:'Negative' },
    NEUTRAL:  { color:'var(--text-2)', bg:'rgba(255,255,255,.05)', border:'var(--border)',      label:'Neutral'  },
  };
  const s = map[sentiment] || map.NEUTRAL;
  return (
    <span style={{
      fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:999,
      color:s.color, background:s.bg, border:`1px solid ${s.border}`,
      textTransform:'uppercase', letterSpacing:'0.06em',
    }}>{s.label}</span>
  );
};

/* ─── Review card ───────────────────────────────────────────────────── */
const ReviewCard = ({ review, index }) => (
  <motion.div
    initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}
    transition={{ delay: index * 0.06 }}
    className="card"
    style={{ padding:'18px 20px' }}
  >
    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:10 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <div style={{
          width:34, height:34, borderRadius:'50%', background:'rgba(10,132,255,.15)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:14, fontWeight:700, color:'var(--blue-h)',
        }}>
          {(review.userName || 'U')[0].toUpperCase()}
        </div>
        <div>
          <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{review.userName}</p>
          <Stars rating={review.rating || review.predictedRating || 3} size={11} />
        </div>
      </div>
      <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap', justifyContent:'flex-end' }}>
        {review.sentiment && <SentimentBadge sentiment={review.sentiment} />}
        {review.isFake && (
          <span style={{
            fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:999,
            color:'var(--orange)', background:'rgba(255,159,10,.1)',
            border:'1px solid rgba(255,159,10,.25)', letterSpacing:'0.06em',
          }}>⚠ Flagged</span>
        )}
        {review.predictedRating && (
          <span style={{ fontSize:10, color:'var(--text-3)' }}>AI: {review.predictedRating}★</span>
        )}
      </div>
    </div>
    <p style={{ fontSize:13, color:'var(--text-2)', lineHeight:1.6 }}>{review.reviewText}</p>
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
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div className="animate-pulse" style={{
        width:40, height:40, borderRadius:'50%',
        border:'3px solid rgba(10,132,255,.3)', borderTopColor:'var(--blue)',
        animation:'spin .8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );

  if (!app) return (
    <div style={{ textAlign:'center', padding:'80px 24px', color:'var(--text-2)' }}>
      <div style={{ fontSize:48, marginBottom:16 }}>🔍</div>
      <p style={{ fontSize:18, fontWeight:600 }}>App not found</p>
    </div>
  );

  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'0 24px 80px' }}>
      {/* ── Toast ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            style={{
              position:'fixed', top:72, left:'50%', transform:'translateX(-50%)',
              zIndex:200, display:'flex', alignItems:'center', gap:10,
              padding:'12px 20px', borderRadius:'var(--r)', maxWidth:440,
              background: toast.type==='success' ? 'rgba(50,215,75,.1)' : 'rgba(255,69,58,.1)',
              border: `1px solid ${toast.type==='success' ? 'rgba(50,215,75,.3)' : 'rgba(255,69,58,.3)'}`,
              boxShadow:'0 8px 32px rgba(0,0,0,.4)', whiteSpace:'nowrap',
            }}
          >
            {toast.type==='success'
              ? <CheckCircle size={15} style={{ color:'var(--green)', flexShrink:0 }} />
              : <AlertTriangle size={15} style={{ color:'var(--red)', flexShrink:0 }} />}
            <span style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Back ──────────────────────────────────────────────── */}
      <motion.button
        initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }}
        onClick={() => navigate(-1)}
        style={{
          display:'flex', alignItems:'center', gap:6, background:'none', border:'none',
          color:'var(--text-2)', fontSize:13, fontWeight:500, cursor:'pointer',
          paddingTop:32, paddingBottom:28,
        }}
        onMouseEnter={e => e.currentTarget.style.color='var(--text)'}
        onMouseLeave={e => e.currentTarget.style.color='var(--text-2)'}
      >
        <ArrowLeft size={15} /> Back to Marketplace
      </motion.button>

      {/* ── Hero card ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
        className="card"
        style={{
          padding:'32px', marginBottom:24,
          background:'linear-gradient(135deg, #0c1628 0%, #0a0812 55%, #160a28 100%)',
          border:'1px solid rgba(10,132,255,.15)',
        }}
      >
        <div style={{ display:'flex', gap:24, alignItems:'flex-start', flexWrap:'wrap' }}>
          {/* Icon */}
          <div
            className={`${getGradient(app.id)} flex items-center justify-center shadow-2xl shrink-0`}
            style={{ width:96, height:96, borderRadius:22, fontSize:46 }}
          >
            {getCategoryIcon(app.category)}
          </div>

          {/* Info */}
          <div style={{ flex:1, minWidth:200 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8, flexWrap:'wrap' }}>
              <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.03em', color:'var(--text)' }}>
                {app.name}
              </h1>
              <span style={{
                fontSize:11, padding:'3px 10px', borderRadius:999,
                background:'rgba(255,255,255,.07)', border:'1px solid var(--border)',
                color:'var(--text-2)', fontWeight:600,
              }}>v{app.version}</span>
            </div>

            <p style={{ fontSize:14, color:'var(--text-2)', marginBottom:16 }}>
              by <span style={{ color:'var(--blue-h)', fontWeight:600 }}>{app.developerName}</span>
              &nbsp;·&nbsp; {app.category}
            </p>

            <div style={{ display:'flex', alignItems:'center', gap:20, flexWrap:'wrap', marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <Stars rating={parseFloat(avgRating) || 4} size={15} />
                <span style={{ fontSize:14, fontWeight:700, color:'var(--text)' }}>{avgRating}</span>
                <span style={{ fontSize:12, color:'var(--text-2)' }}>({reviews.length} reviews)</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:5, color:'var(--text-2)' }}>
                <Download size={13} />
                <span style={{ fontSize:13 }}>{(app.downloadCount||0).toLocaleString()} downloads</span>
              </div>
            </div>

            <motion.button
              whileTap={{ scale:0.95 }}
              onClick={handleDownload}
              disabled={downloading || downloaded}
              className="btn-primary"
              style={{ opacity: downloading ? 0.65 : 1, minWidth:140 }}
            >
              {downloaded
                ? <><CheckCircle size={15} /> Downloaded</>
                : downloading
                  ? 'Downloading…'
                  : <><Download size={15} /> Get · Free</>
              }
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* ── Two-column layout ─────────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:24 }}>

        {/* Description */}
        <motion.div
          initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          className="card" style={{ padding:'24px' }}
        >
          <h2 style={{ fontSize:16, fontWeight:700, color:'var(--text)', marginBottom:14 }}>About</h2>
          <p style={{ fontSize:14, color:'var(--text-2)', lineHeight:1.75 }}>{app.description}</p>
        </motion.div>

        {/* Release Notes */}
        <motion.div
          initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
          className="card" style={{ padding:'24px' }}
        >
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
            <Info size={14} style={{ color:'var(--blue-h)' }} />
            <h2 style={{ fontSize:16, fontWeight:700, color:'var(--text)' }}>What's New</h2>
          </div>
          {app.releaseNotes ? (
            <p style={{ fontSize:13, color:'var(--text-2)', lineHeight:1.7 }}>{app.releaseNotes}</p>
          ) : (
            <p style={{ fontSize:13, color:'var(--text-3)', fontStyle:'italic' }}>No release notes available.</p>
          )}
        </motion.div>
      </div>

      {/* ── Review sentiment summary ───────────────────────────── */}
      {reviews.length > 0 && (
        <motion.div
          initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
          className="card" style={{ padding:'24px', marginBottom:16 }}
        >
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:18 }}>
            <Zap size={14} style={{ color:'var(--yellow)' }} />
            <h2 style={{ fontSize:16, fontWeight:700, color:'var(--text)' }}>AI Sentiment Analysis</h2>
          </div>
          <div style={{ display:'flex', gap:20, flexWrap:'wrap' }}>
            {[
              { label:'Positive', key:'POSITIVE', color:'var(--green)', bg:'rgba(50,215,75,.1)' },
              { label:'Neutral',  key:'NEUTRAL',  color:'var(--text-2)', bg:'rgba(255,255,255,.05)' },
              { label:'Negative', key:'NEGATIVE', color:'var(--red)',   bg:'rgba(255,69,58,.1)' },
            ].map(({ label, key, color, bg }) => (
              <div key={key} style={{
                flex:'1 1 100px', background:bg, borderRadius:'var(--r-sm)',
                padding:'16px', textAlign:'center',
              }}>
                <p style={{ fontSize:28, fontWeight:800, color, letterSpacing:'-0.03em' }}>
                  {sentimentCount[key] || 0}
                </p>
                <p style={{ fontSize:12, color:'var(--text-2)', marginTop:4 }}>{label}</p>
              </div>
            ))}
            <div style={{
              flex:'1 1 100px', background:'rgba(255,159,10,.08)', borderRadius:'var(--r-sm)',
              padding:'16px', textAlign:'center',
            }}>
              <p style={{ fontSize:28, fontWeight:800, color:'var(--orange)', letterSpacing:'-0.03em' }}>
                {reviews.filter(r => r.isFake).length}
              </p>
              <p style={{ fontSize:12, color:'var(--text-2)', marginTop:4 }}>Flagged</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Reviews ───────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }}
        style={{ marginBottom:24 }}
      >
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
          <MessageSquare size={16} style={{ color:'var(--blue-h)' }} />
          <h2 className="section-title">Reviews</h2>
          <span style={{ fontSize:13, color:'var(--text-3)' }}>({reviews.length})</span>
        </div>

        {reviews.length === 0 ? (
          <div className="card" style={{ padding:'40px', textAlign:'center' }}>
            <div style={{ fontSize:36, marginBottom:12 }}>💬</div>
            <p style={{ color:'var(--text-2)', fontSize:14 }}>No reviews yet. Be the first to review!</p>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}
          </div>
        )}
      </motion.div>

      {/* ── Submit review ─────────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
        className="card" style={{ padding:'28px' }}
      >
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
          <Shield size={15} style={{ color:'var(--purple)' }} />
          <h2 style={{ fontSize:16, fontWeight:700, color:'var(--text)' }}>Write a Review</h2>
          <span style={{ fontSize:12, color:'var(--text-3)', marginLeft:'auto' }}>
            Powered by Gemini AI
          </span>
        </div>

        {!user ? (
          <div style={{ textAlign:'center', padding:'20px 0' }}>
            <p style={{ color:'var(--text-2)', fontSize:14, marginBottom:16 }}>
              Sign in to leave a review
            </p>
            <button className="btn-primary" onClick={() => navigate('/login')}>
              Sign in
            </button>
          </div>
        ) : (
          <form onSubmit={handleReviewSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div>
              <label style={{ fontSize:13, fontWeight:500, color:'var(--text-2)', display:'block', marginBottom:10 }}>
                Your rating
              </label>
              <Stars
                rating={reviewForm.rating} size={24} interactive
                onRate={r => setReviewForm(f => ({ ...f, rating:r }))}
              />
            </div>
            <div>
              <label style={{ fontSize:13, fontWeight:500, color:'var(--text-2)', display:'block', marginBottom:8 }}>
                Review <span style={{ color:'var(--red)' }}>*</span>
              </label>
              <textarea
                rows={4}
                placeholder="Share your experience with this app…"
                value={reviewForm.text}
                onChange={e => setReviewForm(f => ({ ...f, text:e.target.value }))}
                style={{ padding:'12px 14px', resize:'vertical' }}
                required
              />
            </div>

            {reviewResult && (
              <motion.div
                initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                style={{
                  background:'rgba(10,132,255,.08)', border:'1px solid rgba(10,132,255,.2)',
                  borderRadius:'var(--r-sm)', padding:'12px 16px',
                  fontSize:13, color:'var(--blue-h)', lineHeight:1.6,
                }}
              >
                <span style={{ fontWeight:600 }}>AI Analysis: </span>{reviewResult}
              </motion.div>
            )}

            <motion.button
              type="submit" whileTap={{ scale:0.97 }}
              disabled={submitting}
              className="btn-primary"
              style={{ alignSelf:'flex-start', opacity: submitting ? 0.65 : 1 }}
            >
              {submitting ? 'Analysing with AI…' : 'Submit Review'}
            </motion.button>
          </form>
        )}
      </motion.div>

      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );
};

export default AppDetails;
