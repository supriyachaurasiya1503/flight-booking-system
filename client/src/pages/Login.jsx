import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Plane } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      showToast('Welcome back! You are now signed in.', 'success');
      navigate(location.state?.from?.pathname || '/');
    } catch (err) {
      showToast(err.message || 'Unable to sign in. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-72px)] overflow-hidden bg-slate-900">
      <img
        src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1600&q=80"
        alt="View of clouds from an airplane wing"
        className="absolute inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="relative flex min-h-[calc(100vh-72px)] items-center justify-center px-5 py-12">
        <div className="grid w-full max-w-3xl overflow-hidden rounded-3xl shadow-2xl sm:grid-cols-2">
          <div
            className="relative hidden flex-col justify-end bg-cover bg-center p-8 text-white sm:flex"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800&q=80')" }}
          >
            <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <Plane className="h-5 w-5 -rotate-45" />
            </span>
            <h2 className="font-display text-2xl font-bold leading-tight">
              Your Next <br /> Adventure Awaits!
            </h2>
            <p className="mt-3 text-sm text-white/80">
              Log in to unlock exclusive deals, plan your dream escapes, and pick up where you left off. Your journey starts here.
            </p>
          </div>

          <div className="bg-white p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900">Welcome back!</h2>
            <p className="mt-1 text-sm text-slate-500">Welcome back! Please enter your details.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="rounded border-slate-300" />
                  Remember me
                </label>
                <Link to="#" className="font-medium text-brand-600 hover:underline">Forgot password?</Link>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-brand-600 hover:underline">Sign up</Link>
            </p>

            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-400">
              Demo customer: demo@nextstop.com / Demo@123 &nbsp;·&nbsp; Admin: admin@nextstop.com / Admin@123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
