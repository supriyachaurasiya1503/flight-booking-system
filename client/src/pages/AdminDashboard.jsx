import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, Ticket, Plane, ShieldAlert, RefreshCw, Settings, Check, CalendarClock, Ban } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function AdminDashboard() {
  const { addToast } = useToast();
  
  // Dashboard Telemetry stats
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeFlights: 0,
    totalRevenue: 0,
    cancelledBookings: 0
  });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Flight instances list to modify status
  const [flights, setFlights] = useState([]);
  const [loadingFlights, setLoadingFlights] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [reschedulingId, setReschedulingId] = useState(null);
  const [replacementFlightId, setReplacementFlightId] = useState('');
  const [rescheduleRequests, setRescheduleRequests] = useState([]);
  const [rescheduleOptions, setRescheduleOptions] = useState({});
  const [loadingOptionsId, setLoadingOptionsId] = useState(null);
  const [approvingRequestId, setApprovingRequestId] = useState(null);

  // Status updates state
  const [updatingId, setUpdatingId] = useState(null);
  const [statusInput, setStatusInput] = useState('');
  const [gateInput, setGateInput] = useState('');

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats');
      if (response.data.success) {
        setStats(response.data.stats);
        setChartData(response.data.chartData);
      }
    } catch (error) {
      console.error('Failed to fetch admin stats:', error);
      // Fallback mock stats
      setStats({
        totalBookings: 23,
        activeFlights: 12,
        totalRevenue: 11800,
        cancelledBookings: 3
      });
      setChartData([
        { name: "Turkish Airlines", revenue: 2400, bookings: 5 },
        { name: "Vistara", revenue: 1800, bookings: 4 },
        { name: "Air India", revenue: 3100, bookings: 6 },
        { name: "British Airways", revenue: 4500, bookings: 8 }
      ]);
    }
  };

  const fetchFlights = async () => {
    setLoadingFlights(true);
    try {
      const response = await axios.get('/api/admin/flights');
      if (response.data.success) {
        setFlights(response.data.flights);
      }
    } catch (error) {
      console.error('Failed to load active flights:', error);
      setFlights([
        { instance_id: 'fi-mock-1', flight_number: 'TK101', airline: { name: 'Turkish Airlines', code: 'TK' }, route: { from: 'JFK', to: 'LHR' }, status: 'Scheduled', gate: 'Gate B3' },
        { instance_id: 'fi-mock-2', flight_number: 'BA401', airline: { name: 'British Airways', code: 'BA' }, route: { from: 'JFK', to: 'LHR' }, status: 'Boarding', gate: 'Gate B12' }
      ]);
    } finally {
      setLoadingFlights(false);
    }
  };

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const response = await axios.get('/api/admin/bookings');
      if (response.data.success) setBookings(response.data.bookings);
    } catch (error) {
      console.error('Failed to load bookings:', error);
      addToast('Failed to load booking management data', 'error');
    } finally {
      setLoadingBookings(false);
    }
  };

  const fetchRescheduleRequests = async () => {
    try {
      const response = await axios.get('/api/admin/reschedule-requests');
      if (response.data.success) setRescheduleRequests(response.data.requests);
    } catch (error) {
      console.error('Failed to load reschedule requests:', error);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([fetchStats(), fetchFlights(), fetchBookings(), fetchRescheduleRequests()]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleUpdateStatus = async (id) => {
    setUpdatingId(id);
    try {
      const response = await axios.put(`/api/admin/flights/${id}/status`, {
        status: statusInput,
        gate_number: gateInput
      });

      if (response.data.success) {
        addToast('Flight status updated successfully', 'success');
        setUpdatingId(null);
        setStatusInput('');
        setGateInput('');
        fetchFlights(); // Refresh flights list
        fetchStats();   // Refresh active flights count
      }
    } catch (error) {
      console.error('Failed to update flight status:', error);
      addToast('Failed to update status', 'error');
    }
  };

  const handleAdminCancel = async (booking) => {
    if (!window.confirm(`Cancel booking ${booking.pnr} and process a 90% refund?`)) return;
    try {
      const response = await axios.post(`/api/admin/bookings/${booking._id}/cancel`);
      if (response.data.success) {
        addToast(`Booking cancelled. Refund of $${response.data.refund_amount.toFixed(2)} processed.`, 'success');
        fetchBookings();
        fetchStats();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to cancel booking', 'error');
    }
  };

  const handleAdminReschedule = async (booking) => {
    if (!replacementFlightId) {
      addToast('Select a replacement flight first', 'error');
      return;
    }
    try {
      const response = await axios.put(`/api/admin/bookings/${booking._id}/reschedule`, { flight_instance_id: replacementFlightId });
      if (response.data.success) {
        addToast('Booking rescheduled successfully', 'success');
        setReschedulingId(null);
        setReplacementFlightId('');
        fetchBookings();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to reschedule booking', 'error');
    }
  };

  const loadRescheduleOptions = async (request) => {
    setLoadingOptionsId(request._id);
    try {
      const date = new Date(request.requested_date).toISOString().split('T')[0];
      const response = await axios.get(`/api/admin/reschedule-options?from=${request.requested_from}&to=${request.requested_to}&date=${date}`);
      if (response.data.success) setRescheduleOptions({ ...rescheduleOptions, [request._id]: response.data.flights });
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to load replacement flights', 'error');
    } finally {
      setLoadingOptionsId(null);
    }
  };

  const approveReschedule = async (request) => {
    const selectedFlight = rescheduleOptions[request._id]?.find(flight => flight.selected);
    if (!selectedFlight) {
      addToast('Choose a replacement flight first', 'error');
      return;
    }
    setApprovingRequestId(request._id);
    try {
      const response = await axios.put(`/api/admin/reschedule-requests/${request._id}/approve`, { flight_instance_id: selectedFlight.instance_id });
      if (response.data.success) {
        addToast('Reschedule approved and booking updated', 'success');
        fetchRescheduleRequests();
        fetchBookings();
        setRescheduleOptions({ ...rescheduleOptions, [request._id]: [] });
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to approve reschedule', 'error');
    } finally {
      setApprovingRequestId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-800 tracking-tight flex items-center gap-2">
            <Settings className="w-6 h-6 text-indigo-600" />
            Admin Command Center
          </h2>
          <p className="text-slate-400 text-xs mt-1">Monitor booking revenue telemetries, update active flight statuses, and review charts.</p>
        </div>
        
        <button 
          onClick={loadAllData}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-500 hover:text-indigo-600 transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* Telemetry Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Revenue */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg flex items-center gap-4">
              <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-2xl">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Revenue</span>
                <h4 className="text-2xl font-black text-navy-800 mt-0.5">${stats.totalRevenue.toLocaleString()}</h4>
              </div>
            </div>

            {/* Bookings */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg flex items-center gap-4">
              <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-2xl">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Bookings Created</span>
                <h4 className="text-2xl font-black text-navy-800 mt-0.5">{stats.totalBookings}</h4>
              </div>
            </div>

            {/* Active Flights */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg flex items-center gap-4">
              <div className="bg-blue-50 text-blue-600 p-3.5 rounded-2xl">
                <Plane className="w-6 h-6 -rotate-45" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Flights</span>
                <h4 className="text-2xl font-black text-navy-800 mt-0.5">{stats.activeFlights}</h4>
              </div>
            </div>

            {/* Cancellations */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg flex items-center gap-4">
              <div className="bg-rose-50 text-rose-600 p-3.5 rounded-2xl">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cancellations</span>
                <h4 className="text-2xl font-black text-navy-800 mt-0.5">{stats.cancelledBookings}</h4>
              </div>
            </div>

          </div>

          {/* Revenue Chart Section */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-lg">
            <h3 className="font-bold text-navy-800 text-base mb-6 pb-3 border-b border-slate-100">
              Booking Revenue Distribution by Airline
            </h3>
            
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[8, 8, 0, 0]} name="Revenue ($)" />
                  <Bar dataKey="bookings" fill="#a5b4fc" radius={[8, 8, 0, 0]} name="Ticket Bookings" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-lg">
            <div className="flex items-center justify-between gap-4 mb-6 pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-navy-800 text-base">Booking Management</h3>
                <p className="text-xs text-slate-400 mt-1">Cancel tickets, process refunds, and move passengers to another flight.</p>
              </div>
              <Ticket className="w-5 h-5 text-indigo-500" />
            </div>

            {loadingBookings ? (
              <p className="text-xs text-slate-400 italic">Loading customer bookings...</p>
            ) : bookings.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No customer bookings yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3 px-3">PNR</th>
                      <th className="py-3 px-3">Passenger</th>
                      <th className="py-3 px-3">Route</th>
                      <th className="py-3 px-3">Flight</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => {
                      const schedule = booking.flight_instance_id?.schedule_id;
                      const route = schedule?.route_id;
                      const passenger = booking.user_id;
                      return (
                        <tr key={booking._id} className="border-b border-slate-100 align-top hover:bg-slate-50/50">
                          <td className="py-4 px-3 font-extrabold text-navy-800">{booking.pnr}</td>
                          <td className="py-4 px-3 text-slate-600">{passenger?.first_name} {passenger?.last_name}<br /><span className="text-[10px] text-slate-400">{passenger?.email}</span></td>
                          <td className="py-4 px-3 font-semibold text-slate-600">{route?.source_airport_id?.airport_code} → {route?.destination_airport_id?.airport_code}</td>
                          <td className="py-4 px-3 font-semibold text-slate-600">{schedule?.flight_number}<br /><span className="text-[10px] text-slate-400">{schedule?.departure_time}</span></td>
                          <td className="py-4 px-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${booking.booking_status === 'Cancelled' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{booking.booking_status}</span></td>
                          <td className="py-4 px-3 text-right">
                            {booking.booking_status === 'Confirmed' ? (
                              <div className="flex flex-col items-end gap-2">
                                {reschedulingId === booking._id ? (
                                  <div className="flex flex-wrap justify-end gap-2">
                                    <select value={replacementFlightId} onChange={(event) => setReplacementFlightId(event.target.value)} className="max-w-[190px] rounded-lg border border-slate-200 bg-slate-50 p-2 text-[10px] font-semibold">
                                      <option value="">Replacement flight</option>
                                      {flights.filter(flight => flight.instance_id !== booking.flight_instance_id?._id && flight.status !== 'Cancelled').map(flight => <option key={flight.instance_id} value={flight.instance_id}>{flight.flight_number} {flight.route.from}-{flight.route.to} {flight.departure_time}</option>)}
                                    </select>
                                    <button onClick={() => handleAdminReschedule(booking)} className="rounded-lg bg-indigo-600 px-2.5 py-2 text-[10px] font-bold text-white">Save</button>
                                  </div>
                                ) : (
                                  <button onClick={() => setReschedulingId(booking._id)} className="flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"><CalendarClock className="h-3.5 w-3.5" /> Reschedule</button>
                                )}
                                <button onClick={() => handleAdminCancel(booking)} className="flex items-center gap-1 font-bold text-rose-600 hover:text-rose-800"><Ban className="h-3.5 w-3.5" /> Cancel & Refund</button>
                              </div>
                            ) : <span className="text-[10px] font-semibold text-slate-400">No actions</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-lg">
            <h3 className="font-bold text-navy-800 text-base mb-2">Reschedule Requests</h3>
            <p className="text-xs text-slate-400 mb-6">Passenger requests with the date and route they want changed.</p>
            {rescheduleRequests.length === 0 ? <p className="text-xs italic text-slate-400">No reschedule requests yet.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-slate-100 text-slate-400 font-bold uppercase"><th className="py-3 px-3">PNR</th><th className="py-3 px-3">Passenger</th><th className="py-3 px-3">Requested</th><th className="py-3 px-3">Notes</th><th className="py-3 px-3">Status</th><th className="py-3 px-3 text-right">Flight Options</th></tr></thead>
                  <tbody>{rescheduleRequests.map(request => {
                    const options = rescheduleOptions[request._id] || [];
                    return <tr key={request._id} className="border-b border-slate-100 align-top"><td className="py-4 px-3 font-bold text-navy-800">{request.booking_id?.pnr}</td><td className="py-4 px-3">{request.user_id?.first_name} {request.user_id?.last_name}<br /><span className="text-[10px] text-slate-400">{request.user_id?.email}</span></td><td className="py-4 px-3 font-semibold">{request.requested_from} → {request.requested_to}<br /><span className="text-[10px] text-slate-400">{new Date(request.requested_date).toLocaleDateString()}</span></td><td className="max-w-xs py-4 px-3 text-slate-500">{request.notes || 'No notes'}</td><td className="py-4 px-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${request.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{request.status}</span></td><td className="py-4 px-3 text-right">{request.status === 'Pending' && options.length === 0 ? <button onClick={() => loadRescheduleOptions(request)} disabled={loadingOptionsId === request._id} className="rounded-lg bg-indigo-600 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-50">{loadingOptionsId === request._id ? 'Loading...' : 'Show flights'}</button> : request.status === 'Pending' ? <div className="flex min-w-[220px] flex-col items-end gap-2">{options.map((flight, index) => <label key={flight.instance_id} className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-2 text-left text-[10px] hover:border-indigo-300"><input type="radio" name={`reschedule-${request._id}`} checked={Boolean(flight.selected)} onChange={() => setRescheduleOptions({ ...rescheduleOptions, [request._id]: options.map((item, itemIndex) => ({ ...item, selected: itemIndex === index })) })} /><span><b>{flight.flight_number}</b> · {flight.departure_time} - {flight.arrival_time}<br /><span className="text-slate-400">{flight.airline.name}</span></span></label>)}<div className="flex gap-2"><button onClick={() => loadRescheduleOptions(request)} className="rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] font-bold text-slate-600">Refresh</button><button onClick={() => approveReschedule(request)} disabled={approvingRequestId === request._id} className="rounded-lg bg-emerald-600 px-2 py-1.5 text-[10px] font-bold text-white disabled:opacity-50">{approvingRequestId === request._id ? 'Approving...' : 'Approve'}</button></div></div> : <span className="text-[10px] text-slate-400">Completed</span>}</td></tr>;
                  })}</tbody>
                </table>
              </div>
            )}
          </div>

          {/* Status modification flight lists */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-lg">
            <h3 className="font-bold text-navy-800 text-base mb-6 pb-3 border-b border-slate-100">
              Active Flights Status Console
            </h3>

            {loadingFlights ? (
              <p className="text-xs text-slate-400 italic">Querying flight console lists...</p>
            ) : flights.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No operating flights schedules today.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3.5 px-3">Flight</th>
                      <th className="py-3.5 px-3">Carrier</th>
                      <th className="py-3.5 px-3">Route</th>
                      <th className="py-3.5 px-3">Current Status</th>
                      <th className="py-3.5 px-3 text-right">Modify Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map((flight) => (
                      <tr key={flight.instance_id} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="py-4.5 px-3 font-extrabold text-navy-800">{flight.flight_number}</td>
                        <td className="py-4.5 px-3 font-semibold text-slate-600">{flight.airline.name}</td>
                        <td className="py-4.5 px-3 font-semibold text-slate-600">{flight.route.from} → {flight.route.to}</td>
                        <td className="py-4.5 px-3">
                          <span className={`inline-block py-1 px-2.5 rounded-full font-bold uppercase tracking-wider text-[10px] ${
                            flight.status === 'Boarding' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            flight.status === 'Cancelled' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 
                            'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          }`}>
                            {flight.status} ({flight.gate})
                          </span>
                        </td>
                        <td className="py-4.5 px-3 text-right">
                          {updatingId === flight.instance_id ? (
                            <div className="flex items-center justify-end gap-2">
                              <select
                                value={statusInput}
                                onChange={(e) => setStatusInput(e.target.value)}
                                className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-indigo-500 font-semibold"
                              >
                                <option value="">Select Status</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Boarding">Boarding</option>
                                <option value="Delayed">Delayed</option>
                                <option value="Departed">Departed</option>
                                <option value="Arrived">Arrived</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                              
                              <input 
                                type="text"
                                value={gateInput}
                                onChange={(e) => setGateInput(e.target.value)}
                                placeholder="Gate (e.g. Gate B2)"
                                className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-indigo-500 w-24 font-semibold"
                              />

                              <button
                                onClick={() => handleUpdateStatus(flight.instance_id)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setUpdatingId(flight.instance_id);
                                setStatusInput(flight.status);
                                setGateInput(flight.gate);
                              }}
                              className="text-indigo-600 hover:text-indigo-800 font-bold hover:underline"
                            >
                              Update Flight
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
export { }
