import React, { useState } from 'react';
import { Plane, Clock, Briefcase, Utensils } from 'lucide-react';
import { formatTime, formatDuration, formatCurrency } from '../utils/format';

export default function FlightCard({ flight, onSelectFare }) {
  const [expanded, setExpanded] = useState(false);
  const cheapest = flight.fares[0];

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Plane className="h-5 w-5 -rotate-45" />
          </span>
          <div>
            <p className="font-display text-sm font-semibold text-slate-900">{flight.airline.airline_name}</p>
            <p className="text-xs text-slate-400">{flight.flight_number} · {flight.aircraft.aircraft_model}</p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center gap-4 sm:gap-8">
          <div className="text-center">
            <p className="font-display text-lg font-bold text-slate-900">{formatTime(flight.departure_time)}</p>
            <p className="text-xs text-slate-400">{flight.route.source.code}</p>
          </div>
          <div className="flex flex-col items-center gap-1 text-slate-300">
            <Clock className="h-4 w-4" />
            <div className="h-px w-16 bg-slate-200 sm:w-24" />
            <p className="text-[11px] text-slate-400">{formatDuration(flight.route.duration_minutes)}</p>
          </div>
          <div className="text-center">
            <p className="font-display text-lg font-bold text-slate-900">{formatTime(flight.arrival_time)}</p>
            <p className="text-xs text-slate-400">{flight.route.destination.code}</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 sm:items-end">
          <p className="text-xs text-slate-400">From</p>
          <p className="font-display text-xl font-bold text-brand-600">{formatCurrency(cheapest.price, cheapest.currency)}</p>
          <button onClick={() => setExpanded((v) => !v)} className="btn-primary !px-5 !py-2 text-sm">
            {expanded ? 'Hide fares' : 'Select'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="grid gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:grid-cols-3">
          {flight.fares.map((fare) => (
            <button
              key={fare.fare_id}
              disabled={fare.seats_available === 0}
              onClick={() => onSelectFare(flight, fare)}
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-brand-400 hover:shadow-card disabled:opacity-40 disabled:hover:border-slate-200"
            >
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
                {fare.class_name}
              </span>
              <span className="font-display text-lg font-bold text-slate-900">{formatCurrency(fare.price, fare.currency)}</span>
              <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> {fare.baggage_allowance_kg}kg</span>
                {fare.meal_service && <span className="flex items-center gap-1"><Utensils className="h-3.5 w-3.5" /> Meal</span>}
              </div>
              <span className={`text-xs font-medium ${fare.seats_available === 0 ? 'text-rose-500' : fare.seats_available < 6 ? 'text-amber-500' : 'text-emerald-500'}`}>
                {fare.seats_available === 0 ? 'Sold out' : `${fare.seats_available} seats left`}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
