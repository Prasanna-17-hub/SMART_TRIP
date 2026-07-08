import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { exportItineraryToPDF } from '../utils/pdfExport';
import MapContainer from '../components/MapContainer';
import CostChart from '../components/CostChart';
import WeatherForecast from '../components/WeatherForecast';
import { Compass, Calendar, DollarSign, Download, Copy, Trash2, ArrowLeft, Loader, AlertCircle, MapPin, Sparkles, CheckCircle, ChevronDown, ChevronUp, Star, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [trip, setTrip] = useState(null);
  const [weather, setWeather] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Interactive UI state
  const [activeDay, setActiveDay] = useState(1);
  const [expandedDays, setExpandedDays] = useState({ 1: true });

  // Feedback prompt states
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackHover, setFeedbackHover] = useState(null);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');


  useEffect(() => {
    fetchTripDetails();
  }, [id]);

  // Scroll detector for triggering feedback modal on saved trips
  useEffect(() => {
    if (id === 'preview' || loading || !trip) return;

    const handleScroll = () => {
      const hasFeedbackSubmit = localStorage.getItem('has_submitted_feedback') === 'true';
      if (hasFeedbackSubmit) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;

      // When the user scrolls near the bottom (e.g. >80%)
      if (scrollTop + clientHeight >= scrollHeight * 0.8) {
        setShowFeedbackModal(true);
        window.removeEventListener('scroll', handleScroll);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [id, loading, trip]);




  const fetchTripDetails = async () => {
    setLoading(true);
    setError('');
    try {
      let tripData;
      if (id === 'preview') {
        if (!location.state?.unsavedTrip) {
          throw new Error('No draft itinerary data found. Please plan a trip first.');
        }
        tripData = location.state.unsavedTrip;
      } else {
        // 1. Fetch trip from DB
        const res = await api.get(`/trips/${id}`);
        tripData = res.data;
      }
      setTrip(tripData);

      // Initialize all days as expanded
      const expandState = {};
      tripData.itinerary.forEach(day => {
        expandState[day.day] = true;
      });
      setExpandedDays(expandState);

      // 2. Resolve coordinates from itinerary and fetch weather
      let firstCoord = null;
      for (const day of tripData.itinerary) {
        const firstAttr = day.schedule.find(a => a.latitude && a.longitude);
        if (firstAttr) {
          firstCoord = { lat: firstAttr.latitude, lon: firstAttr.longitude };
          break;
        }
      }

      if (firstCoord) {
        try {
          const weatherUrl = `/destinations/weather?lat=${firstCoord.lat}&lon=${firstCoord.lon}` + (tripData.start_date ? `&date=${tripData.start_date.split('T')[0]}` : '');
          const weatherRes = await api.get(weatherUrl);
          setWeather(weatherRes.data);
        } catch (wErr) {
          console.error('Weather error:', wErr);
        }
      }
    } catch (err) {
      console.error('Fetch trip error:', err);
      setError(err.message || 'Could not retrieve trip details. Check that you own this trip.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTripToDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.post('/trips', {
        destination: trip.destination,
        budget: trip.budget,
        duration: trip.duration,
        travel_style: trip.travel_style,
        companion_type: trip.companion_type,
        itinerary: trip.itinerary,
        total_cost: trip.total_cost,
        start_date: trip.start_date
      });

      alert('Trip saved to dashboard successfully!');
      navigate('/dashboard');
    } catch (err) {
      console.error('Save trip failed:', err);
      alert('Failed to save trip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    const filename = `Itinerary-${trip.destination.replace(/[^a-z0-9]/gi, '_')}.pdf`;
    exportItineraryToPDF('itinerary-print-area', filename, setPdfLoading);
  };

  const handleDuplicate = async () => {
    try {
      const res = await api.post(`/trips/${trip.id}/duplicate`);
      alert('Trip duplicated successfully!');
      navigate(`/trips/${res.data.trip.id}`);
    } catch (err) {
      console.error(err);
      alert('Failed to duplicate trip.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this trip itinerary?')) return;
    try {
      await api.delete(`/trips/${trip.id}`);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to delete trip.');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFeedbackSubmitting(true);
    setFeedbackError('');
    try {
      await api.post('/feedbacks', {
        rating: feedbackRating,
        comment: feedbackComment
      });
      setFeedbackSuccess(true);
      localStorage.setItem('has_submitted_feedback', 'true');
      setTimeout(() => {
        setShowFeedbackModal(false);
        setFeedbackSuccess(false);
      }, 2500);
    } catch (err) {
      console.error('Failed to submit feedback:', err);
      setFeedbackError(err.response?.data?.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setFeedbackSubmitting(false);
    }
  };


  const toggleDayExpanded = (dayNum) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayNum]: !prev[dayNum]
    }));
  };

  // Compile all markers and determine current map view markers
  const getAllAttractions = () => {
    if (!trip) return [];
    return trip.itinerary.flatMap(d => d.schedule);
  };

  const getActiveDayAttractions = () => {
    if (!trip) return [];
    const dayData = trip.itinerary.find(d => d.day === activeDay);
    return dayData ? dayData.schedule : [];
  };

  const getMapCenter = () => {
    const activeAttractions = getActiveDayAttractions().filter(a => a.latitude && a.longitude);
    if (activeAttractions.length > 0) {
      return [parseFloat(activeAttractions[0].latitude), parseFloat(activeAttractions[0].longitude)];
    }
    const all = getAllAttractions().filter(a => a.latitude && a.longitude);
    if (all.length > 0) {
      return [parseFloat(all[0].latitude), parseFloat(all[0].longitude)];
    }
    return [48.8566, 2.3522]; // Paris fallback
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 dark:bg-slate-950 min-h-screen">
        <Loader className="w-10 h-10 text-indigo-650 animate-spin" />
        <span className="text-xs text-slate-400 font-semibold">Retrieving your travel plans...</span>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 dark:bg-slate-950 min-h-[80vh]">
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-955/20 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-center text-xs font-semibold">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          {error || 'Trip details not found.'}
          <div className="mt-4">
            <Link to="/dashboard" className="text-indigo-600 dark:text-violet-400 hover:underline flex items-center justify-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculate costs breakdown summary
  const totalCost = parseFloat(trip.total_cost);
  const remainingBudget = parseFloat(trip.budget) - totalCost;
  
  // Reconstruct cost breakdown (mocked based on travel style since it is calculated in controllers)
  const companionMultipliers = { 'Solo': 1.0, 'Couple': 2.0, 'Friends': 3.0, 'Family': 3.5 };
  const multiplier = companionMultipliers[trip.companion_type] || 1.0;
  const hotelRates = { 'Budget': 3000.00, 'Standard': 8000.00, 'Luxury': 20000.00 };
  const foodRates = { 'Budget': 1000.00, 'Standard': 3000.00, 'Luxury': 8000.00 };
  const transportRates = { 'Budget': 500.00, 'Standard': 1500.00, 'Luxury': 5000.00 };

  const accommodationCost = hotelRates[trip.travel_style] * (multiplier > 2 ? multiplier * 0.75 : multiplier) * Math.max(1, trip.duration - 1);
  const foodCost = foodRates[trip.travel_style] * multiplier * trip.duration;
  const transportCost = transportRates[trip.travel_style] * (multiplier > 2 ? 1.5 : multiplier) * trip.duration;
  const attractionsCost = Math.max(0, totalCost - (accommodationCost + foodCost + transportCost));

  const costBreakdownObj = {
    accommodation: accommodationCost,
    food: foodCost,
    transportation: transportCost,
    attractions: attractionsCost,
    total: totalCost,
    remaining: remainingBudget
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-transparent dark:bg-slate-950 min-h-screen transition-colors duration-300">
      
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {trip.isUnsaved ? (
            <button
              onClick={handleSaveTripToDashboard}
              className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-xl bg-emerald-650 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              Save to Dashboard
            </button>
          ) : (
            <>
              <button
                onClick={handleExportPDF}
                disabled={pdfLoading}
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                {pdfLoading ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {pdfLoading ? 'Printing PDF...' : 'Download PDF'}
              </button>
              
              <button
                onClick={handleDuplicate}
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-extrabold text-xs transition cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                Clone Trip
              </button>

              <button
                onClick={handleDelete}
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-955/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40 font-extrabold text-xs transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {trip.isUnsaved && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50/75 dark:bg-amber-955/20 border border-amber-250 dark:border-amber-900/40 text-amber-800 dark:text-amber-400 text-xs font-bold text-left flex items-center gap-2.5 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <span>Preview Mode: This itinerary has not been saved yet. Click </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">Save to Dashboard</span>
            <span> at the top-right to save it.</span>
          </div>
        </div>
      )}

      {/* Main Print Container Wrapper */}
      <div id="itinerary-print-area" className="space-y-8 p-0 sm:p-2">
        
        {/* Title Details Card */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent"></div>
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/35 text-[10px] font-black tracking-wide uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              SmartTrip Route Active
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-3 text-white leading-tight">
              Trip to {trip.destination}
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl font-semibold leading-relaxed mb-6">
              A custom-tailored {trip.duration}-day {trip.travel_style.toLowerCase()} itinerary built for {trip.companion_type.toLowerCase()} traveling{trip.start_date ? ` starting on ${new Date(trip.start_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}` : ''}.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-slate-800 text-xs">
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Start Date</span>
                <span className="text-lg font-black text-white">
                  {trip.start_date ? new Date(trip.start_date).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Budget Limit</span>
                <span className="text-lg font-black text-white">₹{parseFloat(trip.budget).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Estimated Total Cost</span>
                <span className="text-lg font-black text-indigo-400">₹{parseFloat(trip.total_cost).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Remaining Balance</span>
                <span className={`text-lg font-black ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-455'}`}>
                  ₹{remainingBudget.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Companion Style</span>
                <span className="text-lg font-black text-white">{trip.companion_type}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Weather Forecast */}
        {weather.length > 0 && (
          <WeatherForecast forecast={weather} />
        )}

        {/* Interactive Map and Day Timeline Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Side: Daily Timeline */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Day-by-Day Itinerary</h3>
              <span className="text-xs font-bold text-slate-500">
                Click headers to expand/collapse details
              </span>
            </div>

            <div className="space-y-4">
              {trip.itinerary.map((day) => (
                <div 
                  key={day.day} 
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden"
                >
                  {/* Accordion header */}
                  <div 
                    onClick={() => toggleDayExpanded(day.day)}
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/60 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-sm">
                        D{day.day}
                      </div>
                      <div className="text-left">
                        <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Day {day.day} Schedule</h4>
                        <span className="text-[10px] font-bold text-slate-450">
                          {day.schedule.filter(s => !s.is_break).length} Attractions scheduled
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent accordion toggle
                          setActiveDay(day.day);
                        }}
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border transition ${
                          activeDay === day.day 
                            ? 'bg-indigo-600 border-indigo-650 text-white shadow-sm' 
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Show On Map
                      </button>
                      {expandedDays[day.day] ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                    </div>
                  </div>

                  {/* Accordion content */}
                  {expandedDays[day.day] && (
                    <div className="p-5 pt-4 border-t border-slate-100 dark:border-slate-800/40 relative">
                      {/* Vertical timeline connector line */}
                      <div className="absolute left-[20px] sm:left-[36px] top-6 bottom-6 w-0.5 border-l-2 border-dashed border-slate-200 dark:border-slate-800 hidden xs:block"></div>

                      <div className="space-y-6">
                        {day.schedule.map((slot, sIdx) => {
                          const isBreak = slot.is_break;
                          return (
                            <div 
                              key={slot.id || sIdx} 
                              className="relative flex flex-col xs:flex-row gap-3 xs:gap-6 pl-0 xs:pl-12 group"
                            >
                              {/* Timeline indicator bullet */}
                              <div className="absolute left-[11px] sm:left-[27px] top-2 hidden xs:flex items-center justify-center">
                                {isBreak ? (
                                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900 shadow-sm" />
                                ) : (
                                  <div className="w-4 h-4 rounded-full bg-indigo-600 dark:bg-violet-650 border-2 border-white dark:border-slate-900 shadow-md group-hover:scale-115 transition flex items-center justify-center text-[7px] font-black text-white">
                                    {sIdx + 1}
                                  </div>
                                )}
                              </div>

                              {/* Time capsules */}
                              <div className="w-full xs:w-28 flex-shrink-0 text-left">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 text-slate-650 dark:text-slate-400 text-[10px] font-bold tracking-wide">
                                  ⏱ {slot.time_slot}
                                </span>
                              </div>

                              {/* Attraction info card */}
                              <div className="flex-grow p-4 rounded-2xl border bg-white/80 dark:bg-slate-950/40 border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-200 dark:hover:border-violet-900/60 shadow-xs hover:shadow-sm transition text-left">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h5 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                                      {slot.name}
                                    </h5>
                                    {!isBreak && (
                                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-50/60 text-indigo-750 dark:bg-violet-950/20 dark:text-violet-405 border border-indigo-100/30 dark:border-violet-900/20">
                                        {slot.category}
                                      </span>
                                    )}
                                  </div>
                                  
                                  {/* Distance pill */}
                                  {slot.distance_from_prev_km > 0 ? (
                                    <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-450 bg-emerald-50/45 dark:bg-emerald-950/10 px-2 py-0.5 rounded-full border border-emerald-100/20">
                                      🚗 {slot.distance_from_prev_km} km from last
                                    </span>
                                  ) : null}
                                </div>

                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                                  {slot.description}
                                </p>

                                {!isBreak && (
                                  <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-slate-105/50 dark:border-slate-900/40 text-[10px] font-bold text-slate-450 dark:text-slate-500">
                                    {slot.rating && (
                                      <span className="text-amber-500 flex items-center gap-0.5">
                                        ★ {slot.rating} Rating
                                      </span>
                                    )}
                                    {slot.duration && (
                                      <span className="flex items-center gap-0.5">
                                        ⏱ {slot.duration} Hrs
                                      </span>
                                    )}
                                    {slot.cost !== undefined && (
                                      <span className="text-indigo-650 dark:text-violet-405">
                                        💰 {slot.cost > 0 ? `Cost: ₹${parseFloat(slot.cost).toLocaleString(undefined, {maximumFractionDigits: 0})}` : 'Entry: Free'}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              ))}
            </div>
          </div>

          {/* Right Side: Map & Route View */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Route Mapping</h3>
              <div className="flex gap-1">
                <button
                  onClick={() => setActiveDay('all')}
                  className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border transition ${
                    activeDay === 'all'
                      ? 'bg-indigo-600 border-indigo-650 text-white shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-105 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-350'
                  }`}
                >
                  Show All Days
                </button>
              </div>
            </div>

            <div className="h-[400px] sm:h-[480px] w-full rounded-2xl overflow-hidden shadow-md border border-slate-200 dark:border-slate-800">
              <MapContainer 
                center={getMapCenter()} 
                attractions={activeDay === 'all' ? getAllAttractions() : getActiveDayAttractions()} 
              />
            </div>
            
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
              <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 mb-2 uppercase tracking-wide">Route Insights</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                The markers map the sequence of visits. The dashed line connects the coordinate pins in order, reducing geographical backtracking. Click on a marker to inspect details, timings, and coordinates.
              </p>
            </div>
          </div>

        </div>

        {/* Cost Breakdown Charts section */}
        <div className="mt-8 border-t pt-8 border-slate-200 dark:border-slate-900 text-left">
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-6">Financial Analytics</h3>
          <CostChart costBreakdown={costBreakdownObj} totalBudget={trip.budget} />
        </div>

        {/* Beautiful Bottom Feedback Section for Saved Trips */}
        {!trip.isUnsaved && localStorage.getItem('has_submitted_feedback') !== 'true' && (
          <div className="mt-8 border-t pt-8 border-slate-200 dark:border-slate-900 text-left">
            <div className="bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-slate-900 dark:to-indigo-950/40 p-6 sm:p-8 rounded-3xl border border-indigo-100/50 dark:border-indigo-900/30 shadow-sm relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-xl">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">
                    Enjoying your custom itinerary?
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed">
                    Your feedback helps us refine the SmartTrip algorithm. Tell us what you think of the attractions and budget estimations.
                  </p>
                </div>
                <button
                  onClick={() => setShowFeedbackModal(true)}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition self-start md:self-auto cursor-pointer"
                >
                  Share Your Feedback
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Feedback Prompt Modal */}
        {showFeedbackModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200/80 dark:border-slate-800/80 relative text-left"
            >
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {feedbackSuccess ? (
                <div className="flex flex-col items-center justify-center py-6 text-center text-emerald-600 dark:text-emerald-450">
                  <CheckCircle className="w-12 h-12 mb-3 stroke-[2] animate-bounce" />
                  <h4 className="font-extrabold text-sm mb-1">Feedback Submitted!</h4>
                  <p className="text-xs text-slate-500">Thank you for helping us improve SmartTrip Planner.</p>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-5">
                  <div className="text-center sm:text-left pr-6">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-1">
                      How was your experience?
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Now that your custom itinerary map is prepared, we'd love to know what you think of our tool!
                    </p>
                  </div>

                  {feedbackError && (
                    <div className="p-3 text-xs font-semibold rounded-xl bg-rose-50 dark:bg-rose-955/20 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40">
                      {feedbackError}
                    </div>
                  )}

                  {/* Rating selection stars */}
                  <div className="flex flex-col items-center gap-1.5 py-1">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Select Stars</span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setFeedbackRating(star)}
                          onMouseEnter={() => setFeedbackHover(star)}
                          onMouseLeave={() => setFeedbackHover(null)}
                          className="transition transform hover:scale-115 focus:outline-none cursor-pointer"
                        >
                          <Star
                            className={`w-7 h-7 ${
                              star <= (feedbackHover || feedbackRating)
                                ? 'fill-amber-500 text-amber-500'
                                : 'text-slate-200 dark:text-slate-800'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment area */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Comments (Optional)
                    </label>
                    <textarea
                      rows="3"
                      placeholder="E.g., Easy map navigation, accurate pricing..."
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 outline-none text-xs font-semibold text-slate-805 dark:text-slate-200 placeholder-slate-400 transition"
                    ></textarea>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowFeedbackModal(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-400 font-extrabold text-xs transition cursor-pointer"
                    >
                      Maybe Later
                    </button>
                    <button
                      type="submit"
                      disabled={feedbackSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold text-xs shadow-md transition cursor-pointer"
                    >
                      {feedbackSubmitting ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}

      </div>
    </div>
  );
}
