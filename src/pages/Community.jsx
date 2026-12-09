import { useMemo, useState } from 'react';
import { Send, ThumbsUp, Trash2, Clock, MessageSquareWarning } from 'lucide-react';
import { PageHead, Section, Note, TrustTag } from '../components/ui.jsx';
import { useStored, KEYS } from '../lib/storage.js';
import db from '../data/routesense.json';

const EMPTY = { mode: db.community.modes[0], line: '', type: db.community.types[0], text: '' };

function ago(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'Updated: just now';
  if (min < 60) return `Updated: ${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `Updated: ${h} h ago`;
  return `Updated: ${new Date(iso).toLocaleDateString('en-GB')}`;
}

const trustOf = (n) => (n >= 3 ? 'high' : n >= 1 ? 'medium' : 'low');

export default function Community() {
  const [reports, setReports] = useStored(KEYS.reports, []);
  const [confirmed, setConfirmed] = useStored(KEYS.confirmed, []);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [filter, setFilter] = useState('All');
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.line.trim()) err.line = 'Enter the line, station or place.';
    if (form.text.trim().length < 5) err.text = 'Describe the problem (5 characters or more).';
    setErrors(err);
    if (Object.keys(err).length) return;
    setReports((r) => [{ id: Date.now(), ...form, line: form.line.trim(), text: form.text.trim(), date: new Date().toISOString(), confirmations: 0, mine: true }, ...r]);
    setForm(EMPTY);
    setSent(true);
  };

  const confirm = (id) => {
    if (confirmed.includes(id)) return;
    setReports((r) => r.map((x) => (x.id === id ? { ...x, confirmations: x.confirmations + 1 } : x)));
    setConfirmed((c) => [...c, id]);
  };

  const list = useMemo(() => (filter === 'All' ? reports : reports.filter((r) => r.mode === filter)), [reports, filter]);

  return (
    <>
      <PageHead eyebrow="Community updates" title="Report a delay or a disruption" text="Travelers report a delay or disruption, with verification mechanisms." />
      <Section>
        <div className="community">
          <form className="panel" onSubmit={submit} noValidate>
            <h2 className="panel-title">New report</h2>
            <div className="field">
              <label htmlFor="c-mode">Transport</label>
              <select id="c-mode" value={form.mode} onChange={set('mode')}>
                {db.community.modes.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="c-line">Line, station or place</label>
              <input id="c-line" value={form.line} onChange={set('line')} placeholder="Example: tram T1" aria-invalid={!!errors.line} />
              {errors.line && <em className="error">{errors.line}</em>}
            </div>
            <fieldset className="seg">
              <legend>Type</legend>
              <div className="seg-row">
                {db.community.types.map((t) => (
                  <label key={t} className={form.type === t ? 'on' : ''}>
                    <input type="radio" name="type" value={t} checked={form.type === t} onChange={set('type')} /> {t}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="c-text">What happens?</label>
              <textarea id="c-text" rows="4" value={form.text} onChange={set('text')} aria-invalid={!!errors.text} />
              {errors.text && <em className="error">{errors.text}</em>}
            </div>
            <button type="submit" className="btn btn-primary full"><Send size={17} /> Send report</button>
            {sent && <p className="notice ok" role="status">Thank you. Your report is published with a Low trust level until other travelers confirm it.</p>}
          </form>

          <div>
            <div className="list-head">
              <h2 className="h2">Latest reports</h2>
              <label className="inline-select">
                <span className="sr-only">Filter by transport</span>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option>All</option>
                  {db.community.modes.map((m) => <option key={m}>{m}</option>)}
                </select>
              </label>
            </div>
            {list.length === 0 ? (
              <div className="empty">
                <MessageSquareWarning size={32} aria-hidden="true" />
                <p className="muted">No report yet. Be the first to report a delay.</p>
              </div>
            ) : (
              <ul className="reports">
                {list.map((r) => {
                  const done = confirmed.includes(r.id);
                  return (
                    <li key={r.id} className="report">
                      <div className="report-top">
                        <span className="strong">{r.mode} | {r.line}</span>
                        <span className="tag tag-neutral">{r.type}</span>
                      </div>
                      <p>{r.text}</p>
                      <div className="report-meta">
                        <span className="muted small"><Clock size={13} aria-hidden="true" /> {ago(r.date)}</span>
                        <span className="muted small">Source: traveler report</span>
                        <TrustTag level={trustOf(r.confirmations)} />
                        <span className="muted small">{r.confirmations} confirmation{r.confirmations === 1 ? '' : 's'}</span>
                      </div>
                      <div className="report-actions">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => confirm(r.id)} disabled={done}>
                          <ThumbsUp size={15} /> {done ? 'Confirmed' : 'I see it too'}
                        </button>
                        {r.mine && (
                          <button type="button" className="icon-btn" aria-label="Delete my report" onClick={() => setReports((l) => l.filter((x) => x.id !== r.id))}>
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <Note>{db.community.note} Reports are saved in this browser until the RouteSense server is connected.</Note>
          </div>
        </div>
      </Section>
    </>
  );
}
