import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plane, Menu, X, User, LogOut, LayoutDashboard, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from './ConfirmModal';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setConfirmLogout(false);
    setMenuOpen(false);
    navigate('/');
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600'}`;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 text-white">
              <Plane className="h-5 w-5 -rotate-45" />
            </span>
            NextStop
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <NavLink to="/" className={navLinkClass} end>Home</NavLink>
            <NavLink to="/search" className={navLinkClass}>Search Flights</NavLink>
            {isAuthenticated && <NavLink to="/my-bookings" className={navLinkClass}>My Bookings</NavLink>}
            {isAdmin && <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <div className="group relative">
                <button className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-brand-300">
                  <User className="h-4 w-4" /> {user.first_name}
                </button>
                <div className="invisible absolute right-0 mt-2 w-48 rounded-xl border border-slate-100 bg-white p-2 opacity-0 shadow-card transition group-hover:visible group-hover:opacity-100">
                  <Link to="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <Link to="/my-bookings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                    <Ticket className="h-4 w-4" /> My Bookings
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                      <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => setConfirmLogout(true)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-500 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-slate-700 hover:text-brand-600">Sign in</Link>
                <Link to="/register" className="btn-primary !px-5 !py-2.5 text-sm">Sign up</Link>
              </>
            )}
          </div>

          <button className="md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">Home</Link>
              <Link to="/search" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">Search Flights</Link>
              {isAuthenticated && (
                <Link to="/my-bookings" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">My Bookings</Link>
              )}
              {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">Admin</Link>}
              <hr className="border-slate-100" />
              {isAuthenticated ? (
                <>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">Profile</Link>
                  <button onClick={() => setConfirmLogout(true)} className="text-left text-sm font-medium text-rose-500">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">Sign in</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary justify-center text-sm">Sign up</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <ConfirmModal
        open={confirmLogout}
        title="Logout confirmation"
        message="Are you sure you want to logout? You'll need to sign in again to access your account."
        confirmLabel="Yes, logout"
        cancelLabel="Cancel"
        danger
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}
