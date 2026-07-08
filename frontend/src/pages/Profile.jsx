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

  // Profile Image states
  const [profileImage, setProfileImage] = useState(user?.profile_image || '');
  const [dragActive, setDragActive] = useState(false);

  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Sync state with auth context updates
  React.useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setProfileImage(user.profile_image || '');
    }
  }, [user]);

  // File Upload Handlers
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      return showNotification('Only image files are allowed.', 'error');
    }
    if (file.size > 2 * 1024 * 1024) { // 2MB limit
      return showNotification('Image must be under 2MB.', 'error');
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setProfileImage(event.target.result);
      showNotification('Image selected! Click Save Changes to update.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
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
      if (password) {
        payload.password = password;
      }

      const result = await updateProfile(payload);
      if (result.success) {
        setPassword('');
        setConfirmPassword('');
        showNotification('Profile updated successfully!');
      } else {
        showNotification(result.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showNotification('An unexpected error occurred.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setError('');
    setSuccess('');
    setDeleteLoading(true);
    try {
      await api.delete('/auth/profile');
      logout();
      navigate('/login');
    } catch (err) {
      console.error(err);
      showNotification(err.response?.data?.message || 'Failed to delete account.', 'error');
      setDeleteLoading(false);
      setDeleteConfirm(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-transparent dark:bg-slate-950 min-h-[85vh] transition-colors duration-300">
      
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

      <div className="mb-8 flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Card: Summary Profile (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-center flex flex-col items-center">
          
          {/* Avatar Circle with Drag/Drop and Click Upload */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById('avatar-upload-input').click()}
            className={`relative w-24 h-24 rounded-full flex items-center justify-center cursor-pointer overflow-hidden border-2 shadow-inner group transition duration-300 mb-4 ${
              dragActive 
                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/45 scale-105' 
                : 'border-slate-200 hover:border-indigo-650 dark:border-slate-800'
            }`}
            title="Click or drag and drop an image to upload"
          >
            {profileImage ? (
              <img 
                src={profileImage} 
                alt={name} 
                className="w-full h-full object-cover group-hover:opacity-30 transition duration-300" 
              />
            ) : (
              <div className="w-full h-full bg-indigo-150 dark:bg-violet-950/40 text-indigo-750 dark:text-violet-300 flex items-center justify-center font-black text-3xl group-hover:opacity-30 transition duration-300">
                {name ? name[0].toUpperCase() : 'U'}
              </div>
            )}
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[9px] font-black uppercase tracking-wider transition duration-300 p-2 text-center select-none">
              <Sparkles className="w-4 h-4 mb-1 text-indigo-300 animate-pulse" />
              Upload / Drop
            </div>
          </div>

          {/* Hidden Input File */}
          <input 
            type="file" 
            id="avatar-upload-input" 
            accept="image/*" 
            onChange={handleFileChange} 
            className="hidden" 
          />

          {profileImage && (
            <button
              type="button"
              onClick={() => {
                setProfileImage('');
                showNotification('Photo cleared! Remember to click Save Changes to persist.');
              }}
              className="text-[10px] font-bold text-rose-550 hover:underline mb-4 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" /> Remove Photo
            </button>
          )}

          <h2 className="text-xl font-black text-slate-850 dark:text-white leading-tight">{user?.name}</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-1 mb-4">{user?.email}</p>
          
          <div className="flex items-center gap-1 text-[10px] font-black uppercase px-3 py-1 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-violet-400 rounded-full border border-indigo-100/60 dark:border-indigo-900/30">
            <Shield className="w-3.5 h-3.5" />
            {user?.role === 'admin' ? 'Administrator' : 'Traveler'}
          </div>

          <div className="w-full border-t border-slate-100 dark:border-slate-800/60 mt-6 pt-6 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 space-y-3">
            <div className="flex justify-between">
              <span>Account ID</span>
              <span className="font-mono text-[10px] text-slate-400">#{user?.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Joined</span>
              <span className="text-slate-400">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Card: Customization Form (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-left">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-indigo-650" /> Customize Profile
          </h1>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1.5 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4.5 w-4.5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 text-xs font-semibold transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1.5 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4.5 w-4.5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 text-xs font-semibold transition"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/60 pt-6">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-indigo-650" /> Change Password
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold mb-4">
                Leave these fields blank if you do not want to change your current password.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1.5 uppercase tracking-wider">New Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 text-xs font-semibold transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1.5 uppercase tracking-wider">Confirm New Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="block w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 text-xs font-semibold transition"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/60 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              {/* Account Deletion Panel */}
              <div className="w-full sm:w-auto">
                {!deleteConfirm ? (
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(true)}
                    className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold rounded-xl border border-rose-100 dark:border-rose-955/20 bg-rose-50/50 dark:bg-rose-955/10 text-rose-650 hover:bg-rose-100 hover:text-rose-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" /> Delete Account
                  </button>
                ) : (
                  <div className="flex flex-col gap-2 p-3 bg-rose-50 dark:bg-rose-955/10 rounded-2xl border border-rose-200/50 dark:border-rose-900/20 max-w-sm text-left">
                    <p className="text-[10px] text-rose-750 dark:text-rose-400 font-extrabold leading-snug">
                      WARNING: Are you absolutely sure? This action will permanently erase your profile and all saved trips!
                    </p>
                    <div className="flex gap-2 mt-1">
                      <button
                        type="button"
                        onClick={handleDeleteAccount}
                        disabled={deleteLoading}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-black shadow-sm flex items-center gap-1 cursor-pointer"
                      >
                        {deleteLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                        Yes, Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm(false)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 rounded-lg text-[10px] font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto min-w-[150px] py-2.5 px-6 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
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
