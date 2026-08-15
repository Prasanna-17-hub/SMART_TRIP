import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Compass, Mail, Lock, AlertCircle, LogIn, Eye, EyeOff, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [email, setEmail] = useState('user@smarttrip.com');
  const [password, setPassword] = useState('user123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/');
    }

    if (searchParams.get('expired') === 'true') {
      setError('Your session has expired. Please sign in again.');
    }
  }, [user, navigate, searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please enter both email and password.');
    }

    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      setSuccessMsg('Successfully signed in!');
      setTimeout(() => navigate('/'), 600);
    } else {
      setError(res.message);
    }
  };

  const handleDemoSignIn = async () => {
    setError('');
    setLoading(true);
    const res = await login('alex.rivera@smarttrip.com', 'demo123');
    setLoading(false);
    if (res.success) {
      setSuccessMsg('Signed in as Demo Traveler!');
      setTimeout(() => navigate('/dashboard'), 600);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full space-y-8 p-8 bg-slate-900/90 rounded-3xl shadow-2xl border border-slate-800 glass-card text-left"
      >
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2.5 font-black text-2xl text-white tracking-tight mb-4">
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-600/30">
              <Compass className="w-6 h-6" />
            </div>
            <span>Smart<span className="text-indigo-400 font-medium">Trip</span></span>
          </Link>
          <h2 className="text-2xl font-extrabold text-white">Sign in to your account</h2>
          <p className="mt-2 text-xs text-slate-400">
            Or{' '}
            <Link to="/register" className="font-bold text-indigo-400 hover:underline">
              create a new traveler account for free
            </Link>
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-950/30 text-rose-400 text-xs font-semibold flex items-center gap-2 border border-rose-900/40">
            <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-950/30 text-emerald-400 text-xs font-semibold flex items-center gap-2 border border-emerald-900/40">
            <Sparkles className="w-4.5 h-4.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-3 py-3 rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 text-sm font-semibold transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-10 py-3 rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 outline-none focus:border-indigo-500 text-sm font-semibold transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition shadow-lg shadow-indigo-600/25 cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            <button
              type="button"
              onClick={handleDemoSignIn}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Quick Demo Access
            </button>
          </div>
        </form>

        <div className="text-center text-[10px] text-slate-500 mt-4 font-semibold">
          💡 Demo Credentials: <strong className="text-indigo-400">user@smarttrip.com / user123</strong>
        </div>
      </motion.div>
    </div>
  );
}
