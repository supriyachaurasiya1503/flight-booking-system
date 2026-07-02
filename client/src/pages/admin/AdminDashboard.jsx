import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Plane, MapPin, Route, CalendarClock, Ticket, Menu, X } from 'lucide-react';
import api from '../../api/axios';
import { formatCurrency } from '../../utils/format';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/airlines', label: 'Airlines', icon: Plane },
  { to: '/admin/airports', label: 'Airports', icon: MapPin },
  { to: '/admin/schedules', label: 'Schedules', icon: CalendarClock },
  { to: '/admin/bookings', label: 'Bookings', icon: Ticket },
];

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-[calc(100vh-72px)]">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-slate-100 bg-white pt-20 shadow-lg transition-transform duration-200 md:static md:translate-x-0 md:shadow-none md:pt-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Admin Panel</p>
          <nav className="space-y-1">
            {NAV.map(({ to, label, icon: Icon, end }) => {
              const active = end ? location.pathname === to : location.pathname.startsWith(to) && to !== '/admin';
              const isExact = to === '/admin' && location.pathname === '/admin';
              const isActive = isExact || (!end && location.pathname.startsWith(to) && to !== '/admin');
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${(to === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(to)) ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-slate-900/40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-slate-50">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-white px-5 py-3 md:hidden">
          <button onClick={() => setSidebarOpen(v => !v)}>{sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <span className="font-display font-semibold text-slate-800">Admin Panel</span>
        </div>
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
