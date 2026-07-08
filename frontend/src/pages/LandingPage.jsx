import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, MapPin, Search, Calendar, Landmark, IndianRupee, ArrowRight, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';


export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbacksLoading, setFeedbacksLoading] = useState(true);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const res = await api.get('/feedbacks');
        setFeedbacks(res.data);
      } catch (err) {
        console.error('Failed to load feedbacks:', err);
      } finally {
        setFeedbacksLoading(false);
      }
    };
    fetchFeedbacks();
  }, []);

  const averageRating = feedbacks.length > 0 
    ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
    : 0;

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };




  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    // Redirect to planner wizard with query pre-filled
    navigate(`/planner?dest=${encodeURIComponent(searchQuery.trim())}`);
  };

  const selectPopularDestination = (cityName) => {
    navigate(`/planner?dest=${encodeURIComponent(cityName)}`);
  };

  const popularDestinations = [
    {
      name: 'Paris',
      country: 'France',
      img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
      description: 'The City of Light, famous for fashion, art, and cafes.'
    },
    {
      name: 'Tokyo',
      country: 'Japan',
      img: 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80',
      description: 'Futuristic skyscrapers mixed with ancient Shinto shrines.'
    },
    {
      name: 'London',
      country: 'United Kingdom',
      img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80',
      description: 'Royal history, landmarks, and red double-decker buses.'
    },
    {
      name: 'Cairo',
      country: 'Egypt',
      img: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=600&q=80',
      description: 'Ancient Giza Pyramids on the banks of the River Nile.'
    }
  ];

  return (
    <div className="w-full bg-transparent dark:bg-slate-950 transition-colors duration-300">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 bg-radial-[at_top_right] from-indigo-100/40 via-violet-50/20 to-transparent dark:from-indigo-950/10">
        {/* Ambient background decorative elements for premium light mode */}
        <div className="absolute top-0 right-0 -z-10 h-[600px] w-[600px] rounded-full bg-gradient-to-br from-indigo-200/30 to-violet-200/20 blur-3xl opacity-75 dark:opacity-30"></div>
        <div className="absolute top-24 left-12 -z-10 h-[400px] w-[400px] rounded-full bg-gradient-to-tr from-sky-200/25 to-indigo-100/20 blur-3xl opacity-60 dark:opacity-20"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-indigo-950/30 text-indigo-750 dark:text-indigo-400 font-extrabold text-xs tracking-wider uppercase mb-6 border border-indigo-150/40 shadow-sm"
          >
            <Compass className="w-4 h-4 animate-spin-slow text-indigo-600 dark:text-violet-400" />
            AI-Inspired Travel Optimization
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1] mb-6 max-w-4xl mx-auto"
          >
            Your Next Adventure,<br/>
            <span className="bg-gradient-to-r from-indigo-650 to-violet-605 bg-clip-text text-transparent">Optimized & Under Budget</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-550 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Generate custom day-by-day travel itineraries in seconds. Choose your destination, budget constraints, travel companions, and style, and we'll cluster the perfect route.
          </motion.p>

          {/* Search Bar Widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="max-w-xl mx-auto mb-16"
          >
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-2 p-2 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200/80 dark:border-slate-800/80 glass-card">
              <div className="flex items-center gap-2 px-3 w-full">
                <MapPin className="w-5 h-5 text-indigo-550 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Where do you want to go? (e.g. Paris, Tokyo...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-2 bg-transparent border-none outline-none text-slate-800 dark:text-slate-100 font-semibold text-sm placeholder-slate-400"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition whitespace-nowrap cursor-pointer"
              >
                <Search className="w-4 h-4" />
                Plan Trip
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* 2. Popular Destinations */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200/40 dark:border-slate-900/40">
        <div className="text-center md:text-left md:flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Explore Popular Destinations</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Jumpstart your itinerary with curated guides from our database</p>
          </div>
          <div className="hidden md:block">
            <button 
              onClick={() => navigate('/planner')} 
              className="flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-violet-400 hover:text-indigo-750 transition"
            >
              Start Planner Wizard <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularDestinations.map((dest, index) => (
            <div
              key={index}
              onClick={() => selectPopularDestination(dest.name)}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm border border-slate-200/60 dark:border-slate-800/60 transition hover:shadow-md hover:-translate-y-1"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={dest.img}
                  alt={dest.name}
                  className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="font-extrabold text-lg leading-tight">{dest.name}</h3>
                  <span className="text-xs text-slate-300 font-medium">{dest.country}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {dest.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Core Features */}
      <section className="py-20 bg-slate-50/50 dark:bg-slate-900/30 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-3">Engineered for Smart Travelers</h2>
          <p className="text-sm text-slate-500 dark:text-slate-450 mb-16 max-w-xl mx-auto">No generic plans. We use geographic routing algorithms and travel budgets to shape optimized vacations.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-850/50 text-left">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 flex items-center justify-center mb-5 border border-indigo-150/20">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">Proximity Route Optimizer</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Our router sequences attractions based on proximity to reduce travel delays and prevent day-to-day backtracking.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-850/50 text-left">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5 border border-emerald-150/20">
                <IndianRupee className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">Cost Allocation Engine</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Deducts travel style hotel, meal, and transit costs to compute exact remaining margins for entry tickets.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-850/50 text-left">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-5 border border-violet-150/20">
                <Landmark className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">PDF Exporter</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Save your optimized itineraries locally as high-resolution printout sheets including map lines and price breakdowns.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Testimonials */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">What Globetrotters Say</h2>
          <p className="text-sm text-slate-550 dark:text-slate-400">Read feedback from users who designed vacations with our platform</p>
          
          {feedbacks.length > 0 && (
            <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/40 dark:border-amber-900/40 rounded-full text-xs font-black text-amber-700 dark:text-amber-400">
              <span className="text-lg">★</span> {averageRating} / 5.0 Rating
              <span className="text-slate-450 font-semibold">•</span>
              <span>Based on {feedbacks.length} reviews</span>
            </div>
          )}
        </div>

        {feedbacksLoading ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12">
            <div className="w-6 h-6 border-2 border-indigo-650 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Loading reviews...</span>
          </div>
        ) : feedbacks.length === 0 ? (
          <div className="text-center text-xs text-slate-500 font-medium py-12">
            No feedbacks yet. Be the first to leave a feedback from your dashboard!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {feedbacks.map((fb) => (
              <motion.div
                key={fb.id}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-300"
              >
                <p className="text-xs text-slate-550 dark:text-slate-400 italic font-medium leading-relaxed mb-6">
                  "{fb.comment || 'No comment provided.'}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                    {getInitials(fb.name)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{fb.name}</h4>
                    <div className="flex text-amber-500 gap-0.5 mt-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3.5 h-3.5 ${i < fb.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-250 dark:text-slate-800'}`} 
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Call to Action */}
      <section className="py-20 bg-indigo-600 dark:bg-indigo-950/60 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black mb-4">Ready to Outline Your Journey?</h2>
          <p className="text-sm text-indigo-100 mb-8 max-w-lg mx-auto">Create a secure profile, save custom itineraries, and view statistics on your travel expenditure.</p>
          <button
            onClick={() => navigate(user ? '/planner' : '/register')}
            className="px-8 py-3.5 rounded-xl bg-white text-indigo-650 hover:bg-slate-50 font-extrabold text-sm shadow-md transition cursor-pointer"
          >
            {user ? 'Plan a Trip Now' : 'Sign Up For Free'}
          </button>
        </div>
      </section>

    </div>
  );
}
