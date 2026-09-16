import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Plane, Armchair, ShieldCheck, ShoppingBag, ArrowRight, CornerUpLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function SeatMap() {
  const { instanceId, classCode } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [flight, setFlight] = useState(null);
  const [seats, setSeats] = useState([]);
  const [fares, setFares] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSeatDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/flights/instance/${instanceId}`);
        if (response.data.success) {
          setFlight(response.data.flight);
          setFares(response.data.fares);
          
          // Filter seats based on selected cabin class (EC, BU, FI)
          const allSeats = response.data.seat_map || [];
          const filteredSeats = allSeats.filter(s => s.class_code === classCode);
          setSeats(filteredSeats);
        }
      } catch (error) {
        console.error('Failed to load seats:', error);
        addToast('Error loading seat configuration. Showing fallback.', 'error');
        
        // Mock fallback flight info
        setFlight({
          instance_id: instanceId,
          flight_number: 'TK101',
          airline: { airline_name: 'Turkish Airlines', airline_code: 'TK' },
          route: { source_airport_id: { airport_code: 'JFK', city: 'New York' }, destination_airport_id: { airport_code: 'LHR', city: 'London' } },
          departure_time: '08:30',
          arrival_time: '20:30',
          flight_date: new Date().toISOString()
        });

        // Mock fallback fares
        setFares([
          { class_code: 'EC', class_name: 'Economy Class', base_price: 450, tax_amount: 95, baggage_allowance: 23, meal_service: true },
          { class_code: 'BU', class_name: 'Business Class', base_price: 1200, tax_amount: 180, baggage_allowance: 32, meal_service: true },
          { class_code: 'FI', class_name: 'First Class', base_price: 3200, tax_amount: 450, baggage_allowance: 40, meal_service: true }
        ]);

        // Mock fallback seat layout
        const mockSeats = [];
        const rows = classCode === 'FI' ? ['1'] : classCode === 'BU' ? ['5', '6'] : ['15', '16'];
        const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
        let idCounter = 1;
        
        rows.forEach(row => {
          cols.forEach(col => {
            mockSeats.push({
              seat_id: `se-mock-${idCounter++}`,
              seat_number: `${row}${col}`,
              row,
              column: col,
              class_code: classCode,
              is_window: col === 'A' || col === 'F',
              is_aisle: col === 'C' || col === 'D',
              is_emergency_exit: row === '15',
              is_booked: Math.random() < 0.3 // 30% seats booked
            });
          });
        });
        setSeats(mockSeats);
      } finally {
        setLoading(false);
      }
    };
    fetchSeatDetails();
  }, [instanceId, classCode]);

  const selectedClassFare = fares.find(f => f.class_code === classCode) || { base_price: 400, tax_amount: 80, baggage_allowance: 23 };

  const handleSeatClick = (seat) => {
    if (seat.is_booked) return;

    if (selectedSeats.some(s => s.seat_id === seat.seat_id)) {
      // De-select
      setSelectedSeats(selectedSeats.filter(s => s.seat_id !== seat.seat_id));
    } else {
      // Check max limit (5 seats)
      if (selectedSeats.length >= 5) {
        addToast('Maximum of 5 seats can be booked at once', 'error');
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleProceed = () => {
    if (selectedSeats.length === 0) {
      addToast('Please select at least one seat to proceed', 'error');
      return;
    }

    // Redirect to checkout passing details
    navigate('/checkout', {
      state: {
        flight,
        classCode,
        selectedSeats,
        fare: selectedClassFare
      }
    });
  };

  // Group seats by row to render the aisle divider nicely
  const rows = [...new Set(seats.map(s => s.row))];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      
      {/* Back button */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-1 text-slate-500 hover:text-indigo-600 transition font-semibold text-xs uppercase tracking-wider mb-6"
      >
        <CornerUpLeft className="w-4 h-4" /> Back to Flights
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Seat Map visualizer */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-8 border border-slate-100 shadow-xl flex flex-col items-center">
          <div className="text-center mb-8 w-full pb-4 border-b border-slate-100">
            <h2 className="text-2xl font-bold text-navy-800">Seat Selection</h2>
            <p className="text-slate-400 text-xs mt-1">Select your preferred cabin seats on the aircraft configuration grid.</p>
            
            {/* Color key */}
            <div className="flex flex-wrap justify-center gap-5 mt-4 text-[10px] uppercase font-bold tracking-wider text-slate-500">
              <span className="flex items-center gap-1.5"><div className="w-4 h-4 bg-slate-100 rounded-md border border-slate-200" /> Available</span>
              <span className="flex items-center gap-1.5"><div className="w-4 h-4 bg-indigo-600 rounded-md shadow-md" /> Selected</span>
              <span className="flex items-center gap-1.5"><div className="w-4 h-4 bg-slate-300 rounded-md" /> Occupied</span>
              <span className="flex items-center gap-1.5"><div className="w-4 h-4 bg-amber-50 text-amber-700 rounded-md border border-amber-200 flex items-center justify-center text-[8px]" /> Exit Row</span>
            </div>
          </div>

          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            </div>
          ) : (
            /* Cabin Layout Box */
            <div className="relative bg-slate-50 border border-slate-200 rounded-3xl p-10 max-w-sm w-full flex flex-col items-center shadow-inner">
              {/* Nose cone graphic */}
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-200 rounded-t-full border-t border-x border-slate-300 shadow-inner" />
              
              <div className="w-full flex flex-col gap-6 relative">
                {rows.map(row => (
                  <div key={row} className="flex flex-col gap-2">
                    
                    {/* Emergency Exit banner indicator */}
                    {seats.find(s => s.row === row)?.is_emergency_exit && (
                      <div className="text-[8px] bg-amber-50 border border-amber-200 text-amber-700 font-bold uppercase tracking-wider py-1 px-3 rounded-full text-center mb-1">
                        ⚠️ Emergency Exit Row - Extra Legroom
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-4">
                      {/* Left group: A, B, C */}
                      <div className="flex gap-2">
                        {['A', 'B', 'C'].map(col => {
                          const seat = seats.find(s => s.row === row && s.column === col);
                          if (!seat) return <div key={col} className="w-9 h-9" />; // Placeholder spacer
                          
                          const isSelected = selectedSeats.some(s => s.seat_id === seat.seat_id);
                          return (
                            <button
                              key={col}
                              disabled={seat.is_booked}
                              onClick={() => handleSeatClick(seat)}
                              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all border ${
                                seat.is_booked 
                                  ? 'bg-slate-300 border-slate-300 text-slate-400 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-bold scale-105 glow-indigo'
                                  : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                              }`}
                            >
                              <span className="text-[10px] tracking-tighter">{seat.seat_number}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Row number Aisle spacer label */}
                      <span className="text-xs font-bold text-slate-300 shrink-0 w-4 text-center">{row}</span>

                      {/* Right group: D, E, F */}
                      <div className="flex gap-2">
                        {['D', 'E', 'F'].map(col => {
                          const seat = seats.find(s => s.row === row && s.column === col);
                          if (!seat) return <div key={col} className="w-9 h-9" />;
                          
                          const isSelected = selectedSeats.some(s => s.seat_id === seat.seat_id);
                          return (
                            <button
                              key={col}
                              disabled={seat.is_booked}
                              onClick={() => handleSeatClick(seat)}
                              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all border ${
                                seat.is_booked 
                                  ? 'bg-slate-300 border-slate-300 text-slate-400 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-bold scale-105 glow-indigo'
                                  : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                              }`}
                            >
                              <span className="text-[10px] tracking-tighter">{seat.seat_number}</span>
                            </button>
                          );
                        })}
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Fare Summary details panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Flight Summary Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl">
            <h3 className="font-bold text-navy-800 text-base mb-4 flex items-center gap-1.5 pb-3 border-b border-slate-100">
              <Plane className="w-4 h-4 text-indigo-600" />
              Flight Summary
            </h3>
            
            {flight && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Flight Code</span>
                  <span className="font-extrabold text-navy-800">{flight.airline?.airline_code} {flight.flight_number}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Route</span>
                  <span className="font-extrabold text-navy-800">{flight.route?.source_airport_id?.airport_code || flight.route?.from} → {flight.route?.destination_airport_id?.airport_code || flight.route?.to}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Cabin Class</span>
                  <span className="font-extrabold text-indigo-600">{selectedClassFare.class_name}</span>
                </div>
              </div>
            )}
          </div>

          {/* Pricing Panel */}
          <div className="bg-[#0b2545] text-white rounded-3xl p-6 shadow-xl flex flex-col gap-5">
            <h3 className="font-bold text-base flex items-center gap-2 pb-3 border-b border-white/10">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Fare Breakdown
            </h3>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Base Fare (per ticket)</span>
                <span className="font-bold text-white">${selectedClassFare.base_price}</span>
              </div>
              <div className="flex justify-between">
                <span>Airport Taxes (per ticket)</span>
                <span className="font-bold text-white">${selectedClassFare.tax_amount}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-white/10">
                <span>Declared Seats Selected</span>
                <span className="font-extrabold text-white text-sm bg-white/10 px-2.5 py-0.5 rounded-full">{selectedSeats.length}</span>
              </div>
            </div>

            {/* Selected Seats Label */}
            {selectedSeats.length > 0 && (
              <div className="bg-white/10 p-3 rounded-2xl flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] font-bold text-slate-300 uppercase block w-full mb-1">Seats locked:</span>
                {selectedSeats.map(s => (
                  <span key={s.seat_id} className="text-xs bg-indigo-600 text-white font-extrabold px-2.5 py-1 rounded-lg">
                    {s.seat_number}
                  </span>
                ))}
              </div>
            )}

            {/* Total */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <span className="text-xs text-slate-300 uppercase tracking-wider font-bold">Total Fare</span>
              <span className="text-3xl font-extrabold text-white">
                ${selectedSeats.length * (selectedClassFare.base_price + selectedClassFare.tax_amount)}
              </span>
            </div>

            {/* Baggage terms */}
            <div className="text-[10px] text-slate-400 bg-black/25 rounded-2xl p-3 flex flex-col gap-1 mt-2">
              <span className="font-bold text-slate-300">Class Inclusions:</span>
              <span>• Baggage Allowance: {selectedClassFare.baggage_allowance || 23} kg per bag</span>
              <span>• Meals & Priority Boarding: Included</span>
            </div>

            {/* CTA action */}
            <button
              onClick={handleProceed}
              disabled={selectedSeats.length === 0}
              className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold py-3.5 px-4 rounded-2xl shadow-xl shadow-indigo-600/10 hover:shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed mt-3"
            >
              Confirm & Book Seats
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
      
    </div>
  );
}
export { }
