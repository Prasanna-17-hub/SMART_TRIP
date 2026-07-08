import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Compass, Moon, Sun, Menu, X, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
      document.documentElement.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 font-black text-xl text-slate-800 dark:text-slate-100 tracking-tight">
              <div className="bg-indigo-600 dark:bg-violet-600 p-2 rounded-lg text-white">
                <Compass className="w-6 h-6 animate-spin-slow" />
              </div>
              <span>SmartTrip<span className="text-indigo-600 dark:text-violet-500 font-medium">Planner</span></span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              className={`text-sm font-semibold tracking-wide ${isActive('/') ? 'text-indigo-650 dark:text-violet-400' : 'text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
            >
              Home
            </Link>

            
            {user && (
              <>
                <Link 
                  to="/dashboard" 
                  className={`text-sm font-semibold tracking-wide ${isActive('/dashboard') ? 'text-indigo-650 dark:text-violet-400' : 'text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
                >
                  Dashboard
                </Link>
                <Link 
                  to="/planner" 
                  className={`text-sm font-semibold tracking-wide ${isActive('/planner') ? 'text-indigo-650 dark:text-violet-400' : 'text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
                >
                  Plan Trip
                </Link>
                {user.role === 'admin' && (
                  <Link 
                    to="/destinations" 
                    className={`text-sm font-semibold tracking-wide ${isActive('/destinations') ? 'text-indigo-650 dark:text-violet-400' : 'text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
                  >
                    Manage Places
                  </Link>
                )}
              </>
            )}



            <span className="h-6 w-px bg-slate-200 dark:bg-slate-800"></span>

            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* User Session */}
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 hover:opacity-85 transition group">
                  {user.profile_image ? (
                    <img 
                      src={user.profile_image} 
                      alt={user.name} 
                      className="w-8 h-8 rounded-full object-cover border border-indigo-200 dark:border-violet-800 group-hover:border-indigo-500 transition" 
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-violet-900/40 text-indigo-700 dark:text-violet-300 flex items-center justify-center font-bold text-sm border border-indigo-200 dark:border-violet-800 group-hover:border-indigo-500 transition">
                      {user.name[0].toUpperCase()}
                    </div>
                  )}
                  <div className="text-left hidden lg:block">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-none group-hover:text-indigo-650 dark:group-hover:text-violet-405 transition">{user.name}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{user.email}</div>
                  </div>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 py-2 rounded-lg transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link 
                  to="/login"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 px-3 py-2"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register"
                  className="text-sm font-semibold bg-indigo-600 dark:bg-violet-600 hover:bg-indigo-700 dark:hover:bg-violet-700 text-white px-4 py-2 rounded-lg shadow-sm transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-4 space-y-2">
          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900"
          >
            Home
          </Link>

          {user && (
            <>
              <Link 
                to="/dashboard" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                Dashboard
              </Link>
              <Link 
                to="/planner" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                Plan Trip
              </Link>
              {user.role === 'admin' && (
                <Link 
                  to="/destinations" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900"
                >
                  Manage Places
                </Link>
              )}
            </>
          )}



          <hr className="border-slate-100 dark:border-slate-900 my-2" />

          {user ? (
            <div className="space-y-2">
              <Link 
                to="/profile" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition text-left"
              >
                {user.profile_image ? (
                  <img 
                    src={user.profile_image} 
                    alt={user.name} 
                    className="w-10 h-10 rounded-full object-cover border border-indigo-200 dark:border-violet-800" 
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-violet-900/40 text-indigo-700 dark:text-violet-300 flex items-center justify-center font-bold">
                    {user.name[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-slate-850 dark:text-slate-250">{user.name}</div>
                  <div className="text-xs text-slate-500">{user.email}</div>
                </div>
              </Link>
              <button 
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full text-center px-4 py-2.5 rounded-lg text-base font-bold bg-slate-105 hover:bg-slate-205 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link 
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2.5 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                Sign In
              </Link>
              <Link 
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2.5 rounded-lg text-base font-semibold bg-indigo-600 dark:bg-violet-600 text-white shadow-sm hover:bg-indigo-700 dark:hover:bg-violet-700"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
