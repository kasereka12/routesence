import db from '../data/routesense.json';

export const PLACES = db.places;
export const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]));
export const AREAS = [...new Set(PLACES.map((p) => p.area))];

const B = db.cityBounds;
export const inCasablanca = (lat, lon) => lat >= B.south && lat <= B.north && lon >= B.west && lon <= B.east;

/** A place is either a known id or "pos:lat,lon" (the user's position). */
export function resolvePlace(value) {
  if (!value) return null;
  if (byId[value]) return byId[value];
  const m = /^pos:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(value);
  if (m) {
    const lat = Number(m[1]);
    const lon = Number(m[2]);
    if (inCasablanca(lat, lon)) return { id: value, name: 'My position', area: '', lat, lon };
  }
  return null;
}

/** Straight-line distance in km (fallback when road routing is not reachable). */
export function haversineKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Real road route from OSRM (OpenStreetMap). Returns km, minutes and the line to draw. */
export async function fetchRoute(a, b, signal) {
  const url = `https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('route');
  const j = await res.json();
  if (j.code !== 'Ok' || !j.routes?.length) throw new Error('route');
  const r = j.routes[0];
  return {
    km: Math.round(r.distance / 100) / 10,
    minutes: Math.max(1, Math.round(r.duration / 60)),
    line: r.geometry.coordinates.map(([lon, lat]) => [lat, lon]),
    source: 'road',
  };
}
