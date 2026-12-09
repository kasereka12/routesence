import { useState } from 'react';
import { Send, BarChart3, PenLine, Download, Trash2, CircleCheck } from 'lucide-react';
import { PageHead, Section, Note } from '../components/ui.jsx';
import { useStored, KEYS } from '../lib/storage.js';
import db from '../data/routesense.json';

const S = db.survey;
const byN = Object.fromEntries(S.questions.map((q) => [q.n, q]));

function Question({ q, value, onChange, error }) {
  const id = `q${q.n}`;
  if (q.type === 'text') {
    return (
      <div className="sq">
        <label htmlFor={id} className="sq-title"><span className="sq-n">{q.n}</span> {q.q}</label>
        <textarea id={id} rows="3" value={value || ''} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  const multi = q.type === 'multi';
  const list = value || (multi ? [] : '');
  const toggle = (o) => {
    if (!multi) return onChange(o);
    if (list.includes(o)) return onChange(list.filter((x) => x !== o));
    if (q.max && list.length >= q.max) return;
    onChange([...list, o]);
  };
  return (
    <fieldset className={`sq ${error ? 'has-error' : ''}`} aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="sq-title"><span className="sq-n">{q.n}</span> {q.q}</legend>
      {q.hint && <p className="muted small">{q.hint}</p>}
      <div className={`sq-options ${q.type === 'scale' ? 'scale' : ''}`}>
        {q.options.map((o) => {
          const on = multi ? list.includes(o) : list === o;
          const disabled = multi && q.max && !on && list.length >= q.max;
          return (
            <label key={o} className={`opt ${on ? 'on' : ''} ${disabled ? 'disabled' : ''}`}>
              <input type={multi ? 'checkbox' : 'radio'} name={id} checked={on} disabled={disabled} onChange={() => toggle(o)} />
              {o}
            </label>
          );
        })}
      </div>
      {error && <em className="error" id={`${id}-err`}>{error}</em>}
    </fieldset>
  );
}

function Results({ responses, onClear }) {
  const total = responses.length;
  if (!total) return <p className="muted">No answer yet. Results appear after the first real answer.</p>;

  const exportCsv = () => {
    const head = ['Date', ...S.questions.map((q) => `Q${q.n}`)];
    const rows = responses.map((r) => [r.date, ...S.questions.map((q) => (Array.isArray(r.answers[q.n]) ? r.answers[q.n].join(' / ') : r.answers[q.n] || ''))]);
    const csv = [head, ...rows].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: url, download: 'routesense-survey.csv' }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="results">
      <div className="trips-head">
        <p className="strong">{total} answer{total > 1 ? 's' : ''}</p>
        <div className="row-btns">
          <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}><Download size={16} /> Export CSV</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClear}><Trash2 size={16} /> Clear</button>
        </div>
      </div>
      {S.questions.map((q) => (
        <div key={q.n} className="result">
          <h3><span className="sq-n">{q.n}</span> {q.q}</h3>
          {q.type === 'text' ? (
            <ul className="texts">
              {responses.filter((r) => r.answers[q.n]).map((r, i) => <li key={i}>{r.answers[q.n]}</li>)}
              {!responses.some((r) => r.answers[q.n]) && <li className="muted">No text answer.</li>}
            </ul>
          ) : (
            <ul className="bars">
              {q.options.map((o) => {
                const count = responses.filter((r) => (Array.isArray(r.answers[q.n]) ? r.answers[q.n].includes(o) : r.answers[q.n] === o)).length;
                const pct = (count / total) * 100;
                return (
                  <li key={o}>
                    <span className="bar-label">{o}</span>
                    <span className="bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
                    <span className="bar-val">{pct.toFixed(0)}% <small className="muted">({count})</small></span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Survey() {
  const [responses, setResponses] = useStored(KEYS.survey, []);
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [tab, setTab] = useState('answer');
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    S.questions.forEach((q) => {
      if (q.optional) return;
      const v = answers[q.n];
      if (!v || (Array.isArray(v) && v.length === 0)) err[q.n] = 'Please answer this question.';
    });
    setErrors(err);
    if (Object.keys(err).length) {
      document.getElementById(`q${Object.keys(err)[0]}`)?.closest('.sq')?.scrollIntoView({ block: 'center' });
      return;
    }
    setResponses((r) => [...r, { date: new Date().toISOString(), answers: { ...answers, 15: (answers[15] || '').trim() } }]);
    setAnswers({});
    setDone(true);
    window.scrollTo(0, 0);
  };

  const clear = () => {
    if (window.confirm('Delete all saved answers in this browser?')) setResponses([]);
  };

  return (
    <>
      <PageHead eyebrow="Survey" title="RouteSense market research" text={S.intro}>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'answer'} className={tab === 'answer' ? 'on' : ''} onClick={() => setTab('answer')}><PenLine size={16} /> Answer</button>
          <button role="tab" aria-selected={tab === 'results'} className={tab === 'results' ? 'on' : ''} onClick={() => setTab('results')}><BarChart3 size={16} /> Results</button>
        </div>
      </PageHead>
      <Section>
        {tab === 'results' ? (
          <>
            <Results responses={responses} onClear={clear} />
            <Note>{S.note}</Note>
          </>
        ) : done ? (
          <div className="empty">
            <CircleCheck size={36} aria-hidden="true" />
            <h2>Thank you for your answers</h2>
            <div className="row-btns">
              <button type="button" className="btn btn-primary" onClick={() => setTab('results')}><BarChart3 size={17} /> See results</button>
              <button type="button" className="btn btn-outline" onClick={() => setDone(false)}>New answer</button>
            </div>
          </div>
        ) : (
          <form className="survey" onSubmit={submit} noValidate>
            {S.sections.map((sec) => (
              <div key={sec.title} className="survey-sec">
                <h2 className="h2">{sec.title}</h2>
                {sec.questions.map((n) => (
                  <Question key={n} q={byN[n]} value={answers[n]} error={errors[n]} onChange={(v) => setAnswers((a) => ({ ...a, [n]: v }))} />
                ))}
              </div>
            ))}
            <button type="submit" className="btn btn-primary"><Send size={17} /> Send my answers</button>
          </form>
        )}
      </Section>
    </>
  );
}
