import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Calendar, ShieldCheck, RefreshCw, XCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function Dashboard() {
  const { addToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cancellation states
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [rescheduleBooking, setRescheduleBooking] = useState(null);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);
  const [airports, setAirports] = useState([]);
  const [rescheduleForm, setRescheduleForm] = useState({ requested_date: '', requested_from: '', requested_to: '', notes: '' });

  const fetchMyBookings = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/bookings/my-bookings');
      if (response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (error) {
      console.error('Failed to load user bookings:', error);
      addToast('Error loading booking history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
    axios.get('/api/flights/airports')
      .then((response) => {
        if (response.data.success) setAirports(response.data.airports);
      })
      .catch((error) => console.error('Failed to load airports:', error));
  }, []);

  const handleCancelClick = (booking) => {
    setCancellingBooking(booking);
  };

  const handleCancelConfirm = async () => {
    if (!cancellingBooking) return;
    
    setCancelLoading(true);
    try {
      const response = await axios.post(`/api/bookings/${cancellingBooking._id}/cancel`);
      if (response.data.success) {
        addToast(`Ticket cancelled. Refund of $${response.data.refund_amount.toFixed(2)} processed!`, 'success');
        setCancellingBooking(null);
        fetchMyBookings(); // Reload list
      }
    } catch (error) {
      console.error('Cancellation failed:', error);
      addToast('Failed to cancel ticket', 'error');
    } finally {
      setCancelLoading(false);
    }
  };

  const handleRescheduleSubmit = async (event) => {
    event.preventDefault();
    if (!rescheduleBooking) return;
    setRescheduleLoading(true);
    try {
      const response = await axios.post(`/api/bookings/${rescheduleBooking._id}/reschedule-request`, rescheduleForm);
      if (response.data.success) {
        addToast('Reschedule request sent to the admin team.', 'success');
        setRescheduleBooking(null);
        setRescheduleForm({ requested_date: '', requested_from: '', requested_to: '', notes: '' });
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to submit reschedule request', 'error');
    } finally {
      setRescheduleLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-800 tracking-tight">Your Boarding Passes</h2>
          <p className="text-slate-400 text-xs mt-1">View active ticket reservations, cancellation histories, and print itineraries.</p>
        </div>
        
        <button 
          onClick={fetchMyBookings}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-500 hover:text-indigo-600 transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-lg flex flex-col items-center">
          <div className="bg-indigo-50 text-indigo-600 p-4 rounded-full mb-4">
            <Plane className="w-10 h-10 -rotate-45" />
          </div>
          <h3 className="text-xl font-bold text-navy-800">No bookings yet</h3>
          <p className="text-slate-400 text-xs leading-relaxed max-w-sm mt-2">
            You don't have any tickets booked yet. When you complete a flight purchase, your tickets will appear here!
          </p>
        </div>
      ) : (
        /* Booking list container */
        <div className="flex flex-col gap-8">
          {bookings.map((booking) => {
            const flight = booking.flight_instance_id;
            const sched = flight.schedule_id;
            const fromCode = sched.route_id?.source_airport_id?.airport_code || 'JFK';
            const fromCity = sched.route_id?.source_airport_id?.city || 'New York';
            const toCode = sched.route_id?.destination_airport_id?.airport_code || 'LHR';
            const toCity = sched.route_id?.destination_airport_id?.city || 'London';
            
            return (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100 flex flex-col"
              >
                
                {/* Boarding Pass header */}
                <div className={`p-5 text-white flex items-center justify-between ${
                  booking.booking_status === 'Cancelled' ? 'bg-slate-700' : 'bg-[#0b2545]'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="bg-white/10 p-2 rounded-xl">
                      <Plane className="w-4 h-4 -rotate-45" />
                    </div>
                    <span className="text-sm font-extrabold tracking-wider">{sched.airline_id?.airline_name || 'Airline'} &mdash; Flight {sched.flight_number}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                      booking.booking_status === 'Cancelled' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {booking.booking_status}
                    </span>
                    <span className="text-xs font-bold bg-white/15 py-1 px-3 rounded-lg uppercase tracking-widest select-all">
                      PNR: {booking.pnr}
                    </span>
                  </div>
                </div>

                {/* Ticket Details Boarding Pass Layout */}
                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  
                  {/* Route information */}
                  <div className="md:col-span-8 flex items-center justify-between gap-4">
                    <div className="text-left">
                      <div className="text-3xl font-extrabold text-navy-800">{fromCode}</div>
                      <div className="text-xs text-slate-400 font-bold mt-1">{fromCity}</div>
                      <div className="text-xs font-extrabold text-indigo-600 mt-2">{sched.departure_time}</div>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center relative px-4">
                      <Plane className="w-5 h-5 text-indigo-500 -rotate-45 mb-1" />
                      <div className="w-full border-t-2 border-dashed border-slate-200" />
                      <span className="text-[10px] text-slate-400 font-bold tracking-wider mt-1">{booking.class_id?.class_name}</span>
                    </div>

                    <div className="text-right">
                      <div className="text-3xl font-extrabold text-navy-800">{toCode}</div>
                      <div className="text-xs text-slate-400 font-bold mt-1">{toCity}</div>
                      <div className="text-xs font-extrabold text-indigo-600 mt-2">{sched.arrival_time}</div>
                    </div>
                  </div>

                  {/* Vertical Dotted Divider (for pass appearance) */}
                  <div className="hidden md:block col-span-1 border-r-2 border-dashed border-slate-200 h-full self-stretch" />

                  {/* Passengers & Seat list */}
                  <div className="md:col-span-3 flex flex-col justify-center">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2 block">Seats Locked</span>
                    <div className="flex flex-wrap gap-1.5">
                      {booking.passengers.map((p, idx) => (
                        <span key={idx} className="bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold py-1.5 px-3 rounded-xl flex items-center justify-center">
                          {p.seat_id?.seat_number || 'A1'}
                        </span>
                      ))}
                    </div>
                    
                    <div className="text-xs font-bold text-navy-800 mt-4 uppercase tracking-wider">
                      Charged: ${booking.total_amount}
                    </div>
                  </div>

                </div>

                {/* Bottom details & action controls */}
                <div className="bg-slate-50 p-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    <span>Flight Date: <b>{new Date(flight.flight_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</b></span>
                    <span className="text-slate-300">|</span>
                    <span>Gate: <b>{flight.gate_number || 'A2'}</b></span>
                  </div>

                  <div className="flex items-center gap-3">
                    {booking.booking_status === 'Confirmed' && (
                      <>
                        <button 
                          onClick={() => handleCancelClick(booking)}
                          className="bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 py-2 px-4 rounded-xl text-xs font-bold border border-slate-200 hover:border-rose-200 transition shadow-sm"
                        >
                          Cancel Ticket
                        </button>
                        <button 
                          onClick={() => {
                            setRescheduleBooking(booking);
                            setRescheduleForm({
                              requested_date: '',
                              requested_from: fromCode,
                              requested_to: toCode,
                              notes: ''
                            });
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-xl text-xs font-bold transition shadow-md shadow-indigo-600/10"
                        >
                          Reschedule
                        </button>
                      </>
                    )}

                    {booking.booking_status === 'Cancelled' && (
                      <span className="text-xs text-rose-500 font-bold flex items-center gap-1">
                        <XCircle className="w-4 h-4" /> Cancelled & Refunded
                      </span>
                    )}
                  </div>
                </div>

              </motion.div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      <AnimatePresence>
        {cancellingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancellingBooking(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative z-10 border border-slate-100 text-center flex flex-col items-center"
            >
              <div className="bg-rose-50 text-rose-600 p-4 rounded-full mb-6">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <h3 className="text-xl font-bold text-navy-800 mb-2">Cancel Flight Ticket</h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                Are you sure you want to cancel booking <b>{cancellingBooking.pnr}</b>? A 10% cancellation charge will be withheld. The remaining balance of <b>${(cancellingBooking.total_amount * 0.9).toFixed(2)}</b> will be credited back instantly.
              </p>

              <div className="flex gap-4 w-full">
                <button
                  onClick={() => setCancellingBooking(null)}
                  disabled={cancelLoading}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-xl transition duration-200"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancelConfirm}
                  disabled={cancelLoading}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-rose-600/20 transition duration-200 disabled:opacity-50"
                >
                  {cancelLoading ? 'Processing Cancellation...' : 'Confirm Cancellation'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {rescheduleBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRescheduleBooking(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleRescheduleSubmit}
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative z-10 w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-8 shadow-2xl"
            >
              <h3 className="text-xl font-bold text-navy-800">Request Rescheduling</h3>
              <p className="mt-1 text-sm text-slate-500">Tell our admin team when and where you would like to travel.</p>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="flex flex-col gap-1.5 sm:col-span-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">New date</span>
                  <input type="date" min={new Date().toISOString().split('T')[0]} value={rescheduleForm.requested_date} onChange={(event) => setRescheduleForm({ ...rescheduleForm, requested_date: event.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm" required />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">From airport</span>
                  <select value={rescheduleForm.requested_from} onChange={(event) => setRescheduleForm({ ...rescheduleForm, requested_from: event.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm" required>
                    <option value="">Select departure</option>
                    {airports.map((airport) => <option key={airport._id} value={airport.airport_code}>{airport.city} ({airport.airport_code})</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">To airport</span>
                  <select value={rescheduleForm.requested_to} onChange={(event) => setRescheduleForm({ ...rescheduleForm, requested_to: event.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm" required>
                    <option value="">Select destination</option>
                    {airports.map((airport) => <option key={airport._id} value={airport.airport_code}>{airport.city} ({airport.airport_code})</option>)}
                  </select>
                </label>
              </div>
              <label className="mt-4 flex flex-col gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Notes for admin</span>
                <textarea value={rescheduleForm.notes} onChange={(event) => setRescheduleForm({ ...rescheduleForm, notes: event.target.value })} placeholder="Preferred time, passenger needs, or other details" rows="3" className="resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm" />
              </label>
              <div className="mt-6 flex gap-3">
                <button type="button" onClick={() => setRescheduleBooking(null)} disabled={rescheduleLoading} className="flex-1 rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700">Keep Booking</button>
                <button type="submit" disabled={rescheduleLoading} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{rescheduleLoading ? 'Sending...' : 'Send Request'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
export { }
