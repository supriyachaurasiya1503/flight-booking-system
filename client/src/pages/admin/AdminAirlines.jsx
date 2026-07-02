import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, X, Check } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import ConfirmModal from '../../components/ConfirmModal';

const EMPTY = { airline_code: '', airline_name: '', country: '', contact_info: '' };

export default function AdminAirlines() {
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => { load(); }, []);

  function load() {
    setLoading(true);
    api.get('/airlines').then(({ data }) => setAirlines(data.airlines)).finally(() => setLoading(false));
  }

  function startEdit(airline) {
    setForm({ airline_code: airline.airline_code, airline_name: airline.airline_name, country: airline.country || '', contact_info: airline.contact_info || '' });
    setEditId(airline.airline_id);
    setShowForm(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/admin/airlines/${editId}`, form);
        showToast('Airline updated.', 'success');
      } else {
        await api.post('/admin/airlines', form);
        showToast('Airline added.', 'success');
      }
      setForm(EMPTY); setEditId(null); setShowForm(false); load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await api.delete(`/admin/airlines/${deleteTarget}`);
      showToast('Airline removed.', 'success');
      setDeleteTarget(null); load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Airlines</h1>
        <button onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }} className="btn-primary !py-2 text-sm"><Plus className="h-4 w-4" /> Add Airline</button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="card p-5 mb-6 grid gap-3 sm:grid-cols-2">
          <h2 className="sm:col-span-2 font-display font-semibold text-slate-800">{editId ? 'Edit Airline' : 'New Airline'}</h2>
          <input required value={form.airline_code} onChange={e => setForm(f => ({...f, airline_code: e.target.value}))} placeholder="Code (e.g. AI)" className="input-field" />
          <input required value={form.airline_name} onChange={e => setForm(f => ({...f, airline_name: e.target.value}))} placeholder="Airline name" className="input-field" />
          <input value={form.country} onChange={e => setForm(f => ({...f, country: e.target.value}))} placeholder="Country" className="input-field" />
          <input value={form.contact_info} onChange={e => setForm(f => ({...f, contact_info: e.target.value}))} placeholder="Contact info" className="input-field" />
          <div className="sm:col-span-2 flex gap-3 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary !py-2 text-sm"><X className="h-4 w-4" /> Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 text-sm"><Check className="h-4 w-4" /> {saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-400">
            <tr><th className="px-4 py-3 text-left">Code</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Country</th><th className="px-4 py-3 text-left">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>
            : airlines.map(a => (
              <tr key={a.airline_id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-brand-600">{a.airline_code}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{a.airline_name}</td>
                <td className="px-4 py-3 text-slate-500">{a.country}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => startEdit(a)} className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100"><Pencil className="h-3.5 w-3.5 text-slate-500" /></button>
                  <button onClick={() => setDeleteTarget(a.airline_id)} className="rounded-lg border border-rose-100 p-1.5 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5 text-rose-400" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal open={!!deleteTarget} title="Delete Airline" message="This will permanently delete the airline. Associated aircraft and schedules may also be affected." confirmLabel="Delete" danger onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
