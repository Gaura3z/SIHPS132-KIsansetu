/**
 * Google Maps API Loader & Helper Utilities for KisanSetu
 */

declare global {
  interface Window {
    google?: any;
    initGoogleMapsPromise?: Promise<any>;
  }
}

let cachedApiKey: string | null = null;

export async function getGoogleMapsApiKey(): Promise<string> {
  if (cachedApiKey) return cachedApiKey;
  // First check client-side Vite env
  const viteKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (viteKey && viteKey.length > 10) {
    cachedApiKey = viteKey;
    return viteKey;
  }
  // Fallback to server config endpoint
  try {
    const res = await fetch('/api/maps/config');
    if (res.ok) {
      const data = await res.json();
      if (data.apiKey) {
        cachedApiKey = data.apiKey;
        return data.apiKey;
      }
    }
  } catch (err) {
    console.warn('Could not fetch maps config from server:', err);
  }
  return '';
}

export function loadGoogleMapsApi(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window not defined'));

  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (window.initGoogleMapsPromise) {
    return window.initGoogleMapsPromise;
  }

  window.initGoogleMapsPromise = new Promise(async (resolve, reject) => {
    try {
      const apiKey = await getGoogleMapsApiKey();
      const existingScript = document.getElementById('google-maps-js-sdk') as HTMLScriptElement;

      if (existingScript) {
        if (window.google?.maps) {
          resolve(window.google.maps);
          return;
        }
        existingScript.addEventListener('load', () => resolve(window.google?.maps));
        existingScript.addEventListener('error', (e) => reject(e));
        return;
      }

      const script = document.createElement('script');
      script.id = 'google-maps-js-sdk';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        if (window.google?.maps) {
          resolve(window.google.maps);
        } else {
          reject(new Error('Google Maps loaded but window.google.maps is undefined'));
        }
      };

      script.onerror = (err) => {
        console.error('Failed to load Google Maps SDK:', err);
        reject(err);
      };

      document.head.appendChild(script);
    } catch (err) {
      reject(err);
    }
  });

  return window.initGoogleMapsPromise;
}

/**
 * Builds direct Google Maps navigation URL for driving directions from origin to destination
 */
export function getGoogleMapsDirectionsUrl(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number }
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=driving`;
}

/**
 * Reverse geocodes coordinates to find Maharashtra District, Taluka, and Formatted Address
 */
export async function reverseGeocodeCoordinates(
  lat: number,
  lng: number
): Promise<{
  district: string;
  taluka?: string;
  village?: string;
  formattedAddress: string;
}> {
  try {
    const maps = await loadGoogleMapsApi();
    const geocoder = new maps.Geocoder();

    const response = await new Promise<any>((resolve, reject) => {
      geocoder.geocode({ location: { lat, lng } }, (results: any, status: string) => {
        if (status === 'OK' && results && results.length > 0) {
          resolve(results);
        } else {
          reject(new Error(`Geocoder failed with status: ${status}`));
        }
      });
    });

    let detectedDistrict = 'Nashik';
    let detectedTaluka = '';
    let detectedVillage = '';
    const formattedAddress = response[0]?.formatted_address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

    // Parse address components
    for (const result of response) {
      for (const comp of result.address_components || []) {
        const types: string[] = comp.types || [];
        if (types.includes('administrative_area_level_2')) {
          detectedDistrict = comp.long_name.replace(' District', '').trim();
        } else if (types.includes('administrative_area_level_3') || types.includes('sublocality_level_1')) {
          if (!detectedTaluka) detectedTaluka = comp.long_name;
        } else if (types.includes('locality') || types.includes('sublocality')) {
          if (!detectedVillage) detectedVillage = comp.long_name;
        }
      }
      if (detectedDistrict && detectedDistrict !== 'Nashik') break;
    }

    return {
      district: detectedDistrict,
      taluka: detectedTaluka || detectedVillage || 'Taluka Center',
      village: detectedVillage || detectedTaluka || formattedAddress.split(',')[0],
      formattedAddress,
    };
  } catch (err) {
    console.warn('Reverse geocode fallback for coords:', lat, lng, err);
    // Fallback heuristic based on Maharashtra latitude/longitude centroids
    let fallbackDistrict = 'Nashik';
    let fallbackVillage = 'Farmgate Location';

    if (lat < 18.7 && lng > 76.0) {
      fallbackDistrict = 'Latur';
      fallbackVillage = 'Murud';
    } else if (lat < 18.8 && lng < 74.5) {
      fallbackDistrict = 'Pune';
      fallbackVillage = 'Bhavani Peth';
    } else if (lat > 19.5 && lng > 74.0 && lng < 75.0) {
      fallbackDistrict = 'Nashik';
      fallbackVillage = 'Dindori';
    } else if (lat < 18.0 && lng > 75.0) {
      fallbackDistrict = 'Solapur';
      fallbackVillage = 'Barshi';
    } else if (lat > 20.5 && lng > 77.0) {
      fallbackDistrict = 'Amravati';
      fallbackVillage = 'Achalpur';
    }

    return {
      district: fallbackDistrict,
      taluka: fallbackVillage,
      village: fallbackVillage,
      formattedAddress: `${fallbackVillage}, ${fallbackDistrict}, Maharashtra (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`,
    };
  }
}

export const APMC_COORDINATES_MAP: Record<string, { lat: number; lng: number; district: string }> = {
  'Lasalgaon APMC': { lat: 20.1472, lng: 74.2267, district: 'Nashik' },
  'Pimpalgaon Baswant APMC': { lat: 20.1706, lng: 73.9877, district: 'Nashik' },
  'Yeola APMC': { lat: 20.0425, lng: 74.4891, district: 'Nashik' },
  'Narayangaon APMC': { lat: 19.1215, lng: 73.9782, district: 'Pune' },
  'Sangamner APMC': { lat: 19.5761, lng: 74.2155, district: 'Ahmednagar' },
  'Latur APMC': { lat: 18.4088, lng: 76.5604, district: 'Latur' },
  'Barshi APMC': { lat: 18.2335, lng: 75.6946, district: 'Solapur' },
  'Solapur APMC': { lat: 17.6599, lng: 75.9064, district: 'Solapur' },
  'Jalgaon APMC': { lat: 21.0077, lng: 75.5626, district: 'Jalgaon' },
  'Amravati APMC': { lat: 20.9320, lng: 77.7523, district: 'Amravati' },
  'Akola APMC': { lat: 20.7002, lng: 77.0082, district: 'Akola' },
  'Nagpur (Kalamna) APMC': { lat: 21.1738, lng: 79.1352, district: 'Nagpur' },
  'Kalmeshwar APMC': { lat: 21.2323, lng: 78.9184, district: 'Nagpur' },
  'Pune (Gultekdi) APMC': { lat: 18.4977, lng: 73.8643, district: 'Pune' },
};

export function getApmcCoordinates(mandiName: string): { lat: number; lng: number } {
  const match = Object.keys(APMC_COORDINATES_MAP).find((k) =>
    mandiName.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(mandiName.toLowerCase())
  );
  if (match) {
    return { lat: APMC_COORDINATES_MAP[match].lat, lng: APMC_COORDINATES_MAP[match].lng };
  }
  return { lat: 19.7515, lng: 75.7139 }; // Maharashtra centroid
}
