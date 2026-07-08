import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Compass, Calendar, IndianRupee, Eye, Trash2, Copy, Search, Filter, RefreshCw, AlertCircle, Plus, LayoutDashboard, Sliders, Star, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState('');


  
  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    setLoading(true);
    setError('');
    try {
      let url = '/trips';
      const params = [];
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      if (styleFilter) params.push(`style=${encodeURIComponent(styleFilter)}`);
      
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }

      const res = await api.get(url);
      setTrips(res.data);
    } catch (err) {
      console.error('Failed to load trips:', err);
      setError('Could not load your saved trips. Please try again.');
    } finally {
      setLoading(false);
    }
  };




  const handleDeleteTrip = async (id, e) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this trip itinerary?')) return;

    try {
      await api.delete(`/trips/${id}`);
      setTrips(trips.filter(trip => trip.id !== id));
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete the trip. Please try again.');
    }
  };

  const handleDuplicateTrip = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/trips/${id}/duplicate`);
      setTrips([res.data.trip, ...trips]);
      alert('Trip itinerary duplicated successfully!');
    } catch (err) {
      console.error('Duplicate error:', err);
      alert('Failed to duplicate trip.');
    }
  };

  // Calculate Statistics
  const totalTrips = trips.length;
  const totalBudgetSpent = trips.reduce((acc, curr) => acc + parseFloat(curr.budget), 0);
  const totalCostSpent = trips.reduce((acc, curr) => acc + parseFloat(curr.total_cost), 0);
  const avgDuration = totalTrips > 0 ? (trips.reduce((acc, curr) => acc + curr.duration, 0) / totalTrips).toFixed(1) : 0;

  // Chart data preparing
  const chartData = trips.slice(0, 6).reverse().map(trip => ({
    name: trip.destination.split(',')[0],
    'Budget': parseFloat(trip.budget),
    'Actual Cost': parseFloat(trip.total_cost),
  }));

  const triggerSearch = (e) => {
    e.preventDefault();
    fetchTrips();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-transparent dark:bg-slate-950 min-h-[85vh] transition-colors duration-300">
      
      {/* Welcome banner */}
      <div className="md:flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mb-1">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs text-slate-550 dark:text-slate-400">
            Explore your planned travels, budget trackers, and statistics.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          <Link
            to="/profile"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs shadow-sm transition whitespace-nowrap"
          >
            <Sliders className="w-4 h-4 text-slate-500" />
            Customize Profile
          </Link>
          <Link
            to="/planner"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-sm transition whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Plan A New Trip
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/45 rounded-xl text-indigo-650 dark:text-indigo-455">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Trips</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white leading-tight">{totalTrips}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/45 rounded-xl text-emerald-600 dark:text-emerald-450">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Budget Allocated</span>
            <span className="text-2xl font-black text-slate-850 dark:text-white leading-tight">₹{totalBudgetSpent.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/45 rounded-xl text-amber-600 dark:text-amber-400">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Actual Spent Cost</span>
            <span className="text-2xl font-black text-slate-850 dark:text-white leading-tight">₹{totalCostSpent.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-violet-50 dark:bg-violet-950/45 rounded-xl text-violet-600 dark:text-violet-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Avg Duration (Days)</span>
            <span className="text-2xl font-black text-slate-850 dark:text-white leading-tight">{avgDuration} days</span>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      {totalTrips > 0 && (
        <div className="bg-white dark:bg-slate-900/60 p-5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm mb-8">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-4">Expenditure Breakdown vs Allocation</h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" h="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" className="hidden dark:block" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 11, fontWeight: 600 }} stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="Budget" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Actual Cost" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Search & Filter bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={triggerSearch} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-full md:max-w-md">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0 ml-1.5" />
          <input
            type="text"
            placeholder="Search by destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-800 dark:text-slate-200"
          />
          <button type="submit" className="hidden">Search</button>
        </form>

        <div className="flex gap-3 items-center w-full md:w-auto">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-full md:w-44">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <select
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-805 dark:text-slate-250 cursor-pointer"
            >
              <option value="">All Styles</option>
              <option value="Budget">Budget</option>
              <option value="Standard">Standard</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>

          <button
            onClick={fetchTrips}
            className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition flex items-center justify-center cursor-pointer"
            title="Refresh Trips"
          >
            <RefreshCw className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Trips list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400 font-semibold">Loading itineraries...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-center text-xs font-semibold">
          <AlertCircle className="w-6 h-6 mx-auto mb-2" />
          {error}
        </div>
      ) : trips.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-850 p-12 text-center">
          <Compass className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4 animate-bounce" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base mb-1">No Saved Trips Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
            You haven't generated any trips matching the filters yet. Let's build your first optimized itinerary.
          </p>
          <Link
            to="/planner"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Plan a Trip
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <motion.div
              key={trip.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition"
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-white leading-tight">{trip.destination}</h3>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                      Created {new Date(trip.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    trip.travel_style === 'Budget' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                    trip.travel_style === 'Standard' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400' :
                    'bg-pink-50 text-pink-700 dark:bg-pink-955/20 dark:text-pink-400'
                  }`}>
                    {trip.travel_style}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 my-5 bg-slate-50/50 dark:bg-slate-950/30 p-3 rounded-xl border border-slate-100 dark:border-slate-850/40 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <div>
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">Duration</span>
                    <span className="text-slate-800 dark:text-slate-200">{trip.duration} Days</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">Companions</span>
                    <span className="text-slate-800 dark:text-slate-200">{trip.companion_type}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">Total Budget</span>
                    <span className="text-slate-800 dark:text-slate-200">₹{parseFloat(trip.budget).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">Actual Cost</span>
                    <span className="text-indigo-650 dark:text-violet-400 font-extrabold">₹{parseFloat(trip.total_cost).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-slate-200/50 dark:border-slate-800/50 bg-slate-50/20 dark:bg-slate-900/40 flex items-center justify-between gap-2">
                <button
                  onClick={() => navigate(`/trips/${trip.id}`)}
                  className="flex-grow flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/25 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-bold text-xs transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Details
                </button>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => handleDuplicateTrip(trip.id, e)}
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition cursor-pointer"
                    title="Duplicate Trip"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteTrip(trip.id, e)}
                    className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-550 dark:text-rose-400 transition cursor-pointer"
                    title="Delete Trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
