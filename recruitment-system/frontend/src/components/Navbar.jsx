import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { hr, logout } = useAuth();
  const location = useLocation();

  if (!hr) return null;

  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="bg-slate-950/80 sticky top-0 z-50 backdrop-blur-lg border-b border-slate-800/80 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 font-semibold">
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center gap-2 group">
              <div className="h-9 w-9 bg-gradient-to-tr from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center font-bold text-base text-slate-950 shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-all duration-300">
                AG
              </div>
              <span className="font-black text-lg tracking-wider bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent group-hover:opacity-90 transition-all duration-300">
                ANTIGRAVITY AI
              </span>
            </Link>
            <div className="hidden md:flex ml-10 items-baseline space-x-1">
              <Link
                to="/dashboard"
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  isActive('/dashboard')
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/jobs"
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  isActive('/jobs')
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
                }`}
              >
                Jobs
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-white leading-tight">{hr.name}</div>
              <div className="text-xs text-slate-400 font-medium">{hr.email}</div>
            </div>
            <button
              onClick={logout}
              className="px-4 py-1.5 rounded-lg text-sm font-bold border border-slate-700 bg-slate-905 hover:bg-rose-950/20 hover:border-rose-500/30 hover:text-rose-400 text-slate-300 transition-all duration-350 cursor-pointer shadow-md"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
export { Navbar };
