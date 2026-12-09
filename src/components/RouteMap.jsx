import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function Fit({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [30, 30] });
  }, [map, points]);
  return null;
}

/** OpenStreetMap map with the start, the destination and the road route. */
export default function RouteMap({ from, to, line }) {
  const a = useMemo(() => [from.lat, from.lon], [from.lat, from.lon]);
  const b = useMemo(() => [to.lat, to.lon], [to.lat, to.lon]);
  const pts = useMemo(() => (line?.length ? line : [a, b]), [line, a, b]);
  return (
    <MapContainer className="map" center={a} zoom={13} scrollWheelZoom={false} aria-label="Map of the trip">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={pts} pathOptions={{ color: '#0D9488', weight: 5, dashArray: line?.length ? null : '6 8' }} />
      <CircleMarker center={a} radius={9} pathOptions={{ color: '#fff', weight: 3, fillColor: '#12304A', fillOpacity: 1 }}>
        <Tooltip permanent direction="top" offset={[0, -8]}>{from.name}</Tooltip>
      </CircleMarker>
      <CircleMarker center={b} radius={9} pathOptions={{ color: '#fff', weight: 3, fillColor: '#F59E0B', fillOpacity: 1 }}>
        <Tooltip permanent direction="top" offset={[0, -8]}>{to.name}</Tooltip>
      </CircleMarker>
      <Fit points={pts} />
    </MapContainer>
  );
}
