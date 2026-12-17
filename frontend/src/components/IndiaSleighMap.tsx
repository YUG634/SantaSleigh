import React, { useEffect, useMemo, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
  CircleMarker,
  Tooltip,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { DeliveryStage } from '../services/mockData';
import { SleighRoute } from '../services/mockBackend';

export interface CityMarkerData {
  cityName: string;
  coords: [number, number];
  participants: Array<{
    id: string;
    name: string;
    shipped: boolean;
    deliveryStage: DeliveryStage;
  }>;
}

const TOOLTIP_DIRECTION_BY_CITY: Record<string, 'left' | 'right' | 'top' | 'bottom'> = {
  Bengaluru: 'left',
  Pune: 'left',
  Mumbai: 'left',
  Vadodara: 'left',
  Ahmedabad: 'left',
  Goa: 'left',
  Jaipur: 'left',
  Delhi: 'top',
  Hyderabad: 'top',
  Chennai: 'right',
  Kolkata: 'right',
  Bhubaneswar: 'right',
};

export function buildCurvedArc(
  fromCoords: [number, number],
  toCoords: [number, number],
  steps = 64
): Array<[number, number]> {
  const [lat1, lng1] = fromCoords;
  const [lat2, lng2] = toCoords;
  const midLat = (lat1 + lat2) / 2;
  const midLng = (lng1 + lng2) / 2;
  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  const dist = Math.sqrt(dLat * dLat + dLng * dLng);

  const arcOffset = Math.max(1.4, dist * 0.22);
  const ctrlLat = midLat + arcOffset * 0.82;
  const ctrlLng = midLng - dLat * 0.14;

  const points: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * lat1 + 2 * inv * t * ctrlLat + t * t * lat2;
    const lng = inv * inv * lng1 + 2 * inv * t * ctrlLng + t * t * lng2;
    points.push([lat, lng]);
  }
  return points;
}

function MapAutoSizer({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => {
      map.invalidateSize();
      map.setView(center, zoom, { animate: false });
    }, 100);
    return () => clearTimeout(t);
  }, [map, center, zoom]);
  return null;
}

function createSleighDivIcon(flip = false): L.DivIcon {
  return L.divIcon({
    className: 'sleigh-map-icon',
    iconSize: [40, 30],
    iconAnchor: [20, 15],
    html: `
      <div style="transform: ${flip ? 'scaleX(-1)' : 'none'}; filter: drop-shadow(0 0 10px rgba(255, 209, 102, 0.9));">
        <svg viewBox="0 0 48 34" width="40" height="30">
          <path d="M4 26 Q12 31 34 28 Q42 27 44 21" stroke="#FFD166" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M8 14 C8 24, 16 26, 30 26 L38 20 L34 13 L26 16 L14 11 Z" fill="#D62828" stroke="#2A160B" stroke-width="2"/>
          <circle cx="17" cy="12" r="5" fill="#2D6A4F" stroke="#2A160B" stroke-width="1.6"/>
          <circle cx="28" cy="11" r="4" fill="#F8F7F1" stroke="#2A160B" stroke-width="1.5"/>
          <path d="M24 9 L28 3 L32 9 Z" fill="#D62828" stroke="#2A160B" stroke-width="1.4"/>
        </svg>
      </div>
    `,
  });
}

function AnimatedSleighMarker({
  curvePoints,
  phaseOffset = 0,
}: {
  curvePoints: Array<[number, number]>;
  phaseOffset?: number;
}) {
  const markerRef = useRef<L.Marker>(null);
  const startPos = curvePoints[0] ?? [22.5937, 78.9629];
  const goingLeft =
    curvePoints.length > 1
      ? curvePoints[curvePoints.length - 1][1] < curvePoints[0][1]
      : false;
  const icon = useMemo(() => createSleighDivIcon(goingLeft), [goingLeft]);

  useEffect(() => {
    if (!curvePoints || curvePoints.length < 2) return;
    let rafId = 0;
    const cycleMs = 6200;
    const totalSegments = curvePoints.length - 1;

    const tick = (now: number) => {
      const t = ((now + phaseOffset * 1100) % cycleMs) / cycleMs;
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const exactIdx = eased * totalSegments;
      const idx = Math.min(Math.floor(exactIdx), totalSegments - 1);
      const frac = exactIdx - idx;

      const p1 = curvePoints[idx];
      const p2 = curvePoints[idx + 1];
      const lat = p1[0] + (p2[0] - p1[0]) * frac;
      const lng = p1[1] + (p2[1] - p1[1]) * frac;

      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [curvePoints, phaseOffset]);

  return <Marker ref={markerRef} position={startPos} icon={icon} zIndexOffset={500} />;
}

interface IndiaSleighMapProps {
  variant?: 'mini' | 'reveal' | 'full';
  cityMarkers?: CityMarkerData[];
  sleighRoutes?: SleighRoute[];
  highlightRoute?: {
    fromCity: string;
    toCity: string;
    fromCoords: [number, number];
    toCoords: [number, number];
  } | null;
  heightClass?: string;
}

export default function IndiaSleighMap({
  variant = 'full',
  cityMarkers = [],
  sleighRoutes = [],
  highlightRoute = null,
  heightClass = 'h-[480px]',
}: IndiaSleighMapProps) {
  const center = useMemo<[number, number]>(() => {
    if (variant === 'reveal' && highlightRoute) {
      return [
        (highlightRoute.fromCoords[0] + highlightRoute.toCoords[0]) / 2 + 0.8,
        (highlightRoute.fromCoords[1] + highlightRoute.toCoords[1]) / 2,
      ];
    }
    return [21.8, 79.0];
  }, [variant, highlightRoute]);

  const zoom = variant === 'mini' ? 4.2 : 5;

  const computedRoutes = useMemo(() => {
    const routes = sleighRoutes.map((r, i) => ({
      ...r,
      curve: buildCurvedArc(r.fromCoords, r.toCoords, 64),
      phaseOffset: i * 1.35,
      isHighlight: false,
    }));
    if (highlightRoute) {
      routes.push({
        routeId: 'highlight-reveal',
        fromCity: highlightRoute.fromCity,
        toCity: highlightRoute.toCity,
        fromCoords: highlightRoute.fromCoords,
        toCoords: highlightRoute.toCoords,
        deliveryStage: 'DISPATCHED',
        curve: buildCurvedArc(highlightRoute.fromCoords, highlightRoute.toCoords, 64),
        phaseOffset: 0,
        isHighlight: true,
      });
    }
    return routes;
  }, [sleighRoutes, highlightRoute]);

  return (
    <div
      className={`winter-map-container relative w-full ${heightClass} overflow-hidden rounded-2xl border border-[#987054]/50 bg-[#0D162C] shadow-inner`}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        zoomSnap={0.2}
        minZoom={4}
        maxZoom={11}
        scrollWheelZoom={variant === 'full'}
        dragging={variant !== 'mini'}
        zoomControl={variant !== 'mini'}
        attributionControl={variant === 'full'}
        className="h-full w-full z-10"
      >
        <MapAutoSizer center={center} zoom={zoom} />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {computedRoutes.map((route) => (
          <React.Fragment key={route.routeId}>
            <Polyline
              positions={route.curve}
              pathOptions={{
                color: route.isHighlight ? '#FFD166' : '#E6BC78',
                weight: route.isHighlight ? 7 : 4.5,
                opacity: 0.24,
              }}
            />
            <Polyline
              positions={route.curve}
              pathOptions={{
                color: route.deliveryStage === 'DELIVERED' ? '#4ADE80' : '#FFD166',
                weight: route.isHighlight ? 3 : 2.2,
                dashArray: '8 10',
                opacity: 0.95,
                className: 'sleigh-dash-line',
              }}
            />
            <AnimatedSleighMarker curvePoints={route.curve} phaseOffset={route.phaseOffset} />
          </React.Fragment>
        ))}

        {cityMarkers.map((city) => {
          const allDelivered = city.participants.every((p) => p.deliveryStage === 'DELIVERED');
          const anyDispatched = city.participants.some((p) => p.shipped);
          const fillColor = allDelivered ? '#22C55E' : anyDispatched ? '#FFD166' : '#EF4444';
          const tooltipDir = TOOLTIP_DIRECTION_BY_CITY[city.cityName] ?? 'right';

          return (
            <React.Fragment key={city.cityName}>
              <CircleMarker
                center={city.coords}
                radius={variant === 'mini' ? 10 : 15}
                pathOptions={{
                  color: '#FFD166',
                  weight: 1,
                  opacity: 0.45,
                  fillColor: '#FFD166',
                  fillOpacity: 0.2,
                }}
              />
              <CircleMarker
                center={city.coords}
                radius={variant === 'mini' ? 5 : 7.5}
                pathOptions={{
                  color: '#FFFFFF',
                  weight: 2.2,
                  fillColor,
                  fillOpacity: 1,
                }}
              >
                {variant !== 'mini' && (
                  <Tooltip
                    permanent
                    direction={tooltipDir}
                    offset={tooltipDir === 'left' ? [-10, 0] : tooltipDir === 'top' ? [0, -10] : [10, 0]}
                    className="city-pill-tooltip"
                  >
                    {city.cityName}
                  </Tooltip>
                )}

                {variant !== 'mini' && (
                  <Popup>
                    <div className="min-w-[190px] font-body">
                      <div className="flex items-center justify-between border-b border-[#987054]/25 pb-1.5 mb-2">
                        <span className="font-display text-base font-bold text-[#261810]">
                          {city.cityName}
                        </span>
                        <span className="rounded-full bg-[#FFD166]/45 px-2 py-0.5 text-[11px] font-bold text-[#261810]">
                          {city.participants.length}{' '}
                          {city.participants.length === 1 ? 'Santa' : 'Santas'}
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {city.participants.map((p) => {
                          const stageLabel =
                            p.deliveryStage === 'DELIVERED'
                              ? 'Delivered'
                              : p.deliveryStage === 'DISPATCHED'
                                ? 'Dispatched'
                                : 'Preparing';
                          const stageStyle =
                            p.deliveryStage === 'DELIVERED'
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                              : p.deliveryStage === 'DISPATCHED'
                                ? 'bg-amber-100 text-amber-900 border-amber-400'
                                : 'bg-rose-100 text-rose-900 border-rose-300';
                          return (
                            <li key={p.id} className="flex items-center justify-between text-xs">
                              <span className="font-bold text-[#261810]">{p.name}</span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stageStyle}`}
                              >
                                {stageLabel}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </Popup>
                )}
              </CircleMarker>
            </React.Fragment>
          );
        })}
      </MapContainer>

      {variant !== 'mini' && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-[#E6BC78]/40 bg-[#0B132B]/90 px-3.5 py-2 text-xs font-semibold text-[#F8F7F1] shadow-lg backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E] ring-1 ring-white" />
            Delivered
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFD166] ring-1 ring-white" />
            Dispatched
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444] ring-1 ring-white" />
            Preparing
          </span>
        </div>
      )}
    </div>
  );
}
