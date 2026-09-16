import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plane, User, LogOut, LayoutDashboard, Settings, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setShowLogoutModal(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 px-6 py-3 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-sky-500 p-2 rounded-xl text-white group-hover:scale-105 transition-transform duration-200 shadow-lg shadow-sky-500/20">
            <Plane className="w-5 h-5 -rotate-45" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-sky-600">
            NextStop
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link 
            to="/" 
            className={`relative py-2 text-sm font-semibold transition-colors ${isActive('/') ? 'text-sky-600 after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-sky-500' : 'text-slate-600 hover:text-sky-600'}`}
          >
            Home
          </Link>
          <a 
            href="/#faq" 
            className="py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-sky-600"
          >
            Support
          </a>
          
          {user && (
            <Link 
              to="/dashboard" 
                className={`text-sm font-medium flex items-center gap-1.5 transition-colors ${isActive('/dashboard') ? 'text-sky-600' : 'text-slate-600 hover:text-sky-600'}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link 
              to="/admin" 
                className={`text-sm font-medium flex items-center gap-1.5 transition-colors ${isActive('/admin') ? 'text-sky-600' : 'text-slate-600 hover:text-sky-600'}`}
            >
              <Settings className="w-4 h-4" />
              Admin
            </Link>
          )}
        </div>

        {/* Right CTA */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs bg-slate-100 text-slate-600 py-1.5 px-3 rounded-full font-medium flex items-center gap-1 border border-slate-200">
                <User className="w-3.5 h-3.5" />
                {user.first_name}
              </span>
              <button 
                onClick={() => setShowLogoutModal(true)}
                className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition duration-200 hover:from-sky-600 hover:to-indigo-600"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <Link 
              to="/login"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-5 rounded-xl transition duration-200 shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 hover:bg-slate-50 rounded-lg text-slate-600"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-4 pt-4 border-t border-slate-100 flex flex-col gap-4"
          >
            <Link 
              to="/" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-slate-600 hover:text-indigo-600 py-1"
            >
              Home
            </Link>
            <a 
              href="/#faq" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-slate-600 hover:text-indigo-600 py-1"
            >
              Support
            </a>
            {user && (
              <Link 
                to="/dashboard" 
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-600 hover:text-indigo-600 py-1"
              >
                Dashboard
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link 
                to="/admin" 
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-600 hover:text-indigo-600 py-1"
              >
                Admin
              </Link>
            )}
            
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-3">
              {user ? (
                <>
                  <div className="text-sm text-slate-600 font-medium px-1 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-indigo-600" />
                    Logged in as {user.first_name} {user.last_name}
                  </div>
                  <button 
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setShowLogoutModal(true);
                    }}
                    className="w-full text-center bg-rose-50 hover:bg-rose-100 text-rose-600 py-2.5 rounded-xl font-medium transition"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link 
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-medium transition"
                >
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide 23: Logout Confirmation Modal */}
      {createPortal(<AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Modal Card */}
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative z-10 flex w-full max-w-[430px] flex-col items-center overflow-hidden rounded-[2rem] border border-white/80 bg-white p-7 text-center shadow-[0_28px_80px_rgba(15,23,42,0.28)] sm:p-9"
            >
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-sky-400 via-indigo-500 to-violet-500" />

              {/* Logout Icon */}
              <div className="mb-5 mt-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-100 text-indigo-600 shadow-inner shadow-indigo-100">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm">
                  <LogOut className="h-5 w-5 rotate-180" />
                </div>
              </div>

              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-indigo-500">Account security</p>
              <h3 className="mb-3 text-2xl font-extrabold tracking-tight text-navy-800">Logout Confirmation</h3>
              <p className="mb-8 max-w-sm text-sm leading-6 text-slate-500">
                Are you sure you want to log out? You will need to sign in again to access your account.
              </p>

              {/* Action Buttons */}
              <div className="grid w-full grid-cols-2 gap-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-slate-600 transition duration-200 hover:border-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition duration-200 hover:from-indigo-700 hover:to-violet-700"
                >
                  Yes, Logout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>, document.body)}
    </nav>
  );
}
