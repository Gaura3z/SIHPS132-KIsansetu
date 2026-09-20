import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Compass, Layers, ShieldCheck } from 'lucide-react';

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
  const [apiKey, setApiKey] = useState<string>('AIzaSyD2d5lwLaiK6H4SccAw3V0eTnHUpq_Ygkw');

  useEffect(() => {
    fetch('/api/maps/config')
      .then((r) => r.json())
      .then((data) => {
        if (data.apiKey) setApiKey(data.apiKey);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Check if Google Maps JS is already loaded in window
    if ((window as any).google && (window as any).google.maps) {
      initMap();
      return;
    }

    // Load Google Maps JavaScript API with proper callback
    const scriptId = 'google-maps-js-sdk';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initMap();
      };
      script.onerror = () => {
        setMapLoaded(false);
      };
      document.head.appendChild(script);
    } else {
      const checkInterval = setInterval(() => {
        if ((window as any).google && (window as any).google.maps) {
          clearInterval(checkInterval);
          initMap();
        }
      }, 300);
      return () => clearInterval(checkInterval);
    }
  }, [origin, destination, apiKey]);

  const initMap = () => {
    if (!mapContainerRef.current || !(window as any).google?.maps) return;

    try {
      const google = (window as any).google;
      const map = new google.maps.Map(mapContainerRef.current, {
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

      // Markers
      new google.maps.Marker({
        position: origin.coordinates,
        map,
        title: `Origin: ${origin.name}`,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: '#059669', // Emerald
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#ffffff',
        },
      });

      new google.maps.Marker({
        position: destination.coordinates,
        map,
        title: `Destination: ${destination.name}`,
        icon: {
          path: google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
          scale: 5,
          fillColor: '#2563eb', // Blue
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#ffffff',
        },
      });

      // Polyline connecting route
      new google.maps.Polyline({
        path: [origin.coordinates, destination.coordinates],
        geodesic: true,
        strokeColor: '#059669',
        strokeOpacity: 0.85,
        strokeWeight: 4,
        map,
      });

      // Bounds fit
      const bounds = new google.maps.LatLngBounds();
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

  return (
    <div className={`relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100 ${className}`}>
      {/* Map Canvas Container */}
      <div ref={mapContainerRef} className="w-full h-72 md:h-80" />

      {/* High-fidelity Fallback overlay if Maps SDK is initializing */}
      {!mapLoaded && (
        <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-2xs flex flex-col items-center justify-center p-6 text-center pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md rounded-xl p-4 shadow-lg border border-slate-200 max-w-sm pointer-events-auto">
            <div className="flex items-center justify-between gap-3 text-xs mb-2">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-emerald-600" />
                Transit Route Overview
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                Google Routes Grounded
              </span>
            </div>
            <div className="text-left text-xs space-y-2 py-1">
              <div className="flex items-start gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 mt-1 shrink-0" />
                <div>
                  <span className="text-slate-400 text-[10px] block">PICKUP (Farmgate / Origin)</span>
                  <span className="font-semibold text-slate-800">{origin.name}</span>
                </div>
              </div>
              <div className="w-0.5 h-4 bg-slate-300 ml-1" />
              <div className="flex items-start gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-sky-600 mt-1 shrink-0" />
                <div>
                  <span className="text-slate-400 text-[10px] block">DELIVERY (Hub / APMC)</span>
                  <span className="font-semibold text-slate-800">{destination.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Route & Pricing Transparency Bar */}
      <div className="absolute bottom-0 inset-x-0 bg-slate-900/90 text-white backdrop-blur-md px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-slate-700/60">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">
              Route Distance (Google)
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
            Distance from Google Routes; Freight from KisanSetu rates.
          </div>
        </div>
      </div>
    </div>
  );
};
