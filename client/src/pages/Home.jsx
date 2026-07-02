import React, { useState } from 'react';
import { Plane, ChevronDown, ChevronUp } from 'lucide-react';
import SearchForm from '../components/SearchForm';

const AIRLINES = [
  { name: 'Turkish Airlines', img: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=500&q=80' },
  { name: 'Vistara', img: 'https://images.unsplash.com/photo-1559268950-2d2dfb55c5c0?w=500&q=80' },
  { name: 'Air India', img: 'https://images.unsplash.com/photo-1544016768-982d1dc6d70c?w=500&q=80' },
  { name: 'British Airways', img: 'https://images.unsplash.com/photo-1556388158-185f0f7c1a83?w=500&q=80' },
];

const PLACES = [
  { name: 'Beaches', img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&q=80', span: 'row-span-2' },
  { name: 'Taj Mahal', img: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&q=80', span: 'col-span-2' },
  { name: 'Arc de Triomphe', img: 'https://images.unsplash.com/photo-1431274172761-fca41d930114?w=500&q=80', span: '' },
  { name: 'Statue of Unity', img: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=500&q=80', span: 'row-span-2' },
];

const FAQS = [
  { q: 'How do I book a flight?', a: 'Search for a flight by route and date, choose a fare class and seat, enter passenger details, then complete the mock payment to confirm your booking.' },
  { q: 'What information do I need to book a flight?', a: 'You will need each passenger\'s full name, and optionally their passport number, date of birth and nationality.' },
  { q: 'Can I book a flight without a passport?', a: 'International travel requires a passport, while domestic flights usually accept government-issued photo IDs.' },
  { q: 'When should I book a flight to get the best deals?', a: 'Fares are generated per schedule and class — booking earlier generally secures more seat choices before a flight fills up.' },
];

export default function Home() {
  return (
    <div>
      <Hero />
      <PlanJourney />
      <PopularAirlines />
      <TopPlaces />
      <FaqSection />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="mx-auto max-w-5xl px-5 py-20 text-center">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-600">
          Ready take-off
        </span>
        <h1 className="font-display text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
          Convenient Online <br /> Flight Booking Services
        </h1>
        <div className="relative mx-auto mt-10 flex max-w-xl items-center justify-center">
          <Plane className="h-40 w-40 text-slate-800 sm:h-52 sm:w-52" strokeWidth={1} />
        </div>
      </div>
    </section>
  );
}

function PlanJourney() {
  return (
    <section className="mx-auto -mt-10 max-w-5xl px-5 pb-20">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-brand-600">
          ✦ Ready to fly
        </span>
        <h2 className="mt-4 font-display text-3xl font-extrabold text-slate-900">Plan Your Journey</h2>
        <p className="mt-2 text-slate-500">
          Easily search and book your flight with <span className="font-semibold text-brand-600">NextStop</span>
        </p>
      </div>

      <div className="mt-8">
        <SearchForm />
      </div>
    </section>
  );
}

function PopularAirlines() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-5 text-center">
        <h2 className="font-display text-3xl font-extrabold text-slate-900">Most Popular Airlines</h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-500">
          The world's leading airlines offer top-notch service, ensuring memorable travel experiences for passengers.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-4">
          {AIRLINES.map((a) => (
            <div key={a.name} className="group relative overflow-hidden rounded-2xl shadow-card">
              <img src={a.img} alt={a.name} className="h-48 w-full object-cover transition duration-300 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-white/95 px-4 py-3">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-800">{a.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TopPlaces() {
  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-5 text-center">
        <h2 className="font-display text-3xl font-extrabold text-slate-900">Top Visited Places</h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-500">
          Explore breathtaking landscapes, historic sites, and vibrant cities worldwide.
        </p>

        <div className="mt-10 grid auto-rows-[140px] grid-cols-2 gap-4 sm:grid-cols-4">
          {PLACES.map((p) => (
            <div key={p.name} className={`overflow-hidden rounded-2xl shadow-card ${p.span}`}>
              <img src={p.img} alt={p.name} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqSection() {
  const [openIndex, setOpenIndex] = useState(2);

  return (
    <section className="bg-white py-16">
      <div className="mx-auto grid max-w-5xl gap-10 px-5 sm:grid-cols-2 sm:items-center">
        <img
          src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&q=80"
          alt="Person thinking of travel questions"
          className="mx-auto h-72 w-72 rounded-3xl object-cover shadow-card"
        />

        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          <p className="mt-2 text-sm text-slate-500">
            Common FAQs address various topics concisely, easing information retrieval for curious individuals.
          </p>

          <div className="mt-6 divide-y divide-slate-100">
            {FAQS.map((faq, idx) => (
              <div key={faq.q} className="py-4">
                <button
                  onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between text-left font-medium text-slate-800"
                >
                  {faq.q}
                  {openIndex === idx ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </button>
                {openIndex === idx && <p className="mt-2 text-sm text-slate-500">{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
