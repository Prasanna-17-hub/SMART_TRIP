import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquareHeart, Star, X, Sparkles, Send, CheckCircle2, AlertCircle, ThumbsUp, Heart, Smile } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function WebsiteFeedbackModal({ isOpen, onClose }) {
  const { user } = useAuth();
  
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(null);
  const [category, setCategory] = useState('General Feedback');
  const [comment, setComment] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const categories = [
    'General Feedback',
    'Design & User Experience',
    'Itinerary Generator Speed',
    'Map & Route Accuracy',
    'Budget Calculation'
  ];

  const ratingLabels = {
    1: 'Needs Improvement 🙁',
    2: 'Fair Experience 😐',
    3: 'Good Service 🙂',
    4: 'Great Platform! 😀',
    5: 'Extremely Impressed! 🚀'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      return setErrorMsg('Please select a star rating.');
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const formattedComment = category !== 'General Feedback' ? `[${category}] ${comment}` : comment;

    try {
      if (user) {
        await api.post('/feedbacks', {
          rating,
          comment: formattedComment,
          type: 'website'
        });
      } else {
        // Save to local storage for guest feedback fallback
        const existing = JSON.parse(localStorage.getItem('smarttrip_local_feedbacks') || '[]');
        const newFb = {
          id: Date.now(),
          name: 'Guest Traveler',
          rating,
          comment: formattedComment,
          type: 'website',
          created_at: new Date().toISOString()
        };
        localStorage.setItem('smarttrip_local_feedbacks', JSON.stringify([newFb, ...existing]));
      }

      setSuccessMsg('Thank you! Your website feedback has been submitted successfully.');
      setTimeout(() => {
        setSuccessMsg('');
        setComment('');
        setRating(5);
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Submit website feedback error:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentDisplayRating = hoverRating !== null ? hoverRating : rating;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/80 backdrop-blur-md">
        
        {/* Animated Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="relative w-full max-w-lg bg-slate-950/95 border border-indigo-900/50 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden text-left text-white"
        >
          {/* Top Decorative Gradient */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500"></div>
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-800/40 text-[10px] font-black uppercase tracking-wider mb-3">
              <MessageSquareHeart className="w-3.5 h-3.5 text-indigo-400" />
              Website Experience Feedback
            </div>
            <h3 className="text-2xl font-black text-white tracking-tight">How is your experience with SmartTrip?</h3>
            <p className="text-xs text-slate-400 mt-1 font-medium leading-relaxed">
              We value your thoughts! Share your feedback to help us build the best trip planning engine.
            </p>
          </div>

          {/* Feedback Success Notification */}
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs font-bold flex items-center gap-3 shadow-md"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>{successMsg}</span>
            </motion.div>
          )}

          {/* Feedback Error Notification */}
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-4 rounded-2xl bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs font-bold flex items-center gap-3 shadow-md"
            >
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Star Rating Selector */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
                Overall Website Rating *
              </label>
              <div className="flex items-center gap-2 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="p-1 transition-transform active:scale-95 focus:outline-none cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                        star <= currentDisplayRating
                          ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                          : 'text-slate-700 hover:text-slate-500'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="text-center mt-2 text-xs font-bold text-indigo-400 min-h-[18px]">
                {ratingLabels[currentDisplayRating]}
              </div>
            </div>

            {/* Feedback Category Chips */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
                Feedback Topic
              </label>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer border ${
                      category === cat
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment Textarea */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Your Feedback & Suggestions
              </label>
              <textarea
                rows={3}
                placeholder="Tell us what you loved or how we can make SmartTrip Planner even better..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-4 py-3 text-xs rounded-2xl border border-slate-800 bg-slate-900 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition resize-none font-medium"
              ></textarea>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-900 text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={loading || !!successMsg}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-extrabold shadow-xl shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Submit Feedback
                  </>
                )}
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
