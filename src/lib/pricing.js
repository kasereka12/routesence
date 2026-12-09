import db from '../data/routesense.json';

const p = db.params;
const round1 = (n) => Math.round(n * 10) / 10;
export const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm || '').split(':').map(Number);
  return Number.isNaN(h) || Number.isNaN(m) ? null : h * 60 + m;
};

/** Night fare applies after 20:00 (petit taxi +50%). */
export function isNight(time) {
  const t = toMinutes(time);
  return t !== null && t >= toMinutes(p.taxi.nightFrom);
}

/** Formulas of the RouteSense price simulator. */
export function estimate(km, { night = false, card = false, consumption = p.car.consumption, fuel = 'petrol', parking = 0 } = {}) {
  const d = Math.max(0, Number(km) || 0);
  const taxiBase = Math.max(p.taxi.minimum, p.taxi.start + p.taxi.perKm * d);
  const taxi = round1(night ? taxiBase * p.taxi.nightFactor : taxiBase);
  const fuelPrice = fuel === 'diesel' ? p.car.diesel : p.car.petrol;
  const fuelCost = round1((d * consumption) / 100 * fuelPrice);
  return {
    tram: card ? p.tram.card : p.tram.single,
    bus: { min: p.bus.min, max: p.bus.max },
    taxi,
    indrive: Math.round(taxi),
    premium: { min: Math.max(p.premium.from, Math.round(p.premium.perKmMin * d)), max: Math.max(p.premium.from, Math.round(p.premium.perKmMax * d)) },
    fuelCost,
    car: round1(fuelCost + (Number(parking) || 0)),
    fuelPrice,
  };
}

const trustScore = { high: 100, medium: 60, low: 30 };

/**
 * Builds the compared options for one search and ranks them with the
 * Smart Route Score. Budget-first: options within budget come first.
 */
export function compare(search, priorities, route) {
  const night = isNight(search.time);
  const roadModes = ['taxi', 'indrive', 'premium', 'car'];
  const e = estimate(route.km, { night, card: search.card, consumption: search.consumption, fuel: search.fuel, parking: search.parking });

  const priceOf = {
    tram: { min: e.tram, max: e.tram, label: `${e.tram} DH`, detail: search.card ? 'With rechargeable card' : `Single ticket. ${p.tram.card} DH with rechargeable card` },
    bus: { min: e.bus.min, max: e.bus.max, label: `${e.bus.min} - ${e.bus.max} DH`, detail: 'Flat fare by line' },
    taxi: { min: e.taxi, max: e.taxi, label: `about ${fmt(e.taxi)} DH`, detail: night ? 'Meter estimate, night fare +50%' : 'Meter estimate' },
    indrive: { min: e.indrive, max: e.indrive, label: `about ${e.indrive} DH`, detail: 'Suggested first offer = taxi estimate. Final price negotiated' },
    premium: { min: e.premium.min, max: e.premium.max, label: `${e.premium.min} - ${e.premium.max} DH`, detail: 'Simulation. Real price shown by the app' },
    car: { min: e.car, max: e.car, label: `about ${fmt(e.car)} DH`, detail: `Fuel ${fmt(e.fuelCost)} DH${Number(search.parking) ? ` + parking ${search.parking} DH` : ', parking not included'}` },
  };

  const modes = db.modes.filter((m) => m.id !== 'car' || search.withCar);
  const mids = modes.map((m) => (priceOf[m.id].min + priceOf[m.id].max) / 2);
  const lo = Math.min(...mids);
  const hi = Math.max(...mids);

  const weights = {
    cost: priorities.includes('cost') ? 1 : 0,
    speed: priorities.includes('speed') ? 1 : 0,
    comfort: priorities.includes('comfort') ? 1 : 0,
    connections: priorities.includes('connections') ? 1 : 0,
    reliability: 1,
  };
  const wSum = Object.values(weights).reduce((a, b) => a + b, 0);

  const options = modes.map((m, i) => {
    const price = priceOf[m.id];
    const parts = {
      cost: hi === lo ? 100 : Math.round(((hi - mids[i]) / (hi - lo)) * 100),
      speed: m.speed,
      comfort: m.comfort,
      connections: m.connections,
      reliability: trustScore[m.trust],
    };
    const score = Math.round(Object.keys(weights).reduce((s, k) => s + parts[k] * weights[k], 0) / wSum);
    const budget = Number(search.budget);
    const fit = price.max <= budget ? 'within' : price.min <= budget ? 'maybe' : 'over';
    const minutes = roadModes.includes(m.id) && route.minutes ? route.minutes : null;
    return { ...m, price, parts, score, fit, minutes };
  });

  const order = { within: 0, maybe: 1, over: 2 };
  options.sort((a, b) => order[a.fit] - order[b.fit] || b.score - a.score);
  return { options, night, taxiRef: e.taxi, weights };
}
