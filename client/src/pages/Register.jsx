import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Eye, EyeOff, Plane } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Register() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !password) {
      addToast('Please complete all required fields', 'error');
      return;
    }

    if (password !== confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }

    setSubmitting(true);
    const result = await register(firstName, lastName, email, password, phone);
    setSubmitting(false);

    if (result.success) {
      addToast('Registration successful! Welcome aboard.', 'success');
      navigate('/');
    } else {
      addToast(result.message || 'Registration failed. Try again.', 'error');
    }
  };

  return (
    <div className="travel-auth-shell flex min-h-[calc(100vh-76px)] items-center justify-center p-6">
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="travel-auth-card grid min-h-[580px] w-full max-w-4xl grid-cols-1 overflow-hidden rounded-[2rem] border border-white bg-white md:grid-cols-12"
      >
        
        {/* Left Visual Banner (Wing above clouds) */}
        <div className="relative hidden bg-slate-900 md:col-span-5 md:block">
          <img 
            src="https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=600&q=80" 
            alt="Airplane wing view above clouds" 
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-indigo-950/45 to-slate-950/90" />
          
          <div className="absolute inset-0 p-8 flex flex-col justify-between text-white relative z-10">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <Plane className="w-5 h-5 -rotate-45" />
              </div>
              <span className="font-bold text-lg tracking-tight">NextStop</span>
            </div>

            {/* Captions */}
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight leading-tight mb-4">
                CREATE AN ACCOUNT
              </h2>
              <p className="text-xs text-slate-200 leading-relaxed">
                Join NextStop today to access real-time flight bookings, premium seat selections, and smooth cancellation processes.
              </p>
            </div>
            
            <div className="text-[10px] text-slate-400">
              Maulana Azad National Institute of Technology
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="flex flex-col justify-center p-8 md:col-span-7 md:p-12">
          <div className="mb-6 text-center md:text-left">
            <h3 className="text-2xl font-bold text-navy-800">GET STARTED</h3>
            <p className="text-slate-400 text-sm mt-1">Create your passenger profile credentials below.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Name Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">First Name</label>
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Name</label>
                <input 
                  type="text" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="passenger@example.com"
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                required
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Phone (Optional)</label>
              <input 
                type="text" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 0199"
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
              />
            </div>

            {/* Password Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5 relative">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Confirm Password</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none transition"
                  required
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#214f76] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition duration-200 hover:bg-[#173d5e] disabled:opacity-50"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="text-center text-xs text-slate-500 font-semibold mt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-600 hover:underline">Sign in</Link>
            </p>
          </form>

        </div>

      </motion.div>
      
    </div>
  );
}
export { }
