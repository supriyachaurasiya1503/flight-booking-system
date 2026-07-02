import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PlaneTakeoff, SlidersHorizontal } from 'lucide-react';
import api from '../api/axios';
import SearchForm from '../components/SearchForm';
import FlightCard from '../components/FlightCard';
import { FlightCardSkeleton } from '../components/Skeleton';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

export default function Search() {
  const [searchParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('price');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

  const source = searchParams.get('source') || '';
  const destination = searchParams.get('destination') || '';
  const date = searchParams.get('date') || '';
  const travelClass = searchParams.get('class') || '';

  useEffect(() => {
    if (!source || !destination || !date) return;
    setLoading(true);
    setError('');
    api
      .get('/flights/search', { params: { source, destination, date, class: travelClass || undefined } })
      .then(({ data }) => setFlights(data.flights))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [source, destination, date, travelClass]);

  function handleSelectFare(flight, fare) {
    if (!isAuthenticated) {
      showToast('Please sign in to continue with your booking.', 'info');
      navigate('/login', { state: { from: { pathname: '/booking' } } });
      return;
    }
    navigate('/booking', { state: { flight, fare } });
  }

  const sorted = [...flights].sort((a, b) => {
    if (sortBy === 'price') return a.fares[0].price - b.fares[0].price;
    if (sortBy === 'departure') return a.departure_time.localeCompare(b.departure_time);
    if (sortBy === 'duration') return a.route.duration_minutes - b.route.duration_minutes;
    return 0;
  });

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <SearchForm
        compact
        initial={{ source, destination, date, class: travelClass }}
        onSearch={(p) => navigate(`/search?${new URLSearchParams(p).toString()}`)}
      />

      <div className="mt-8 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            {source} to {destination}
          </h1>
          <p className="text-sm text-slate-500">{date && formatDate(date)}</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option value="price">Cheapest first</option>
            <option value="departure">Earliest departure</option>
            <option value="duration">Shortest duration</option>
          </select>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {loading && [1, 2, 3].map((i) => <FlightCardSkeleton key={i} />)}
        {!loading && error && <div className="card p-8 text-center text-rose-500">{error}</div>}
        {!loading && !error && sorted.length === 0 && (
          <div className="card flex flex-col items-center gap-3 p-12 text-center">
            <PlaneTakeoff className="h-10 w-10 text-slate-300" />
            <p className="font-display font-semibold text-slate-700">No flights found</p>
            <p className="text-sm text-slate-500">Try a different date, route, or fare class.</p>
          </div>
        )}
        {!loading && sorted.map((flight) => (
          <FlightCard key={flight.instance_id} flight={flight} onSelectFare={handleSelectFare} />
        ))}
      </div>
    </div>
  );
}
