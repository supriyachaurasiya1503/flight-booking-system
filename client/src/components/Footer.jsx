import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plane, X } from 'lucide-react';

const footerContent = {
  about: {
    title: 'About NextStop',
    body: 'NextStop makes planning and booking international journeys simple, clear, and dependable.'
  },
  careers: {
    title: 'Careers at NextStop',
    body: 'Join a team helping more people explore the world. Send your experience to careers@nextstop.com.'
  },
  press: {
    title: 'Press',
    body: 'For company news, interviews, and media enquiries, contact press@nextstop.com.'
  },
  blog: {
    title: 'NextStop Travel Guide',
    body: 'Find practical ideas, destination inspiration, and planning advice for your next trip.'
  },
  help: {
    title: 'Help Center',
    body: 'Get help with bookings, changes, payments, cancellations, and everything you need before departure.'
  },
  contact: {
    title: 'Contact Us',
    body: 'Our support team is available at support@nextstop.com for booking and travel assistance.'
  },
  guide: {
    title: 'Travel Guide',
    body: 'Explore destination highlights and travel inspiration in the Top Visited Places section.'
  },
  refunds: {
    title: 'Refunds',
    body: 'Eligible cancellations are refunded according to the fare and booking policy shown during checkout.'
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'We use passenger information only to support secure bookings, payments, account access, and customer service.'
  },
  terms: {
    title: 'Terms of Service',
    body: 'Bookings are subject to the selected fare conditions, passenger details, payment confirmation, and airline rules.'
  },
  cookies: {
    title: 'Cookie Policy',
    body: 'NextStop uses essential cookies to keep authentication, navigation, and the booking flow working.'
  },
  accessibility: {
    title: 'Accessibility',
    body: 'We aim to make every part of the booking experience accessible. Contact support@nextstop.com to report an issue.'
  }
};

export default function Footer() {
  const [activeContent, setActiveContent] = useState(null);

  useEffect(() => {
    if (!activeContent) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setActiveContent(null);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeContent]);

  const openContent = (contentKey) => setActiveContent(footerContent[contentKey]);

  return (
    <>
      <footer className="bg-[#0b172a] text-slate-400 py-16 px-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        
        {/* Brand Block */}
        <div className="flex flex-col gap-4">
          <Link to="/" className="flex items-center gap-2 group text-white">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Plane className="w-5 h-5 -rotate-45" />
            </div>
            <span className="text-xl font-bold tracking-tight">NextStop</span>
          </Link>
          <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
            Premium flight booking for the modern traveler. Your journey begins with us.
          </p>
        </div>

        {/* Company Links */}
        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-5">Company</h4>
          <ul className="flex flex-col gap-3.5 text-sm">
            <li><button onClick={() => openContent('about')} className="hover:text-white transition duration-200">About Us</button></li>
            <li><button onClick={() => openContent('careers')} className="hover:text-white transition duration-200">Careers</button></li>
            <li><button onClick={() => openContent('press')} className="hover:text-white transition duration-200">Press</button></li>
            <li><button onClick={() => openContent('blog')} className="hover:text-white transition duration-200">Blog</button></li>
          </ul>
        </div>

        {/* Support Links */}
        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-5">Support</h4>
          <ul className="flex flex-col gap-3.5 text-sm">
            <li><button onClick={() => openContent('help')} className="hover:text-white transition duration-200">Help Center</button></li>
            <li><button onClick={() => openContent('contact')} className="hover:text-white transition duration-200">Contact Us</button></li>
            <li><button onClick={() => openContent('guide')} className="hover:text-white transition duration-200">Travel Guide</button></li>
            <li><button onClick={() => openContent('refunds')} className="hover:text-white transition duration-200">Refunds</button></li>
          </ul>
        </div>

        {/* Legal Links */}
        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-5">Legal</h4>
          <ul className="flex flex-col gap-3.5 text-sm">
            <li><button onClick={() => openContent('privacy')} className="hover:text-white transition duration-200">Privacy Policy</button></li>
            <li><button onClick={() => openContent('terms')} className="hover:text-white transition duration-200">Terms of Service</button></li>
            <li><button onClick={() => openContent('cookies')} className="hover:text-white transition duration-200">Cookie Policy</button></li>
            <li><button onClick={() => openContent('accessibility')} className="hover:text-white transition duration-200">Accessibility</button></li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 text-center text-xs tracking-wider text-slate-500">
        &copy; {new Date().getFullYear()} NextStop. All rights reserved.
      </div>
      </footer>

      {activeContent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-6 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveContent(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="footer-dialog-title"
            className="relative w-full max-w-lg rounded-3xl bg-white p-8 text-slate-600 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => setActiveContent(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">NextStop</p>
            <h2 id="footer-dialog-title" className="pr-8 text-2xl font-extrabold text-navy-800">{activeContent.title}</h2>
            <p className="mt-4 text-sm leading-7">{activeContent.body}</p>
            <button
              type="button"
              onClick={() => setActiveContent(null)}
              className="mt-7 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Close
            </button>
          </section>
        </div>
      )}
    </>
  );
}
