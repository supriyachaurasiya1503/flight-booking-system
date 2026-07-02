import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, X, Check } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import ConfirmModal from '../../components/ConfirmModal';

const EMPTY = { airport_code:'', airport_name:'', city:'', country:'', timezone:'' };

export default function AdminAirports() {
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => { load(); }, []);
  function load() { setLoading(true); api.get('/airports').then(({ data }) => setAirports(data.airports)).finally(() => setLoading(false)); }

  function up(k, v) { setForm(f => ({ ...f, [k]: v })); }
  function startEdit(a) { setForm({ airport_code: a.airport_code, airport_name: a.airport_name, city: a.city, country: a.country, timezone: a.timezone||'' }); setEditId(a.airport_id); setShowForm(true); }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true);
    try {
      if (editId) { await api.put(`/admin/airports/${editId}`, form); showToast('Airport updated.', 'success'); }
      else { await api.post('/admin/airports', form); showToast('Airport added.', 'success'); }
      setForm(EMPTY); setEditId(null); setShowForm(false); load();
    } catch (err) { showToast(err.message, 'error'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    try { await api.delete(`/admin/airports/${deleteTarget}`); showToast('Airport removed.', 'success'); setDeleteTarget(null); load(); }
    catch (err) { showToast(err.message, 'error'); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Airports</h1>
        <button onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }} className="btn-primary !py-2 text-sm"><Plus className="h-4 w-4" /> Add Airport</button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="card p-5 mb-6 grid gap-3 sm:grid-cols-2">
          <h2 className="sm:col-span-2 font-display font-semibold text-slate-800">{editId ? 'Edit Airport' : 'New Airport'}</h2>
          <input required value={form.airport_code} onChange={e => up('airport_code', e.target.value.toUpperCase())} placeholder="Code (e.g. DEL)" className="input-field" maxLength={6} />
          <input required value={form.airport_name} onChange={e => up('airport_name', e.target.value)} placeholder="Airport name" className="input-field" />
          <input required value={form.city} onChange={e => up('city', e.target.value)} placeholder="City" className="input-field" />
          <input required value={form.country} onChange={e => up('country', e.target.value)} placeholder="Country" className="input-field" />
          <input value={form.timezone} onChange={e => up('timezone', e.target.value)} placeholder="Timezone (e.g. Asia/Kolkata)" className="input-field sm:col-span-2" />
          <div className="sm:col-span-2 flex gap-3 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary !py-2 text-sm"><X className="h-4 w-4" /> Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 text-sm"><Check className="h-4 w-4" /> {saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-400"><tr>
            <th className="px-4 py-3 text-left">Code</th><th className="px-4 py-3 text-left">Name</th>
            <th className="px-4 py-3 text-left">City</th><th className="px-4 py-3 text-left">Country</th><th className="px-4 py-3 text-left">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>
            : airports.map(a => (
              <tr key={a.airport_id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-brand-600">{a.airport_code}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{a.airport_name}</td>
                <td className="px-4 py-3 text-slate-500">{a.city}</td>
                <td className="px-4 py-3 text-slate-500">{a.country}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => startEdit(a)} className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100"><Pencil className="h-3.5 w-3.5 text-slate-500" /></button>
                  <button onClick={() => setDeleteTarget(a.airport_id)} className="rounded-lg border border-rose-100 p-1.5 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5 text-rose-400" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmModal open={!!deleteTarget} title="Delete Airport" message="This will permanently delete the airport and may affect routes and schedules." confirmLabel="Delete" danger onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
