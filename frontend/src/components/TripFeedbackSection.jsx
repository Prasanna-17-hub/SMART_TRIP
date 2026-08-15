import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MessageSquare, Send, CheckCircle2, AlertCircle, Sparkles, User, ThumbsUp, Compass } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TripFeedbackSection({ trip }) {
  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(null);
  const [aspect, setAspect] = useState('Overall Trip Plan');
  const [comment, setComment] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const aspects = [
    'Overall Trip Plan',
    'Attraction Selection',
    'Daily Time Slots',
    'Budget & Cost Allocation',
    'Map Route Sequence'
  ];

  useEffect(() => {
    if (trip && trip.id && trip.id !== 'preview') {
      fetchTripReviews();
    } else {
      setLoading(false);
    }
  }, [trip]);

  const fetchTripReviews = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/feedbacks?type=trip&trip_id=${trip.id}`);
      if (res.data) {
        setReviews(res.data);
      }
    } catch (err) {
      console.warn('Could not load trip reviews from API:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      return setErrorMsg('Please log in to submit a trip review.');
    }
    if (!rating) {
      return setErrorMsg('Please select a star rating.');
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const formattedComment = aspect !== 'Overall Trip Plan' ? `[${aspect}] ${comment}` : comment;

    try {
      const res = await api.post('/feedbacks', {
        rating,
        comment: formattedComment,
        type: 'trip',
        trip_id: trip.id
      });

      const newReview = res.data.feedback;
      setReviews([newReview, ...reviews]);
      setSuccessMsg('✓ Your trip review has been added successfully!');
      
      setTimeout(() => {
        setSuccessMsg('');
        setComment('');
        setShowForm(false);
      }, 2000);
    } catch (err) {
      console.error('Submit trip review error:', err);
      setErrorMsg(err.response?.data?.message || 'Error submitting trip review.');
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  const currentDisplayRating = hoverRating !== null ? hoverRating : rating;

  return (
    <div className="mt-10 border-t border-slate-800/80 pt-8 text-left">
      
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-800/40 text-[10px] font-black uppercase tracking-wider mb-2">
            <Compass className="w-3.5 h-3.5 text-indigo-400" />
            Trip Specific Feedback & Reviews
          </div>
          <h3 className="text-2xl font-black text-white">Trip Feedback ({reviews.length})</h3>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">
            User ratings and feedback specifically for this {trip?.destination || 'Destination'} itinerary.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            <div>
              <div className="text-sm font-black text-white leading-none">{averageRating} / 5.0</div>
              <div className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">{reviews.length} Traveler Ratings</div>
            </div>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {showForm ? 'Close Review Form' : 'Write Trip Review'}
          </button>
        </div>
      </div>

      {/* Review Submission Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 p-6 bg-slate-900/90 border border-indigo-900/40 rounded-3xl shadow-xl overflow-hidden"
          >
            <h4 className="text-base font-extrabold text-white mb-1">Rate & Review This Itinerary</h4>
            <p className="text-xs text-slate-400 mb-4 font-medium">How accurate and enjoyable was this itinerary schedule?</p>

            {successMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4">
              
              {/* Rating Selector */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Itinerary Rating *</label>
                <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 inline-flex">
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
                        className={`w-6 h-6 transition-colors ${
                          star <= currentDisplayRating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-700 hover:text-slate-500'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Review Aspect Chips */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Review Focus</label>
                <div className="flex flex-wrap gap-1.5">
                  {aspects.map((asp) => (
                    <button
                      type="button"
                      key={asp}
                      onClick={() => setAspect(asp)}
                      className={`px-3 py-1 rounded-xl text-[10px] font-bold border transition cursor-pointer ${
                        aspect === asp
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {asp}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment Box */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Trip Comments & Tips</label>
                <textarea
                  rows={3}
                  placeholder="Share feedback on the places scheduled, day timing, or budget accuracy..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition resize-none font-medium"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting || !!successMsg}
                className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Submit Trip Review
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-center">
            <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <div className="text-xs font-bold text-slate-400">No specific reviews for this trip yet.</div>
            <p className="text-[11px] text-slate-500 mt-1">Be the first traveler to rate and leave feedback for this itinerary!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      {rev.profile_image ? (
                        <img src={rev.profile_image} alt={rev.name} className="w-7 h-7 rounded-full object-cover border border-indigo-500/40" />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-indigo-950 text-indigo-300 flex items-center justify-center font-black text-xs border border-indigo-800/40">
                          {rev.name ? rev.name[0].toUpperCase() : 'U'}
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-extrabold text-white">{rev.name || 'Traveler'}</div>
                        <div className="text-[9px] text-slate-500 font-bold">{new Date(rev.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-800'}`} />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-medium leading-relaxed mt-2">
                    {rev.comment}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
