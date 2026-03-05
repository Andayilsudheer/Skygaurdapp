
export interface Pollutant {
  name: string;
  value: number;
  unit: string;
  status: 'Good' | 'Fair' | 'Poor' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  description: string;
}

export interface WeatherInfo {
  temp: number;
  condition: string;
  humidity: number;
  visibility: string;
  uvIndex: number;
}

export interface AqiForecastPoint {
  time: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  value: number;
  level: string;
  temp: number;
  condition: string;
}

export interface HistoricalDataPoint {
  date: string;
  aqi: number;
  temp: number;
}

export interface AqiData {
  aqiValue: number;
  level: string;
  dominantPollutant: string;
  pollutants: Pollutant[];
  description: string;
  forecast: AqiForecastPoint[];
}

export interface DestinationTip {
  name: string;
  type: 'Outdoor' | 'Indoor' | 'Cultural' | 'Relaxation';
  reason: string;
  icon: string;
}

export interface TravelAdvice {
  essentialGear: string[];
  healthPrecautions: string[];
  clothingSuggestions: string[];
  travelSummary: string;
  destinationTips: DestinationTip[];
}

export interface CityEnvironment {
  city: string;
  country: string;
  landmark?: string;
  aqi: AqiData;
  weather: WeatherInfo;
  advice?: TravelAdvice;
  history: HistoricalDataPoint[];
  sources: { title: string; uri: string }[];
  sourceUrl?: string;
}

// Added to fix the missing member error in MapSection.tsx
export interface MapLocation {
  title: string;
  uri: string;
}

// Added to fix the missing member error in MapSection.tsx
export interface MapIntelligence {
  overview: string;
  locations: MapLocation[];
}

export enum AqiLevel {
  GOOD = 'Good',
  MODERATE = 'Moderate',
  UNHEALTHY_SENSITIVE = 'Unhealthy for Sensitive Groups',
  UNHEALTHY = 'Unhealthy',
  VERY_UNHEALTHY = 'Very Unhealthy',
  HAZARDOUS = 'Hazardous'
}
