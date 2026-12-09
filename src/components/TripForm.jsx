import { useState } from 'react';
import { MapPin, Flag, Wallet, Clock, ArrowRight, ArrowUpDown, Car, LocateFixed, LoaderCircle } from 'lucide-react';
import db from '../data/routesense.json';
import { PLACES, AREAS, resolvePlace, inCasablanca } from '../lib/places.js';

export const DEFAULT_SEARCH = {
  from: '', to: '', budget: 15, time: '08:30',
  card: false, withCar: false, fuel: 'petrol', consumption: db.params.car.consumption, parking: 0,
};

export function searchFromParams(sp) {
  const num = (k, d) => (sp.has(k) && sp.get(k) !== '' && !Number.isNaN(Number(sp.get(k))) ? Number(sp.get(k)) : d);
  return {
    from: resolvePlace(sp.get('from')) ? sp.get('from') : '',
    to: resolvePlace(sp.get('to')) ? sp.get('to') : '',
    budget: num('budget', DEFAULT_SEARCH.budget),
    time: /^\d{2}:\d{2}$/.test(sp.get('time') || '') ? sp.get('time') : DEFAULT_SEARCH.time,
    card: sp.get('card') === '1',
    withCar: sp.get('car') === '1',
    fuel: sp.get('fuel') === 'diesel' ? 'diesel' : 'petrol',
    consumption: num('cons', DEFAULT_SEARCH.consumption),
    parking: num('parking', 0),
  };
}

export function searchToParams(s) {
  const q = new URLSearchParams({ from: s.from, to: s.to, budget: s.budget, time: s.time });
  if (s.card) q.set('card', '1');
  if (s.withCar) {
    q.set('car', '1');
    q.set('fuel', s.fuel);
    q.set('cons', s.consumption);
    if (Number(s.parking)) q.set('parking', s.parking);
  }
  return q;
}

function validate(s) {
  const e = {};
  if (!resolvePlace(s.from)) e.from = 'Choose a start point.';
  if (!resolvePlace(s.to)) e.to = 'Choose a destination.';
  if (!e.from && !e.to && s.from === s.to) e.to = 'Choose a destination different from the start.';
  if (s.budget === '' || Number(s.budget) < 0) e.budget = 'Enter a budget of 0 DH or more.';
  if (!s.time) e.time = 'Enter an arrival time.';
  if (s.withCar) {
    if (Number(s.consumption) < 1 || Number(s.consumption) > 30) e.consumption = 'Between 1 and 30 L/100 km.';
    if (s.parking === '' || Number(s.parking) < 0) e.parking = 'Enter 0 or more.';
  }
  return e;
}

function PlaceSelect({ id, value, onChange, invalid, placeholder, position }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid}>
      <option value="">{placeholder}</option>
      {position && <option value={position}>My position</option>}
      {AREAS.map((a) => (
        <optgroup key={a} label={a}>
          {PLACES.filter((p) => p.area === a).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

export default function TripForm({ initial = DEFAULT_SEARCH, onSubmit, advanced = false, submitLabel = 'Find routes' }) {
  const [s, setS] = useState(initial);
  const [errors, setErrors] = useState({});
  const [locating, setLocating] = useState(false);
  const [position, setPosition] = useState(() => [initial.from, initial.to].find((v) => v?.startsWith('pos:')) || '');

  const setVal = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const set = (k) => (e) => setVal(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);

  const locate = () => {
    if (!navigator.geolocation) {
      setErrors((e) => ({ ...e, from: 'Location is not available in this browser.' }));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        if (!inCasablanca(coords.latitude, coords.longitude)) {
          setErrors((e) => ({ ...e, from: 'Your position is outside Casablanca. Choose a start point.' }));
          return;
        }
        const v = `pos:${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}`;
        setPosition(v);
        setVal('from', v);
        setErrors((e) => ({ ...e, from: undefined }));
      },
      () => {
        setLocating(false);
        setErrors((e) => ({ ...e, from: 'Location access was refused. Choose a start point.' }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const submit = (e) => {
    e.preventDefault();
    const err = validate(s);
    setErrors(err);
    if (Object.keys(err).length) return;
    onSubmit({ ...s, budget: Number(s.budget), consumption: Number(s.consumption), parking: Number(s.parking) });
  };

  return (
    <form className="trip-form" onSubmit={submit} noValidate>
      <div className="from-to">
        <div className={`field ${errors.from ? 'has-error' : ''}`}>
          <div className="label-row">
            <label htmlFor="f-from"><MapPin size={15} aria-hidden="true" /> From</label>
            <button type="button" className="link-btn small" onClick={locate} disabled={locating}>
              {locating ? <LoaderCircle size={15} className="spin" /> : <LocateFixed size={15} />} Use my position
            </button>
          </div>
          <PlaceSelect id="f-from" value={s.from} onChange={(v) => setVal('from', v)} invalid={!!errors.from} placeholder="Choose a start point" position={position} />
          {errors.from && <em className="error">{errors.from}</em>}
        </div>
        <button type="button" className="swap" onClick={() => setS((v) => ({ ...v, from: v.to, to: v.from }))} aria-label="Swap start and destination">
          <ArrowUpDown size={16} />
        </button>
        <div className={`field ${errors.to ? 'has-error' : ''}`}>
          <label htmlFor="f-to"><Flag size={15} aria-hidden="true" /> To</label>
          <PlaceSelect id="f-to" value={s.to} onChange={(v) => setVal('to', v)} invalid={!!errors.to} placeholder="Choose a destination" position={position} />
          {errors.to && <em className="error">{errors.to}</em>}
        </div>
      </div>
      <div className="row-2">
        <div className="field">
          <label htmlFor="f-budget"><Wallet size={15} aria-hidden="true" /> Budget (DH)</label>
          <input id="f-budget" type="number" min="0" step="1" value={s.budget} onChange={set('budget')} aria-invalid={!!errors.budget} />
          {errors.budget && <em className="error">{errors.budget}</em>}
        </div>
        <div className="field">
          <label htmlFor="f-time"><Clock size={15} aria-hidden="true" /> Arrive before</label>
          <input id="f-time" type="time" value={s.time} onChange={set('time')} aria-invalid={!!errors.time} />
          {errors.time && <em className="error">{errors.time}</em>}
        </div>
      </div>

      {advanced && (
        <div className="advanced">
          <label className="check">
            <input type="checkbox" checked={s.card} onChange={set('card')} />
            <span>I have the tram / busway rechargeable card</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={s.withCar} onChange={set('withCar')} />
            <span><Car size={15} aria-hidden="true" /> I travel with my car</span>
          </label>
          {s.withCar && (
            <div className="row-3">
              <div className="field">
                <label htmlFor="f-fuel">Fuel</label>
                <select id="f-fuel" value={s.fuel} onChange={set('fuel')}>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-cons">L/100 km</label>
                <input id="f-cons" type="number" min="1" max="30" step="0.1" value={s.consumption} onChange={set('consumption')} aria-invalid={!!errors.consumption} />
                {errors.consumption && <em className="error">{errors.consumption}</em>}
              </div>
              <div className="field">
                <label htmlFor="f-parking">Parking (DH)</label>
                <input id="f-parking" type="number" min="0" step="1" value={s.parking} onChange={set('parking')} aria-invalid={!!errors.parking} />
                {errors.parking && <em className="error">{errors.parking}</em>}
              </div>
            </div>
          )}
        </div>
      )}

      <button type="submit" className="btn btn-primary full">
        {submitLabel} <ArrowRight size={18} />
      </button>
    </form>
  );
}
