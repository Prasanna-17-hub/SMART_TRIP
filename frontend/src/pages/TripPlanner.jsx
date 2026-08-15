import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { generateSmartItinerary } from '../utils/localTripsEngine';
import { Compass, MapPin, Calendar, Sliders, Users, ArrowRight, ArrowLeft, Loader, CheckCircle, AlertCircle, Sparkles, IndianRupee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TripPlanner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Wizard state
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [destination, setDestination] = useState('');
  const [resolvedDest, setResolvedDest] = useState(null);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState(50000);
  const [travelStyle, setTravelStyle] = useState('Standard');
  const [companionType, setCompanionType] = useState('Solo');

  // Suggestions state
  const [availableDests, setAvailableDests] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Initial popular destinations
  const defaultPopular = [
    { id: 'd1', city_name: 'Kyoto', country: 'Japan', latitude: 35.0116, longitude: 135.7681, description: 'Ancient Japanese temples, traditional shrines, and cherry blossom gardens.' },
    { id: 'd2', city_name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, description: 'The City of Light, famous for art, fashion, gastronomy, and iconic landmarks.' },
    { id: 'd3', city_name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, description: 'Ultra-modern metropolis blending neon skyscrapers with historic Shinto shrines.' },
    { id: 'd4', city_name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278, description: 'Royal history, iconic red double-decker buses, museums, and theater district.' },
    { id: 'd5', city_name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357, description: 'Ancient Pyramids of Giza on the banks of the mighty River Nile.' }
  ];

  // Fetch configured destinations from local DB or use defaults
  useEffect(() => {
    const fetchDests = async () => {
      try {
        const res = await api.get('/destinations');
        if (res.data && res.data.length > 0) {
          setAvailableDests(res.data);
        } else {
          setAvailableDests(defaultPopular);
        }
      } catch (err) {
        setAvailableDests(defaultPopular);
      }
    };
    fetchDests();
  }, []);

  // Pre-fill destination from query string if available
  useEffect(() => {
    const destParam = searchParams.get('dest');
    if (destParam) {
      setDestination(destParam);
      geocodeDestination(destParam);
    }
  }, [searchParams]);

  const geocodeDestination = async (queryName) => {
    if (!queryName || queryName.trim().length < 2) return;
    setError('');
    setLoading(true);

    // Try local match
    const localMatch = availableDests.find(
      d => d.city_name.toLowerCase().includes(queryName.trim().toLowerCase())
    );

    if (localMatch) {
      setResolvedDest(localMatch);
      setDestination(localMatch.city_name);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get(`/destinations/search?q=${encodeURIComponent(queryName)}`);
      setResolvedDest(res.data);
      setDestination(res.data.city_name);
    } catch (err) {
      // Standalone auto-resolve fallback for any typed city name
      const customResolved = {
        city_name: queryName.trim(),
        country: 'Worldwide',
        latitude: 35.0,
        longitude: 135.0,
        description: `Custom destination itinerary designed for ${queryName.trim()}.`
      };
      setResolvedDest(customResolved);
    } finally {
      setLoading(false);
    }
  };

  const handleNextStep = () => {
    if (step === 1 && !destination.trim()) {
      return setError('Please enter a destination city before proceeding.');
    }
    if (step === 1 && !resolvedDest) {
      geocodeDestination(destination);
    }
    setError('');
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setError('');
    setStep(step - 1);
  };

  const handleGenerateTrip = async () => {
    setLoading(true);
    setError('');

    let unsavedTrip = null;

    try {
      // 1. Try backend generator
      const response = await api.post('/trips/generate', {
        destination: destination || 'Kyoto',
        budget,
        duration: days,
        travel_style: travelStyle,
        companion_type: companionType,
        start_date: startDate
      });

      const genData = response.data;
      unsavedTrip = {
        destination: `${genData.destination.city_name}, ${genData.destination.country}`,
        budget: genData.budget,
        duration: genData.duration,
        travel_style: genData.travel_style,
        companion_type: genData.companion_type,
        itinerary: genData.itinerary,
        total_cost: genData.cost_breakdown.total,
        start_date: startDate,
        isUnsaved: true
      };
    } catch (err) {
      console.warn('Backend trip generator unreachable, utilizing standalone AI engine:', err);
      
      // 2. Standalone Client-Side AI Engine Fallback
      const standaloneData = generateSmartItinerary({
        destination: destination || 'Kyoto',
        budget,
        duration: days,
        travel_style: travelStyle,
        companion_type: companionType,
        start_date: startDate
      });

      unsavedTrip = {
        destination: standaloneData.destination,
        budget: standaloneData.budget,
        duration: standaloneData.duration,
        travel_style: standaloneData.travel_style,
        companion_type: standaloneData.companion_type,
        itinerary: standaloneData.itinerary,
        total_cost: standaloneData.total_cost,
        start_date: standaloneData.start_date,
        isUnsaved: true
      };
    } finally {
      setTimeout(() => {
        setLoading(false);
        navigate('/trips/preview', { state: { unsavedTrip } });
      }, 800);
    }
  };

  // Filtered suggestions based on user input
  const filteredSuggestions = destination.trim().length > 0
    ? availableDests.filter(d => 
        d.city_name.toLowerCase().includes(destination.toLowerCase()) || 
        d.country.toLowerCase().includes(destination.toLowerCase())
      )
    : availableDests;

  // Step 1 Layout: Destination Selection
  const renderStep1 = () => (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6 text-left"
    >
      <div className="text-center sm:text-left">
        <h2 className="text-2xl font-black text-white mb-1">Where are you traveling?</h2>
        <p className="text-xs text-slate-400">Search any city globally or pick a popular destination</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Destination City</label>
          <div className="flex gap-2">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-indigo-400" />
              </div>
              <input
                type="text"
                placeholder="e.g. Kyoto, Paris, Tokyo, London..."
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setShowSuggestions(true);
                  if (resolvedDest) setResolvedDest(null);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => {
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                className="block w-full pl-11 pr-3 py-3 rounded-xl border border-slate-800 bg-slate-900/80 text-white placeholder-slate-500 outline-none focus:border-indigo-500 text-sm font-semibold transition shadow-inner"
              />

              {/* Autocomplete Suggestion Dropdown */}
              {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-slate-900 border border-slate-800 rounded-xl shadow-2xl text-left">
                  {filteredSuggestions.map((dest) => (
                    <button
                      key={dest.id || dest.city_name}
                      type="button"
                      onMouseDown={() => {
                        setDestination(dest.city_name);
                        setResolvedDest(dest);
                        setShowSuggestions(false);
                        setError('');
                      }}
                      className="w-full px-4 py-3 text-xs text-left hover:bg-slate-800 text-slate-200 flex justify-between items-center transition cursor-pointer border-b border-slate-800/40 last:border-none"
                    >
                      <div>
                        <span className="font-extrabold text-white">{dest.city_name}</span>
                        <span className="text-[10px] text-slate-400 ml-2 font-semibold">{dest.country}</span>
                      </div>
                      <span className="text-[9px] font-bold text-indigo-400 bg-indigo-950/60 border border-indigo-800/40 px-2 py-0.5 rounded-full">
                        Ready
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <button
              type="button"
              onClick={() => geocodeDestination(destination)}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition whitespace-nowrap cursor-pointer flex items-center gap-1"
            >
              Verify
            </button>
          </div>
        </div>

        {resolvedDest && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/40 flex items-start gap-3 text-xs"
          >
            <CheckCircle className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-extrabold text-indigo-300">
                Location Set: {resolvedDest.city_name}, {resolvedDest.country}
              </h4>
              <p className="text-slate-400 mt-1 leading-relaxed">{resolvedDest.description}</p>
            </div>
          </motion.div>
        )}
      </div>

      <div className="pt-6 border-t border-slate-800/80 flex justify-end">
        <button
          type="button"
          onClick={handleNextStep}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/20 transition cursor-pointer"
        >
          Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );

  // Step 2 Layout: Duration & Budget
  const renderStep2 = () => (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6 text-left"
    >
      <div className="text-center sm:text-left">
        <h2 className="text-2xl font-black text-white mb-1">Logistics & Budget</h2>
        <p className="text-xs text-slate-400">Determine your travel timing and expenditure parameters</p>
      </div>

      <div className="space-y-5">
        {/* Start Date */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Start Date</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-indigo-400" />
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="block w-full pl-11 pr-3 py-3 rounded-xl border border-slate-800 bg-slate-900/80 text-white outline-none focus:border-indigo-500 text-sm font-semibold transition"
            />
          </div>
        </div>

        {/* Duration (Days) */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Duration (Days)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-indigo-400" />
            </div>
            <input
              type="number"
              min="1"
              max="30"
              value={days}
              onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
              className="block w-full pl-11 pr-3 py-3 rounded-xl border border-slate-800 bg-slate-900/80 text-white outline-none focus:border-indigo-500 text-sm font-semibold transition"
            />
          </div>
        </div>

        {/* Budget in Rupees */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Trip Budget (INR ₹)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-indigo-400 font-black text-sm">₹</span>
            </div>
            <input
              type="number"
              min="4000"
              max="1500000"
              value={budget}
              onChange={(e) => setBudget(Math.max(1, parseFloat(e.target.value) || 0))}
              className="block w-full pl-11 pr-3 py-3 rounded-xl border border-slate-800 bg-slate-900/80 text-white outline-none focus:border-indigo-500 text-sm font-semibold transition"
            />
          </div>
          <span className="text-[10px] text-slate-500 font-semibold block mt-1.5">
            Recommended: ₹{(days * 6000).toLocaleString()} (Budget), ₹{(days * 14000).toLocaleString()} (Standard), ₹{(days * 35000).toLocaleString()} (Luxury).
          </span>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-800/80 flex justify-between">
        <button
          type="button"
          onClick={handlePrevStep}
          className="flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-300 font-extrabold text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          onClick={handleNextStep}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/20 transition cursor-pointer"
        >
          Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );

  // Step 3 Layout: Style & Companions
  const renderStep3 = () => (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6 text-left"
    >
      <div className="text-center sm:text-left">
        <h2 className="text-2xl font-black text-white mb-1">Travel Style & Companions</h2>
        <p className="text-xs text-slate-400">Tailor pricing pacing and accommodation styles</p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Travel Style</label>
          <div className="grid grid-cols-3 gap-3">
            {['Budget', 'Standard', 'Luxury'].map((styleOpt) => (
              <button
                key={styleOpt}
                type="button"
                onClick={() => setTravelStyle(styleOpt)}
                className={`p-3.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1.5 ${
                  travelStyle === styleOpt
                    ? 'border-indigo-500 bg-indigo-950/40 text-indigo-300 font-bold shadow-md shadow-indigo-500/10'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:bg-slate-900 font-semibold'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span className="text-xs">{styleOpt}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Companions</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Solo', 'Couple', 'Friends', 'Family'].map((compOpt) => (
              <button
                key={compOpt}
                type="button"
                onClick={() => setCompanionType(compOpt)}
                className={`p-3.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1.5 ${
                  companionType === compOpt
                    ? 'border-indigo-500 bg-indigo-950/40 text-indigo-300 font-bold shadow-md shadow-indigo-500/10'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:bg-slate-900 font-semibold'
                }`}
              >
                <Users className="w-4 h-4" />
                <span className="text-xs">{compOpt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-800/80 flex justify-between">
        <button
          type="button"
          onClick={handlePrevStep}
          className="flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-300 font-extrabold text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          onClick={handleGenerateTrip}
          className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 hover:opacity-90 text-white font-extrabold text-xs shadow-xl shadow-indigo-600/30 transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-indigo-200 animate-pulse" />
          Generate Itinerary
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-xl mx-auto px-4 py-12 min-h-[80vh] flex flex-col justify-center">
      
      {/* Step Indicator */}
      <div className="flex justify-between items-center mb-8 max-w-xs mx-auto w-full text-xs font-black text-slate-500">
        <span className={step >= 1 ? 'text-indigo-400' : ''}>1. Destination</span>
        <span className="h-px bg-slate-800 flex-grow mx-2"></span>
        <span className={step >= 2 ? 'text-indigo-400' : ''}>2. Logistics</span>
        <span className="h-px bg-slate-800 flex-grow mx-2"></span>
        <span className={step >= 3 ? 'text-indigo-400' : ''}>3. Style</span>
      </div>

      <div className="bg-slate-900/80 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800/80 glass-card relative min-h-[420px]">
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-950/30 text-rose-400 text-xs font-semibold flex items-center gap-2 border border-rose-900/40">
            <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 rounded-3xl z-40 p-8 text-center"
            >
              <Loader className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
              <h3 className="font-extrabold text-base text-white mb-2">Generating Smart Itinerary...</h3>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Sequencing attractions by geographical proximity, checking budget allocations, and building route maps.
              </p>
            </motion.div>
          ) : null}

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </AnimatePresence>
      </div>
    </div>
  );
}
