export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: 'metric' | 'imperial';
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
}
