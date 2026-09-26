import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  Crosshair,
  Search,
  X,
  Check,
  Loader2,
  AlertCircle,
  Navigation,
} from 'lucide-react';
import { loadGoogleMapsApi, reverseGeocodeCoordinates } from '../../utils/googleMapsLoader.js';

interface FarmLocationResult {
  coordinates: { lat: number; lng: number };
  district: string;
  taluka: string;
  village: string;
  formattedAddress: string;
}

interface FarmLocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (location: FarmLocationResult) => void;
  initialCoordinates?: { lat: number; lng: number };
  initialDistrict?: string;
  initialVillage?: string;
}

// Known Maharashtra District Centers for quick pan
const MAHARASHTRA_DISTRICT_CENTERS: Record<string, { lat: number; lng: number }> = {
  Latur: { lat: 18.4088, lng: 76.5604 },
  Nashik: { lat: 20.0125, lng: 73.8012 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Ahmednagar: { lat: 19.0952, lng: 74.7496 },
  Solapur: { lat: 17.6599, lng: 75.9064 },
  Jalgaon: { lat: 21.0077, lng: 75.5626 },
  Amravati: { lat: 20.9320, lng: 77.7523 },
  Kolhapur: { lat: 16.7050, lng: 74.2433 },
  Sangli: { lat: 16.8524, lng: 74.5815 },
  Satara: { lat: 17.6805, lng: 74.0183 },
  Aurangabad: { lat: 19.8762, lng: 75.3433 },
  'Chhatrapati Sambhajinagar': { lat: 19.8762, lng: 75.3433 },
  Akola: { lat: 20.7002, lng: 77.0082 },
  Nagpur: { lat: 21.1458, lng: 79.0882 },
  Thane: { lat: 19.2183, lng: 72.9781 },
};

export const FarmLocationPickerModal: React.FC<FarmLocationPickerModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialCoordinates,
  initialDistrict,
  initialVillage,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Default coordinate is Latur (18.4088, 76.5604) or initial coordinates
  const defaultCoord = initialCoordinates || (initialDistrict && MAHARASHTRA_DISTRICT_CENTERS[initialDistrict]) || {
    lat: 18.4088,
    lng: 76.5604,
  };

  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number }>(defaultCoord);
  const [detectedDistrict, setDetectedDistrict] = useState<string>(initialDistrict || 'Latur');
  const [detectedTaluka, setDetectedTaluka] = useState<string>('Murud');
  const [detectedVillage, setDetectedVillage] = useState<string>(initialVillage || 'Murud');
  const [formattedAddress, setFormattedAddress] = useState<string>(
    initialVillage ? `${initialVillage}, ${initialDistrict || 'Latur'}, Maharashtra` : 'Murud, Latur, Maharashtra'
  );

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loadingMap, setLoadingMap] = useState<boolean>(true);
  const [locatingUser, setLocatingUser] = useState<boolean>(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);

  const mapInstanceRef = useRef<any>(null);
  const markerInstanceRef = useRef<any>(null);

  // Initialize Map
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoadingMap(true);
    setMapError(null);

    const handleAuthFail = () => {
      if (isMounted) {
        setMapError('Google Maps demo mode: You can select district directly or use GPS.');
        setLoadingMap(false);
      }
    };
    window.addEventListener('google-maps-auth-failure', handleAuthFail);

    loadGoogleMapsApi()
      .then((maps) => {
        if (!isMounted || !mapContainerRef.current) return;

        const center = currentCoords;

        const map = new maps.Map(mapContainerRef.current, {
          center,
          zoom: 12,
          mapTypeId: 'roadmap',
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
          zoomControl: true,
          gestureHandling: 'greedy',
        });

        mapInstanceRef.current = map;

        // Custom Marker
        const marker = new maps.Marker({
          position: center,
          map,
          draggable: true,
          title: 'Your Farm Location (Drag or Click Map to move)',
          animation: maps.Animation.DROP,
        });

        markerInstanceRef.current = marker;

        // Geocode initial position
        updateLocationFromCoords(center.lat, center.lng);

        // Map Click Listener
        map.addListener('click', (e: any) => {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          marker.setPosition({ lat, lng });
          setCurrentCoords({ lat, lng });
          updateLocationFromCoords(lat, lng);
        });

        // Marker Dragend Listener
        marker.addListener('dragend', (e: any) => {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          setCurrentCoords({ lat, lng });
          updateLocationFromCoords(lat, lng);
        });

        // Setup Places Autocomplete if available
        if (searchInputRef.current && typeof maps.places?.Autocomplete === 'function') {
          try {
            const autocomplete = new maps.places.Autocomplete(searchInputRef.current, {
              componentRestrictions: { country: 'in' },
              fields: ['geometry', 'name', 'formatted_address', 'address_components'],
            });

            autocomplete.addListener('place_changed', () => {
              const place = autocomplete.getPlace();
              if (place?.geometry?.location) {
                const lat = place.geometry.location.lat();
                const lng = place.geometry.location.lng();
                map.setCenter({ lat, lng });
                map.setZoom(14);
                marker.setPosition({ lat, lng });
                setCurrentCoords({ lat, lng });
                updateLocationFromCoords(lat, lng);
              }
            });
          } catch (autoErr) {
            console.info('Places Autocomplete notice:', autoErr);
          }
        }

        setLoadingMap(false);
      })
      .catch((err) => {
        console.error('Failed to initialize Google Map:', err);
        if (isMounted) {
          setMapError('Google Maps could not be rendered. You can still set coordinates or use GPS.');
          setLoadingMap(false);
        }
      });

    return () => {
      isMounted = false;
      window.removeEventListener('google-maps-auth-failure', handleAuthFail);
      mapInstanceRef.current = null;
      markerInstanceRef.current = null;
    };
  }, [isOpen]);

  // Update reverse geocode info
  const updateLocationFromCoords = async (lat: number, lng: number) => {
    try {
      const geo = await reverseGeocodeCoordinates(lat, lng);
      setDetectedDistrict(geo.district);
      setDetectedTaluka(geo.taluka || geo.village || 'Taluka');
      setDetectedVillage(geo.village || 'Farm');
      setFormattedAddress(geo.formattedAddress);
    } catch (err) {
      console.warn('Geocoding update error:', err);
    }
  };

  // Where is my location GPS Handler
  const handleGetDeviceLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setLocatingUser(true);
    setLocationMessage('Requesting device location…');
    const applyPosition = (position: GeolocationPosition) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      setCurrentCoords({ lat, lng });
      setFormattedAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);

      if (mapInstanceRef.current) {
        mapInstanceRef.current.setCenter({ lat, lng });
        mapInstanceRef.current.setZoom(16);
      }
      if (markerInstanceRef.current) markerInstanceRef.current.setPosition({ lat, lng });

      // Reverse geocoding is helpful but must never block GPS location selection.
      updateLocationFromCoords(lat, lng).catch(() => undefined);
      setLocatingUser(false);
      setLocationMessage('Location found. Confirm this pin below.');
    };
    const handlePositionError = (error: GeolocationPositionError) => {
      console.warn('Geolocation error:', error);
      if (error.code === error.PERMISSION_DENIED) {
        setLocatingUser(false);
        setLocationMessage('Location permission was blocked. Allow location access in the browser and try again.');
        return;
      }
      // Some in-app browsers and desktops cannot provide GPS. Use a clearly
      // labelled approximate network location so the user is not stuck at Latur.
      fetch('/api/maps/approximate-location')
        .then((res) => res.ok ? res.json() : Promise.reject(new Error('fallback unavailable')))
        .then((data) => {
          applyPosition({
            coords: { latitude: data.lat, longitude: data.lng },
          } as GeolocationPosition);
          setLocationMessage(`Approximate location found near ${data.city || data.region || 'your area'}. Move the pin for exact placement.`);
        })
        .catch(() => {
          setLocatingUser(false);
          setLocationMessage('GPS was unavailable. Search your village or move the pin manually.');
        });
    };
    navigator.geolocation.getCurrentPosition(
      applyPosition,
      (error) => {
        // Mobile GPS can time out while high accuracy is warming up. Retry once
        // with a network-assisted fix before reporting failure.
        if (error.code !== error.PERMISSION_DENIED) {
          navigator.geolocation.getCurrentPosition(applyPosition, handlePositionError, {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 120000,
          });
        } else handlePositionError(error);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  };

  // Search by Text
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      const maps = await loadGoogleMapsApi();
      const geocoder = new maps.Geocoder();
      geocoder.geocode(
        { address: `${searchQuery}, Maharashtra, India` },
        (results: any, status: string) => {
          if (status === 'OK' && results && results[0]) {
            const loc = results[0].geometry.location;
            const lat = loc.lat();
            const lng = loc.lng();

            if (mapInstanceRef.current) {
              mapInstanceRef.current.setCenter({ lat, lng });
              mapInstanceRef.current.setZoom(14);
            }
            if (markerInstanceRef.current) {
              markerInstanceRef.current.setPosition({ lat, lng });
            }
            setCurrentCoords({ lat, lng });
            updateLocationFromCoords(lat, lng);
          } else {
            alert(`Location "${searchQuery}" not found. Try searching by village or taluka name.`);
          }
        }
      );
    } catch (err) {
      console.warn('Search geocode error:', err);
    }
  };

  const handleConfirm = () => {
    onConfirm({
      coordinates: currentCoords,
      district: detectedDistrict,
      taluka: detectedTaluka,
      village: detectedVillage,
      formattedAddress,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[92vh] max-h-[720px]">
        {/* Header - Matching Image 3 Green Header */}
        <div className="bg-emerald-700 px-5 py-3.5 text-white flex items-center justify-between shadow-xs shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-red-300 fill-red-500" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-serif leading-tight">
                Select Farm Location
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-100 font-sans mt-0.5">
                Click anywhere on the map or drag the pin to set your exact farm location.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-emerald-800/80 hover:bg-emerald-800 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar & GPS Trigger Strip */}
        <div className="p-3 sm:p-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center gap-2.5 shrink-0">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search village, taluka, or city..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            />
          </form>

          <button
            type="button"
            onClick={handleGetDeviceLocation}
            disabled={locatingUser}
            className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-70"
          >
            {locatingUser ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Crosshair className="w-4 h-4" />
            )}
            <span>Where is my location</span>
          </button>
          {locationMessage && (
            <span className="w-full sm:w-auto text-[11px] text-slate-600 text-center sm:text-left" role="status">
              {locationMessage}
            </span>
          )}
        </div>

        {/* Map Container Area */}
        <div className="relative flex-1 min-h-[220px] w-full bg-slate-100 overflow-hidden">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

          {loadingMap && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100/90 gap-2 z-10">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
              <span className="text-xs font-semibold text-slate-600">
                Loading Google Maps...
              </span>
            </div>
          )}

          {mapError && (
            <div className="absolute top-4 left-4 right-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 z-10">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{mapError}</span>
            </div>
          )}

          {/* Map Top-Right Helper Pill */}
          <div className="absolute top-3 right-3 z-10 pointer-events-none hidden sm:block">
            <span className="px-3 py-1.5 rounded-lg bg-slate-900/80 text-white text-[11px] font-medium backdrop-blur-xs shadow-md">
              📍 Click map or drag pin to position
            </span>
          </div>

          {/* Floating In-Map Direct Confirm Button - Always visible regardless of viewport height */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg sm:hidden">
            <div className="min-w-0 flex-1">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block truncate">
                {detectedDistrict} {detectedVillage ? `• ${detectedVillage}` : ''}
              </span>
              <span className="text-[11px] text-slate-700 font-medium block truncate">
                {formattedAddress || 'Selected Pin Location'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Confirm</span>
            </button>
          </div>
        </div>

        {/* Bottom Status & Confirmation Bar - Always visible & pinned */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 z-20 shadow-md">
          <div className="w-full sm:w-auto">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase tracking-wider font-mono">
              <MapPin className="w-3 h-3 text-emerald-700" />
              <span>DETECTED DISTRICT: {detectedDistrict.toUpperCase()}</span>
            </div>
            <p className="text-xs text-slate-700 font-semibold mt-1 truncate max-w-md">
              {formattedAddress}
            </p>
            <span className="text-[10px] text-slate-400 font-mono block">
              GPS: {currentCoords.lat.toFixed(5)}° N, {currentCoords.lng.toFixed(5)}° E
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ring-2 ring-emerald-600/30"
            >
              <Check className="w-4 h-4" />
              <span>Confirm & Add This Location</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
