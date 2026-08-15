import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getLocalTrips, updateLocalTrip, deleteLocalTrip, saveLocalTrip } from '../utils/localTripsEngine';
import DestinationManager from './DestinationManager';
import { Shield, Compass, LayoutDashboard, MapPin, Eye, Trash2, Edit3, Save, X, Plus, Search, Filter, RefreshCw, Star, Users, CheckCircle, AlertCircle, Sparkles, IndianRupee, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('plans'); // 'overview' | 'plans' | 'places' | 'reviews'
  
  // Plans state
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Editing modal state
  const [editingTrip, setEditingTrip] = useState(null);
  const [editDest, setEditDest] = useState('');
  const [editBudget, setEditBudget] = useState(0);
  const [editDuration, setEditDuration] = useState(1);
  const [editStyle, setEditStyle] = useState('Standard');
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    fetchTrips();
  }, [search, styleFilter]);

  const showNotification = (msg, type = 'success') => {
    if (type === 'success') {
      setSuccess(msg);
      setTimeout(() => setSuccess(''), 4000);
    } else {
      setError(msg);
      setTimeout(() => setError(''), 4000);
    }
  };

  const fetchTrips = async () => {
    setLoading(true);
    try {
      let url = '/trips';
      const params = [];
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      if (styleFilter) params.push(`style=${encodeURIComponent(styleFilter)}`);
      if (params.length > 0) url += `?${params.join('&')}`;

      const res = await api.get(url);
      setTrips(res.data);
    } catch (err) {
      console.warn('Backend unavailable, loading admin trips from local storage:', err);
      const localData = getLocalTrips(search, styleFilter);
      setTrips(localData);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (id) => {
    if (!window.confirm('Admin Warning: Are you sure you want to permanently delete this trip plan?')) return;
    try {
      try {
        await api.delete(`/trips/${id}`);
      } catch (err) {
        deleteLocalTrip(id);
      }
      setTrips(trips.filter(t => t.id !== id));
      showNotification('Trip plan deleted successfully.');
    } catch (err) {
      console.error(err);
      showNotification('Failed to delete trip plan.', 'error');
    }
  };

  const openEditModal = (trip) => {
    setEditingTrip(trip);
    setEditDest(trip.destination);
    setEditBudget(trip.budget);
    setEditDuration(trip.duration);
    setEditStyle(trip.travel_style);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTrip) return;
    setSavingEdit(true);

    const updatedFields = {
      destination: editDest,
      budget: parseFloat(editBudget),
      duration: parseInt(editDuration),
      travel_style: editStyle
    };

    try {
      try {
        await api.put(`/trips/${editingTrip.id}`, updatedFields);
      } catch (err) {
        updateLocalTrip(editingTrip.id, updatedFields);
      }

      setTrips(trips.map(t => t.id === editingTrip.id ? { ...t, ...updatedFields } : t));
      setEditingTrip(null);
      showNotification('Trip plan updated by Administrator!');
    } catch (err) {
      console.error(err);
      showNotification('Failed to update trip plan.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  // Metrics
  const totalTrips = trips.length;
  const totalBudgetSpent = trips.reduce((acc, curr) => acc + parseFloat(curr.budget || 0), 0);
  const totalCostSpent = trips.reduce((acc, curr) => acc + parseFloat(curr.total_cost || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen text-left">
      
      {/* Toast notifications */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3.5 bg-emerald-600 text-white rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold">
              <Sparkles className="w-4.5 h-4.5" />
              <span>{success}</span>
            </motion.div>
          )}
          {error && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3.5 bg-rose-600 text-white rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold">
              <AlertCircle className="w-4.5 h-4.5" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Admin Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-slate-900/90 p-6 rounded-3xl border border-indigo-900/40 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-950 text-indigo-400 border border-indigo-800/40">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-indigo-400 tracking-wider">
              <Sparkles className="w-3 h-3" /> System Admin Control Vault
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">Admin Management Portal</h1>
          </div>
        </div>

        {/* Tab Selector Buttons */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('plans')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'plans'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" />
            Manage Plans ({totalTrips})
          </button>

          <button
            onClick={() => setActiveTab('places')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'places'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Manage Places & Spots
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Analytics Overview
          </button>
        </div>
      </div>

      {/* Tab 1: Overview & Metrics */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-indigo-950 text-indigo-400 rounded-xl border border-indigo-900/40">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Managed Plans</span>
                <span className="text-2xl font-black text-white leading-tight">{totalTrips}</span>
              </div>
            </div>

            <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-950 text-emerald-400 rounded-xl border border-emerald-900/40">
                <IndianRupee className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total System Budget</span>
                <span className="text-2xl font-black text-white leading-tight">₹{totalBudgetSpent.toLocaleString()}</span>
              </div>
            </div>

            <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-amber-950 text-amber-400 rounded-xl border border-amber-900/40">
                <IndianRupee className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actual Calculated Costs</span>
                <span className="text-2xl font-black text-white leading-tight">₹{totalCostSpent.toLocaleString()}</span>
              </div>
            </div>

            <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-violet-950 text-violet-400 rounded-xl border border-violet-900/40">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">System Role</span>
                <span className="text-xl font-black text-white leading-tight">Administrator</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Manage Plans */}
      {activeTab === 'plans' && (
        <div className="space-y-6">
          {/* Search & Filters Bar */}
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
            <form onSubmit={(e) => { e.preventDefault(); fetchTrips(); }} className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 w-full md:max-w-md">
              <Search className="w-4 h-4 text-slate-500 flex-shrink-0 ml-1.5" />
              <input
                type="text"
                placeholder="Search plans by destination or user..."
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
                className="p-2.5 rounded-xl bg-indigo-950 text-indigo-400 border border-indigo-900/40 hover:bg-indigo-900/40 transition flex items-center justify-center cursor-pointer"
                title="Refresh Plans"
              >
                <RefreshCw className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Admin Trip Plans Table / Cards */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-slate-400 font-semibold">Loading system trip plans...</span>
            </div>
          ) : trips.length === 0 ? (
            <div className="bg-slate-900/60 rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
              No trip plans found in database.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <div
                  key={trip.id}
                  className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-sm flex flex-col justify-between hover:border-indigo-500/40 transition"
                >
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-extrabold text-lg text-white leading-tight">{trip.destination}</h3>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                          User: {trip.user_name || trip.user_email || 'System Explorer'}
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

                    <div className="grid grid-cols-2 gap-4 my-4 bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs font-semibold">
                      <div>
                        <span className="block text-[9px] text-slate-500 font-bold uppercase">Duration</span>
                        <span className="text-slate-200">{trip.duration} Days</span>
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-500 font-bold uppercase">Companions</span>
                        <span className="text-slate-200">{trip.companion_type}</span>
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-500 font-bold uppercase">Budget Limit</span>
                        <span className="text-slate-200">₹{parseFloat(trip.budget || 0).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-500 font-bold uppercase">Actual Cost</span>
                        <span className="text-indigo-400 font-extrabold">₹{parseFloat(trip.total_cost || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between gap-2">
                    <button
                      onClick={() => navigate(`/trips/${trip.id}`)}
                      className="flex-grow flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 font-bold text-xs border border-indigo-900/40 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect Plan
                    </button>
                    <button
                      onClick={() => openEditModal(trip)}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition cursor-pointer"
                      title="Edit Plan Settings"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTrip(trip.id)}
                      className="p-2 rounded-xl bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 border border-rose-900/40 transition cursor-pointer"
                      title="Delete Plan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Manage Places & Spots */}
      {activeTab === 'places' && (
        <div className="space-y-6">
          <DestinationManager />
        </div>
      )}

      {/* Edit Plan Modal */}
      {editingTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-800 shadow-2xl text-left relative">
            <button onClick={() => setEditingTrip(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-indigo-400" /> Admin Plan Override
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Destination Name</label>
                <input type="text" required value={editDest} onChange={e => setEditDest(e.target.value)} className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Budget Limit (₹)</label>
                  <input type="number" required min="1000" value={editBudget} onChange={e => setEditBudget(e.target.value)} className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Duration (Days)</label>
                  <input type="number" required min="1" max="30" value={editDuration} onChange={e => setEditDuration(e.target.value)} className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Travel Style</label>
                <select value={editStyle} onChange={e => setEditStyle(e.target.value)} className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer">
                  <option value="Budget">Budget</option>
                  <option value="Standard">Standard</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setEditingTrip(null)} className="px-4 py-2 rounded-xl border border-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-800 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={savingEdit} className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold shadow-md cursor-pointer flex items-center gap-1">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
