import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  ExternalLink,
  Navigation,
  Clock,
  Truck,
  DollarSign,
  Building2,
  Warehouse,
  ShieldCheck,
  X,
  Loader2,
  Copy,
  Check,
  Store,
  Compass,
} from 'lucide-react';
import { loadGoogleMapsApi, getGoogleMapsDirectionsUrl } from '../../utils/googleMapsLoader.js';

interface GoogleRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  origin: {
    name: string;
    lat: number;
    lng: number;
  };
  destination: {
    name: string;
    lat: number;
    lng: number;
  };
  distanceKm?: number;
  transitHours?: number;
  channelType?: 'DIRECT_BUYER' | 'APMC_MANDI' | 'FPO_AGGREGATION' | 'STORAGE_HOLD_30D';
  channelName?: string;
  buyerOrMarketName?: string;
  grossPrice?: number;
  netRealisation?: number;
  freightPerQtl?: number;
}

export const GoogleRouteModal: React.FC<GoogleRouteModalProps> = ({
  isOpen,
  onClose,
  origin,
  destination,
  distanceKm: initialDistanceKm,
  transitHours,
  channelType = 'DIRECT_BUYER',
  channelName,
  buyerOrMarketName,
  grossPrice,
  netRealisation,
  freightPerQtl,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [directionsStatus, setDirectionsStatus] = useState<string>('Calculating Route...');

  // Fallback Haversine estimate if distanceKm is omitted
  const estimatedKm = initialDistanceKm ?? Math.max(
    5,
    Math.round(
      6371 *
        Math.acos(
          Math.cos((origin.lat * Math.PI) / 180) *
            Math.cos((destination.lat * Math.PI) / 180) *
            Math.cos(((destination.lng - origin.lng) * Math.PI) / 180) +
            Math.sin((origin.lat * Math.PI) / 180) * Math.sin((destination.lat * Math.PI) / 180)
        ) *
        1.25
    )
  );

  const [actualDistanceText, setActualDistanceText] = useState<string>(`${estimatedKm} km`);
  const [actualDurationText, setActualDurationText] = useState<string>(
    transitHours ? `~${transitHours} hrs` : `${Math.round(estimatedKm / 40)} hrs`
  );
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const googleMapsUrl = getGoogleMapsDirectionsUrl(
    { lat: origin.lat, lng: origin.lng },
    { lat: destination.lat, lng: destination.lng }
  );

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);

    loadGoogleMapsApi()
      .then((maps) => {
        if (!isMounted || !mapContainerRef.current) return;

        const originLatLng = new maps.LatLng(origin.lat, origin.lng);
        const destLatLng = new maps.LatLng(destination.lat, destination.lng);

        const map = new maps.Map(mapContainerRef.current, {
          zoom: 10,
          center: originLatLng,
          mapTypeId: 'roadmap',
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          zoomControl: true,
          mapId: 'DEMO_MAP_ID',
        });

        // Compute route using modern Routes API (replacing legacy DirectionsService)
        let routePlotted = false;

        const plotRoute = async () => {
          // 1. First attempt: Modern Client Routes Library
          try {
            if (typeof maps.importLibrary === 'function') {
              const routesLib = await maps.importLibrary('routes');
              if (routesLib?.Route?.computeRoutes) {
                const response = await routesLib.Route.computeRoutes({
                  origin: originLatLng,
                  destination: destLatLng,
                  travelMode: 'DRIVING',
                  fields: ['path', 'legs', 'distanceMeters', 'duration', 'viewport'],
                });

                if (response?.routes && response.routes.length > 0) {
                  const primaryRoute = response.routes[0];
                  if (typeof primaryRoute.createPolylines === 'function') {
                    const polylines = primaryRoute.createPolylines({
                      polylineOptions: {
                        strokeColor: '#059669',
                        strokeWeight: 5,
                        strokeOpacity: 0.85,
                        map,
                      },
                    });
                    if (!polylines || polylines.length === 0) {
                      new maps.Polyline({
                        path: primaryRoute.path,
                        geodesic: true,
                        strokeColor: '#059669',
                        strokeWeight: 5,
                        strokeOpacity: 0.85,
                        map,
                      });
                    }
                  } else if (primaryRoute.path) {
                    new maps.Polyline({
                      path: primaryRoute.path,
                      geodesic: true,
                      strokeColor: '#059669',
                      strokeWeight: 5,
                      strokeOpacity: 0.85,
                      map,
                    });
                  }

                  const leg = primaryRoute.legs?.[0];
                  if (leg?.distance?.text) {
                    setActualDistanceText(leg.distance.text);
                  } else if (primaryRoute.distanceMeters) {
                    setActualDistanceText(`${Math.round(primaryRoute.distanceMeters / 1000)} km`);
                  }

                  if (leg?.duration?.text) {
                    setActualDurationText(leg.duration.text);
                  }

                  if (primaryRoute.viewport) {
                    map.fitBounds(primaryRoute.viewport, 50);
                  }

                  setDirectionsStatus('Grounded in Google Routes API');
                  routePlotted = true;
                }
              }
            }
          } catch (clientRouteErr) {
            console.info('Client-side Routes API notice:', clientRouteErr);
          }

          // 2. Second attempt: Server Routes API proxy
          if (!routePlotted) {
            try {
              const res = await fetch('/api/maps/compute-route', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  origin: { lat: origin.lat, lng: origin.lng },
                  destination: { lat: destination.lat, lng: destination.lng },
                }),
              });

              if (res.ok) {
                const data = await res.json();
                if (data.path && data.path.length > 0) {
                  const polylineCoords = data.path.map((pt: any) => new maps.LatLng(pt.lat, pt.lng));
                  new maps.Polyline({
                    path: polylineCoords,
                    geodesic: true,
                    strokeColor: '#059669',
                    strokeWeight: 5,
                    strokeOpacity: 0.85,
                    map,
                  });

                  if (data.distanceText) setActualDistanceText(data.distanceText);
                  if (data.durationText) setActualDurationText(data.durationText);
                  setDirectionsStatus(data.grounded ? 'Grounded in Google Routes API' : 'Agri-Transit Highway Corridor');

                  const b = new maps.LatLngBounds();
                  polylineCoords.forEach((p: any) => b.extend(p));
                  map.fitBounds(b, 50);
                  routePlotted = true;
                }
              }
            } catch (serverErr) {
              console.warn('Server route calculation notice:', serverErr);
            }
          }

          // 3. Fallback: Direct Geodesic Polyline
          if (!routePlotted) {
            const path = [originLatLng, destLatLng];
            new maps.Polyline({
              path,
              geodesic: true,
              strokeColor: '#059669',
              strokeOpacity: 0.85,
              strokeWeight: 4,
              map,
            });

            const bounds = new maps.LatLngBounds();
            bounds.extend(originLatLng);
            bounds.extend(destLatLng);
            map.fitBounds(bounds, 50);
            setDirectionsStatus('Direct Transit Corridor');
          }
        };

        plotRoute();

        // Marker 1: Farmer Farmgate (Origin)
        const originMarker = new maps.Marker({
          position: originLatLng,
          map,
          title: `Farmgate: ${origin.name}`,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#10B981',
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
          },
        });

        const originInfoWindow = new maps.InfoWindow({
          content: `
            <div style="font-family: sans-serif; padding: 4px; font-size: 12px; color: #1e293b;">
              <strong style="color: #047857;">🌱 Farmgate Pickup Location</strong><br/>
              <span>${origin.name}</span><br/>
              <span style="color: #64748b; font-size: 10px;">${origin.lat.toFixed(4)}° N, ${origin.lng.toFixed(4)}° E</span>
            </div>
          `,
        });
        originMarker.addListener('click', () => originInfoWindow.open(map, originMarker));

        // Marker 2: Buyer / Mandi Destination
        const destMarker = new maps.Marker({
          position: destLatLng,
          map,
          title: `Destination: ${destination.name}`,
          icon: {
            path: maps.SymbolPath.BACKWARD_CLOSED_ARROW,
            scale: 6,
            fillColor: '#DC2626',
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
          },
        });

        const destInfoWindow = new maps.InfoWindow({
          content: `
            <div style="font-family: sans-serif; padding: 4px; font-size: 12px; color: #1e293b;">
              <strong style="color: #dc2626;">🎯 Destination: ${buyerOrMarketName || destination.name}</strong><br/>
              <span>${destination.name}</span><br/>
              <span style="color: #047857; font-weight: bold;">Distance: ~${estimatedKm} km</span>
            </div>
          `,
        });
        destMarker.addListener('click', () => destInfoWindow.open(map, destMarker));

        // Adjust bounds
        const bounds = new maps.LatLngBounds();
        bounds.extend(originLatLng);
        bounds.extend(destLatLng);
        map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });

        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to render route on Google Map:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, origin, destination]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(googleMapsUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-slate-900 px-5 py-4 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold font-serif leading-tight">
                  Google Maps Route & Driving Distance
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {channelType.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                From <span className="font-semibold text-white">{origin.name}</span> to{' '}
                <span className="font-semibold text-emerald-300">{buyerOrMarketName || destination.name}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              title="Open turn-by-turn driving route in Google Maps"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Redirect to Google Maps</span>
              <span className="sm:hidden">Maps ↗</span>
            </a>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Route Metrics Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-100 bg-slate-50 border-b border-slate-200 text-xs">
          <div className="p-3">
            <span className="text-slate-400 text-[10px] font-bold uppercase block">
              Transit Distance
            </span>
            <div className="text-base font-bold font-mono text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{actualDistanceText}</span>
            </div>
          </div>

          <div className="p-3">
            <span className="text-slate-400 text-[10px] font-bold uppercase block">
              Estimated Duration
            </span>
            <div className="text-base font-bold font-mono text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{actualDurationText}</span>
            </div>
          </div>

          <div className="p-3">
            <span className="text-slate-400 text-[10px] font-bold uppercase block">
              Transport Freight
            </span>
            <div className="text-base font-bold font-mono text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{freightPerQtl ? `₹${freightPerQtl}/Qtl` : `₹${Math.round(estimatedKm * 2.2)}/Qtl`}</span>
            </div>
          </div>

          <div className="p-3">
            <span className="text-slate-400 text-[10px] font-bold uppercase block">
              Net in Farmer Bank
            </span>
            <div className="text-base font-bold font-mono text-emerald-700 mt-0.5 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{netRealisation ? `₹${netRealisation}/Qtl` : 'Calculated'}</span>
            </div>
          </div>
        </div>

        {/* Interactive Google Map */}
        <div className="relative flex-1 min-h-[360px] sm:min-h-[420px] w-full bg-slate-100">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100/90 gap-2 z-10">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
              <span className="text-xs font-semibold text-slate-600">
                Plotting route on Google Maps...
              </span>
            </div>
          )}

          {/* Floating Direct Google Maps Navigation Redirect Badge */}
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-3 right-3 z-10 px-3 py-2 bg-white/95 hover:bg-white text-slate-800 hover:text-emerald-700 text-xs font-bold rounded-xl shadow-lg border border-slate-200 backdrop-blur-xs flex items-center gap-1.5 transition-all hover:scale-105 cursor-pointer"
            title="Open turn-by-turn driving route in Google Maps App"
          >
            <Navigation className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>Open in Google Maps App ↗</span>
          </a>

          {/* Map Overlay Route Pinpoint Legend */}
          <div className="absolute bottom-3 left-3 z-10 bg-white/95 backdrop-blur-xs rounded-xl p-2.5 shadow-md border border-slate-200 text-xs space-y-1.5 max-w-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
              <span className="font-semibold text-slate-800 text-[11px] truncate">
                Origin: {origin.name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 shrink-0" />
              <span className="font-semibold text-slate-800 text-[11px] truncate">
                Destination: {buyerOrMarketName || destination.name}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Actions Bar */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 w-full sm:w-auto">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{directionsStatus}</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Map Link</span>
                </>
              )}
            </button>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
