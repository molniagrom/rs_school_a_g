export type Units = 'metric' | 'imperial';

export interface SearchRequest {
  query: string;
  units: Units;
}
