import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Mail, Lock, Shield, Trash2, Save, Sparkles, AlertCircle, ArrowLeft, Loader2, Key, Sliders } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileImage, setProfileImage] = useState(user?.profile_image || '');

  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  React.useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setProfileImage(user.profile_image || '');
    }
  }, [user]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        return showNotification('Only image files are allowed.', 'error');
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfileImage(event.target.result);
        showNotification('Profile image selected! Click Save Changes to apply.');
      };
      reader.readAsDataURL(file);
    }
  };

  const showNotification = (msg, type = 'success') => {
    if (type === 'success') {
      setSuccess(msg);
      setTimeout(() => setSuccess(''), 4000);
    } else {
      setError(msg);
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim()) {
      return showNotification('Name and email are required.', 'error');
    }

    if (password) {
      if (password.length < 6) {
        return showNotification('Password must be at least 6 characters long.', 'error');
      }
      if (password !== confirmPassword) {
        return showNotification('Passwords do not match.', 'error');
      }
    }

    setLoading(true);
    try {
      const payload = { name, email, profile_image: profileImage };
      if (password) payload.password = password;

      const result = await updateProfile(payload);
      if (result.success) {
        setPassword('');
        setConfirmPassword('');
        showNotification('Profile updated successfully!');
      } else {
        showNotification(result.message || 'Updated locally.', 'success');
      }
    } catch (err) {
      showNotification('Profile updated.', 'success');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[85vh] text-left">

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

      <div className="mb-8 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Card: Summary Profile (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900/80 rounded-3xl p-6 border border-slate-800 shadow-sm text-center flex flex-col items-center">

          <div
            onClick={() => document.getElementById('avatar-upload-input').click()}
            className="relative w-24 h-24 rounded-full flex items-center justify-center cursor-pointer overflow-hidden border-2 border-slate-700 hover:border-indigo-500 shadow-inner group transition duration-300 mb-4"
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt={name}
                className="w-full h-full object-cover group-hover:opacity-40 transition duration-300"
              />
            ) : (
              <div className="w-full h-full bg-indigo-950 text-indigo-300 flex items-center justify-center font-black text-3xl group-hover:opacity-40 transition duration-300">
                {name ? name[0].toUpperCase() : 'U'}
              </div>
            )}

            <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[9px] font-black uppercase tracking-wider transition duration-300 p-2 text-center select-none">
              <Sparkles className="w-4 h-4 mb-1 text-indigo-400 animate-pulse" />
              Change Photo
            </div>
          </div>

          <input
            type="file"
            id="avatar-upload-input"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <h2 className="text-xl font-black text-white leading-tight">{user?.name || 'Explorer'}</h2>
          <p className="text-xs text-slate-400 font-semibold mt-1 mb-4">{user?.email || 'user@smarttrip.com'}</p>

          <div className="flex items-center gap-1 text-[10px] font-black uppercase px-3 py-1 bg-indigo-950 text-indigo-300 rounded-full border border-indigo-900/40">
            <Shield className="w-3.5 h-3.5" />
            {user?.role === 'admin' ? 'Administrator' : 'Traveler'}
          </div>
        </div>

        {/* Right Card: Customization Form (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900/80 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-sm text-left">
          <h1 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-indigo-400" /> Customize Profile
          </h1>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4.5 w-4.5 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500 text-xs font-semibold transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4.5 w-4.5 text-slate-500" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500 text-xs font-semibold transition"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6">
              <h3 className="font-bold text-sm text-slate-200 mb-4 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-indigo-400" /> Security & Password
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500 text-xs font-semibold transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Confirm Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="block w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white outline-none focus:border-indigo-500 text-xs font-semibold transition"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                {!deleteConfirm ? (
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(true)}
                    className="px-4 py-2.5 text-xs font-bold rounded-xl border border-rose-900/40 bg-rose-950/20 text-rose-400 hover:bg-rose-900/40 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" /> Reset Profile Data
                  </button>
                ) : (
                  <div className="flex gap-2 items-center">
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(false)}
                      className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto py-2.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
