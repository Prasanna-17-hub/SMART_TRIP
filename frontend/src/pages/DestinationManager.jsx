import React, { useState, useEffect } from 'react';
import api from '../services/api';
import axios from 'axios';
import { Compass, Plus, Trash2, MapPin, Landmark, Sparkles, Navigation, Star, DollarSign, Clock, FileText, Globe, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DestinationManager() {
  const [destinations, setDestinations] = useState([]);
  const [selectedDest, setSelectedDest] = useState(null);
  const [attractions, setAttractions] = useState([]);
  
  // Loading & error states
  const [destLoading, setDestLoading] = useState(false);
  const [attrLoading, setAttrLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Destination Form State
  const [cityName, setCityName] = useState('');
  const [country, setCountry] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [description, setDescription] = useState('');

  // Attraction Form State
  const [attrName, setAttrName] = useState('');
  const [attrCategory, setAttrCategory] = useState('Local Attractions');
  const [attrDesc, setAttrDesc] = useState('');
  const [attrLat, setAttrLat] = useState('');
  const [attrLon, setAttrLon] = useState('');
  const [attrDuration, setAttrDuration] = useState('2.0');
  const [attrCost, setAttrCost] = useState('0.00');
  const [attrRating, setAttrRating] = useState('4.5');

  const categories = [
    'Historical Places', 'Parks', 'Museums', 'Beaches', 
    'Temples', 'Adventure Spots', 'Shopping Areas', 'Local Attractions'
  ];

  useEffect(() => {
    fetchDestinations();
  }, []);

  const showNotification = (msg, type = 'success') => {
    if (type === 'success') {
      setSuccess(msg);
      setTimeout(() => setSuccess(''), 4000);
    } else {
      setError(msg);
      setTimeout(() => setError(''), 4000);
    }
  };

  const fetchDestinations = async () => {
    setDestLoading(true);
    try {
      const res = await api.get('/destinations');
      setDestinations(res.data);
    } catch (err) {
      console.error(err);
      showNotification('Failed to load destinations.', 'error');
    } finally {
      setDestLoading(false);
    }
  };

  const handleSelectDestination = async (dest) => {
    setSelectedDest(dest);
    setAttrLoading(true);
    try {
      const res = await api.get(`/destinations/${dest.id}/attractions`);
      setAttractions(res.data);
    } catch (err) {
      console.error(err);
      showNotification('Failed to load attractions for this destination.', 'error');
    } finally {
      setAttrLoading(false);
    }
  };

  // Autofill coordinates using OpenStreetMap Nominatim
  const handleAutofillCoords = async () => {
    if (!cityName.trim()) {
      return showNotification('Please enter a city name first.', 'error');
    }
    setGeocoding(true);
    try {
      const query = country ? `${cityName}, ${country}` : cityName;
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
      const res = await axios.get(url, {
        headers: { 'User-Agent': 'SmartTripPlanner/1.0 (contact@smarttrip.com)' }
      });

      if (res.data && res.data.length > 0) {
        const item = res.data[0];
        setLatitude(parseFloat(item.lat).toFixed(6));
        setLongitude(parseFloat(item.lon).toFixed(6));
        
        const parts = item.display_name.split(', ');
        const resolvedCountry = parts[parts.length - 1];
        setCountry(resolvedCountry);
        
        // Fetch Wiki summary
        const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(parts[0])}`;
        try {
          const wikiRes = await axios.get(wikiUrl);
          if (wikiRes.data && wikiRes.data.extract) {
            setDescription(wikiRes.data.extract);
          }
        } catch (e) {
          setDescription(`A wonderful destination in ${resolvedCountry}.`);
        }
        
        showNotification('Successfully geocoded coordinates & details!');
      } else {
        showNotification('Could not resolve location. Please input coordinates manually.', 'error');
      }
    } catch (err) {
      console.error(err);
      showNotification('Error contacting geocoding service.', 'error');
    } finally {
      setGeocoding(false);
    }
  };

  const handleAddDestination = async (e) => {
    e.preventDefault();
    if (!cityName || !country || !latitude || !longitude) {
      return showNotification('Please fill in all required destination fields.', 'error');
    }
    setActionLoading(true);
    try {
      const payload = {
        city_name: cityName,
        country,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        description
      };
      const res = await api.post('/destinations', payload);
      setDestinations([...destinations, res.data]);
      
      // Reset form
      setCityName('');
      setCountry('');
      setLatitude('');
      setLongitude('');
      setDescription('');
      
      showNotification(`Successfully added ${res.data.city_name}!`);
      handleSelectDestination(res.data);
    } catch (err) {
      console.error(err);
      showNotification(err.response?.data?.message || 'Failed to save destination.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddAttraction = async (e) => {
    e.preventDefault();
    if (!selectedDest) return;
    if (!attrName || !attrLat || !attrLon) {
      return showNotification('Attraction name, latitude, and longitude are required.', 'error');
    }
    setActionLoading(true);
    try {
      const payload = {
        name: attrName,
        category: attrCategory,
        description: attrDesc || `Visit the iconic ${attrName} in ${selectedDest.city_name}.`,
        latitude: parseFloat(attrLat),
        longitude: parseFloat(attrLon),
        estimated_duration: parseFloat(attrDuration),
        average_cost: parseFloat(attrCost),
        rating: parseFloat(attrRating)
      };
      
      const res = await api.post(`/destinations/${selectedDest.id}/attractions`, payload);
      setAttractions([...attractions, res.data]);
      
      // Reset form
      setAttrName('');
      setAttrDesc('');
      setAttrLat('');
      setAttrLon('');
      setAttrDuration('2.0');
      setAttrCost('0.00');
      setAttrRating('4.5');
      
      showNotification(`Successfully added attraction "${res.data.name}"!`);
    } catch (err) {
      console.error(err);
      showNotification('Failed to create attraction.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAttraction = async (attrId) => {
    if (!window.confirm('Delete this attraction?')) return;
    setActionLoading(true);
    try {
      await api.delete(`/destinations/${selectedDest.id}/attractions/${attrId}`);
      setAttractions(attractions.filter(a => a.id !== attrId));
      showNotification('Attraction deleted successfully.');
    } catch (err) {
      console.error(err);
      showNotification('Failed to delete attraction.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Helper to copy selected destination center coords to attraction coords input
  const handleCopyDestCoords = () => {
    if (!selectedDest) return;
    setAttrLat(selectedDest.latitude);
    setAttrLon(selectedDest.longitude);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-transparent dark:bg-slate-950 min-h-[85vh] transition-colors duration-300">
      
      {/* Toast notifications */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-emerald-500 text-white rounded-xl shadow-lg flex items-center gap-2 text-xs font-bold">
              <Sparkles className="w-4.5 h-4.5" />
              <span>{success}</span>
            </motion.div>
          )}
          {error && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-rose-500 text-white rounded-xl shadow-lg flex items-center gap-2 text-xs font-bold">
              <AlertCircle className="w-4.5 h-4.5" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Landmark className="w-8 h-8 text-indigo-650" />
            Manage Places & Attractions
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manually add custom destinations and famous spots. High-quality manually entered coordinates prevent OSM unreliability.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column (4 cols): Destinations manager & adding */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Form to Add Destination */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-left">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-100 dark:border-slate-800">
              <Plus className="w-4 h-4 text-indigo-650" /> Add New Destination
            </h3>
            
            <form onSubmit={handleAddDestination} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">City Name *</label>
                <div className="flex gap-2">
                  <input type="text" required placeholder="e.g. Chicago, Rome" value={cityName} onChange={e => setCityName(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
                  <button type="button" onClick={handleAutofillCoords} disabled={geocoding} className="px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 text-indigo-650 text-xs font-bold transition flex items-center gap-1 cursor-pointer">
                    {geocoding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                    Autofill
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Country *</label>
                <input type="text" required placeholder="e.g. United States, Italy" value={country} onChange={e => setCountry(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Latitude *</label>
                  <input type="number" step="any" required placeholder="e.g. 41.8781" value={latitude} onChange={e => setLatitude(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Longitude *</label>
                  <input type="number" step="any" required placeholder="e.g. -87.6298" value={longitude} onChange={e => setLongitude(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Description</label>
                <textarea rows={3} placeholder="A brief descriptive summary..." value={description} onChange={e => setDescription(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"></textarea>
              </div>

              <button type="submit" disabled={actionLoading} className="w-full py-2.5 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1 cursor-pointer">
                {actionLoading && <Loader2 className="w-4.5 h-4.5 animate-spin" />}
                Add Destination
              </button>
            </form>
          </div>

          {/* Destinations List */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-left">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-100 dark:border-slate-800">
              <Globe className="w-4 h-4 text-indigo-650" /> System Destinations
            </h3>
            
            {destLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : destinations.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400 font-medium">No destinations registered yet.</div>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {destinations.map(dest => (
                  <button
                    key={dest.id}
                    onClick={() => handleSelectDestination(dest)}
                    className={`w-full p-3 rounded-xl border text-left transition flex justify-between items-center cursor-pointer ${
                      selectedDest?.id === dest.id
                        ? 'border-indigo-600 bg-indigo-50/30 dark:bg-indigo-950/20'
                        : 'border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-805 dark:text-slate-150">{dest.city_name}</div>
                      <div className="text-[10px] text-slate-400 font-semibold">{dest.country}</div>
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      Coords: {parseFloat(dest.latitude).toFixed(2)}, {parseFloat(dest.longitude).toFixed(2)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right column (8 cols): Attractions manager */}
        <div className="lg:col-span-8">
          
          {!selectedDest ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm p-16 text-center text-slate-400">
              <Compass className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-slate-700 animate-pulse" />
              <h4 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mb-1">Select a Destination</h4>
              <p className="text-xs font-semibold text-slate-400 max-w-xs mx-auto">
                Choose a destination from the list on the left to add, remove, and manage its famous spots/tourist attractions.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Destination Details Header */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-800/60 text-white text-left relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-white">{selectedDest.city_name}, {selectedDest.country}</h2>
                    <p className="text-xs text-slate-350 mt-2 leading-relaxed max-w-2xl font-semibold">
                      {selectedDest.description || 'No description provided.'}
                    </p>
                  </div>
                  <div className="bg-white/10 border border-white/20 px-4 py-2.5 rounded-xl flex flex-col items-center flex-shrink-0 text-xs">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">City Center Coords</span>
                    <span className="font-black text-white mt-1">{parseFloat(selectedDest.latitude).toFixed(4)}, {parseFloat(selectedDest.longitude).toFixed(4)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Form to Add Attraction (5 cols) */}
                <div className="md:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-left">
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-100 dark:border-slate-800">
                    <Plus className="w-4 h-4 text-indigo-650" /> Add Famous Attraction
                  </h3>
                  
                  <form onSubmit={handleAddAttraction} className="space-y-3.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Attraction Name *</label>
                      <input type="text" required placeholder="e.g. Millennium Park" value={attrName} onChange={e => setAttrName(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category *</label>
                      <select value={attrCategory} onChange={e => setAttrCategory(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition cursor-pointer">
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex justify-between items-baseline mb-1">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Latitude *</label>
                          <button type="button" onClick={handleCopyDestCoords} className="text-[9px] text-indigo-600 dark:text-violet-400 font-bold hover:underline cursor-pointer">Copy City Center</button>
                        </div>
                        <input type="number" step="any" required placeholder="e.g. 41.8827" value={attrLat} onChange={e => setAttrLat(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Longitude *</label>
                        <input type="number" step="any" required placeholder="e.g. -87.6227" value={attrLon} onChange={e => setAttrLon(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Duration (Hr)</label>
                        <input type="number" step="0.5" required min="0.5" value={attrDuration} onChange={e => setAttrDuration(e.target.value)} className="w-full px-2 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Avg Cost (USD)</label>
                        <input type="number" step="0.01" required min="0" value={attrCost} onChange={e => setAttrCost(e.target.value)} className="w-full px-2 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 transition" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Rating (★)</label>
                        <input type="number" step="0.1" required min="1.0" max="5.0" value={attrRating} onChange={e => setAttrRating(e.target.value)} className="w-full px-2 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 transition" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Description</label>
                      <textarea rows={2} placeholder="Description or directions..." value={attrDesc} onChange={e => setAttrDesc(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"></textarea>
                    </div>

                    <button type="submit" disabled={actionLoading} className="w-full py-2.5 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1 cursor-pointer">
                      {actionLoading && <Loader2 className="w-4.5 h-4.5 animate-spin" />}
                      Add Attraction
                    </button>
                  </form>
                </div>

                {/* List of Attractions (7 cols) */}
                <div className="md:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-left">
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-100 dark:border-slate-800">
                    <MapPin className="w-4 h-4 text-indigo-650" /> Attractions List ({attractions.length})
                  </h3>
                  
                  {attrLoading ? (
                    <div className="flex justify-center items-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                    </div>
                  ) : attractions.length === 0 ? (
                    <div className="text-center py-12 text-xs text-slate-400 font-semibold border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                      <MapPin className="w-8 h-8 mx-auto mb-2 text-slate-350 dark:text-slate-755 animate-bounce" />
                      No attractions added yet.<br/>
                      <span className="text-[10px] text-slate-500">Famous spots added here are clustered during itinerary planning.</span>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                      {attractions.map(attr => (
                        <div key={attr.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850/60 flex justify-between items-start gap-4 hover:border-slate-200/80 dark:hover:border-slate-800 transition">
                          <div className="text-left">
                            <div className="flex items-baseline gap-2 mb-0.5">
                              <h5 className="font-extrabold text-xs text-slate-850 dark:text-slate-150">{attr.name}</h5>
                              <span className="text-[9px] font-black text-indigo-600 dark:text-violet-400 uppercase">{attr.category}</span>
                            </div>
                            
                            <p className="text-[10px] text-slate-450 font-medium leading-relaxed mb-2">
                              {attr.description}
                            </p>
                            
                            <div className="flex flex-wrap items-center gap-3 text-[9px] font-bold text-slate-400 dark:text-slate-500">
                              <span className="text-amber-500 flex items-center gap-0.5">★ {parseFloat(attr.rating).toFixed(1)}</span>
                              <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {attr.estimated_duration} Hr</span>
                              <span className="flex items-center gap-0.5"><span className="font-extrabold text-[10px]">₹</span> {parseFloat(attr.average_cost) > 0 ? (parseFloat(attr.average_cost) * 85.00).toFixed(0) : 'Free'}</span>
                              <span className="flex items-center gap-0.5"><Navigation className="w-2.5 h-2.5" /> {parseFloat(attr.latitude).toFixed(3)}, {parseFloat(attr.longitude).toFixed(3)}</span>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleDeleteAttraction(attr.id)}
                            disabled={actionLoading}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-955/20 text-rose-550 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40 hover:scale-105 transition cursor-pointer flex-shrink-0"
                            title="Delete Attraction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
