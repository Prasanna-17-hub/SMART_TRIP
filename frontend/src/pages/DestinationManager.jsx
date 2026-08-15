import React, { useState, useEffect } from 'react';
import api from '../services/api';
import axios from 'axios';
import { Compass, Plus, Trash2, MapPin, Landmark, Sparkles, Navigation, Star, DollarSign, Clock, FileText, Globe, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DestinationManager() {
  const defaultDests = [
    { id: 1, city_name: 'Kyoto', country: 'Japan', latitude: 35.0116, longitude: 135.7681, description: 'Ancient temples, shrines, bamboo groves, and traditional tea houses.' },
    { id: 2, city_name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, description: 'Fashion capital, art museums, Eiffel Tower, and Parisian bistros.' },
    { id: 3, city_name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, description: 'Ultra-modern metropolis, tech hubs, and historic Shinto shrines.' }
  ];

  const [destinations, setDestinations] = useState(defaultDests);
  const [selectedDest, setSelectedDest] = useState(defaultDests[0]);
  const [attractions, setAttractions] = useState([
    { id: 101, name: 'Fushimi Inari Shrine', category: 'Temples & Shrines', description: 'Thousands of vermilion torii gates.', latitude: 34.9671, longitude: 135.7727, estimated_duration: 2.5, average_cost: 0, rating: 4.9 },
    { id: 102, name: 'Kiyomizu-dera Temple', category: 'Historical Places', description: 'Iconic wooden temple offering city sunset views.', latitude: 34.9949, longitude: 135.7850, estimated_duration: 2.5, average_cost: 400, rating: 4.8 }
  ]);
  
  // Loading & status states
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
      if (res.data && res.data.length > 0) {
        setDestinations(res.data);
        setSelectedDest(res.data[0]);
        // Also fetch attractions for the first destination
        handleSelectDestination(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch destinations from DB:', err);
      showNotification('Failed to load destinations from database.', 'error');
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
      console.error('Failed to fetch attractions for destination:', err);
      setAttractions([]);
      showNotification('Could not load attractions for this place.', 'error');
    } finally {
      setAttrLoading(false);
    }
  };

  const handleAutofillCoords = async () => {
    if (!cityName.trim()) {
      return showNotification('Please enter a city name first.', 'error');
    }
    setGeocoding(true);
    try {
      const queryStr = country ? `${cityName}, ${country}` : cityName;
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryStr)}&limit=1`;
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
        setDescription(`A wonderful destination in ${resolvedCountry}.`);
        showNotification('Geocoded coordinates successfully!');
      } else {
        showNotification('Could not resolve location automatically. Please enter coordinates manually.', 'error');
      }
    } catch (err) {
      showNotification('Geocoding service unavailable.', 'error');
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

    const payload = {
      city_name: cityName.trim(),
      country: country.trim(),
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      description: description ? description.trim() : `Custom destination in ${country.trim()}.`
    };

    try {
      const res = await api.post('/destinations', payload);
      const savedDest = res.data; // Returned from PostgreSQL with real DB id
      
      setDestinations(prev => [savedDest, ...prev.filter(d => d.id !== savedDest.id)]);
      setSelectedDest(savedDest);
      setAttractions([]);
      setCityName('');
      setCountry('');
      setLatitude('');
      setLongitude('');
      setDescription('');
      showNotification(`✓ Successfully saved "${savedDest.city_name}" to database!`);
    } catch (err) {
      console.error('Failed to save destination:', err);
      showNotification(err.response?.data?.message || 'Error saving destination to database.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteDestination = async (destId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this destination and all its associated attractions from the database?')) return;
    
    setActionLoading(true);
    try {
      await api.delete(`/destinations/${destId}`);
      const updatedList = destinations.filter(d => d.id !== destId);
      setDestinations(updatedList);
      if (selectedDest?.id === destId) {
        if (updatedList.length > 0) {
          handleSelectDestination(updatedList[0]);
        } else {
          setSelectedDest(null);
          setAttractions([]);
        }
      }
      showNotification('Destination removed from database.');
    } catch (err) {
      console.error('Failed to delete destination:', err);
      showNotification(err.response?.data?.message || 'Failed to delete destination from database.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddAttraction = async (e) => {
    e.preventDefault();
    if (!selectedDest) {
      return showNotification('Please select or add a destination first.', 'error');
    }
    if (!attrName || !attrLat || !attrLon) {
      return showNotification('Attraction name, latitude, and longitude are required.', 'error');
    }
    setActionLoading(true);

    const payload = {
      name: attrName.trim(),
      category: attrCategory,
      description: attrDesc ? attrDesc.trim() : `Famous spot in ${selectedDest.city_name}.`,
      latitude: parseFloat(attrLat),
      longitude: parseFloat(attrLon),
      estimated_duration: parseFloat(attrDuration),
      average_cost: parseFloat(attrCost),
      rating: parseFloat(attrRating)
    };

    try {
      const res = await api.post(`/destinations/${selectedDest.id}/attractions`, payload);
      const savedAttr = res.data; // Returned from PostgreSQL with real DB id
      
      setAttractions(prev => [savedAttr, ...prev]);
      setAttrName('');
      setAttrDesc('');
      setAttrLat('');
      setAttrLon('');
      setAttrDuration('2.0');
      setAttrCost('0.00');
      setAttrRating('4.5');
      showNotification(`✓ Successfully saved attraction "${savedAttr.name}" to database!`);
    } catch (err) {
      console.error('Failed to save attraction:', err);
      showNotification(err.response?.data?.message || 'Error saving attraction to database.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAttraction = async (attrId) => {
    if (!window.confirm('Delete this attraction spot from the database?')) return;
    try {
      await api.delete(`/destinations/${selectedDest.id}/attractions/${attrId}`);
      setAttractions(prev => prev.filter(a => a.id !== attrId));
      showNotification('Attraction spot removed from database.');
    } catch (err) {
      console.error('Failed to delete attraction:', err);
      showNotification(err.response?.data?.message || 'Failed to delete attraction from database.', 'error');
    }
  };

  const handleCopyDestCoords = () => {
    if (!selectedDest) return;
    setAttrLat(selectedDest.latitude);
    setAttrLon(selectedDest.longitude);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[85vh] text-left">
      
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

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            <Landmark className="w-7 h-7 text-indigo-400" />
            Manage Places & Attractions
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Add custom destination centers and famous spots for itinerary route generation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column (4 cols): Destinations list & adding */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Add Destination Form */}
          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm text-left">
            <h3 className="font-extrabold text-sm text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-800">
              <Plus className="w-4 h-4 text-indigo-400" /> Add New Destination
            </h3>
            
            <form onSubmit={handleAddDestination} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">City Name *</label>
                <div className="flex gap-2">
                  <input type="text" required placeholder="e.g. Kyoto, Rome" value={cityName} onChange={e => setCityName(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition" />
                  <button type="button" onClick={handleAutofillCoords} disabled={geocoding} className="px-3 rounded-xl bg-indigo-950 text-indigo-300 border border-indigo-900/40 text-xs font-bold hover:bg-indigo-900/40 transition flex items-center gap-1 cursor-pointer">
                    {geocoding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                    Autofill
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Country *</label>
                <input type="text" required placeholder="e.g. Japan, Italy" value={country} onChange={e => setCountry(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Latitude *</label>
                  <input type="number" step="any" required placeholder="35.0116" value={latitude} onChange={e => setLatitude(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Longitude *</label>
                  <input type="number" step="any" required placeholder="135.7681" value={longitude} onChange={e => setLongitude(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Description</label>
                <textarea rows={2} placeholder="Brief city summary..." value={description} onChange={e => setDescription(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition resize-none"></textarea>
              </div>

              <button type="submit" disabled={actionLoading} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1 cursor-pointer">
                {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Add Destination
              </button>
            </form>
          </div>

          {/* Destinations List */}
          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm text-left">
            <h3 className="font-extrabold text-sm text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-800">
              <Globe className="w-4 h-4 text-indigo-400" /> Active Destinations ({destinations.length})
            </h3>
            
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {destinations.map(dest => (
                <div
                  key={dest.id}
                  onClick={() => handleSelectDestination(dest)}
                  className={`w-full p-3 rounded-xl border text-left transition flex justify-between items-center cursor-pointer ${
                    selectedDest?.id === dest.id
                      ? 'border-indigo-500 bg-indigo-950/40 text-white'
                      : 'border-slate-800 hover:bg-slate-800/60 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold text-xs text-white">{dest.city_name}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">{dest.country}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-[10px] text-slate-400 font-semibold bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800">
                      {parseFloat(dest.latitude).toFixed(2)}, {parseFloat(dest.longitude).toFixed(2)}
                    </div>
                    <button
                      onClick={(e) => handleDeleteDestination(dest.id, e)}
                      className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 border border-rose-900/40 hover:bg-rose-900/50 transition cursor-pointer"
                      title="Delete Destination"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right column (8 cols): Attractions manager */}
        <div className="lg:col-span-8">
          {selectedDest && (
            <div className="space-y-6">
              
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-2xl border border-slate-800 text-white text-left relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-white">{selectedDest.city_name}, {selectedDest.country}</h2>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-2xl font-semibold">
                      {selectedDest.description}
                    </p>
                  </div>
                  <div className="bg-slate-950/60 border border-slate-800 px-4 py-2.5 rounded-xl flex flex-col items-center flex-shrink-0 text-xs">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">City Center Coords</span>
                    <span className="font-black text-indigo-400 mt-0.5">{parseFloat(selectedDest.latitude).toFixed(4)}, {parseFloat(selectedDest.longitude).toFixed(4)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Form to Add Attraction (5 cols) */}
                <div className="md:col-span-5 bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm text-left">
                  <h3 className="font-extrabold text-sm text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-800">
                    <Plus className="w-4 h-4 text-indigo-400" /> Add Attraction Spot
                  </h3>
                  
                  <form onSubmit={handleAddAttraction} className="space-y-3.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Attraction Name *</label>
                      <input type="text" required placeholder="e.g. Arashiyama Bamboo Grove" value={attrName} onChange={e => setAttrName(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition" />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category *</label>
                      <select value={attrCategory} onChange={e => setAttrCategory(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-slate-200 outline-none focus:border-indigo-500 transition cursor-pointer">
                        {categories.map(cat => <option key={cat} value={cat} className="bg-slate-900">{cat}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex justify-between items-baseline mb-1">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Latitude *</label>
                          <button type="button" onClick={handleCopyDestCoords} className="text-[9px] text-indigo-400 font-bold hover:underline cursor-pointer">Copy Center</button>
                        </div>
                        <input type="number" step="any" required placeholder="35.0170" value={attrLat} onChange={e => setAttrLat(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Longitude *</label>
                        <input type="number" step="any" required placeholder="135.6713" value={attrLon} onChange={e => setAttrLon(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition" />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Duration (Hr)</label>
                        <input type="number" step="0.5" required min="0.5" value={attrDuration} onChange={e => setAttrDuration(e.target.value)} className="w-full px-2 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500 transition" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Cost (₹)</label>
                        <input type="number" step="1" required min="0" value={attrCost} onChange={e => setAttrCost(e.target.value)} className="w-full px-2 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500 transition" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Rating (★)</label>
                        <input type="number" step="0.1" required min="1.0" max="5.0" value={attrRating} onChange={e => setAttrRating(e.target.value)} className="w-full px-2 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500 transition" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Description</label>
                      <textarea rows={2} placeholder="Spot overview..." value={attrDesc} onChange={e => setAttrDesc(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition resize-none"></textarea>
                    </div>

                    <button type="submit" disabled={actionLoading} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1 cursor-pointer">
                      {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Add Attraction Spot
                    </button>
                  </form>
                </div>

                {/* List of Attractions (7 cols) */}
                <div className="md:col-span-7 bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm text-left">
                  <h3 className="font-extrabold text-sm text-slate-200 mb-4 flex items-center gap-1.5 border-b pb-2.5 border-slate-800">
                    <MapPin className="w-4 h-4 text-indigo-400" /> Famous Spots List ({attractions.length})
                  </h3>
                  
                  <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                    {attractions.map(attr => (
                      <div key={attr.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 flex justify-between items-start gap-4 hover:border-slate-700 transition">
                        <div>
                          <div className="flex items-baseline gap-2 mb-0.5">
                            <h5 className="font-extrabold text-xs text-white">{attr.name}</h5>
                            <span className="text-[9px] font-black text-indigo-400 uppercase">{attr.category}</span>
                          </div>
                          
                          <p className="text-[10px] text-slate-400 font-medium leading-relaxed mb-2">
                            {attr.description}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-3 text-[9px] font-bold text-slate-500">
                            <span className="text-amber-400 flex items-center gap-0.5">★ {parseFloat(attr.rating).toFixed(1)}</span>
                            <span>⏱ {attr.estimated_duration} Hr</span>
                            <span className="text-indigo-400">₹ {parseFloat(attr.average_cost) > 0 ? parseFloat(attr.average_cost) : 'Free'}</span>
                            <span>{parseFloat(attr.latitude).toFixed(3)}, {parseFloat(attr.longitude).toFixed(3)}</span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleDeleteAttraction(attr.id)}
                          className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 border border-rose-900/40 hover:bg-rose-900/50 transition cursor-pointer flex-shrink-0"
                          title="Delete Attraction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
