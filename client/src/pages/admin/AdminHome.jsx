import React, { useEffect, useState } from 'react';
import { Users, Ticket, Plane, Building2, DollarSign } from 'lucide-react';
import api from '../../api/axios';
import { formatCurrency, formatDate } from '../../utils/format';

export default function AdminHome() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => { setStats(data.stats); setRecent(data.recentBookings); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-400 py-10 text-center">Loading dashboard...</div>;

  const cards = [
    { label: 'Total Customers', value: stats?.userCount, icon: Users, color: 'text-brand-600 bg-brand-50' },
    { label: 'Total Bookings', value: stats?.bookingCount, icon: Ticket, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Flight Schedules', value: stats?.flightCount, icon: Plane, color: 'text-sky-600 bg-sky-50' },
    { label: 'Airlines', value: stats?.airlineCount, icon: Building2, color: 'text-violet-600 bg-violet-50' },
    { label: 'Total Revenue', value: formatCurrency(stats?.revenue || 0), icon: DollarSign, color: 'text-amber-600 bg-amber-50', wide: true },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-slate-900 mb-6">Dashboard Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {cards.filter(c => !c.wide).map(c => (
          <div key={c.label} className="card p-5 flex items-center gap-4">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${c.color}`}><c.icon className="h-6 w-6" /></span>
            <div>
              <p className="text-2xl font-display font-bold text-slate-900">{c.value}</p>
              <p className="text-xs text-slate-400">{c.label}</p>
            </div>
          </div>
        ))}
        {cards.filter(c => c.wide).map(c => (
          <div key={c.label} className="card p-5 flex items-center gap-4 sm:col-span-2 lg:col-span-4">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${c.color}`}><c.icon className="h-6 w-6" /></span>
            <div>
              <p className="text-2xl font-display font-bold text-slate-900">{c.value}</p>
              <p className="text-xs text-slate-400">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-display font-semibold text-slate-900 mb-4">Recent Bookings</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-xs text-left text-slate-400 border-b border-slate-100">
              <th className="pb-2 pr-4">PNR</th><th className="pb-2 pr-4">Customer</th>
              <th className="pb-2 pr-4">Status</th><th className="pb-2 pr-4">Amount</th><th className="pb-2">Date</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-50">
              {recent.map(b => (
                <tr key={b.booking_id}>
                  <td className="py-2 pr-4 font-mono text-xs text-brand-600">{b.pnr}</td>
                  <td className="py-2 pr-4">{b.User?.first_name} {b.User?.last_name}</td>
                  <td className="py-2 pr-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${b.booking_status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : b.booking_status === 'cancelled' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'}`}>
                      {b.booking_status}
                    </span>
                  </td>
                  <td className="py-2 pr-4 font-medium">{formatCurrency(b.total_amount, b.currency)}</td>
                  <td className="py-2 text-slate-400">{formatDate(b.created_at?.slice(0,10))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
