import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, ArrowRightLeft, Shield, Sparkles, AlertCircle, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Footer from '../components/Footer';
import heroPlane from '../assets/hero-plane-black.png';

const popularTrips = [
  { name: 'Goa', code: 'GOI', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=85' },
  { name: 'Thailand', code: 'BKK', image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=600&q=85' },
  { name: 'Kerala', code: 'COK', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=85' },
  { name: 'Maldives', code: 'MLE', image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=600&q=85' },
  { name: 'Coorg & Ooty', code: 'BLR', image: 'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?auto=format&fit=crop&w=600&q=85' },
  { name: 'Rajasthan', code: 'JAI', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=600&q=85' },
  { name: 'Himachal', code: 'KUU', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=85' },
  { name: 'Andaman', code: 'IXZ', image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=600&q=85' }
];

const lastMinuteTrips = [
  { name: 'Munnar', code: 'COK', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600&q=85' },
  { name: 'Alleppey', code: 'COK', image: 'https://images.unsplash.com/photo-1602303661784-7d3a3b2e5a2c?auto=format&fit=crop&w=600&q=85' },
  { name: 'Manali', code: 'KUU', image: 'https://images.unsplash.com/photo-1518002054494-3a6f94352e9d?auto=format&fit=crop&w=600&q=85' },
  { name: 'Kashmir', code: 'SXR', image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=85' },
  { name: 'Bali', code: 'DPS', image: 'https://images.unsplash.com/photo-1537996194471-e657df?auto=format&fit=crop&w=600&q=85' },
  { name: 'Sikkim', code: 'IXB', image: 'https://images.unsplash.com/photo-1622308644420-b20142dc993c?auto=format&fit=crop&w=600&q=85' },
  { name: 'Thailand', code: 'BKK', image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=600&q=85' },
  { name: 'Hampi', code: 'BLR', image: 'https://images.unsplash.com/photo-1600100397608-f010f2b9a1d2?auto=format&fit=crop&w=600&q=85' }
];

export default function Home() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [airports, setAirports] = useState([]);
  
  // Search Form State
  const [fromAirport, setFromAirport] = useState('');
  const [toAirport, setToAirport] = useState('');
  const [departureDate, setDepartureDate] = useState('');

  // UI States
  const [loadingAirports, setLoadingAirports] = useState(true);
  const [openFaq, setOpenFaq] = useState(null);
  const popularTripsRef = useRef(null);
  const lastMinuteTripsRef = useRef(null);

  useEffect(() => {
    const fetchAirports = async () => {
      try {
        const response = await axios.get('/api/flights/airports');
        if (response.data.success) {
          setAirports(response.data.airports);
        }
      } catch (error) {
        console.error('Failed to load airports:', error);
        // Fallback static airports
        setAirports([
          { _id: 'ap1', airport_code: 'JFK', airport_name: 'John F. Kennedy', city: 'New York', country: 'United States' },
          { _id: 'ap2', airport_code: 'LHR', airport_name: 'London Heathrow', city: 'London', country: 'United Kingdom' },
          { _id: 'ap3', airport_code: 'HND', airport_name: 'Haneda Airport', city: 'Tokyo', country: 'Japan' },
          { _id: 'ap4', airport_code: 'CDG', airport_name: 'Charles de Gaulle', city: 'Paris', country: 'France' },
          { _id: 'ap5', airport_code: 'DXB', airport_name: 'Dubai International', city: 'Dubai', country: 'United Arab Emirates' },
          { _id: 'ap6', airport_code: 'DEL', airport_name: 'Indira Gandhi International', city: 'New Delhi', country: 'India' },
          { _id: 'ap7', airport_code: 'GOI', airport_name: 'Manohar International Airport', city: 'Goa', country: 'India' },
          { _id: 'ap8', airport_code: 'COK', airport_name: 'Cochin International Airport', city: 'Kochi', country: 'India' },
          { _id: 'ap9', airport_code: 'KUU', airport_name: 'Bhuntar Airport', city: 'Kullu-Manali', country: 'India' },
          { _id: 'ap10', airport_code: 'SXR', airport_name: 'Srinagar International Airport', city: 'Srinagar', country: 'India' },
          { _id: 'ap11', airport_code: 'IXB', airport_name: 'Bagdogra Airport', city: 'Siliguri', country: 'India' },
          { _id: 'ap12', airport_code: 'JAI', airport_name: 'Jaipur International Airport', city: 'Jaipur', country: 'India' },
          { _id: 'ap13', airport_code: 'BLR', airport_name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'India' },
          { _id: 'ap14', airport_code: 'IXZ', airport_name: 'Veer Savarkar International Airport', city: 'Port Blair', country: 'India' },
          { _id: 'ap15', airport_code: 'BKK', airport_name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand' },
          { _id: 'ap16', airport_code: 'MLE', airport_name: 'Velana International Airport', city: 'Male', country: 'Maldives' },
          { _id: 'ap17', airport_code: 'DPS', airport_name: 'Ngurah Rai International Airport', city: 'Denpasar', country: 'Indonesia' }
        ]);
      } finally {
        setLoadingAirports(false);
      }
    };
    fetchAirports();
  }, []);

  const handleSwapAirports = () => {
    const temp = fromAirport;
    setFromAirport(toAirport);
    setToAirport(temp);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!fromAirport || !toAirport || !departureDate) {
      addToast('Please complete all search fields', 'error');
      return;
    }
    if (fromAirport === toAirport) {
      addToast('Source and destination cannot be the same', 'error');
      return;
    }
    navigate(`/flights?from=${fromAirport}&to=${toAirport}&date=${departureDate}`);
  };

  const setTrendingDestination = (code) => {
    // Find matching airport
    const match = airports.find(ap => ap.airport_code === code);
    if (match) {
      setToAirport(match.airport_code);
      addToast(`Set destination to ${match.city} (${match.airport_code})`, 'info');
    }
  };

  const bookTrip = (trip) => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const flightDate = date.toISOString().split('T')[0];
    setFromAirport('DEL');
    setToAirport(trip.code);
    setDepartureDate(flightDate);
    navigate(`/flights?from=DEL&to=${trip.code}&date=${flightDate}`);
  };

  const scrollTrips = (ref, direction) => {
    ref.current?.scrollBy({ left: direction * 420, behavior: 'smooth' });
  };

  const faqs = [
    {
      q: "How do I book a flight?",
      a: "Simply choose your departure city, destination, and travel date in the search bar. Click 'Search Flights', select your preferred flight, choose your seat class, input passenger details, select your seats, and confirm your payment."
    },
    {
      q: "What information do I need to book a flight?",
      a: "You'll need basic passenger details including first name, last name, date of birth, passport number (for international flights), gender, and contact email."
    },
    {
      q: "Can I book a flight without a passport?",
      a: "Domestic flights usually only require government-issued photo IDs (like a driver's license or national ID card). International travel strictly requires a valid passport."
    },
    {
      q: "When should I book a flight to get the best deals?",
      a: "Typically, booking 3-6 weeks in advance for domestic flights and 2-4 months for international journeys yields the most competitive pricing."
    }
  ];

  return (
    <div className="travel-shell flex min-h-screen flex-col">
      
      {/* Slide 16: Landing Hero Section */}
      <section className="travel-hero relative overflow-hidden px-6 pb-12 pt-16 sm:pt-20">
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ready Take-off
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-3 max-w-5xl text-2xl font-black leading-[1] tracking-[-0.02em] text-navy-800 sm:text-5xl lg:text-[3.65rem]"
          >
            CONVENIENT ONLINE<br />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              FLIGHT BOOKING
            </span> SERVICES
          </motion.h1>

          {/* Realistic aircraft visual with a subtle 3D presentation */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hero-plane-stage my-7 w-full max-w-5xl px-3 sm:px-8"
          >
            <div className="hero-plane-card">
              <img
                src={heroPlane}
                alt="Silver passenger airplane in flight"
                onError={(event) => {
                  event.currentTarget.src = 'https://images.unsplash.com/photo-1520437358207-3dbf58d98cdb?auto=format&fit=crop&w=1600&q=90';
                }}
                className="hero-plane-image animate-float"
              />
              <div className="hero-plane-highlight" aria-hidden="true" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Slide 17: Search Form Overlay Section */}
      <section className="relative z-20 mt-0 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="travel-search-card relative overflow-hidden rounded-[2rem] border border-white bg-white p-6 shadow-2xl sm:p-8"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <span className="text-xs bg-indigo-50 text-indigo-700 py-1 px-3 rounded-full font-bold uppercase tracking-wider">
                ✈ Ready To Fly
              </span>
              <h2 className="text-2xl font-bold text-navy-800 mt-2">PLAN YOUR JOURNEY</h2>
              <p className="text-slate-400 text-sm mt-1">Easily search and book your flight with <span className="text-indigo-600 font-semibold">NextStop</span></p>
            </div>

            <form onSubmit={handleSearch} className="space-y-6">
              <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-7">
                
                {/* Source Select */}
                <div className="travel-field md:col-span-3 flex flex-col gap-1 rounded-2xl border border-slate-200 p-4 transition focus-within:border-indigo-500 focus-within:bg-white">
                  <label className="text-xs font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> From
                  </label>
                  <select
                    value={fromAirport}
                    onChange={(e) => setFromAirport(e.target.value)}
                    className="bg-transparent border-0 font-medium text-slate-800 focus:outline-none focus:ring-0 mt-1 cursor-pointer w-full text-sm"
                  >
                    <option value="">Select departure</option>
                    {airports.map(ap => (
                      <option key={ap._id} value={ap.airport_code}>
                        {ap.city} ({ap.airport_code}) - {ap.airport_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Swap Button */}
                <div className="flex justify-center md:col-span-1">
                  <button 
                    type="button"
                    onClick={handleSwapAirports}
                    className="p-3 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-full transition shadow-md border border-indigo-100 hover:scale-105 active:scale-95"
                  >
                    <ArrowRightLeft className="w-4 h-4 md:rotate-90" />
                  </button>
                </div>

                {/* Destination Select */}
                <div className="travel-field md:col-span-3 flex flex-col gap-1 rounded-2xl border border-slate-200 p-4 transition focus-within:border-indigo-500 focus-within:bg-white">
                  <label className="text-xs font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> To
                  </label>
                  <select 
                    value={toAirport}
                    onChange={(e) => setToAirport(e.target.value)}
                    className="bg-transparent border-0 font-medium text-slate-800 focus:outline-none focus:ring-0 mt-1 cursor-pointer w-full text-sm"
                  >
                    <option value="">Select destination</option>
                    {airports.map(ap => (
                      <option key={ap._id} value={ap.airport_code}>
                        {ap.city} ({ap.airport_code}) - {ap.airport_name}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Date selection & Action */}
              <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
                
                {/* Date Picker */}
                <div className="travel-field flex flex-col gap-1 rounded-2xl border border-slate-200 p-4 transition focus-within:border-indigo-500 focus-within:bg-white">
                  <label className="text-xs font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Departure Date
                  </label>
                  <input 
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="bg-transparent border-0 font-medium text-slate-800 focus:outline-none focus:ring-0 mt-1 w-full text-sm"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="travel-search-button flex h-full w-full items-center justify-center gap-2 self-stretch rounded-2xl bg-indigo-600 px-6 py-4 text-base font-semibold text-white shadow-xl shadow-indigo-600/20 transition-all duration-200 hover:bg-indigo-700 hover:shadow-indigo-600/30"
                >
                  <Search className="w-5 h-5" />
                  Search Flights
                </button>

              </div>
            </form>

            {/* Subtext info points */}
            <div className="flex flex-wrap justify-center gap-6 mt-8 pt-6 border-t border-slate-100 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5 text-indigo-600" /> Real-time updates</span>
              <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Best price guarantee</span>
              <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-indigo-600" /> Secure checkout booking</span>
            </div>

            {/* Trending tags */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-6 text-xs">
              <span className="text-slate-400 font-bold tracking-wider uppercase mr-1">Trending:</span>
              <button onClick={() => setTrendingDestination('HND')} className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 py-1.5 px-3 rounded-full font-semibold transition border border-transparent hover:border-indigo-100">JP Tokyo</button>
              <button onClick={() => setTrendingDestination('CDG')} className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 py-1.5 px-3 rounded-full font-semibold transition border border-transparent hover:border-indigo-100">FR Paris</button>
              <button onClick={() => setTrendingDestination('JFK')} className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 py-1.5 px-3 rounded-full font-semibold transition border border-transparent hover:border-indigo-100">US New York</button>
              <button onClick={() => setTrendingDestination('DXB')} className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 py-1.5 px-3 rounded-full font-semibold transition border border-transparent hover:border-indigo-100">AE Dubai</button>
              <button onClick={() => setTrendingDestination('LHR')} className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 py-1.5 px-3 rounded-full font-semibold transition border border-transparent hover:border-indigo-100">GB London</button>
              <button onClick={() => setTrendingDestination('DEL')} className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 py-1.5 px-3 rounded-full font-semibold transition border border-transparent hover:border-indigo-100">IN New Delhi</button>
            </div>

          </motion.div>
        </div>
      </section>

      <section className="bg-slate-100 px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-8">
          {[
            { title: 'NOW Popular Trips at Lowest Prices!', subtitle: 'Book now before the offer ends!', trips: popularTrips, ref: popularTripsRef },
            { title: 'Last-Minute Escape Sale!', subtitle: 'Book your spontaneous getaway. Use code: LASTMINUTE', trips: lastMinuteTrips, ref: lastMinuteTripsRef }
          ].map((offer) => (
            <div key={offer.title} className="rounded-xl bg-white px-6 py-8 shadow-sm sm:px-12">
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{offer.title}</h2>
                  <p className="mt-1 text-base text-slate-600">{offer.subtitle}</p>
                </div>
                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                  <button
                    type="button"
                    aria-label={`Show previous ${offer.title} destinations`}
                    onClick={() => scrollTrips(offer.ref, -1)}
                    className="rounded-full border border-slate-200 p-2 text-sky-500 shadow-sm transition hover:bg-sky-50"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Show next ${offer.title} destinations`}
                    onClick={() => scrollTrips(offer.ref, 1)}
                    className="rounded-full border border-slate-200 p-2 text-sky-500 shadow-sm transition hover:bg-sky-50"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div ref={offer.ref} className="no-scrollbar flex snap-x gap-5 overflow-x-auto pb-2">
                {offer.trips.map((trip) => (
                  <button
                    key={`${offer.title}-${trip.name}`}
                    type="button"
                    onClick={() => bookTrip(trip)}
                    className="group relative h-64 min-w-[160px] snap-start overflow-hidden rounded-lg text-left shadow-sm sm:min-w-[180px]"
                  >
                    <img
                      src={trip.image}
                      alt={trip.name}
                      onError={(event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=85'; }}
                      className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-12 text-base font-bold text-white">{trip.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Slide 18: Popular Airlines Section */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-navy-800 tracking-tight mb-3">MOST POPULAR AIRLINES</h2>
            <p className="text-slate-500 text-sm max-w-2xl mx-auto">
              The world's leading airlines offer top-notch service, ensuring memorable travel experiences for passengers.
            </p>
          </div>

          <div className="airline-rail no-scrollbar flex snap-x gap-7 overflow-x-auto px-1 pb-5 lg:grid lg:grid-cols-4 lg:overflow-visible">
            {[
              { name: 'TURKISH AIRLINES', country: 'TURKEY', image: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/TC-LNC_-_Refahiye_-_Turkish_Airlines_%28300th_Aircraft_Special_Livery%29.-_Airbus_A330-303_-_MSN_1696_-_VGHS.jpg', fallback: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=90', desc: 'Premium connectivity across continents.' },
              { name: 'VISTARA', country: 'INDIA', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvy6i2qL5MPWtSwEQp8GsxiyDFv88ZH4FK-QbAcos67w&s=10', fallback: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=800&q=90', desc: 'Luxury in the air with Indian hospitality.' },
              { name: 'AIR INDIA', country: 'INDIA', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQBih_9NZZwNTyDPitA-yr0UYANMxEUt2ipekOt4-Q_5w&s=10', fallback: 'https://images.unsplash.com/photo-1464037866556-6812c9b1c3c?auto=format&fit=crop&w=800&q=90', desc: 'Connecting India to the world seamlessly.' },
              { name: 'BRITISH AIRWAYS', country: 'UNITED KINGDOM', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROQ7WqX1Fm-Dbg4RznsivXrW3FD80oATZXMWfjSCTvOg&s=10', fallback: 'https://images.unsplash.com/photo-1474302770737-173ee21bab63?auto=format&fit=crop&w=800&q=90', desc: 'Quintessential British style and hospitality.' }
            ].map((airline, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -6, scale: 1.02 }}
                className="airline-card min-w-[290px] snap-start overflow-hidden rounded-[2rem] border border-white bg-white shadow-xl shadow-slate-200/80 sm:min-w-[330px] lg:min-w-0"
              >
                <div className="relative h-52 overflow-hidden">
                  <img 
                    src={airline.image} 
                    alt={`${airline.name} aircraft from ${airline.country}`} 
                    onError={(event) => { event.currentTarget.src = airline.fallback; }}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
                  <span className="absolute bottom-4 left-5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold tracking-[0.16em] text-slate-800">
                    {airline.country}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 p-6">
                  <div>
                    <h4 className="font-bold tracking-wider text-navy-800 text-sm">{airline.name}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{airline.desc}</p>
                  </div>
                  <span className="airline-card-arrow flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-400 text-xl font-light text-white shadow-lg shadow-sky-500/25" aria-hidden="true">&#8594;</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Slide 19: Top Visited Places Grid */}
      <section id="guide" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-navy-800 tracking-tight mb-3">TOP VISITED PLACES</h2>
            <p className="text-slate-500 text-sm max-w-2xl mx-auto">
              Explore breathtaking landscapes, historic sites, and vibrant cities worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { country: 'United States', place: 'Statue of Liberty, New York', image: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=900&q=85' },
              { country: 'United Kingdom', place: 'Big Ben, London', image: 'https://images.unsplash.com/photo-1520986606214-8b456906c813?auto=format&fit=crop&w=900&q=85' },
              { country: 'Japan', place: 'Mount Fuji, Tokyo', image: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?auto=format&fit=crop&w=900&q=85' },
              { country: 'France', place: 'Eiffel Tower, Paris', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85' },
              { country: 'United Arab Emirates', place: 'Burj Khalifa, Dubai', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85' },
              { country: 'India', place: 'Taj Mahal, Agra', image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=85' }
            ].map((place) => (
              <article key={place.country} className="h-72 relative rounded-3xl overflow-hidden group shadow-lg">
                <img
                  src={place.image}
                  alt={place.place}
                  onError={(event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=85'; }}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent flex flex-col justify-end p-6">
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest">{place.country}</span>
                  <h4 className="text-white font-bold text-lg mt-0.5">{place.place}</h4>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Slide 20: FAQ Accordion Section */}
      <section id="faq" className="py-24 px-6 bg-slate-50 border-t border-slate-100">
        <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 lg:p-12">
            
            {/* Left side Illustration panel */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              <div className="w-56 h-56 rounded-full overflow-hidden mb-6 border-4 border-indigo-50 shadow-lg">
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80" 
                  alt="Thinking Passenger" 
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-2xl font-bold text-navy-800">FREQUENTLY ASKED QUESTIONS</h3>
              <p className="text-slate-400 text-xs leading-relaxed mt-2 max-w-xs">
                Common FAQs address various topics concisely, easing information retrieval for curious individuals.
              </p>
            </div>

            {/* Right side accordion panels */}
            <div className="lg:col-span-7 space-y-4">
              {faqs.map((faq, idx) => (
                <div 
                  key={idx}
                  className="border-b border-slate-100 pb-4 last:border-b-0"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between py-3 text-left font-bold text-navy-800 hover:text-indigo-600 transition"
                  >
                    <span className="text-sm sm:text-base">{faq.q}</span>
                    {openFaq === idx ? (
                      <ChevronUp className="w-5 h-5 text-indigo-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  <motion.div
                    initial={false}
                    animate={{ height: openFaq === idx ? 'auto' : 0, opacity: openFaq === idx ? 1 : 0 }}
                    className="overflow-hidden"
                  >
                    <p className="text-slate-500 text-xs sm:text-sm leading-relaxed pt-2 pr-4">
                      {faq.a}
                    </p>
                  </motion.div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* Slide 21 Footer */}
      <Footer />
    </div>
  );
}
export { }
