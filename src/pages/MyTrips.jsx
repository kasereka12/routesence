import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, PiggyBank, Route, Trash2, ArrowRight, Download } from 'lucide-react';
import { PageHead, Section, Note } from '../components/ui.jsx';
import { useStored, KEYS } from '../lib/storage.js';
import { fmt } from '../lib/pricing.js';

const monthKey = (iso) => iso.slice(0, 7);
const monthName = (key) => new Date(`${key}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

export default function MyTrips() {
  const [trips, setTrips] = useStored(KEYS.trips, []);
  const months = useMemo(() => [...new Set(trips.map((t) => monthKey(t.date)))].sort().reverse(), [trips]);
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const current = months.includes(month) ? month : months[0];
  const list = trips.filter((t) => monthKey(t.date) === current);

  const total = list.reduce((s, t) => s + (Number(t.paid) || 0), 0);
  const saved = list.reduce((s, t) => s + Math.max(0, t.taxiRef - (Number(t.paid) || 0)), 0);

  const update = (id, paid) => setTrips((l) => l.map((t) => (t.id === id ? { ...t, paid } : t)));
  const remove = (id) => setTrips((l) => l.filter((t) => t.id !== id));

  const exportCsv = () => {
    const rows = [['Date', 'From', 'To', 'Km', 'Option', 'Estimate', 'Paid (DH)'], ...trips.map((t) => [new Date(t.date).toLocaleString('en-GB'), t.from, t.to, t.km, t.mode, t.estimate, t.paid])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'routesense-trips.csv' });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHead eyebrow="Saved trips" title="My trips and monthly cost tracker" text="Every option you choose is saved here. Type the price you really paid to follow your spending." />
      <Section>
        {trips.length === 0 ? (
          <div className="empty">
            <Route size={34} aria-hidden="true" />
            <h2>No trip yet</h2>
            <p className="muted">Plan a trip and choose an option to start your cost tracker.</p>
            <Link to="/plan" className="btn btn-primary">Plan a trip <ArrowRight size={18} /></Link>
          </div>
        ) : (
          <>
            <div className="trips-head">
              <label className="inline-select">
                <span>Month</span>
                <select value={current} onChange={(e) => setMonth(e.target.value)}>
                  {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
                </select>
              </label>
              <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}><Download size={16} /> Export CSV</button>
            </div>
            <div className="stats">
              <div className="stat"><Route size={22} aria-hidden="true" /><span className="stat-n">{list.length}</span><span className="muted">Trips</span></div>
              <div className="stat"><Wallet size={22} aria-hidden="true" /><span className="stat-n">{fmt(Math.round(total * 10) / 10)} DH</span><span className="muted">Spent this month</span></div>
              <div className="stat stat-save"><PiggyBank size={22} aria-hidden="true" /><span className="stat-n">{fmt(Math.round(saved * 10) / 10)} DH</span><span className="muted">Saved compared with a petit taxi</span></div>
            </div>
            <ul className="trips">
              {list.map((t) => (
                <li key={t.id} className="trip">
                  <div className="grow">
                    <p className="strong">{t.from} to {t.to}</p>
                    <p className="muted small">{new Date(t.date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })} | {t.km} km | {t.mode} | Estimate: {t.estimate}</p>
                  </div>
                  <label className="paid">
                    <span className="small muted">Paid (DH)</span>
                    <input type="number" min="0" step="0.5" value={t.paid} onChange={(e) => update(t.id, e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} />
                  </label>
                  <button type="button" className="icon-btn" aria-label={`Delete trip ${t.from} to ${t.to}`} onClick={() => remove(t.id)}><Trash2 size={18} /></button>
                </li>
              ))}
            </ul>
            <Note>Savings compare the price you paid with the petit taxi estimate for the same distance. Trips are saved in this browser.</Note>
          </>
        )}
      </Section>
    </>
  );
}
