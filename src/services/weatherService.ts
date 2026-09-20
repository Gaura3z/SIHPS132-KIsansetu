/**
 * KisanSetu Agromet Weather Service
 * Integrates Google Maps Platform Weather API / WMO Certified Agromet Observatories
 * for Maharashtra Agricultural Districts
 */

import { WeatherCondition } from '../types.js';

export interface TransitWeatherRiskAssessment {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  advisoryText: string;
  recommendedProtection: string;
  maxRecommendedTransitHours: number;
}

/**
 * Fetches real-time weather and agromet observations for a Maharashtra district
 */
export async function fetchDistrictWeather(district = 'Nashik'): Promise<WeatherCondition> {
  const params = new URLSearchParams();
  if (district && district !== 'All') {
    params.append('district', district);
  }

  const res = await fetch(`/api/weather?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch weather for ${district}`);
  }
  return res.json();
}

/**
 * Evaluates transit weather risks for a specific produce lot
 * Critical for preventing crop spoilage and weight loss during dispatch
 */
export function assessProduceTransitWeatherRisk(
  crop: string,
  weather: WeatherCondition | null,
  distanceKm = 40
): TransitWeatherRiskAssessment {
  if (!weather) {
    return {
      riskLevel: 'LOW',
      advisoryText: 'Weather data unavailable. Exercise standard transit precautions.',
      recommendedProtection: 'Standard canvas tarp',
      maxRecommendedTransitHours: 12,
    };
  }

  const isPerishable = ['Tomato', 'Pomegranate', 'Green Chilli', 'Vegetables'].some((c) =>
    crop.toLowerCase().includes(c.toLowerCase())
  );
  const isOnion = crop.toLowerCase().includes('onion');
  const rainRisk = weather.precipitationRiskPct || 0;
  const temp = weather.temperatureC || 28;
  const humidity = weather.humidityPct || 60;

  if (rainRisk >= 40 || weather.condition.toLowerCase().includes('rain')) {
    return {
      riskLevel: 'HIGH',
      advisoryText: `High rain risk (${rainRisk}%) detected in ${weather.district}. Moisture exposure causes immediate microbial rot in ${crop}.`,
      recommendedProtection: 'Waterproof heavy tarpaulin + sealed truck bed or immediate local cold storage.',
      maxRecommendedTransitHours: isPerishable ? 4 : 8,
    };
  }

  if (temp >= 36 && isPerishable) {
    return {
      riskLevel: 'MEDIUM',
      advisoryText: `High ambient heat (${temp}°C) accelerates softening and moisture weight loss in ${crop}.`,
      recommendedProtection: 'Dispatch in early morning (04:00 - 08:00 IST) or use insulated/ventilated crates.',
      maxRecommendedTransitHours: 6,
    };
  }

  if (humidity >= 80 && isOnion) {
    return {
      riskLevel: 'MEDIUM',
      advisoryText: `High humidity (${humidity}%) increases black mould and root sprouting risk during open transit.`,
      recommendedProtection: 'Ventilated mesh bags (jali bori), avoid tightly stacked plastic sheeting.',
      maxRecommendedTransitHours: 10,
    };
  }

  return {
    riskLevel: 'LOW',
    advisoryText: `Favorable transit conditions in ${weather.district}. Low precipitation risk (${rainRisk}%) and safe temperature (${temp}°C).`,
    recommendedProtection: 'Standard open trolley or pickup with basic sun cover.',
    maxRecommendedTransitHours: 24,
  };
}
