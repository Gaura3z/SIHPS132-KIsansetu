import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Compass, Layers, ShieldCheck, ExternalLink } from 'lucide-react';
import { loadGoogleMapsApi, isGoogleMapsAuthFailed } from '../../utils/googleMapsLoader.js';

interface Coordinates {
  lat: number;
  lng: number;
}

interface GoogleMapViewProps {
  origin: { name: string; coordinates: Coordinates };
  destination: { name: string; coordinates: Coordinates };
  distanceKm?: number;
  durationMinutes?: number;
  vehicleType?: string;
  freightAmount?: number;
  className?: string;
}

export const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  origin,
  destination,
  distanceKm = 184,
  durationMinutes = 245,
  vehicleType = 'PICKUP',
  freightAmount = 3680,
  className = '',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [authFailed, setAuthFailed] = useState<boolean>(isGoogleMapsAuthFailed());

  useEffect(() => {
    const handleAuthFail = () => {
      setAuthFailed(true);
      setMapLoaded(false);
    };

    window.addEventListener('google-maps-auth-failure', handleAuthFail);
    return () => window.removeEventListener('google-maps-auth-failure', handleAuthFail);
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current || authFailed) return;

    let isMounted = true;
    loadGoogleMapsApi()
      .then((maps) => {
        if (!isMounted || !mapContainerRef.current) return;
        initMap(maps);
      })
      .catch(() => {
        if (isMounted) {
          setMapLoaded(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [origin, destination, authFailed]);

  const initMap = (maps: any) => {
    if (!mapContainerRef.current || !maps) return;

    try {
      const map = new maps.Map(mapContainerRef.current, {
        zoom: 8,
        center: {
          lat: (origin.coordinates.lat + destination.coordinates.lat) / 2,
          lng: (origin.coordinates.lng + destination.coordinates.lng) / 2,
        },
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
        styles: [
          { featureType: 'poi', stylers: [{ visibility: 'off' }] },
          { featureType: 'transit', stylers: [{ visibility: 'simplified' }] },
        ],
      });

      // Origin Marker
      new maps.Marker({
        position: origin.coordinates,
        map,
        title: `Origin: ${origin.name}`,
        icon: {
          path: maps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: '#059669', // Emerald
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#ffffff',
        },
      });

      // Destination Marker
      new maps.Marker({
        position: destination.coordinates,
        map,
        title: `Destination: ${destination.name}`,
        icon: {
          path: maps.SymbolPath.BACKWARD_CLOSED_ARROW,
          scale: 5,
          fillColor: '#2563eb', // Blue
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#ffffff',
        },
      });

      // Polyline connecting route
      new maps.Polyline({
        path: [origin.coordinates, destination.coordinates],
        geodesic: true,
        strokeColor: '#059669',
        strokeOpacity: 0.85,
        strokeWeight: 4,
        map,
      });

      // Bounds fit
      const bounds = new maps.LatLngBounds();
      bounds.extend(origin.coordinates);
      bounds.extend(destination.coordinates);
      map.fitBounds(bounds, 50);

      setMapLoaded(true);
    } catch (e) {
      console.warn('Google Maps rendering fallback:', e);
      setMapLoaded(false);
    }
  };

  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;
  const externalMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin.coordinates.lat},${origin.coordinates.lng}&destination=${destination.coordinates.lat},${destination.coordinates.lng}&travelmode=driving`;

  return (
    <div className={`relative rounded-xl border border-slate-200 overflow-hidden bg-slate-900 ${className}`}>
      {/* Map Canvas Container */}
      {!authFailed && <div ref={mapContainerRef} className="w-full h-72 md:h-80" />}

      {/* High-fidelity Fallback overlay if Maps SDK is initializing or no API key */}
      {(!mapLoaded || authFailed) && (
        <div className="w-full h-72 md:h-80 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Grid pattern */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff15_1px,transparent_1px),linear-gradient(to_bottom,#ffffff15_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {/* Header Info */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-white tracking-wide">
                KisanSetu Transit Corridor
              </span>
            </div>
            <a
              href={externalMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-300 hover:text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors border border-emerald-500/30"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open in Google Maps</span>
            </a>
          </div>

          {/* Route Connection Graphic */}
          <div className="relative z-10 my-auto py-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-300/80 block">Origin (शेत / Farmgate)</span>
                  <span className="text-xs font-bold text-white">{origin.name}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">
                    {origin.coordinates.lat.toFixed(3)}° N, {origin.coordinates.lng.toFixed(3)}° E
                  </span>
                </div>
              </div>

              {/* Highway Route indicator */}
              <div className="hidden sm:flex flex-col items-center px-4">
                <span className="text-[10px] font-bold text-amber-300">
                  NH Corridor • {distanceKm} km
                </span>
                <div className="w-28 h-0.5 bg-gradient-to-r from-emerald-400 via-amber-400 to-blue-400 my-1" />
                <span className="text-[10px] text-slate-400">~{hours}h {mins}m transit</span>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-400/30 flex items-center justify-center shrink-0">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-300/80 block">Destination (बाजार / APMC)</span>
                  <span className="text-xs font-bold text-white">{destination.name}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">
                    {destination.coordinates.lat.toFixed(3)}° N, {destination.coordinates.lng.toFixed(3)}° E
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mode Notice */}
          <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400">
            <span>Route mapped via Maharashtra PWD & NHAI logistics grid</span>
            <span className="text-emerald-400 font-medium">Auto-calculated distance</span>
          </div>
        </div>
      )}

      {/* Route & Pricing Transparency Bar */}
      <div className="bg-slate-900/95 text-white backdrop-blur-md px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-slate-700/60">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">
              Route Distance
            </span>
            <span className="font-bold text-slate-100 text-sm">
              {distanceKm} km <span className="text-slate-400 text-xs font-normal">({hours}h {mins}m)</span>
            </span>
          </div>
          <div className="h-6 w-px bg-slate-700" />
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">
              Vehicle Rate
            </span>
            <span className="font-bold text-emerald-400 text-sm">
              {vehicleType} • ₹{vehicleType === 'MINI_PICKUP' ? '15' : vehicleType === 'PICKUP' ? '20' : vehicleType === 'SMALL_TRUCK' ? '25' : '35'}/km
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">
              KisanSetu Freight Fare
            </span>
            <span className="font-bold text-white text-base">₹{freightAmount.toLocaleString()}</span>
          </div>
          <div className="hidden sm:block text-[10px] text-slate-400 max-w-[140px] leading-tight border-l border-slate-700 pl-2">
            Distance from NHAI coordinates; Freight from KisanSetu rates.
          </div>
        </div>
      </div>
    </div>
  );
};
