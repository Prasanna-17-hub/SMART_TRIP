import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { getLocalTripById, saveLocalTrip, duplicateLocalTrip, deleteLocalTrip, generateLocalWeatherForecast } from '../utils/localTripsEngine';
import { exportItineraryToPDF } from '../utils/pdfExport';
import MapContainer from '../components/MapContainer';
import CostChart from '../components/CostChart';
import WeatherForecast from '../components/WeatherForecast';
import TripFeedbackSection from '../components/TripFeedbackSection';
import { Compass, Calendar, Download, Copy, Trash2, ArrowLeft, Loader, AlertCircle, MapPin, Sparkles, CheckCircle, ChevronDown, ChevronUp, Star, X } from 'lucide-react';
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
        // 1. Try to fetch trip from API, or fallback to Local Storage
        try {
          const res = await api.get(`/trips/${id}`);
          tripData = res.data;
        } catch (apiErr) {
          console.warn('Backend endpoint unreachable, fetching trip from local storage:', apiErr);
          tripData = getLocalTripById(id);
          if (!tripData) throw new Error('Trip details not found in local storage.');
        }
      }
      
      setTrip(tripData);

      // Expand day 1 by default
      const expandState = {};
      tripData.itinerary.forEach(day => {
        expandState[day.day] = true;
      });
      setExpandedDays(expandState);

      // Generate 7-day weather forecast
      let firstCoord = null;
      for (const day of tripData.itinerary) {
        const firstAttr = day.schedule.find(a => a.latitude && a.longitude);
        if (firstAttr) {
          firstCoord = { lat: firstAttr.latitude, lon: firstAttr.longitude };
          break;
        }
      }

      if (firstCoord) {
        setWeather(generateLocalWeatherForecast(firstCoord.lat, firstCoord.lon, tripData.start_date));
      } else {
        setWeather(generateLocalWeatherForecast(35.0, 135.0, tripData.start_date));
      }
    } catch (err) {
      console.error('Fetch trip error:', err);
      setError(err.message || 'Could not retrieve trip details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTripToDashboard = async () => {
    try {
      setLoading(true);
      try {
        await api.post('/trips', {
          destination: trip.destination,
          budget: trip.budget,
          duration: trip.duration,
          travel_style: trip.travel_style,
          companion_type: trip.companion_type,
          itinerary: trip.itinerary,
          total_cost: trip.total_cost,
          start_date: trip.start_date
        });
      } catch (err) {
        console.warn('Backend save failed, persisting trip in local storage:', err);
        saveLocalTrip(trip);
      }

      alert('Trip saved to your dashboard successfully!');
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
      let duplicatedId;
      try {
        const res = await api.post(`/trips/${trip.id}/duplicate`);
        duplicatedId = res.data.trip.id;
      } catch (err) {
        const dup = duplicateLocalTrip(trip.id);
        duplicatedId = dup.id;
      }
      alert('Trip duplicated successfully!');
      navigate(`/trips/${duplicatedId}`);
    } catch (err) {
      console.error(err);
      alert('Failed to duplicate trip.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this trip itinerary?')) return;
    try {
      try {
        await api.delete(`/trips/${trip.id}`);
      } catch (err) {
        deleteLocalTrip(trip.id);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to delete trip.');
    }
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    setFeedbackSubmitting(true);
    setTimeout(() => {
      setFeedbackSuccess(true);
      setFeedbackSubmitting(false);
      localStorage.setItem('has_submitted_feedback', 'true');
      setTimeout(() => {
        setShowFeedbackModal(false);
        setFeedbackSuccess(false);
      }, 2000);
    }, 600);
  };

  const toggleDayExpanded = (dayNum) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayNum]: !prev[dayNum]
    }));
  };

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
    return [35.0116, 135.7681];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 min-h-screen">
        <Loader className="w-10 h-10 text-indigo-400 animate-spin" />
        <span className="text-xs text-slate-400 font-semibold">Retrieving travel itinerary...</span>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 min-h-[80vh]">
        <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-900/40 text-rose-400 text-center text-xs font-semibold">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          {error || 'Trip details not found.'}
          <div className="mt-4">
            <Link to="/dashboard" className="text-indigo-400 hover:underline flex items-center justify-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalCost = parseFloat(trip.total_cost);
  const remainingBudget = parseFloat(trip.budget) - totalCost;

  const costBreakdownObj = {
    accommodation: Math.round(totalCost * 0.45),
    food: Math.round(totalCost * 0.25),
    transportation: Math.round(totalCost * 0.15),
    attractions: Math.round(totalCost * 0.15),
    total: totalCost,
    remaining: remainingBudget
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen text-left">
      
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
          {trip.isUnsaved ? (
            <button
              onClick={handleSaveTripToDashboard}
              className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg transition cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              Save to Dashboard
            </button>
          ) : (
            <>
              <button
                onClick={handleExportPDF}
                disabled={pdfLoading}
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg transition disabled:opacity-50 cursor-pointer"
              >
                {pdfLoading ? <Loader className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {pdfLoading ? 'Exporting PDF...' : 'Download PDF'}
              </button>
              
              <button
                onClick={handleDuplicate}
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-extrabold text-xs transition cursor-pointer"
              >
                <Copy className="w-4 h-4 text-slate-400" />
                Clone Trip
              </button>

              <button
                onClick={handleDelete}
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 border border-rose-900/40 font-extrabold text-xs transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {trip.isUnsaved && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-950/30 border border-amber-800/40 text-amber-300 text-xs font-bold flex items-center gap-2.5 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400" />
          <div>
            <span>Preview Mode: This itinerary draft has not been saved yet. Click </span>
            <span className="text-emerald-400 font-extrabold">Save to Dashboard</span>
            <span> to store it in your collection.</span>
          </div>
        </div>
      )}

      {/* Printable Area Wrapper */}
      <div id="itinerary-print-area" className="space-y-8">
        
        {/* Title Details Banner */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white shadow-2xl border border-slate-800 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent"></div>
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/60 text-indigo-300 border border-indigo-800/40 text-[10px] font-black tracking-wider uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              SmartTrip Route Active
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-3 text-white leading-tight">
              Trip to {trip.destination}
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl font-semibold leading-relaxed mb-6">
              A custom-tailored {trip.duration}-day {trip.travel_style.toLowerCase()} itinerary built for {trip.companion_type.toLowerCase()} traveling{trip.start_date ? ` starting on ${new Date(trip.start_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}` : ''}.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-5 border-t border-slate-800 text-xs">
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Start Date</span>
                <span className="text-base font-black text-white">
                  {trip.start_date ? new Date(trip.start_date).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Budget Limit</span>
                <span className="text-base font-black text-white">₹{parseFloat(trip.budget).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Estimated Total Cost</span>
                <span className="text-base font-black text-indigo-400">₹{parseFloat(trip.total_cost).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Remaining Balance</span>
                <span className={`text-base font-black ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ₹{remainingBudget.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Companion Style</span>
                <span className="text-base font-black text-white">{trip.companion_type}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Weather Forecast */}
        {weather.length > 0 && <WeatherForecast forecast={weather} />}

        {/* Main Grid: Interactive Map & Daily Schedule Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Daily Itinerary */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-white">Day-by-Day Itinerary</h3>
              <span className="text-xs font-bold text-slate-500">
                Click headers to expand day details
              </span>
            </div>

            <div className="space-y-4">
              {trip.itinerary.map((day) => (
                <div 
                  key={day.day} 
                  className="bg-slate-900/80 rounded-2xl border border-slate-800/80 shadow-sm overflow-hidden"
                >
                  <div 
                    onClick={() => toggleDayExpanded(day.day)}
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-800/50 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center font-black text-sm border border-indigo-800/40">
                        D{day.day}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-200">Day {day.day} Schedule</h4>
                        <span className="text-[10px] font-bold text-slate-500">
                          {day.schedule.filter(s => !s.is_break).length} Attractions scheduled
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDay(day.day);
                        }}
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border transition ${
                          activeDay === day.day 
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm' 
                            : 'border-slate-800 hover:bg-slate-800 text-slate-400'
                        }`}
                      >
                        Show On Map
                      </button>
                      {expandedDays[day.day] ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                    </div>
                  </div>

                  {expandedDays[day.day] && (
                    <div className="p-5 pt-4 border-t border-slate-800/60 relative">
                      <div className="space-y-5">
                        {day.schedule.map((slot, sIdx) => {
                          const isBreak = slot.is_break;
                          return (
                            <div 
                              key={slot.id || sIdx} 
                              className="relative flex flex-col xs:flex-row gap-3 xs:gap-6 group"
                            >
                              <div className="w-full xs:w-28 flex-shrink-0 text-left">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 text-[10px] font-bold tracking-wide">
                                  ⏱ {slot.time_slot}
                                </span>
                              </div>

                              <div className="flex-grow p-4 rounded-2xl border bg-slate-950/40 border-slate-800 hover:border-indigo-500/40 transition text-left">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h5 className="font-extrabold text-sm text-white leading-tight">
                                      {slot.name}
                                    </h5>
                                    {!isBreak && (
                                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-950 text-indigo-400 border border-indigo-900/40">
                                        {slot.category}
                                      </span>
                                    )}
                                  </div>
                                  
                                  {slot.distance_from_prev_km > 0 ? (
                                    <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded-full border border-emerald-900/30">
                                      🚗 {slot.distance_from_prev_km} km from prev
                                    </span>
                                  ) : null}
                                </div>

                                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                                  {slot.description}
                                </p>

                                {!isBreak && (
                                  <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-slate-800/60 text-[10px] font-bold text-slate-500">
                                    {slot.rating && (
                                      <span className="text-amber-400 flex items-center gap-0.5">
                                        ★ {slot.rating} Rating
                                      </span>
                                    )}
                                    {slot.duration && (
                                      <span>⏱ {slot.duration} Hrs</span>
                                    )}
                                    {slot.cost !== undefined && (
                                      <span className="text-indigo-400">
                                        💰 {slot.cost > 0 ? `Cost: ₹${parseFloat(slot.cost).toLocaleString()}` : 'Entry: Free'}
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

          {/* Right: Map View */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-white">Route Mapping</h3>
              <button
                onClick={() => setActiveDay('all')}
                className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border transition ${
                  activeDay === 'all'
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                    : 'border-slate-800 hover:bg-slate-800 text-slate-400'
                }`}
              >
                Show All Days
              </button>
            </div>

            <div className="h-[440px] sm:h-[480px] w-full rounded-2xl overflow-hidden shadow-xl border border-slate-800">
              <MapContainer 
                center={getMapCenter()} 
                attractions={activeDay === 'all' ? getAllAttractions() : getActiveDayAttractions()} 
              />
            </div>
          </div>

        </div>

        {/* Expenditure Analytics */}
        <div className="mt-8 border-t pt-8 border-slate-800 text-left">
          <h3 className="text-xl font-black text-white mb-6">Financial Analytics</h3>
          <CostChart costBreakdown={costBreakdownObj} totalBudget={trip.budget} />
        </div>

        {/* Trip Specific Feedback Section */}
        <TripFeedbackSection trip={trip} />

      </div>
    </div>
  );
}
