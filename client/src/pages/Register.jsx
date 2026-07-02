import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Plane } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      showToast('Account created! Welcome to NextStop.', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message || 'Unable to create your account.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-72px)] overflow-hidden bg-slate-900">
      <img
        src="https://images.unsplash.com/photo-1521295121783-8a321d551ad2?w=1600&q=80"
        alt="Airplane wing above the clouds at sunset"
        className="absolute inset-0 h-full w-full object-cover opacity-50"
      />
      <div className="relative flex min-h-[calc(100vh-72px)] items-center justify-center px-5 py-12">
        <div className="grid w-full max-w-3xl overflow-hidden rounded-3xl shadow-2xl sm:grid-cols-2">
          <div
            className="relative hidden flex-col justify-end bg-cover bg-center p-8 text-white sm:flex"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80')" }}
          >
            <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <Plane className="h-5 w-5 -rotate-45" />
            </span>
            <h2 className="font-display text-2xl font-bold leading-tight">
              Join NextStop & <br /> Fly Smarter
            </h2>
            <p className="mt-3 text-sm text-white/80">
              Create your account to search, compare, and book flights with real-time seat visibility and secure checkout.
            </p>
          </div>

          <div className="bg-white p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900">Create your account</h2>
            <p className="mt-1 text-sm text-slate-500">It only takes a minute.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">First name</label>
                  <input required value={form.first_name} onChange={(e) => update('first_name', e.target.value)} className="input-field" placeholder="Jane" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Last name</label>
                  <input required value={form.last_name} onChange={(e) => update('last_name', e.target.value)} className="input-field" placeholder="Doe" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                <input type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field" placeholder="you@example.com" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Phone (optional)</label>
                <input value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input-field" placeholder="+1 555 0100" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    className="input-field pr-10"
                    placeholder="At least 6 characters"
                  />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Creating account...' : 'Sign up'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-600 hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
