export type Units = 'metric' | 'imperial';

export interface SearchRequest {
  query: string;
  units: Units;
}

export interface LocationMatch {
  id: number;
  name: string;
  region?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperature: number;
  code: number;
}

export type WeatherView =
  | { status: 'idle' }
  | { status: 'searching'; query: string }
  | { status: 'matches'; query: string; locations: LocationMatch[] }
  | { status: 'loading'; location: LocationMatch }
  | {
      status: 'success';
      location: LocationMatch;
      weather: CurrentWeather;
      units: Units;
      fetchedAt: number;
    }
  | { status: 'error'; message: string };
