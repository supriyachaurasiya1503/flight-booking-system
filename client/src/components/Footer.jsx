import React from 'react';
import { Link } from 'react-router-dom';
import { Plane } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-brand-400">
              <Plane className="h-4 w-4 -rotate-45" />
            </span>
            NextStop
          </div>
          <p className="mt-4 text-sm text-slate-400">
            Premium flight booking for the modern traveler. Your journey begins with us.
          </p>
        </div>

        <FooterColumn title="Company" links={['About Us', 'Careers', 'Press', 'Blog']} />
        <FooterColumn title="Support" links={['Help Center', 'Contact Us', 'Travel Guide', 'Refunds']} />
        <FooterColumn title="Legal" links={['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Accessibility']} />
      </div>
      <div className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} NextStop. All rights reserved.
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h4 className="font-display text-sm font-semibold text-white">{title}</h4>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link}>
            <Link to="#" className="text-sm text-slate-400 hover:text-white">{link}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
