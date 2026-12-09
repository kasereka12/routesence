import { useMemo, useState } from 'react';
import { TrainFront, Bus, CarTaxiFront, Handshake, Sparkles, Car, Moon } from 'lucide-react';
import db from '../data/routesense.json';
import { estimate, fmt } from '../lib/pricing.js';

const p = db.params;

export default function PriceSimulator() {
  const [km, setKm] = useState(8);
  const [night, setNight] = useState(false);
  const [card, setCard] = useState(false);
  const [fuel, setFuel] = useState('petrol');
  const [consumption, setConsumption] = useState(p.car.consumption);

  const validKm = Number(km) >= 0.1 && Number(km) <= 60;
  const validCons = Number(consumption) >= 1 && Number(consumption) <= 30;
  const r = useMemo(
    () => estimate(validKm ? km : 0, { night, card, fuel, consumption: validCons ? Number(consumption) : p.car.consumption }),
    [km, night, card, fuel, consumption, validKm, validCons]
  );

  const rows = [
    { icon: TrainFront, cls: 'Economy', mode: 'Tramway / Busway', value: `${r.tram} DH` },
    { icon: Bus, cls: 'Economy', mode: 'City bus', value: `${r.bus.min} - ${r.bus.max} DH` },
    { icon: CarTaxiFront, cls: 'Standard', mode: 'Red petit taxi', value: `${fmt(r.taxi)} DH` },
    { icon: Handshake, cls: 'Standard', mode: 'inDrive (first offer)', value: `about ${r.indrive} DH` },
    { icon: Sparkles, cls: 'Premium', mode: 'Yango / Uber (simulation)', value: `${r.premium.min} - ${r.premium.max} DH` },
    { icon: Car, cls: 'My car', mode: 'Fuel only', value: `${fmt(r.fuelCost)} DH` },
  ];
  const diff = Math.round((r.taxi - r.tram) * 10) / 10;

  return (
    <div className="sim">
      <div className="sim-controls">
        <div className="field">
          <label htmlFor="sim-range">Trip length: <strong>{validKm ? km : '-'} km</strong></label>
          <input id="sim-range" type="range" min="1" max="30" step="0.5" value={validKm ? km : 8} onChange={(e) => setKm(Number(e.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="sim-km">Exact distance (km)</label>
          <input id="sim-km" type="number" min="0.1" max="60" step="0.1" value={km} onChange={(e) => setKm(e.target.value)} aria-invalid={!validKm} />
          {!validKm && <em className="error">Enter a distance between 0.1 and 60 km.</em>}
        </div>
        <label className="check">
          <input type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} />
          <span><Moon size={15} aria-hidden="true" /> Night (after 20:00)</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={card} onChange={(e) => setCard(e.target.checked)} />
          <span>Rechargeable card</span>
        </label>
        <div className="field">
          <label htmlFor="sim-fuel">Fuel</label>
          <select id="sim-fuel" value={fuel} onChange={(e) => setFuel(e.target.value)}>
            <option value="petrol">Petrol ({p.car.petrol.toFixed(2)} DH/L)</option>
            <option value="diesel">Diesel ({p.car.diesel.toFixed(2)} DH/L)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="sim-cons">Car consumption (L/100 km)</label>
          <input id="sim-cons" type="number" min="1" max="30" step="0.1" value={consumption} onChange={(e) => setConsumption(e.target.value)} aria-invalid={!validCons} />
          {!validCons && <em className="error">Enter a value between 1 and 30.</em>}
        </div>
      </div>

      <div className="sim-results" aria-live="polite">
        {rows.map((row) => (
          <div key={row.mode} className="sim-row">
            <row.icon size={20} className="sim-icon" aria-hidden="true" />
            <span className="grow">
              <span className="muted small block">{row.cls}</span>
              <span className="strong">{row.mode}</span>
            </span>
            <span className="sim-value">{validKm ? row.value : '-'}</span>
          </div>
        ))}
        {validKm && diff > 0 && (
          <p className="callout">
            {km} km: {r.tram} DH by tram and about {fmt(r.taxi)} DH by petit taxi. RouteSense shows this {fmt(diff)} DH difference before you choose.
          </p>
        )}
      </div>
    </div>
  );
}
