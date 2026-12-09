import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Moon, CircleCheck, CircleAlert, CircleMinus, ChevronDown, Plus, Check, Info, MapPin, Flag, Ruler, Timer, LoaderCircle, TriangleAlert } from 'lucide-react';
import TripForm, { searchFromParams, searchToParams } from '../components/TripForm.jsx';
const RouteMap = lazy(() => import('../components/RouteMap.jsx'));
import { PageHead, Section, TrustTag } from '../components/ui.jsx';
import { compare, fmt } from '../lib/pricing.js';
import { resolvePlace, fetchRoute, haversineKm } from '../lib/places.js';
import { useStored, KEYS } from '../lib/storage.js';
import db from '../data/routesense.json';

const fitInfo = {
  within: { label: 'Within budget', icon: CircleCheck, cls: 'tag-ok' },
  maybe: { label: 'May exceed budget', icon: CircleMinus, cls: 'tag-alert' },
  over: { label: 'Over budget', icon: CircleAlert, cls: 'tag-alert' },
};
const classOf = Object.fromEntries(db.classes.map((c) => [c.id, c]));
const partLabels = { cost: 'Cost', speed: 'Speed', comfort: 'Comfort', connections: 'Fewer connections', reliability: 'Reliability' };

function minus(hhmm, min) {
  const [h, m] = hhmm.split(':').map(Number);
  const t = (((h * 60 + m - min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function OptionCard({ o, rank, weights, time, onChoose, chosen }) {
  const [open, setOpen] = useState(false);
  const fit = fitInfo[o.fit];
  const cls = classOf[o.class];
  return (
    <li className={`option ${rank === 1 && o.fit !== 'over' ? 'option-top' : ''}`}>
      <div className="option-main">
        <span className="rank">{rank}</span>
        <div className="grow">
          <p className={`class-label c-${cls.color}`}>{cls.name}</p>
          <h3>{o.name}</h3>
          <p className="muted small">{o.price.detail}</p>
          <p className="small option-time">
            <Timer size={14} aria-hidden="true" />
            {o.minutes ? <>about {o.minutes} min without traffic | leave before {minus(time, o.minutes)}</> : <>Time: see the network schedule</>}
          </p>
          <div className="tags">
            <span className={`tag ${fit.cls}`}><fit.icon size={13} aria-hidden="true" /> {fit.label}</span>
            <TrustTag level={o.trust} />
          </div>
        </div>
        <div className="option-side">
          <p className="option-price">{o.price.label}</p>
          <p className="option-score" aria-label={`Smart Route Score ${o.score} out of 100`}>{o.score}<small>/100</small></p>
        </div>
      </div>
      <div className="option-actions">
        <button type="button" className="link-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          Why this score? <ChevronDown size={16} className={open ? 'rot' : ''} />
        </button>
        <button type="button" className={`btn ${chosen ? 'btn-outline' : 'btn-primary'} btn-sm`} onClick={onChoose} disabled={chosen}>
          {chosen ? <><Check size={16} /> Added to My trips</> : <><Plus size={16} /> Choose this option</>}
        </button>
      </div>
      {open && (
        <div className="breakdown">
          <p className="small muted">Price source: {o.priceSource}.</p>
          <ul>
            {Object.keys(partLabels).map((k) => (
              <li key={k} className={weights[k] ? '' : 'off'}>
                <span>{partLabels[k]}{weights[k] ? '' : ' (not selected)'}</span>
                <span className="bar" aria-hidden="true"><span style={{ width: `${o.parts[k]}%` }} /></span>
                <span className="strong">{o.parts[k]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export default function Plan() {
  const [params, setParams] = useSearchParams();
  const search = useMemo(() => searchFromParams(params), [params]);
  const from = resolvePlace(search.from);
  const to = resolvePlace(search.to);
  const ready = from && to && from.id !== to.id;
  const key = params.toString();

  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [priorities, setPriorities] = useState(['cost']);
  const [, setTrips] = useStored(KEYS.trips, []);
  const [chosen, setChosen] = useState({});

  useEffect(() => {
    if (!ready) {
      setRoute(null);
      return undefined;
    }
    const ctrl = new AbortController();
    setRoute(null);
    setLoading(true);
    fetchRoute(from, to, ctrl.signal)
      .then((r) => setRoute(r))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setRoute({ km: Math.round(haversineKm(from, to) * 10) / 10, minutes: null, line: null, source: 'straight' });
      })
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.from, search.to]);

  const result = useMemo(() => (ready && route ? compare(search, priorities, route) : null), [ready, route, search, priorities]);
  const toggle = (id) => setPriorities((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const choose = (o) => {
    setTrips((t) => [
      { id: Date.now(), date: new Date().toISOString(), from: from.name, to: to.name, km: route.km, mode: o.name, class: o.class, estimate: o.price.label, paid: o.price.min, taxiRef: result.taxiRef },
      ...t,
    ]);
    setChosen((c) => ({ ...c, [`${key}-${o.id}`]: true }));
  };

  return (
    <>
      <PageHead eyebrow="Plan a trip" title="Where are you going in Casablanca?" />

      <Section>
        <div className="plan-layout">
          <aside className="plan-side">
            <div className="panel">
              <TripForm key={key} initial={search} advanced submitLabel={ready ? 'Update' : 'Find routes'} onSubmit={(s) => setParams(searchToParams(s))} />
            </div>
            <div className="panel">
              <h2 className="panel-title">My priorities</h2>
              {db.priorities.map((p) => (
                <label key={p.id} className="check">
                  <input type="checkbox" checked={priorities.includes(p.id)} onChange={() => toggle(p.id)} />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          </aside>

          <div className="plan-main">
            {!ready ? (
              <div className="empty">
                <MapPin size={34} aria-hidden="true" />
                <h2>Choose a start point and a destination</h2>
                <div className="popular">
                  {db.popular.map((p) => {
                    const a = resolvePlace(p.from);
                    const b = resolvePlace(p.to);
                    return (
                      <Link key={p.from + p.to} to={`/plan?${searchToParams({ ...search, from: p.from, to: p.to })}`} className="chip">
                        {a.name} <span aria-hidden="true">&rarr;</span> {b.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                <div className="summary">
                  <p className="summary-route">
                    <MapPin size={18} aria-hidden="true" /> {from.name}
                    <span className="muted">to</span>
                    <Flag size={18} aria-hidden="true" /> {to.name}
                  </p>
                  {route && (
                    <p className="summary-facts">
                      <span><Ruler size={16} aria-hidden="true" /> {fmt(route.km)} km {route.source === 'road' ? 'by road' : 'straight line'}</span>
                      {route.minutes && <span><Timer size={16} aria-hidden="true" /> about {route.minutes} min by car, without traffic</span>}
                      <span>Budget {search.budget} DH | Arrive before {search.time}</span>
                    </p>
                  )}
                </div>
                <Suspense fallback={<div className="map map-loading" />}><RouteMap from={from} to={to} line={route?.line} /></Suspense>

                {loading && !route && <p className="loading"><LoaderCircle size={18} className="spin" /> Calculating the route...</p>}
                {route?.source === 'straight' && (
                  <p className="notice"><TriangleAlert size={18} aria-hidden="true" /> Road routing is not reachable. Prices use the straight-line distance, which is shorter than the real route.</p>
                )}
                {result?.night && <p className="notice"><Moon size={18} aria-hidden="true" /> Night (after 20:00): petit taxi +50%.</p>}

                {result && (
                  <ol className="options">
                    {result.options.map((o, i) => (
                      <OptionCard key={o.id} o={o} rank={i + 1} weights={result.weights} time={search.time} chosen={!!chosen[`${key}-${o.id}`]} onChoose={() => choose(o)} />
                    ))}
                  </ol>
                )}
                {Object.keys(chosen).some((k) => k.startsWith(key)) && (
                  <p className="notice ok" role="status">
                    <Check size={18} aria-hidden="true" /> Trip saved. <Link to="/my-trips">Open My trips</Link>
                  </p>
                )}
                <p className="note"><Info size={16} aria-hidden="true" /> {db.placesSource} {db.livePricesNote}</p>
              </>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
