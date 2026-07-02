import React from 'react';

const CLASS_COLORS = {
  Business: 'bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-200',
  'Premium Economy': 'bg-sky-100 border-sky-300 text-sky-700 hover:bg-sky-200',
  Economy: 'bg-emerald-100 border-emerald-300 text-emerald-700 hover:bg-emerald-200',
};

export default function SeatMap({ seats, selectedSeatIds, onToggleSeat, classFilter }) {
  if (!seats || seats.length === 0) {
    return <p className="py-10 text-center text-sm text-slate-400">No seat layout available for this aircraft yet.</p>;
  }

  const visibleSeats = classFilter ? seats.filter((s) => s.class_name === classFilter) : seats;

  const rows = {};
  for (const seat of visibleSeats) {
    if (!rows[seat.seat_row]) rows[seat.seat_row] = [];
    rows[seat.seat_row].push(seat);
  }
  const rowKeys = Object.keys(rows).sort((a, b) => Number(a) - Number(b));

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-4 text-xs text-slate-500">
        <Legend swatch="bg-emerald-100 border-emerald-300" label="Available" />
        <Legend swatch="bg-brand-500 border-brand-600" label="Selected" textWhite />
        <Legend swatch="bg-slate-200 border-slate-300" label="Booked" />
      </div>

      <div className="mx-auto max-w-md space-y-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-4">
        {rowKeys.map((row) => (
          <div key={row} className="flex items-center justify-center gap-1.5">
            <span className="w-6 text-right text-[10px] text-slate-400">{row}</span>
            {['A', 'B', 'C'].map((col) => renderSeat(rows[row].find((s) => s.seat_column === col)))}
            <span className="w-4" />
            {['D', 'E', 'F'].map((col) => renderSeat(rows[row].find((s) => s.seat_column === col)))}
          </div>
        ))}
      </div>
    </div>
  );

  function renderSeat(seat) {
    if (!seat) return <span key={Math.random()} className="h-8 w-8" />;
    const isSelected = selectedSeatIds.includes(seat.seat_id);
    const baseClass = seat.is_booked
      ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
      : isSelected
      ? 'bg-brand-500 border-brand-600 text-white shadow-card'
      : CLASS_COLORS[seat.class_name] || 'bg-slate-100 border-slate-200';

    return (
      <button
        key={seat.seat_id}
        type="button"
        disabled={seat.is_booked}
        onClick={() => onToggleSeat(seat)}
        title={`${seat.seat_number} · ${seat.class_name}${seat.is_window ? ' · Window' : seat.is_aisle ? ' · Aisle' : ''}`}
        className={`flex h-8 w-8 items-center justify-center rounded-md border text-[10px] font-semibold transition ${baseClass}`}
      >
        {seat.seat_column}
      </button>
    );
  }
}

function Legend({ swatch, label, textWhite }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-4 w-4 rounded border ${swatch}`} />
      {label}
    </span>
  );
}
