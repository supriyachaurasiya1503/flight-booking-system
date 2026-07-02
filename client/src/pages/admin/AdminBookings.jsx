import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../api/axios';
import { formatCurrency, formatDate } from '../../utils/format';
import LoadingSpinner from '../../components/LoadingSpinner';

const STATUS_STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  cancelled: 'bg-rose-50 text-rose-600',
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/admin/bookings', { params: filter ? { status: filter } : {} })
      .then(({ data }) => setBookings(data.bookings))
      .finally(() => setLoading(false));
  }, [filter]);

  const filtered = bookings.filter(b =>
    !query || b.pnr.toLowerCase().includes(query.toLowerCase()) ||
    b.User?.email?.toLowerCase().includes(query.toLowerCase()) ||
    `${b.User?.first_name} ${b.User?.last_name}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-slate-900 mb-6">All Bookings</h1>

      <div className="flex flex-col gap-3 sm:flex-row mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input value={query} onChange={e => setQuery(e.target.value)} className="input-field pl-9" placeholder="Search by PNR or customer name..." />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="input-field sm:w-44">
          <option value="">All statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-400"><tr>
              <th className="px-4 py-3 text-left">PNR</th><th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Segments</th><th className="px-4 py-3 text-left">Date</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No bookings found.</td></tr>
              ) : filtered.map(b => (
                <tr key={b.booking_id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-brand-600 font-bold">{b.pnr}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{b.User?.first_name} {b.User?.last_name}</p>
                    <p className="text-xs text-slate-400">{b.User?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[b.booking_status]}`}>{b.booking_status}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{formatCurrency(b.total_amount, b.currency)}</td>
                  <td className="px-4 py-3 text-slate-500">{b.Segments?.length || 0} pax</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(b.created_at?.slice(0,10))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
