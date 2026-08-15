import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Compass, Menu, X, LogOut, Sparkles, Shield, MessageSquareHeart } from 'lucide-react';
import WebsiteFeedbackModal from './WebsiteFeedbackModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2.5 font-black text-xl text-white tracking-tight group">
                <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2 rounded-xl text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition duration-300">
                  <Compass className="w-5 h-5 text-white" />
                </div>
                <span className="font-extrabold text-lg tracking-tight">
                  Smart<span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Trip</span>
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <Link 
                to="/" 
                className={`text-xs font-bold tracking-wide transition ${isActive('/') ? 'text-indigo-400' : 'text-slate-400 hover:text-white'}`}
              >
                Home
              </Link>

              {user && (
                <>
                  <Link 
                    to="/dashboard" 
                    className={`text-xs font-bold tracking-wide transition ${isActive('/dashboard') ? 'text-indigo-400' : 'text-slate-400 hover:text-white'}`}
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/planner" 
                    className={`text-xs font-bold tracking-wide transition flex items-center gap-1 ${isActive('/planner') ? 'text-indigo-400' : 'text-slate-400 hover:text-white'}`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    Plan Trip
                  </Link>
                </>
              )}

              <button
                onClick={() => setFeedbackModalOpen(true)}
                className="text-xs font-bold tracking-wide text-slate-400 hover:text-indigo-300 transition flex items-center gap-1.5 cursor-pointer px-2.5 py-1.5 rounded-xl hover:bg-slate-900 border border-slate-800/60"
              >
                <MessageSquareHeart className="w-3.5 h-3.5 text-indigo-400" />
                Website Feedback
              </button>

              {user && user.role === 'admin' && (
                <Link 
                  to="/admin/dashboard" 
                  className={`text-xs font-extrabold tracking-wide transition flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/80 text-indigo-300 border border-indigo-800/40 hover:bg-indigo-900/60 ${isActive('/admin/dashboard') ? 'border-indigo-500 text-indigo-200' : ''}`}
                >
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                  Admin Vault
                </Link>
              )}

              <span className="h-5 w-px bg-slate-800"></span>

              {/* User Session */}
              {user ? (
                <div className="flex items-center gap-4">
                  <Link to="/profile" className="flex items-center gap-2.5 hover:opacity-90 transition group">
                    {user.profile_image ? (
                      <img 
                        src={user.profile_image} 
                        alt={user.name} 
                        className="w-8 h-8 rounded-full object-cover border border-indigo-500/40 group-hover:border-indigo-400 transition" 
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-950/60 text-indigo-300 flex items-center justify-center font-black text-xs border border-indigo-500/40 group-hover:border-indigo-400 transition">
                        {user.name[0].toUpperCase()}
                      </div>
                    )}
                    <div className="text-left hidden lg:block">
                      <div className="text-xs font-extrabold text-slate-200 leading-none group-hover:text-indigo-300 transition">{user.name}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{user.email}</div>
                    </div>
                  </Link>

                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 px-3.5 py-2 rounded-xl border border-slate-800 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-slate-400" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link 
                    to="/login"
                    className="text-xs font-bold text-slate-300 hover:text-white px-3 py-2 transition"
                  >
                    Sign In
                  </Link>
                  <Link 
                    to="/register"
                    className="text-xs font-extrabold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/20 transition"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-2">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl bg-slate-900 text-slate-300 border border-slate-800"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 pt-3 pb-5 space-y-2 text-left">
            <Link 
              to="/" 
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-300 hover:bg-slate-900"
            >
              Home
            </Link>

            {user && (
              <>
                <Link 
                  to="/dashboard" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-300 hover:bg-slate-900"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/planner" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-sm font-bold text-indigo-400 hover:bg-slate-900"
                >
                  Plan Trip
                </Link>
              </>
            )}

            {user && user.role === 'admin' && (
              <Link 
                to="/admin/dashboard" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-extrabold text-indigo-300 bg-indigo-950/60 border border-indigo-800/40"
              >
                <Shield className="w-4 h-4 text-indigo-400" />
                Admin Vault
              </Link>
            )}

            <hr className="border-slate-900 my-2" />

            {user ? (
              <div className="space-y-3">
                <Link 
                  to="/profile" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-900 transition text-left"
                >
                  {user.profile_image ? (
                    <img 
                      src={user.profile_image} 
                      alt={user.name} 
                      className="w-9 h-9 rounded-full object-cover border border-indigo-500/40" 
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-indigo-950 text-indigo-300 flex items-center justify-center font-bold text-xs">
                      {user.name[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-bold text-slate-200">{user.name}</div>
                    <div className="text-[10px] text-slate-500">{user.email}</div>
                  </div>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full text-center px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link 
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 border border-slate-800 hover:bg-slate-900"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile feedback option */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setFeedbackModalOpen(true);
              }}
              className="flex items-center justify-center gap-2 w-full text-center px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-950/60 text-indigo-300 border border-indigo-800/40 mt-2"
            >
              <MessageSquareHeart className="w-4 h-4 text-indigo-400" />
              Website Feedback
            </button>
          </div>
        )}
      </nav>

      {/* Website Feedback Modal */}
      <WebsiteFeedbackModal 
        isOpen={feedbackModalOpen} 
        onClose={() => setFeedbackModalOpen(false)} 
      />
    </>
  );
}
