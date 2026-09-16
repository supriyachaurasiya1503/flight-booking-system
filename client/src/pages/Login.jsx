import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Eye, EyeOff, Plane, ShieldAlert, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminLogin = location.pathname === '/admin/login';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Please enter email and password', 'error');
      return;
    }

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      addToast(isAdminLogin ? 'Admin access granted.' : 'Welcome back to NextStop!', 'success');
      navigate(isAdminLogin ? '/admin' : '/');
    } else {
      addToast(result.message || 'Invalid email or password', 'error');
    }
  };

  return (
    <div className="travel-auth-shell flex min-h-[calc(100vh-76px)] items-center justify-center p-6">
      
      {/* Slide 22: Splitscreen card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="travel-auth-card relative grid min-h-[550px] w-full max-w-4xl grid-cols-1 overflow-hidden rounded-[2rem] border border-white bg-white md:grid-cols-12"
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Close sign in"
          className="absolute right-5 top-5 z-20 rounded-full bg-white/90 p-2 text-slate-500 shadow-sm transition hover:bg-white hover:text-slate-900 md:right-7 md:top-7"
        >
          <X className="h-4 w-4" />
        </button>
        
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
                YOUR NEXT ADVENTURE AWAITS!
              </h2>
              <p className="text-xs text-slate-200 leading-relaxed mb-1.5">
                Log in to unlock exclusive deals, plan your dream escapes, and pick up where you left off.
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Whether it's mountains, beaches, or city lights. Your journey starts here.
              </p>
            </div>
            
            <div className="text-[10px] text-slate-400">
              Maulana Azad National Institute of Technology
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="flex flex-col justify-center p-8 md:col-span-7 md:p-12">
          <div className="mb-8 text-center md:text-left">
            <h3 className="text-2xl font-bold text-navy-800">{isAdminLogin ? 'ADMIN SIGN IN' : 'WELCOME BACK !'}</h3>
            <p className="text-slate-400 text-sm mt-1">{isAdminLogin ? 'Sign in to manage bookings, refunds, and flights.' : 'Welcome back! Please enter your details.'}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm focus:outline-none focus:ring-0 transition"
                required
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5 relative">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3 pr-10 text-sm focus:outline-none focus:ring-0 transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Extras */}
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input type="checkbox" className="rounded text-indigo-600 border-slate-300 focus:ring-indigo-500" />
                Remember me
              </label>
              <a href="#forgot" onClick={() => addToast('Password reset link is handled by mailer subsystem', 'info')} className="text-indigo-600 hover:underline">Forgot password?</a>
            </div>

            {/* Action Buttons */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#214f76] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition duration-200 hover:bg-[#173d5e] disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>

            <p className="text-center text-xs text-slate-500 font-semibold mt-6">
              {isAdminLogin ? (
                <>Passenger login? <Link to="/login" className="text-indigo-600 hover:underline">Sign in here</Link></>
              ) : (
                <>Don't have an account? <Link to="/register" className="text-indigo-600 hover:underline">Sign up</Link></>
              )}
            </p>
            {!isAdminLogin && (
              <p className="mt-3 text-center text-xs font-semibold text-slate-400">
                Staff member? <Link to="/admin/login" className="text-sky-600 hover:underline">Admin sign in</Link>
              </p>
            )}
          </form>

        </div>

      </motion.div>
      
    </div>
  );
}
export { }
