import React from 'react';
import { Compass, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-slate-950 text-slate-400 py-12 border-t border-slate-800/80 transition-colors duration-300 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Brand Column */}
          <div className="space-y-4 col-span-1 md:col-span-1">
            <div className="flex items-center gap-2.5 font-black text-xl text-white tracking-tight">
              <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2 rounded-xl text-white">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg">Smart<span className="text-indigo-400 font-medium">Trip</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate budget-friendly, highly optimized travel itineraries globally. Simplify your travel logistics in seconds.
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white tracking-wider uppercase">Application</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/" className="hover:text-indigo-400 transition">Home</a></li>
              <li><a href="/planner" className="hover:text-indigo-400 transition">Trip Planner Wizard</a></li>
              <li><a href="/dashboard" className="hover:text-indigo-400 transition">User Dashboard</a></li>
            </ul>
          </div>

          {/* Technologies Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white tracking-wider uppercase">Built With</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>React.js & Tailwind CSS</li>
              <li>Standalone Client AI Engine</li>
              <li>Leaflet Interactive Maps</li>
              <li>Recharts Financial Analytics</li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white tracking-wider uppercase">Contact</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-indigo-400" /> support@smarttrip.com</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-indigo-400" /> +1 (555) 234-5678</li>
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-indigo-400" /> San Francisco, CA, USA</li>
            </ul>
          </div>

        </div>

        <hr className="border-slate-900 my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} SmartTrip Planner. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> by Prasanna R
          </p>
        </div>
      </div>
    </footer>
  );
}
