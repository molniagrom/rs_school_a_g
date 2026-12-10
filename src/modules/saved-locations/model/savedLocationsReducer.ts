import type { SavedLocation } from './types';

export type SavedAction =
  | { type: 'SAVE'; location: SavedLocation }
  | { type: 'REMOVE'; id: string }
  | { type: 'FETCH_START'; id: string }
  | { type: 'FETCH_SUCCESS'; id: string; weather: NonNullable<SavedLocation['weather']> }
  | { type: 'FETCH_ERROR'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedAction,
): SavedLocation[] {
  if (action.type === 'SAVE') {
    return state.some((item) => item.id === action.location.id)
      ? state.map((item) => (item.id === action.location.id ? action.location : item))
      : [...state, action.location];
  }
  if (action.type === 'REMOVE') return state.filter((item) => item.id !== action.id);
  return state.map((item) => {
    if (item.id !== action.id) return item;
    switch (action.type) {
      case 'FETCH_START':
        return { ...item, status: 'loading', error: undefined };
      case 'FETCH_SUCCESS':
        return { ...item, status: 'success', weather: action.weather, error: undefined };
      case 'FETCH_ERROR':
        return { ...item, status: 'error', error: action.error };
    }
    return item;
  });
}
