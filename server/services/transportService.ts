import { TransportRouteCalculation, VehicleType } from '../../src/types.js';
import { CONFIGURED_VEHICLES } from '../data/seedData.js';
import { calculateHaversineDistanceKm } from './matchingService.js';

interface Coordinates {
  lat: number;
  lng: number;
}

export async function calculateTransportRoute(
  origin: { name: string; coordinates: Coordinates },
  destination: { name: string; coordinates: Coordinates },
  vehicleType: VehicleType = 'PICKUP'
): Promise<TransportRouteCalculation> {
  const vehicle = CONFIGURED_VEHICLES.find((v) => v.type === vehicleType) || CONFIGURED_VEHICLES[1];
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || 'AIzaSyD2d5lwLaiK6H4SccAw3V0eTnHUpq_Ygkw';

  let distanceKm = 0;
  let durationMinutes = 0;
  let polyline: string | undefined;
  let distanceDataSource: 'Google Routes API' | 'Haversine Geographic Route with Terrain Road Factor' =
    'Haversine Geographic Route with Terrain Road Factor';

  // Attempt Google Routes API (ComputeRoutes REST)
  try {
    const url = 'https://routes.googleapis.com/directions/v2:computeRoutes';
    const body = {
      origin: {
        location: {
          latLng: {
            latitude: origin.coordinates.lat,
            longitude: origin.coordinates.lng,
          },
        },
      },
      destination: {
        location: {
          latLng: {
            latitude: destination.coordinates.lat,
            longitude: destination.coordinates.lng,
          },
        },
      },
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_AWARE',
      computeAlternativeRoutes: false,
      routeModifiers: {
        avoidTolls: false,
        avoidHighways: false,
        avoidFerries: true,
      },
      languageCode: 'en-US',
      units: 'METRIC',
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
      },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        distanceKm = Math.round((route.distanceMeters / 1000) * 10) / 10;
        // duration is in seconds like "4500s"
        const durSec = parseInt(route.duration?.replace('s', '') || '0', 10);
        durationMinutes = Math.round(durSec / 60);
        polyline = route.polyline?.encodedPolyline;
        distanceDataSource = 'Google Routes API';
      }
    }
  } catch (err) {
    // Graceful fallback to accurate geodesic road winding calculation
    // console.warn('Google Routes API request fell back:', err);
  }

  // Fallback calculation if Google Routes didn't return (e.g. offline/mock key)
  if (distanceKm <= 0) {
    const straightLine = calculateHaversineDistanceKm(origin.coordinates, destination.coordinates);
    // Road winding factor in Maharashtra state highways is typically 1.25x - 1.30x straight line
    distanceKm = Math.round(straightLine * 1.28 * 10) / 10;
    // Average freight speed 42 km/h + 15 min loading/unloading
    durationMinutes = Math.round((distanceKm / 42) * 60) + 15;
    distanceDataSource = 'Haversine Geographic Route with Terrain Road Factor';
  }

  // CRITICAL SPECIFICATION MANDATE:
  // "Google supplies route data; KisanSetu calculates business transport cost.
  // Do NOT claim Google provides these freight rates.
  // KisanSetu calculates transport cost = route distance * configured vehicle rate."
  const calculatedFreight = Math.round(distanceKm * vehicle.ratePerKm);

  return {
    origin: {
      name: origin.name,
      lat: origin.coordinates.lat,
      lng: origin.coordinates.lng,
    },
    destination: {
      name: destination.name,
      lat: destination.coordinates.lat,
      lng: destination.coordinates.lng,
    },
    distanceKm,
    durationMinutes,
    routePolyline: polyline,
    vehicleType: vehicle.type,
    vehicleRatePerKm: vehicle.ratePerKm,
    calculatedFreight,
    distanceDataSource,
    pricingSource: 'KisanSetu Configured Vehicle Rates (Not Google Pricing)',
  };
}
