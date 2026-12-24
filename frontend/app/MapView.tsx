'use client';
import { useEffect } from 'react';
import { CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet';
import type { LatLngBoundsExpression } from 'leaflet';
type Place = { name: string; lat: number; lon: number };
function FitRoute({ points }: { points: [number, number][] }) {
 const map = useMap();
 useEffect(() => { if (points.length > 1) map.fitBounds(points as LatLngBoundsExpression, { padding: [42,42], maxZoom: 14 }); }, [map, points]);
 return null;
}
export default function JourneyMap({ pickup, destination, coordinates }: { pickup: Place; destination: Place; coordinates: [number,number][] }) {
 const points = coordinates.map(([lon,lat]) => [lat,lon] as [number,number]);
 const bounds: LatLngBoundsExpression = [[pickup.lat,pickup.lon],[destination.lat,destination.lon]];
 return <div className="journey-map glass"><MapContainer bounds={bounds} scrollWheelZoom={false} className="map-canvas"><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{points.length>1 && <><FitRoute points={points}/><Polyline positions={points} pathOptions={{color:'#c9ed63',weight:5,opacity:.9,lineCap:'round',lineJoin:'round'}}/></>}<CircleMarker center={[pickup.lat,pickup.lon]} radius={8} pathOptions={{color:'#10140a',weight:3,fillColor:'#c9ed63',fillOpacity:1}}/><CircleMarker center={[destination.lat,destination.lon]} radius={8} pathOptions={{color:'#10140a',weight:3,fillColor:'#b7bccc',fillOpacity:1}}/></MapContainer><div className="map-legend"><span><i className="map-start"/> Pickup</span><span><i className="map-end"/> Destination</span><small>Map tiles © OpenStreetMap contributors</small></div></div>;
}
