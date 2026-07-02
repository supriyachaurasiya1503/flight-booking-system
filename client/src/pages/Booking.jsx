import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { User, CreditCard, CheckCircle2, Plane, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import SeatMap from '../components/SeatMap';
import { formatCurrency, formatTime, formatDate, formatDuration } from '../utils/format';
import { useToast } from '../context/ToastContext';

const STEPS = ['Passenger Details', 'Select Seat', 'Payment', 'Confirmed'];

export default function Booking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { flight, fare } = location.state || {};

  const [step, setStep] = useState(0);
  const [passenger, setPassenger] = useState({ first_name: '', last_name: '', passport_number: '', date_of_birth: '', gender: '', nationality: '' });
  const [seats, setSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [booking, setBooking] = useState(null);
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [paying, setPaying] = useState(false);
  const [booking_loading, setBookingLoading] = useState(false);

  useEffect(() => {
    if (!flight) { navigate('/search'); return; }
    if (step === 1) {
      setLoadingSeats(true);
      api.get(`/flights/instance/${flight.instance_id}/seats`, { params: { class_id: fare?.class_id } })
        .then(({ data }) => setSeats(data.seats))
        .catch(() => showToast('Could not load seat map.', 'error'))
        .finally(() => setLoadingSeats(false));
    }
  }, [step]);

  if (!flight || !fare) return null;

  function updatePassenger(k, v) { setPassenger(p => ({ ...p, [k]: v })); }
  function updateCard(k, v) { setCard(c => ({ ...c, [k]: v })); }

  function handlePassengerNext(e) {
    e.preventDefault();
    if (!passenger.first_name || !passenger.last_name) {
      showToast('First and last name are required.', 'error'); return;
    }
    setStep(1);
  }

  function handleSeatNext() {
    if (!selectedSeat) { showToast('Please select a seat to continue.', 'error'); return; }
    setStep(2);
  }

  async function handleBookAndPay(e) {
    e.preventDefault();
    if (!card.name || !card.number || !card.expiry || !card.cvv) {
      showToast('Please fill in all card details.', 'error'); return;
    }
    setPaying(true);
    try {
      const { data: bookData } = await api.post('/bookings', {
        instance_id: flight.instance_id,
        passengers: [{ ...passenger, seat_id: selectedSeat.seat_id, fare_id: fare.fare_id }]
      });
      const bId = bookData.booking.booking_id;
      const { data: payData } = await api.post(`/payments/${bId}/pay`, { payment_method: 'card', card_last4: card.number });
      setBooking(payData.booking);
      setStep(3);
      showToast('Booking confirmed! Have a great flight.', 'success');
    } catch (err) {
      showToast(err.message || 'Payment failed. Please try again.', 'error');
    } finally {
      setPaying(false);
    }
  }

  const totalPrice = fare.price;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display text-2xl font-bold text-slate-900 mb-8">Complete Your Booking</h1>

      {/* Stepper */}
      <div className="flex items-center mb-10">
        {STEPS.map((label, idx) => (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-1">
              <div className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                idx < step ? 'bg-emerald-500 text-white' : idx === step ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'
              }`}>
                {idx < step ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
              </div>
              <span className={`hidden text-xs sm:block ${idx === step ? 'font-semibold text-brand-600' : 'text-slate-400'}`}>{label}</span>
            </div>
            {idx < STEPS.length - 1 && <div className={`mx-2 h-px flex-1 ${idx < step ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      {/* Flight summary bar */}
      {step < 3 && (
        <div className="card mb-6 flex flex-wrap items-center gap-4 p-4">
          <Plane className="h-5 w-5 text-brand-500 -rotate-45" />
          <span className="font-display font-semibold text-slate-800">{flight.flight_number}</span>
          <span className="text-sm text-slate-500">{flight.airline.airline_name}</span>
          <ArrowRight className="h-4 w-4 text-slate-300" />
          <span className="text-sm">{formatTime(flight.departure_time)} → {formatTime(flight.arrival_time)}</span>
          <span className="ml-auto rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">{fare.class_name}</span>
          <span className="font-display text-lg font-bold text-brand-600">{formatCurrency(totalPrice, fare.currency)}</span>
        </div>
      )}

      {/* Step 0 – Passenger details */}
      {step === 0 && (
        <form onSubmit={handlePassengerNext} className="card p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
            <User className="h-5 w-5 text-brand-500" /> Passenger Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">First Name *</label>
              <input required value={passenger.first_name} onChange={e => updatePassenger('first_name', e.target.value)} className="input-field" placeholder="Jane" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Last Name *</label>
              <input required value={passenger.last_name} onChange={e => updatePassenger('last_name', e.target.value)} className="input-field" placeholder="Doe" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Passport Number</label>
              <input value={passenger.passport_number} onChange={e => updatePassenger('passport_number', e.target.value)} className="input-field" placeholder="P1234567" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Date of Birth</label>
              <input type="date" value={passenger.date_of_birth} onChange={e => updatePassenger('date_of_birth', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Gender</label>
              <select value={passenger.gender} onChange={e => updatePassenger('gender', e.target.value)} className="input-field">
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Nationality</label>
              <input value={passenger.nationality} onChange={e => updatePassenger('nationality', e.target.value)} className="input-field" placeholder="Indian" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary">Continue to Seat Selection</button>
          </div>
        </form>
      )}

      {/* Step 1 – Seat selection */}
      {step === 1 && (
        <div className="card p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-900">Select Your Seat</h2>
          {loadingSeats ? (
            <div className="py-10 text-center text-sm text-slate-400">Loading seat map...</div>
          ) : (
            <SeatMap
              seats={seats}
              selectedSeatIds={selectedSeat ? [selectedSeat.seat_id] : []}
              onToggleSeat={(seat) => setSelectedSeat(selectedSeat?.seat_id === seat.seat_id ? null : seat)}
              classFilter={fare.class_name}
            />
          )}
          {selectedSeat && (
            <div className="rounded-xl bg-brand-50 p-3 text-sm text-brand-700">
              Selected: <strong>Seat {selectedSeat.seat_number}</strong>
              {selectedSeat.is_window && ' · Window'}{selectedSeat.is_aisle && ' · Aisle'}{selectedSeat.is_emergency_exit && ' · Emergency exit row'}
            </div>
          )}
          <div className="flex justify-between">
            <button onClick={() => setStep(0)} className="btn-secondary">Back</button>
            <button onClick={handleSeatNext} className="btn-primary">Continue to Payment</button>
          </div>
        </div>
      )}

      {/* Step 2 – Payment */}
      {step === 2 && (
        <form onSubmit={handleBookAndPay} className="card p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-brand-500" /> Payment Details
          </h2>
          <div className="rounded-xl bg-slate-50 p-4 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Passenger</span><span className="font-medium">{passenger.first_name} {passenger.last_name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Seat</span><span className="font-medium">{selectedSeat?.seat_number} ({fare.class_name})</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Base Fare</span><span>{formatCurrency(fare.base_price, fare.currency)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Taxes & Fees</span><span>{formatCurrency(fare.tax_amount, fare.currency)}</span></div>
            <hr className="border-slate-200" />
            <div className="flex justify-between font-display font-bold text-slate-900"><span>Total</span><span className="text-brand-600">{formatCurrency(totalPrice, fare.currency)}</span></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Cardholder Name</label>
              <input required value={card.name} onChange={e => updateCard('name', e.target.value)} className="input-field" placeholder="Jane Doe" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Card Number</label>
              <input required maxLength={19} value={card.number} onChange={e => updateCard('number', e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim())} className="input-field" placeholder="4111 1111 1111 1111" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Expiry (MM/YY)</label>
              <input required maxLength={5} value={card.expiry} onChange={e => updateCard('expiry', e.target.value)} className="input-field" placeholder="12/28" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">CVV</label>
              <input required maxLength={4} value={card.cvv} onChange={e => updateCard('cvv', e.target.value.replace(/\D/g,''))} className="input-field" placeholder="123" type="password" />
            </div>
          </div>
          <p className="text-xs text-slate-400">This is a mock payment — no real charge will occur.</p>
          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(1)} className="btn-secondary">Back</button>
            <button type="submit" disabled={paying} className="btn-primary">
              {paying ? 'Processing...' : `Pay ${formatCurrency(totalPrice, fare.currency)}`}
            </button>
          </div>
        </form>
      )}

      {/* Step 3 – Confirmed */}
      {step === 3 && booking && (
        <div className="card flex flex-col items-center gap-5 p-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Booking Confirmed!</h2>
          <p className="text-slate-500">Your booking reference is</p>
          <span className="rounded-xl bg-brand-50 px-6 py-3 font-display text-3xl font-extrabold tracking-widest text-brand-600">{booking.pnr}</span>
          <div className="mt-2 space-y-1 text-sm text-slate-500">
            <p>{flight.airline.airline_name} · {flight.flight_number}</p>
            <p>{flight.route.source.city} → {flight.route.destination.city}</p>
            <p>{formatDate(flight.flight_date)} · {formatTime(flight.departure_time)}</p>
            <p>Seat {selectedSeat?.seat_number} · {fare.class_name}</p>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => navigate('/my-bookings')} className="btn-primary">View My Bookings</button>
            <button onClick={() => navigate('/search')} className="btn-secondary">Search More Flights</button>
          </div>
        </div>
      )}
    </div>
  );
}
