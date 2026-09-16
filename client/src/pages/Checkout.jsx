import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Plane, User, CreditCard, CheckCircle2, ShieldAlert, ArrowRight, CornerUpLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const { flight, classCode, selectedSeats, fare } = location.state || {};

  // Form states
  const [passengers, setPassengers] = useState(
    (selectedSeats || []).map(seat => ({
      seat_number: seat.seat_number,
      first_name: '',
      last_name: '',
      passport_number: '',
      date_of_birth: '',
      gender: '',
      nationality: ''
    }))
  );

  const [payment, setPayment] = useState({
    cardholder: '',
    card_number: '',
    expiry: '',
    cvv: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [successDetails, setSuccessDetails] = useState(null);

  if (!flight || !selectedSeats || selectedSeats.length === 0) {
    return (
      <div className="max-w-md mx-auto p-12 text-center">
        <div className="text-rose-500 font-bold text-lg">No active checkout session.</div>
        <button onClick={() => navigate('/')} className="mt-4 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold">Return Home</button>
      </div>
    );
  }

  const handlePassengerChange = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const handlePaymentChange = (field, value) => {
    setPayment({ ...payment, [field]: value });
  };

  const totalAmount = selectedSeats.length * (fare.base_price + fare.tax_amount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Simple validation
    for (const p of passengers) {
      if (!p.first_name || !p.last_name || !p.passport_number || !p.date_of_birth || !p.gender || !p.nationality) {
        addToast('Please complete passenger details for all seats', 'error');
        return;
      }
    }

    if (!payment.cardholder || !payment.card_number || !payment.expiry || !payment.cvv) {
      addToast('Please input card transaction details', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post('/api/bookings', {
        flight_instance_id: flight.instance_id,
        class_code: classCode,
        passengers,
        payment_details: payment
      });

      if (response.data.success) {
        // Trigger Canvas Confetti celebration
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });

        setSuccessDetails(response.data);
        setBookingSuccess(true);
        addToast('Booking created successfully!', 'success');
      }
    } catch (error) {
      console.error('Failed to create booking:', error);
      addToast(error.response?.data?.message || 'Error processing reservation.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <AnimatePresence mode="wait">
        {!bookingSuccess ? (
          /* Checkout Forms */
          <motion.div 
            key="checkout-form"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left side: Passenger forms */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <button 
                onClick={() => navigate(-1)} 
                className="flex items-center gap-1 text-slate-500 hover:text-indigo-600 transition font-semibold text-xs uppercase tracking-wider self-start"
              >
                <CornerUpLeft className="w-4 h-4" /> Edit Seat Selections
              </button>

              <h2 className="text-2xl font-extrabold text-navy-800 tracking-tight leading-none mb-1">
                Passenger Details & Checkout
              </h2>
              
              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-6">
                
                {passengers.map((p, idx) => (
                  <div key={idx} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl space-y-4">
                    <h3 className="font-bold text-navy-800 text-sm flex items-center gap-2 pb-3 border-b border-slate-100">
                      <User className="w-4 h-4 text-indigo-500" />
                      Passenger {idx + 1} &mdash; Seat {p.seat_number}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">First Name</label>
                        <input 
                          type="text"
                          value={p.first_name}
                          onChange={(e) => handlePassengerChange(idx, 'first_name', e.target.value)}
                          placeholder="First Name (as in Passport)"
                          className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Name</label>
                        <input 
                          type="text"
                          value={p.last_name}
                          onChange={(e) => handlePassengerChange(idx, 'last_name', e.target.value)}
                          placeholder="Last Name (as in Passport)"
                          className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Passport Number</label>
                        <input 
                          type="text"
                          value={p.passport_number}
                          onChange={(e) => handlePassengerChange(idx, 'passport_number', e.target.value)}
                          placeholder="Passport No."
                          className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Date of Birth</label>
                        <input 
                          type="date"
                          value={p.date_of_birth}
                          onChange={(e) => handlePassengerChange(idx, 'date_of_birth', e.target.value)}
                          className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition text-slate-600"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Gender</label>
                        <select 
                          value={p.gender}
                          onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                          className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition text-slate-600"
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Nationality</label>
                      <input 
                        type="text"
                        value={p.nationality}
                        onChange={(e) => handlePassengerChange(idx, 'nationality', e.target.value)}
                        placeholder="United States, India, United Kingdom, etc."
                        className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                        required
                      />
                    </div>
                  </div>
                ))}

                {/* Mock Card Payment Details */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl space-y-4">
                  <h3 className="font-bold text-navy-800 text-sm flex items-center gap-2 pb-3 border-b border-slate-100">
                    <CreditCard className="w-4 h-4 text-indigo-500" />
                    Payment Details (Test Mode)
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-500">
                    Demo checkout accepts test values. Use card number 4242 4242 4242 4242, expiry 12/30, and CVV 123.
                  </p>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Cardholder Name</label>
                    <input 
                      type="text"
                      name="checkout-cardholder"
                      autoComplete="off"
                      value={payment.cardholder}
                      onChange={(e) => handlePaymentChange('cardholder', e.target.value)}
                      placeholder="CARDHOLDER NAME"
                      className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition font-semibold"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Card Number</label>
                    <input 
                      type="text"
                      name="checkout-card-number"
                      autoComplete="off"
                      inputMode="numeric"
                      value={payment.card_number}
                      onChange={(e) => handlePaymentChange('card_number', e.target.value.replace(/\D/g, '').substr(0,16))}
                      placeholder="•••• •••• •••• ••••"
                      className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition tracking-widest font-semibold"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Expiry (MM/YY)</label>
                      <input 
                        type="text"
                        name="checkout-expiry"
                        autoComplete="off"
                        value={payment.expiry}
                        onChange={(e) => handlePaymentChange('expiry', e.target.value.substr(0,5))}
                        placeholder="MM/YY"
                        className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition tracking-wider font-semibold"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">CVV</label>
                      <input 
                        type="password"
                        name="checkout-cvv"
                        autoComplete="off"
                        inputMode="numeric"
                        value={payment.cvv}
                        onChange={(e) => handlePaymentChange('cvv', e.target.value.replace(/\D/g, '').substr(0,3))}
                        placeholder="•••"
                        className="bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition tracking-widest font-semibold"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold py-4 px-6 rounded-2xl shadow-xl shadow-indigo-600/20 transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? 'Authorizing Mock Transaction...' : `Pay & Book Flight ($${totalAmount})`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right side: Payment summary panel */}
            <div className="lg:col-span-4">
              <div className="bg-[#0b2545] text-white rounded-3xl p-6 shadow-xl sticky top-24 flex flex-col gap-5">
                <h3 className="font-bold text-base flex items-center gap-2 pb-3 border-b border-white/10">
                  <Plane className="w-4 h-4 text-indigo-400" />
                  Order Summary
                </h3>

                <div className="space-y-4 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Flight</span>
                    <span className="font-bold text-white">{flight.airline?.airline_code} {flight.flight_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Class</span>
                    <span className="font-bold text-white">{fare.class_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Seats Selected</span>
                    <span className="font-bold text-white">{selectedSeats.map(s => s.seat_number).join(', ')}</span>
                  </div>
                  <div className="flex justify-between pt-4 border-t border-white/10">
                    <span>Base Price (${fare.base_price} x {selectedSeats.length})</span>
                    <span className="font-bold text-white">${fare.base_price * selectedSeats.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Airport Taxes (${fare.tax_amount} x {selectedSeats.length})</span>
                    <span className="font-bold text-white">${fare.tax_amount * selectedSeats.length}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-xs text-slate-300 uppercase tracking-wider font-bold">Total Fare</span>
                  <span className="text-3xl font-extrabold text-white">${totalAmount}</span>
                </div>

                <div className="text-[10px] text-slate-400 bg-black/25 rounded-2xl p-4 flex flex-col gap-1">
                  <div className="flex items-start gap-1 text-slate-300 font-bold mb-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                    Reservation Cancellation policy
                  </div>
                  <span>Cancellations processed up to 24 hours prior to departure are subject to a 10% administration deduction. Refund balance is settled automatically to the source instrument.</span>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Success Screen */
          <motion.div 
            key="checkout-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto bg-white border border-slate-100 rounded-3xl p-8 md:p-12 text-center shadow-2xl flex flex-col items-center"
          >
            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-full mb-6">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <h2 className="text-3xl font-extrabold text-navy-800 leading-none">Booking Confirmed!</h2>
            <p className="text-slate-500 text-sm mt-2">Your flight ticket reservation is completed successfully.</p>

            {/* PNR display card */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 w-full max-w-sm my-8 flex flex-col items-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Passenger Ticket PNR</span>
              <span className="text-3xl font-extrabold tracking-widest text-indigo-600 uppercase select-all">{successDetails?.pnr}</span>
              <div className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-wider">Total Charged: ${successDetails?.total_amount}</div>
            </div>

            <div className="space-y-4 w-full max-w-xs">
              <button 
                onClick={() => navigate('/dashboard')}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition duration-200"
              >
                Go to Passenger Dashboard
              </button>
              
              <button 
                onClick={() => navigate('/')}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-3.5 px-4 rounded-xl transition"
              >
                Return to Search Home
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export { }
