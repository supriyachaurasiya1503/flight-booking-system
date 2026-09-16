import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Plane, Calendar, MapPin, ArrowRight, Filter, RefreshCw, Star, Info } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function SearchPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [priceRange, setPriceRange] = useState(5000); // Max budget filter

  // Query Params
  const queryParams = new URLSearchParams(location.search);
  const from = queryParams.get('from');
  const to = queryParams.get('to');
  const date = queryParams.get('date');

  useEffect(() => {
    const fetchFlights = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/flights/search?from=${from}&to=${to}&date=${date}`);
        if (response.data.success) {
          setFlights(response.data.flights);
        }
      } catch (error) {
        console.error('Failed to load search results:', error);
        addToast('Error fetching flights. Showing mock values.', 'error');
        
        // Mock fallback search results
        setFlights([
          {
            instance_id: 'fi-mock-1',
            flight_number: 'TK101',
            airline: { name: 'Turkish Airlines', code: 'TK' },
            route: { from, from_city: from, to, to_city: to, duration: 420 },
            departure_time: '08:30',
            arrival_time: '20:30',
            status: 'Scheduled',
            gate: 'Gate B3',
            flight_date: date
          },
          {
            instance_id: 'fi-mock-2',
            flight_number: 'BA401',
            airline: { name: 'British Airways', code: 'BA' },
            route: { from, from_city: from, to, to_city: to, duration: 440 },
            departure_time: '11:00',
            arrival_time: '14:55',
            status: 'Boarding',
            gate: 'Gate B12',
            flight_date: date
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    if (from && to && date) {
      fetchFlights();
    }
  }, [from, to, date]);

  // Extract unique airlines for filtering
  const airlineOptions = [...new Set(flights.map(f => f.airline.name))];

  const handleAirlineChange = (airline) => {
    if (selectedAirlines.includes(airline)) {
      setSelectedAirlines(selectedAirlines.filter(a => a !== airline));
    } else {
      setSelectedAirlines([...selectedAirlines, airline]);
    }
  };

  // Filter logic
  const filteredFlights = flights.filter(f => {
    // Filter by airline
    if (selectedAirlines.length > 0 && !selectedAirlines.includes(f.airline.name)) {
      return false;
    }
    return true;
  });

  const selectTicketClass = (instanceId, classCode) => {
    navigate(`/seat-map/${instanceId}/${classCode}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      
      {/* Top Banner showing route query */}
      <div className="bg-[#0b2545] text-white rounded-3xl p-6 mb-8 flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-6">
          <div className="bg-white/10 p-3 rounded-2xl">
            <Plane className="w-6 h-6 -rotate-45" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xl font-bold">
              <span>{from}</span>
              <ArrowRight className="w-5 h-5 text-indigo-400" />
              <span>{to}</span>
            </div>
            <p className="text-slate-300 text-xs mt-0.5 flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              {date ? new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'No Date Selected'}
            </p>
          </div>
        </div>
        
        <button 
          onClick={() => navigate('/')} 
          className="text-xs bg-white/15 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-xl transition border border-white/10"
        >
          Modify Search
        </button>
      </div>

      {/* Main Grid: Filters & Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Filters Sidebar */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-lg">
            <h3 className="font-bold text-navy-800 text-base mb-5 flex items-center gap-2 pb-3 border-b border-slate-100">
              <Filter className="w-4 h-4 text-indigo-600" />
              Filters
            </h3>

            {/* Airline Checkboxes */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Airlines</h4>
              {airlineOptions.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No airlines found</p>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {airlineOptions.map((airline, idx) => (
                    <label key={idx} className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={selectedAirlines.includes(airline)}
                        onChange={() => handleAirlineChange(airline)}
                        className="rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                      />
                      {airline}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Filter actions */}
            {(selectedAirlines.length > 0) && (
              <button 
                onClick={() => { setSelectedAirlines([]); }}
                className="w-full text-center text-xs font-bold text-indigo-600 hover:text-indigo-700 mt-4 flex items-center justify-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Search Results List */}
        <div className="lg:col-span-9 flex flex-col gap-6">
          {loading ? (
            // Skeleton Loaders
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-slate-100 p-8 shadow-md animate-pulse space-y-4">
                <div className="flex justify-between items-center">
                  <div className="h-6 w-32 bg-slate-200 rounded-lg"></div>
                  <div className="h-6 w-20 bg-slate-200 rounded-lg"></div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="h-10 bg-slate-100 rounded-lg"></div>
                  <div className="h-10 bg-slate-100 rounded-lg"></div>
                  <div className="h-10 bg-slate-100 rounded-lg"></div>
                </div>
              </div>
            ))
          ) : filteredFlights.length === 0 ? (
            // Empty State
            <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-lg flex flex-col items-center">
              <div className="bg-indigo-50 text-indigo-600 p-4 rounded-full mb-4">
                <Plane className="w-10 h-10 -rotate-45" />
              </div>
              <h3 className="text-xl font-bold text-navy-800">No flights found</h3>
              <p className="text-slate-400 text-xs leading-relaxed max-w-sm mt-2">
                We couldn't find any operating schedules matching your route for this date. Try choosing another day or route.
              </p>
            </div>
          ) : (
            // Flight Cards
            filteredFlights.map((flight) => (
              <motion.div 
                key={flight.instance_id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col"
              >
                {/* Main Card Body */}
                <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-b border-dashed border-slate-100">
                  
                  {/* Airline Info */}
                  <div className="md:col-span-3 flex items-center gap-4">
                    <div className="bg-indigo-50 text-indigo-600 font-bold p-3 rounded-2xl text-center shrink-0 w-12 h-12 flex items-center justify-center border border-indigo-100">
                      {flight.airline.code}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-navy-800 text-sm leading-tight">{flight.airline.name}</h4>
                      <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-1 block">Flight {flight.flight_number}</span>
                    </div>
                  </div>

                  {/* Route Timeline */}
                  <div className="md:col-span-6 grid grid-cols-7 gap-1 items-center text-center">
                    
                    {/* Departure */}
                    <div className="col-span-2 text-left">
                      <div className="text-lg font-extrabold text-navy-800 leading-none">{flight.departure_time}</div>
                      <div className="text-xs text-slate-400 font-bold mt-1.5">{flight.route.from}</div>
                    </div>

                    {/* Timeline Line */}
                    <div className="col-span-3 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-slate-400 font-semibold mb-1">
                        {Math.floor(flight.route.duration / 60)}h {flight.route.duration % 60}m
                      </span>
                      <div className="relative w-full flex items-center justify-center">
                        <div className="w-full border-t border-slate-200 border-dashed" />
                        <Plane className="absolute w-3.5 h-3.5 text-indigo-500 bg-white px-0.5 -rotate-45" />
                      </div>
                      <span className="text-[10px] text-emerald-600 font-semibold mt-1">Non-stop</span>
                    </div>

                    {/* Arrival */}
                    <div className="col-span-2 text-right">
                      <div className="text-lg font-extrabold text-navy-800 leading-none">{flight.arrival_time}</div>
                      <div className="text-xs text-slate-400 font-bold mt-1.5">{flight.route.to}</div>
                    </div>

                  </div>

                  {/* Flight Telemetry Status */}
                  <div className="md:col-span-3 flex flex-col md:items-end justify-center">
                    <span className={`inline-block py-1.5 px-3 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      flight.status === 'Boarding' ? 'bg-amber-50 text-amber-700' :
                      flight.status === 'Delayed' ? 'bg-rose-50 text-rose-700' : 'bg-indigo-50 text-indigo-700'
                    }`}>
                      {flight.status}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-2">{flight.gate}</span>
                  </div>

                </div>

                {/* Ticket Classes selector panel below card */}
                <div className="bg-slate-50/50 p-6 flex flex-wrap gap-4 items-center justify-between border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                    <Info className="w-4 h-4 text-indigo-500" />
                    Select cabin class to proceed with booking.
                  </div>
                  
                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={() => selectTicketClass(flight.instance_id, 'EC')}
                      className="bg-white hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 font-semibold py-2 px-4 rounded-xl border border-slate-200 hover:border-indigo-200 transition text-xs shadow-sm flex items-center gap-1"
                    >
                      Economy Class
                    </button>
                    <button 
                      onClick={() => selectTicketClass(flight.instance_id, 'BU')}
                      className="bg-white hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 font-semibold py-2 px-4 rounded-xl border border-slate-200 hover:border-indigo-200 transition text-xs shadow-sm flex items-center gap-1"
                    >
                      Business Class
                    </button>
                    <button 
                      onClick={() => selectTicketClass(flight.instance_id, 'FI')}
                      className="bg-white hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 font-semibold py-2 px-4 rounded-xl border border-slate-200 hover:border-indigo-200 transition text-xs shadow-sm flex items-center gap-1"
                    >
                      First Class
                    </button>
                  </div>
                </div>

              </motion.div>
            ))
          )}
        </div>

      </div>
      
    </div>
  );
}
export { }
