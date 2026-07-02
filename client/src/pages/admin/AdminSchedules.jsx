import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X, Check, Plane } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import ConfirmModal from '../../components/ConfirmModal';
import { formatCurrency } from '../../utils/format';

const EMPTY_SCH = { airline_id:'', route_id:'', aircraft_id:'', flight_number:'', departure_time:'08:00', arrival_time:'10:00', frequency:'Daily', valid_from:'', valid_until:'', fares:[] };
const EMPTY_FARE = { class_id:'', base_price:'', tax_amount:'0', currency:'USD' };

export default function AdminSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [aircraft, setAircraft] = useState([]);
  const [seatClasses, setSeatClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_SCH);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    Promise.all([
      api.get('/admin/schedules'),
      api.get('/airlines'),
      api.get('/admin/routes'),
      api.get('/admin/aircraft'),
      api.get('/admin/seat-classes'),
    ]).then(([s, al, ro, ac, sc]) => {
      setSchedules(s.data.schedules);
      setAirlines(al.data.airlines);
      setRoutes(ro.data.routes);
      setAircraft(ac.data.aircraft);
      setSeatClasses(sc.data.seatClasses);
    }).finally(() => setLoading(false));
  }, []);

  function reload() {
    api.get('/admin/schedules').then(({ data }) => setSchedules(data.schedules));
  }

  function up(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function addFare() { setForm(f => ({ ...f, fares: [...f.fares, { ...EMPTY_FARE }] })); }
  function updateFare(i, k, v) { setForm(f => { const fares = [...f.fares]; fares[i] = { ...fares[i], [k]: v }; return { ...f, fares }; }); }
  function removeFare(i) { setForm(f => ({ ...f, fares: f.fares.filter((_, idx) => idx !== i) })); }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/admin/schedules', { ...form, fares: form.fares.map(f => ({ ...f, base_price: Number(f.base_price), tax_amount: Number(f.tax_amount) })) });
      showToast('Schedule created.', 'success');
      setForm(EMPTY_SCH); setShowForm(false); reload();
    } catch (err) { showToast(err.message, 'error'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    try { await api.delete(`/admin/schedules/${deleteTarget}`); showToast('Schedule removed.', 'success'); setDeleteTarget(null); reload(); }
    catch (err) { showToast(err.message, 'error'); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Flight Schedules</h1>
        <button onClick={() => { setForm(EMPTY_SCH); setShowForm(true); }} className="btn-primary !py-2 text-sm"><Plus className="h-4 w-4" /> Add Schedule</button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="card p-5 mb-6 space-y-4">
          <h2 className="font-display font-semibold text-slate-800">New Schedule</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label-xs">Airline</label>
              <select required value={form.airline_id} onChange={e => up('airline_id', e.target.value)} className="input-field">
                <option value="">Select airline</option>
                {airlines.map(a => <option key={a.airline_id} value={a.airline_id}>{a.airline_name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-xs">Route</label>
              <select required value={form.route_id} onChange={e => up('route_id', e.target.value)} className="input-field">
                <option value="">Select route</option>
                {routes.map(r => <option key={r.route_id} value={r.route_id}>{r.SourceAirport?.city} → {r.DestinationAirport?.city}</option>)}
              </select>
            </div>
            <div>
              <label className="label-xs">Aircraft</label>
              <select required value={form.aircraft_id} onChange={e => up('aircraft_id', e.target.value)} className="input-field">
                <option value="">Select aircraft</option>
                {aircraft.map(a => <option key={a.aircraft_id} value={a.aircraft_id}>{a.aircraft_model} ({a.registration_number})</option>)}
              </select>
            </div>
            <div>
              <label className="label-xs">Flight Number</label>
              <input required value={form.flight_number} onChange={e => up('flight_number', e.target.value)} className="input-field" placeholder="AI901" />
            </div>
            <div>
              <label className="label-xs">Departure Time</label>
              <input type="time" required value={form.departure_time} onChange={e => up('departure_time', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-xs">Arrival Time</label>
              <input type="time" required value={form.arrival_time} onChange={e => up('arrival_time', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-xs">Frequency</label>
              <input required value={form.frequency} onChange={e => up('frequency', e.target.value)} className="input-field" placeholder="Daily" />
            </div>
            <div>
              <label className="label-xs">Valid From</label>
              <input type="date" required value={form.valid_from} onChange={e => up('valid_from', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-xs">Valid Until</label>
              <input type="date" required value={form.valid_until} onChange={e => up('valid_until', e.target.value)} className="input-field" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Fares</h3>
              <button type="button" onClick={addFare} className="text-xs text-brand-600 hover:underline flex items-center gap-1"><Plus className="h-3.5 w-3.5" /> Add Fare</button>
            </div>
            {form.fares.map((fare, i) => (
              <div key={i} className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-4 items-end">
                <div>
                  <label className="label-xs">Class</label>
                  <select required value={fare.class_id} onChange={e => updateFare(i, 'class_id', e.target.value)} className="input-field">
                    <option value="">Select</option>
                    {seatClasses.map(c => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}
                  </select>
                </div>
                <div><label className="label-xs">Base Price (USD)</label><input type="number" required min="0" value={fare.base_price} onChange={e => updateFare(i, 'base_price', e.target.value)} className="input-field" placeholder="200" /></div>
                <div><label className="label-xs">Tax</label><input type="number" min="0" value={fare.tax_amount} onChange={e => updateFare(i, 'tax_amount', e.target.value)} className="input-field" placeholder="30" /></div>
                <button type="button" onClick={() => removeFare(i)} className="self-end rounded-lg border border-rose-100 p-2 hover:bg-rose-50 w-fit"><Trash2 className="h-4 w-4 text-rose-400" /></button>
              </div>
            ))}
          </div>

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary !py-2 text-sm"><X className="h-4 w-4" /> Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 text-sm"><Check className="h-4 w-4" /> {saving ? 'Saving...' : 'Create Schedule'}</button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-400"><tr>
            <th className="px-4 py-3 text-left">Flight</th><th className="px-4 py-3 text-left">Route</th>
            <th className="px-4 py-3 text-left">Airline</th><th className="px-4 py-3 text-left">Departure</th>
            <th className="px-4 py-3 text-left">Fares</th><th className="px-4 py-3 text-left">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>
            : schedules.map(s => (
              <tr key={s.schedule_id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-brand-600">{s.flight_number}</td>
                <td className="px-4 py-3 text-slate-700">{s.Route?.SourceAirport?.city} → {s.Route?.DestinationAirport?.city}</td>
                <td className="px-4 py-3 text-slate-500">{s.Airline?.airline_name}</td>
                <td className="px-4 py-3 text-slate-500">{s.departure_time}</td>
                <td className="px-4 py-3 text-slate-500">{s.Fares?.length || 0} fares</td>
                <td className="px-4 py-3">
                  <button onClick={() => setDeleteTarget(s.schedule_id)} className="rounded-lg border border-rose-100 p-1.5 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5 text-rose-400" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmModal open={!!deleteTarget} title="Delete Schedule" message="This will permanently delete the schedule and all associated instances and fares." confirmLabel="Delete" danger onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
