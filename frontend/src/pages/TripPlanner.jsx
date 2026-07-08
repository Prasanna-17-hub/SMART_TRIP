import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Compass, MapPin, DollarSign, Calendar, Sliders, Users, ArrowRight, ArrowLeft, Loader, CheckCircle, HelpCircle, AlertCircle } from 'lucide-react';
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

  // Fetch configured destinations from local DB on load
  useEffect(() => {
    const fetchDests = async () => {
      try {
        const res = await api.get('/destinations');
        setAvailableDests(res.data);
      } catch (err) {
        console.error('Failed to fetch destinations:', err);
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
  }, [searchParams, availableDests.length]); // Re-run when destinations load if pre-filled

  const geocodeDestination = async (queryName) => {
    if (!queryName || queryName.trim().length < 3) return;
    setError('');
    setLoading(true);

    // First try to match locally loaded destinations from database
    const localMatch = availableDests.find(
      d => d.city_name.toLowerCase() === queryName.trim().toLowerCase()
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
      setDestination(res.data.city_name); // normalize
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not resolve destination city. Please try another.');
      setResolvedDest(null);
    } finally {
      setLoading(false);
    }
  };

  const handleNextStep = () => {
    if (step === 1 && !resolvedDest) {
      return setError('Please search and select a valid destination city before proceeding.');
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
    try {
      // 1. Generate itinerary details
      const response = await api.post('/trips/generate', {
        destination,
        budget,
        duration: days,
        travel_style: travelStyle,
        companion_type: companionType,
        start_date: startDate
      });

      const genData = response.data;

      // 2. Format unsaved trip data to mimic database response structure
      const unsavedTrip = {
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

      // 3. Redirect to the preview page, passing the unsaved trip data
      navigate('/trips/preview', { state: { unsavedTrip } });
    } catch (err) {
      console.error('Trip generation failed:', err);
      setError(err.response?.data?.message || 'Failed to generate itinerary. Please try again.');
    } finally {
      setLoading(false);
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
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Set Your Destination</h2>
        <p className="text-xs text-slate-500">Select an administrator-configured destination city for your itinerary</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1.5">Destination City</label>
          <div className="flex gap-2">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5.5 w-5.5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="e.g. Paris, Tokyo, Sydney..."
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setShowSuggestions(true);
                  if (resolvedDest) setResolvedDest(null);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => {
                  // Short delay so that suggestion click event fires before dropdown closes
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                className="block w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 text-sm font-semibold transition"
              />

              {/* Autocomplete Suggestion Dropdown */}
              {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg text-left">
                  {filteredSuggestions.map((dest) => (
                    <button
                      key={dest.id}
                      type="button"
                      onMouseDown={() => {
                        setDestination(dest.city_name);
                        setResolvedDest(dest);
                        setShowSuggestions(false);
                        setError('');
                      }}
                      className="w-full px-4 py-2.5 text-xs text-left hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex justify-between items-center transition cursor-pointer"
                    >
                      <div>
                        <span className="font-extrabold">{dest.city_name}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5 font-semibold">{dest.country}</span>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                        Available
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => geocodeDestination(destination)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition whitespace-nowrap cursor-pointer"
            >
              Verify Location
            </button>
          </div>
        </div>

        {resolvedDest && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-150/40 dark:border-indigo-900/30 flex items-start gap-3 text-xs"
          >
            <CheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-extrabold text-indigo-950 dark:text-indigo-300">
                Location Confirmed: {resolvedDest.city_name}, {resolvedDest.country}
              </h4>
              <p className="text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{resolvedDest.description}</p>
              <div className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold mt-2">
                Coordinates: {resolvedDest.latitude.toFixed(4)}°N, {resolvedDest.longitude.toFixed(4)}°E
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="pt-6 border-t flex justify-end">
        <button
          type="button"
          onClick={handleNextStep}
          className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-sm transition cursor-pointer"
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
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Dates, Duration & Budget</h2>
        <p className="text-xs text-slate-500">Determine your travel dates, duration and spending limit</p>
      </div>

      <div className="space-y-6">
        {/* Start Date */}
        <div>
          <label className="block text-xs font-bold text-slate-705 dark:text-slate-300 mb-1.5">Start Date</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-indigo-500 dark:text-violet-500" />
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="block w-full pl-11 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 text-sm font-semibold transition"
            />
          </div>
        </div>

        {/* Duration (Days) */}
        <div>
          <label className="block text-xs font-bold text-slate-705 dark:text-slate-300 mb-1.5">Duration (Days)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-indigo-500 dark:text-violet-500" />
            </div>
            <input
              type="number"
              min="1"
              max="30"
              value={days}
              onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
              className="block w-full pl-11 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 text-sm font-semibold transition"
              placeholder="Enter number of days"
            />
          </div>
          <span className="text-[10px] text-slate-400 font-semibold block mt-1">
            Specify the number of days you plan to travel.
          </span>
        </div>

        {/* Budget in Rupees */}
        <div>
          <label className="block text-xs font-bold text-slate-705 dark:text-slate-300 mb-1.5">Trip Budget (INR)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-indigo-600 dark:text-violet-405 font-black text-sm">₹</span>
            </div>
            <input
              type="number"
              min="4000"
              max="1500000"
              value={budget}
              onChange={(e) => setBudget(Math.max(1, parseFloat(e.target.value) || 0))}
              className="block w-full pl-11 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 text-sm font-semibold transition"
              placeholder="Enter budget in Rupees"
            />
          </div>
          <span className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold block mt-1">
            Min ₹4,000. Recommended: ₹{(days * 6000).toLocaleString()} (Budget), ₹{(days * 14000).toLocaleString()} (Standard), ₹{(days * 35000).toLocaleString()} (Luxury).
          </span>
        </div>
      </div>

      <div className="pt-6 border-t flex justify-between">
        <button
          type="button"
          onClick={handlePrevStep}
          className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-55 text-slate-600 dark:text-slate-300 font-extrabold text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          onClick={handleNextStep}
          className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-sm transition cursor-pointer"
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
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Travel Preferences</h2>
        <p className="text-xs text-slate-500">Pick your travel style and companions to map prices and pacing</p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2">Travel Style</label>
          <div className="grid grid-cols-3 gap-3">
            {['Budget', 'Standard', 'Luxury'].map((styleOpt) => (
              <button
                key={styleOpt}
                type="button"
                onClick={() => setTravelStyle(styleOpt)}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1.5 ${
                  travelStyle === styleOpt
                    ? 'border-indigo-600 bg-indigo-50/50 dark:border-violet-650 dark:bg-violet-950/20 text-indigo-750 dark:text-violet-300 font-bold'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-semibold'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span className="text-xs">{styleOpt}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2">Companions</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Solo', 'Couple', 'Friends', 'Family'].map((compOpt) => (
              <button
                key={compOpt}
                type="button"
                onClick={() => setCompanionType(compOpt)}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1.5 ${
                  companionType === compOpt
                    ? 'border-indigo-600 bg-indigo-50/50 dark:border-violet-650 dark:bg-violet-950/20 text-indigo-750 dark:text-violet-300 font-bold'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-semibold'
                }`}
              >
                <Users className="w-4 h-4" />
                <span className="text-xs">{compOpt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-6 border-t flex justify-between">
        <button
          type="button"
          onClick={handlePrevStep}
          className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-55 text-slate-600 dark:text-slate-300 font-extrabold text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          onClick={handleGenerateTrip}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition cursor-pointer"
        >
          <Compass className="w-4.5 h-4.5" />
          Generate Itinerary
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-xl mx-auto px-4 py-12 bg-transparent dark:bg-slate-950 min-h-[75vh] flex flex-col justify-center transition-colors duration-300">
      
      {/* Step Indicator */}
      <div className="flex justify-between items-center mb-8 max-w-xs mx-auto w-full text-xs font-extrabold text-slate-400 dark:text-slate-500">
        <span className={step >= 1 ? 'text-indigo-600 dark:text-violet-400' : ''}>1. Destination</span>
        <span className="h-px bg-slate-200 dark:bg-slate-800 flex-grow mx-2"></span>
        <span className={step >= 2 ? 'text-indigo-600 dark:text-violet-400' : ''}>2. Logistics</span>
        <span className="h-px bg-slate-200 dark:bg-slate-800 flex-grow mx-2"></span>
        <span className={step >= 3 ? 'text-indigo-600 dark:text-violet-400' : ''}>3. Style</span>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/60 dark:border-slate-800/60 glass-card relative min-h-[400px]">
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 text-xs font-semibold flex items-center gap-2 border border-rose-200 dark:border-rose-900/35">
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
              className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 dark:bg-slate-900/90 rounded-3xl z-40 p-8 text-center"
            >
              <Loader className="w-10 h-10 text-indigo-650 animate-spin mb-4" />
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-2">Calculating Optimal Route Lines...</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
                We are sequencing attractions based on proximity, checking entry ticket prices against your budget limit, and planning accommodation.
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
