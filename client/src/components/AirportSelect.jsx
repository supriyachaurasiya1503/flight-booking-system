import React, { useState, useRef, useEffect } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';

export default function AirportSelect({ label, icon, airports, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selected = airports.find((a) => a.airport_code === value);
  const filtered = airports.filter((a) => {
    const q = query.toLowerCase();
    return (
      a.city.toLowerCase().includes(q) ||
      a.airport_name.toLowerCase().includes(q) ||
      a.airport_code.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={ref} className="relative">
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {icon} {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="input-field flex items-center justify-between text-left"
      >
        <span className={selected ? 'text-slate-800' : 'text-slate-400'}>
          {selected ? `${selected.city} (${selected.airport_code})` : placeholder}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or airport"
            className="w-full border-b border-slate-100 px-4 py-3 text-sm outline-none"
          />
          <div className="max-h-60 overflow-y-auto">
            {filtered.length === 0 && (
              <p className="px-4 py-3 text-sm text-slate-400">No airports found.</p>
            )}
            {filtered.map((a) => (
              <button
                key={a.airport_id}
                type="button"
                onClick={() => {
                  onChange(a.airport_code);
                  setOpen(false);
                  setQuery('');
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-slate-50"
              >
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  <span className="font-medium text-slate-800">{a.city}</span>{' '}
                  <span className="text-slate-400">({a.airport_code})</span>
                  <br />
                  <span className="text-xs text-slate-400">{a.airport_name}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
