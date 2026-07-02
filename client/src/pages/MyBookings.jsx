import React, { useEffect, useState } from 'react';
import { Ticket, XCircle, CheckCircle2, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate, formatTime } from '../utils/format';
import { useToast } from '../context/ToastContext';

const STATUS_STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  cancelled: 'bg-rose-50 text-rose-600 border-rose-200',
};

const STATUS_ICONS = {
  confirmed: <CheckCircle2 className="h-4 w-4" />,
  pending: <Clock className="h-4 w-4" />,
  cancelled: <XCircle className="h-4 w-4" />,
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/bookings/my')
      .then(({ data }) => setBookings(data.bookings))
      .catch(() => showToast('Could not load your bookings.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  async function handleCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.post(`/bookings/${cancelTarget}/cancel`, { reason: 'Cancelled by passenger' });
      setBookings(prev => prev.map(b => b.booking_id === cancelTarget ? data.booking : b));
      showToast('Booking cancelled. Refund processed if applicable.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not cancel booking.', 'error');
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  }

  if (loading) return <LoadingSpinner label="Loading your bookings..." />;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Ticket className="h-6 w-6 text-brand-500" />
        <h1 className="font-display text-2xl font-bold text-slate-900">My Bookings</h1>
        <span className="ml-auto rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-600">{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</span>
      </div>

      {bookings.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 p-16 text-center">
          <Ticket className="h-12 w-12 text-slate-200" />
          <p className="font-display font-semibold text-slate-600">No bookings yet</p>
          <p className="text-sm text-slate-400">Search for flights and book your first trip!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => <BookingRow key={b.booking_id} booking={b} onCancel={() => setCancelTarget(b.booking_id)} />)}
        </div>
      )}

      <ConfirmModal
        open={!!cancelTarget}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? Any eligible refund will be processed automatically."
        confirmLabel={cancelling ? 'Cancelling...' : 'Yes, Cancel'}
        cancelLabel="Keep Booking"
        danger
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}

function BookingRow({ booking, onCancel }) {
  const [open, setOpen] = useState(false);
  const seg = booking.Segments?.[0];
  const fi = seg?.FlightInstance;
  const schedule = fi?.Schedule;
  const route = schedule?.Route;
  const airline = schedule?.Airline;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 font-display text-sm font-bold">
            {booking.pnr}
          </div>
          <div>
            <p className="font-display font-semibold text-slate-900">
              {route?.SourceAirport?.city || '—'} → {route?.DestinationAirport?.city || '—'}
            </p>
            <p className="text-xs text-slate-400">
              {airline?.airline_name} · {formatDate(fi?.flight_date)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[booking.booking_status]}`}>
            {STATUS_ICONS[booking.booking_status]} {booking.booking_status}
          </span>
          <span className="font-display font-bold text-slate-900">{formatCurrency(booking.total_amount, booking.currency)}</span>
          <button onClick={() => setOpen(v => !v)} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50">
            {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-slate-50 p-5 space-y-4">
          {booking.Segments?.map(seg => {
            const fi = seg.FlightInstance;
            const sch = fi?.Schedule;
            return (
              <div key={seg.booking_passenger_id} className="grid gap-2 text-sm sm:grid-cols-3">
                <div><span className="text-slate-400">Passenger</span><p className="font-medium">{seg.Passenger?.first_name} {seg.Passenger?.last_name}</p></div>
                <div><span className="text-slate-400">Flight</span><p className="font-medium">{sch?.flight_number} · {seg.SeatClass?.class_name}</p></div>
                <div><span className="text-slate-400">Seat</span><p className="font-medium">{seg.Seat?.seat_number}</p></div>
                <div><span className="text-slate-400">Departure</span><p className="font-medium">{formatTime(sch?.departure_time)}</p></div>
                <div><span className="text-slate-400">Arrival</span><p className="font-medium">{formatTime(sch?.arrival_time)}</p></div>
                <div><span className="text-slate-400">Gate</span><p className="font-medium">{fi?.gate_number || '—'}</p></div>
              </div>
            );
          })}

          {booking.Payment && (
            <div className="rounded-lg bg-white border border-slate-100 p-3 text-xs text-slate-500 space-y-1">
              <p><strong>Payment:</strong> {booking.Payment.payment_method} · {booking.Payment.payment_status} · {booking.Payment.transaction_id}</p>
            </div>
          )}

          {booking.booking_status !== 'cancelled' && (
            <div className="flex justify-end">
              <button onClick={onCancel} className="text-sm font-semibold text-rose-500 hover:underline flex items-center gap-1">
                <XCircle className="h-4 w-4" /> Cancel Booking
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
