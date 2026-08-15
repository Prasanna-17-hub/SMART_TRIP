import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getLocalTrips, duplicateLocalTrip, deleteLocalTrip } from '../utils/localTripsEngine';
import { Compass, Calendar, IndianRupee, Eye, Trash2, Copy, Search, Filter, RefreshCw, AlertCircle, Plus, Sliders, Sparkles } from 'lucide-react';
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
  }, [search, styleFilter]);

  const fetchTrips = async () => {
    setLoading(true);
    setError('');
    try {
      let url = '/trips';
      const params = [];
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      if (styleFilter) params.push(`style=${encodeURIComponent(styleFilter)}`);
      if (params.length > 0) url += `?${params.join('&')}`;

      const res = await api.get(url);
      setTrips(res.data);
    } catch (err) {
      console.warn('Backend server unreachable, loading trips from local storage:', err);
      const localData = getLocalTrips(search, styleFilter);
      setTrips(localData);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this trip itinerary?')) return;

    try {
      try {
        await api.delete(`/trips/${id}`);
      } catch (err) {
        deleteLocalTrip(id);
      }
      setTrips(trips.filter(t => t.id !== id));
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete the trip.');
    }
  };

  const handleDuplicateTrip = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      let newTrip;
      try {
        const res = await api.post(`/trips/${id}/duplicate`);
        newTrip = res.data.trip;
      } catch (err) {
        newTrip = duplicateLocalTrip(id);
      }
      setTrips([newTrip, ...trips]);
      alert('Trip itinerary duplicated successfully!');
    } catch (err) {
      console.error('Duplicate error:', err);
      alert('Failed to duplicate trip.');
    }
  };

  // Calculate Statistics
  const totalTrips = trips.length;
  const totalBudgetSpent = trips.reduce((acc, curr) => acc + parseFloat(curr.budget || 0), 0);
  const totalCostSpent = trips.reduce((acc, curr) => acc + parseFloat(curr.total_cost || 0), 0);
  const avgDuration = totalTrips > 0 ? (trips.reduce((acc, curr) => acc + (curr.duration || 0), 0) / totalTrips).toFixed(1) : 0;

  // Chart data preparing
  const chartData = trips.slice(0, 6).reverse().map(trip => ({
    name: trip.destination.split(',')[0],
    'Budget': parseFloat(trip.budget || 0),
    'Actual Cost': parseFloat(trip.total_cost || 0),
  }));

  const triggerSearch = (e) => {
    e.preventDefault();
    fetchTrips();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[85vh] text-left">
      
      {/* Welcome banner */}
      <div className="md:flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white mb-1 tracking-tight">
            Welcome back, {user?.name || 'Explorer'}!
          </h1>
          <p className="text-xs text-slate-400">
            Explore your planned travels, budget trackers, and itinerary analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          <Link
            to="/profile"
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 font-extrabold text-xs transition whitespace-nowrap"
          >
            <Sliders className="w-4 h-4 text-slate-400" />
            Customize Profile
          </Link>
          <Link
            to="/planner"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/20 transition whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Plan A New Trip
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-950 text-indigo-400 rounded-xl border border-indigo-900/40">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Trips</span>
            <span className="text-2xl font-black text-white leading-tight">{totalTrips}</span>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-950 text-emerald-400 rounded-xl border border-emerald-900/40">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Budget Allocated</span>
            <span className="text-2xl font-black text-white leading-tight">₹{totalBudgetSpent.toLocaleString(undefined, {minimumFractionDigits: 0})}</span>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-950 text-amber-400 rounded-xl border border-amber-900/40">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actual Spent Cost</span>
            <span className="text-2xl font-black text-white leading-tight">₹{totalCostSpent.toLocaleString(undefined, {minimumFractionDigits: 0})}</span>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-violet-950 text-violet-400 rounded-xl border border-violet-900/40">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Avg Duration (Days)</span>
            <span className="text-2xl font-black text-white leading-tight">{avgDuration} days</span>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      {totalTrips > 0 && (
        <div className="bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-slate-800/80 shadow-sm mb-8">
          <h3 className="font-bold text-slate-200 text-sm mb-4">Expenditure Breakdown vs Allocation</h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }} stroke="#334155" />
                <YAxis tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }} stroke="#334155" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }} 
                />
                <Bar dataKey="Budget" fill="#334155" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Actual Cost" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Search & Filter bar */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={triggerSearch} className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 w-full md:max-w-md">
          <Search className="w-4 h-4 text-slate-500 flex-shrink-0 ml-1.5" />
          <input
            type="text"
            placeholder="Search by destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-xs font-semibold text-white placeholder-slate-500"
          />
        </form>

        <div className="flex gap-3 items-center w-full md:w-auto">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 w-full md:w-44">
            <Filter className="w-4 h-4 text-slate-500 flex-shrink-0" />
            <select
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-300 cursor-pointer"
            >
              <option value="" className="bg-slate-900">All Styles</option>
              <option value="Budget" className="bg-slate-900">Budget</option>
              <option value="Standard" className="bg-slate-900">Standard</option>
              <option value="Luxury" className="bg-slate-900">Luxury</option>
            </select>
          </div>

          <button
            onClick={fetchTrips}
            className="p-2.5 rounded-xl bg-indigo-950/60 text-indigo-400 border border-indigo-900/40 hover:bg-indigo-900/40 transition flex items-center justify-center cursor-pointer"
            title="Refresh Trips"
          >
            <RefreshCw className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Trips list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400 font-semibold">Loading itineraries...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-900/40 text-rose-400 text-center text-xs font-semibold">
          <AlertCircle className="w-6 h-6 mx-auto mb-2" />
          {error}
        </div>
      ) : trips.length === 0 ? (
        <div className="bg-slate-900/60 rounded-2xl border border-dashed border-slate-800 p-12 text-center">
          <Compass className="w-12 h-12 text-slate-600 mx-auto mb-4 animate-bounce" />
          <h3 className="font-bold text-slate-200 text-base mb-1">No Saved Trips Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
            You haven't created any trip itineraries matching this criteria yet. Let's design your next trip.
          </p>
          <Link
            to="/planner"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg transition"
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
              className="bg-slate-900/80 rounded-2xl border border-slate-800/80 overflow-hidden shadow-sm flex flex-col justify-between hover:border-indigo-500/40 transition group"
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-extrabold text-lg text-white leading-tight group-hover:text-indigo-300 transition">{trip.destination}</h3>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                      Created {trip.created_at ? new Date(trip.created_at).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                    trip.travel_style === 'Budget' ? 'bg-emerald-950/60 text-emerald-400 border-emerald-900/40' :
                    trip.travel_style === 'Standard' ? 'bg-indigo-950/60 text-indigo-400 border-indigo-900/40' :
                    'bg-pink-950/60 text-pink-400 border-pink-900/40'
                  }`}>
                    {trip.travel_style}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 my-5 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/60 text-xs font-semibold">
                  <div>
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Duration</span>
                    <span className="text-slate-200">{trip.duration} Days</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Companions</span>
                    <span className="text-slate-200">{trip.companion_type}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Budget</span>
                    <span className="text-slate-200">₹{parseFloat(trip.budget || 0).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Actual Cost</span>
                    <span className="text-indigo-400 font-extrabold">₹{parseFloat(trip.total_cost || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-slate-800/80 bg-slate-950/40 flex items-center justify-between gap-2">
                <button
                  onClick={() => navigate(`/trips/${trip.id}`)}
                  className="flex-grow flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 font-bold text-xs border border-indigo-900/40 transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Itinerary
                </button>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => handleDuplicateTrip(trip.id, e)}
                    className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                    title="Duplicate Trip"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteTrip(trip.id, e)}
                    className="p-2 rounded-xl hover:bg-rose-950/30 text-rose-400 transition cursor-pointer"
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
