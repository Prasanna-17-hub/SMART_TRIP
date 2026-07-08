import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Compass, Mail, Lock, AlertCircle, LogIn, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
  const { login, googleLogin, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // If user is already logged in, redirect to dashboard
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
      setSuccessMsg('Successfully logged in!');
      setTimeout(() => navigate('/'), 800);
    } else {
      setError(res.message);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    const res = await googleLogin(credentialResponse.credential);
    setLoading(false);
    
    if (res.success) {
      setSuccessMsg('Google Login Successful!');
      setTimeout(() => navigate('/'), 800);
    } else {
      setError(res.message);
    }
  };

  const handleGoogleFailure = () => {
    setError('Google Sign-In failed. Please try again.');
  };

  // Mock Google Login trigger for testing environments without configuration
  const handleMockGoogleLogin = async () => {
    setError('');
    setLoading(true);
    
    // Create a mock JWT-like token string with base64 encoded profile data
    const mockProfile = {
      email: 'mock_traveler@smarttrip.com',
      name: 'Mock Google Traveler',
      sub: 'mock_google_id_987654321',
    };
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = btoa(JSON.stringify(mockProfile));
    const mockToken = `mock.${header}.${payload}`;

    const res = await googleLogin(mockToken);
    setLoading(false);
    
    if (res.success) {
      setSuccessMsg('Mock Google Login Successful!');
      setTimeout(() => navigate('/'), 800);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-transparent dark:bg-slate-950 transition-colors duration-300">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8 p-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200/60 dark:border-slate-800/60 glass-card"
      >
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-black text-2xl text-slate-800 dark:text-slate-100 tracking-tight mb-4">
            <div className="bg-indigo-600 dark:bg-violet-600 p-2 rounded-lg text-white">
              <Compass className="w-6 h-6 animate-spin-slow" />
            </div>
            <span>SmartTrip<span className="text-indigo-600 dark:text-violet-500 font-medium">Planner</span></span>
          </Link>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sign in to your account</h2>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Or{' '}
            <Link to="/register" className="font-bold text-indigo-650 hover:text-indigo-500 transition">
              create a new account for free
            </Link>
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 text-xs font-semibold flex items-center gap-2 border border-rose-200 dark:border-rose-900/30">
            <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450 text-xs font-semibold flex items-center gap-2 border border-emerald-200 dark:border-emerald-900/30">
            <span>{successMsg}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1.5">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5.5 w-5.5 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 text-sm font-semibold transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5.5 w-5.5 text-slate-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 text-sm font-semibold transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-350 transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5.5 h-5.5" /> : <Eye className="w-5.5 h-5.5" />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl border border-transparent text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition shadow-md cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="mt-6">
          <div className="relative flex items-center justify-center my-4">
            <span className="absolute w-full border-t border-slate-200 dark:border-slate-800"></span>
            <span className="relative bg-white dark:bg-slate-900 px-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Or continue with</span>
          </div>

          <div className="flex flex-col gap-2 mt-4">
            {/* Real Google OAuth Login */}
            <div className="w-full flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleFailure}
                useOneTap
                theme="filled_blue"
                shape="rectangular"
                width="100%"
              />
            </div>
          </div>
        </div>
        
        <div className="text-center text-[10px] text-slate-400 mt-4 font-semibold">
          💡 Try developer credentials: <strong className="text-indigo-500">user@smarttrip.com / user123</strong>.
        </div>
      </motion.div>
    </div>
  );
}
