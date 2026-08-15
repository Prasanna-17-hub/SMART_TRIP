import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, MapPin, Search, Calendar, Landmark, IndianRupee, ArrowRight, Star, Sparkles, Shield, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [feedbacks, setFeedbacks] = useState([
    { id: 'f1', name: 'Sophia Chen', rating: 5, comment: 'The Kyoto cherry blossom itinerary was so well structured. Zero backtracking between temples!' },
    { id: 'f2', name: 'Marcus Vance', rating: 5, comment: 'Calculated budget breakdown saved us thousands during our romantic Paris get-away.' },
    { id: 'f3', name: 'Aarav Patel', rating: 5, comment: 'Downloaded the PDF itinerary and map route pins before my Swiss Alps mountain trek!' }
  ]);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const res = await api.get('/feedbacks?type=website');
        if (res.data && res.data.length > 0) {
          setFeedbacks(res.data);
        }
      } catch (err) {
        // Fallback to local default feedbacks
      }
    };
    fetchFeedbacks();
  }, []);

  const averageRating = (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/planner?dest=${encodeURIComponent(searchQuery.trim())}`);
  };

  const selectPopularDestination = (cityName) => {
    navigate(`/planner?dest=${encodeURIComponent(cityName)}`);
  };

  const popularDestinations = [
    {
      name: 'Kyoto',
      country: 'Japan',
      img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
      description: 'Ancient bamboo forests, golden temples, and traditional tea houses.'
    },
    {
      name: 'Paris',
      country: 'France',
      img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
      description: 'The City of Light, famous for fashion, fine dining, art, and iconic monuments.'
    },
    {
      name: 'Tokyo',
      country: 'Japan',
      img: 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80',
      description: 'Futuristic neon skyscrapers harmonious with ancient Shinto shrines.'
    },
    {
      name: 'London',
      country: 'United Kingdom',
      img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80',
      description: 'Royal palaces, historic landmarks, world-class museums, and red double deckers.'
    }
  ];

  return (
    <div className="w-full text-slate-100">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-24 lg:py-36">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none"></div>
        <div className="absolute top-32 left-10 -z-10 h-[400px] w-[400px] rounded-full bg-violet-600/15 blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-800/40 text-indigo-300 font-extrabold text-xs tracking-wider uppercase mb-6 shadow-lg shadow-indigo-950/40"
          >
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            AI-Inspired Travel Optimization Engine
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-7xl font-black tracking-tight text-white leading-[1.1] mb-6 max-w-5xl mx-auto"
          >
            Your Next Dream Journey,<br/>
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">Optimized & Under Budget</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed font-normal"
          >
            Generate custom day-by-day itineraries in seconds. Enter your destination, budget limits, travel style, and companions to generate proximity-mapped schedules.
          </motion.p>

          {/* Search Bar Widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="max-w-2xl mx-auto mb-16"
          >
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-2.5 p-2.5 rounded-2xl bg-slate-900/90 shadow-2xl border border-slate-800 glass-card">
              <div className="flex items-center gap-3 px-3 w-full">
                <MapPin className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Where do you want to go? (e.g. Kyoto, Paris, Tokyo...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-2 bg-transparent border-none outline-none text-white font-semibold text-sm placeholder-slate-500"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 hover:opacity-90 text-white font-extrabold text-xs shadow-xl shadow-indigo-600/30 transition whitespace-nowrap cursor-pointer"
              >
                <Search className="w-4 h-4" />
                Plan Trip Now
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* 2. Popular Destinations */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80">
        <div className="text-center md:text-left md:flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-black text-white mb-2">Popular Featured Destinations</h2>
            <p className="text-sm text-slate-400">Select any spot to kickstart your customized itinerary</p>
          </div>
          <div className="hidden md:block">
            <button 
              onClick={() => navigate('/planner')} 
              className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition"
            >
              Open Planner Wizard <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularDestinations.map((dest, index) => (
            <div
              key={index}
              onClick={() => selectPopularDestination(dest.name)}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-slate-900/80 shadow-lg border border-slate-800 transition duration-300 hover:border-indigo-500/50 hover:-translate-y-1.5"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={dest.img}
                  alt={dest.name}
                  className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-90"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="font-extrabold text-lg leading-tight">{dest.name}</h3>
                  <span className="text-xs text-indigo-300 font-semibold">{dest.country}</span>
                </div>
              </div>
              <div className="p-4 text-left">
                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                  {dest.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Core Features */}
      <section className="py-20 bg-slate-950/60 border-t border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-black text-white mb-3">Engineered for Smart Travelers</h2>
          <p className="text-sm text-slate-400 mb-16 max-w-xl mx-auto">We use proximity algorithms and budget breakdowns to deliver optimized day schedules.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900/80 p-7 rounded-2xl shadow-md border border-slate-800 text-left">
              <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center mb-5 border border-indigo-900/40">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-white mb-2">Proximity Route Clustering</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Our algorithm sequences attraction visits based on geographic distance, minimizing day-to-day transit time.
              </p>
            </div>

            <div className="bg-slate-900/80 p-7 rounded-2xl shadow-md border border-slate-800 text-left">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-emerald-400 flex items-center justify-center mb-5 border border-emerald-900/40">
                <IndianRupee className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-white mb-2">Budget Allocation Engine</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Deducts hotel, meal, and transit estimates based on your chosen travel style (Budget, Standard, or Luxury).
              </p>
            </div>

            <div className="bg-slate-900/80 p-7 rounded-2xl shadow-md border border-slate-800 text-left">
              <div className="w-10 h-10 rounded-xl bg-violet-950 text-violet-400 flex items-center justify-center mb-5 border border-violet-900/40">
                <Landmark className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-white mb-2">High-Res PDF Exporter</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Download your complete day schedule, map lines, and financial summaries as clean printable PDF documents.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Testimonials */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-black text-white mb-2">What Travelers Say</h2>
          <p className="text-sm text-slate-400">Reviews from users who organized trips using SmartTrip</p>
          
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-amber-950/30 border border-amber-900/40 rounded-full text-xs font-black text-amber-400">
            <span className="text-lg">★</span> {averageRating} / 5.0 Rating
            <span className="text-slate-500 font-semibold">•</span>
            <span>Verified Reviews</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {feedbacks.map((fb) => (
            <motion.div
              key={fb.id}
              whileHover={{ y: -4 }}
              className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between text-left"
            >
              <p className="text-xs text-slate-300 italic font-medium leading-relaxed mb-6">
                "{fb.comment}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-950 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-800/40">
                  {getInitials(fb.name)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">{fb.name}</h4>
                  <div className="flex text-amber-400 gap-0.5 mt-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Call to Action */}
      <section className="py-20 bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white text-center border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black mb-4">Ready to Outline Your Vacation?</h2>
          <p className="text-sm text-slate-400 mb-8 max-w-lg mx-auto">Generate custom itineraries, save trip plans, and track your expenditures easily.</p>
          <button
            onClick={() => navigate(user ? '/planner' : '/register')}
            className="px-8 py-3.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-extrabold text-xs shadow-xl transition cursor-pointer"
          >
            {user ? 'Plan a Trip Now' : 'Sign Up Free'}
          </button>
        </div>
      </section>

    </div>
  );
}
