import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, ArrowLeftRight, Search } from 'lucide-react';
import api from '../api/axios';
import AirportSelect from './AirportSelect';
import { useToast } from '../context/ToastContext';

const today = new Date().toISOString().slice(0, 10);

export default function SearchForm({ initial = {}, onSearch, compact = false }) {
  const [airports, setAirports] = useState([]);
  const [source, setSource] = useState(initial.source || '');
  const [destination, setDestination] = useState(initial.destination || '');
  const [date, setDate] = useState(initial.date || today);
  const [travelClass, setTravelClass] = useState(initial.class || '');
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/airports').then(({ data }) => setAirports(data.airports)).catch(() => {});
  }, []);

  function swap() {
    setSource(destination);
    setDestination(source);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!source || !destination) {
      showToast('Please select both a departure and destination city.', 'error');
      return;
    }
    if (source === destination) {
      showToast('Departure and destination cities must be different.', 'error');
      return;
    }
    const params = { source, destination, date, class: travelClass };
    if (onSearch) {
      onSearch(params);
    } else {
      const qs = new URLSearchParams(params).toString();
      navigate(`/search?${qs}`);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`card relative grid gap-4 p-6 ${compact ? 'sm:grid-cols-5 sm:items-end' : 'sm:grid-cols-2'}`}
    >
      <div className="relative sm:col-span-1">
        <AirportSelect
          label="From"
          icon={<MapPin className="h-3.5 w-3.5 text-brand-500" />}
          airports={airports}
          value={source}
          onChange={setSource}
          placeholder="Select departure"
        />
      </div>

      {!compact && (
        <button
          type="button"
          onClick={swap}
          className="absolute left-1/2 top-[34px] z-10 hidden -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-400 p-2 text-white shadow-card sm:flex"
          aria-label="Swap source and destination"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
      )}

      <div className="sm:col-span-1">
        <AirportSelect
          label="To"
          icon={<MapPin className="h-3.5 w-3.5 text-brand-500" />}
          airports={airports}
          value={destination}
          onChange={setDestination}
          placeholder="Select destination"
        />
      </div>

      <div className={compact ? 'sm:col-span-1' : 'sm:col-span-2'}>
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <Calendar className="h-3.5 w-3.5 text-brand-500" /> Departure date
        </label>
        <input
          type="date"
          min={today}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input-field"
        />
      </div>

      {compact && (
        <div className="sm:col-span-1">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Class</label>
          <select value={travelClass} onChange={(e) => setTravelClass(e.target.value)} className="input-field">
            <option value="">Any class</option>
            <option value="ECO">Economy</option>
            <option value="PEC">Premium Economy</option>
            <option value="BUS">Business</option>
          </select>
        </div>
      )}

      <button type="submit" className={`btn-primary ${compact ? 'sm:col-span-1' : 'sm:col-span-2'}`}>
        <Search className="h-4 w-4" /> Search Flights
      </button>

      {!compact && (
        <p className="flex items-center gap-4 text-xs text-slate-400 sm:col-span-2">
          <Dot color="bg-emerald-400" /> Real-time updates
          <Dot color="bg-brand-400" /> Best price
          <Dot color="bg-violet-400" /> Secure booking
        </p>
      )}
    </form>
  );
}

function Dot({ color }) {
  return <span className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${color}`} />;
}
