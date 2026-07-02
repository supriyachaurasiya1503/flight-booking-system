import React, { useState } from 'react';
import { User, Mail, Phone, Save, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [edited, setEdited] = useState(false);

  function update(k, v) { setForm(f => ({ ...f, [k]: v })); setEdited(true); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      showToast('Profile updated successfully.', 'success');
      setEdited(false);
    } catch (err) {
      showToast(err.message || 'Could not save profile.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-400 text-white font-display text-xl font-bold">
          {user?.first_name?.[0]}{user?.last_name?.[0]}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">{user?.first_name} {user?.last_name}</h1>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${user?.role === 'admin' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600'}`}>
            {user?.role}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="card p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
          <User className="h-5 w-5 text-brand-500" /> Personal Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">First Name</label>
            <input value={form.first_name} onChange={e => update('first_name', e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Last Name</label>
            <input value={form.last_name} onChange={e => update('last_name', e.target.value)} className="input-field" required />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"><Mail className="h-4 w-4 text-slate-400" /> Email</label>
            <input value={user?.email || ''} disabled className="input-field bg-slate-50 text-slate-400 cursor-not-allowed" />
            <p className="mt-1 text-xs text-slate-400">Email address cannot be changed.</p>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"><Phone className="h-4 w-4 text-slate-400" /> Phone</label>
            <input value={form.phone} onChange={e => update('phone', e.target.value)} className="input-field" placeholder="+1 555 0100" />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving || !edited} className="btn-primary gap-2">
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      <div className="card mt-4 p-5 flex items-center gap-3">
        <Shield className="h-5 w-5 text-brand-400" />
        <div className="text-sm">
          <p className="font-semibold text-slate-800">Account Security</p>
          <p className="text-slate-500 text-xs">Member since {new Date(user?.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}</p>
        </div>
      </div>
    </div>
  );
}
