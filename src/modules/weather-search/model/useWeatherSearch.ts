import { useEffect, useState } from 'react';
import { fetchCurrentWeather, searchLocations } from '../api/weatherApi';
import type { LocationMatch, SearchRequest, WeatherView } from './types';

interface SelectedLocation {
  location: LocationMatch;
  units: SearchRequest['units'];
}

function loadLocations(request: SearchRequest, show: (view: WeatherView) => void) {
  const controller = new AbortController();
  searchLocations(request.query, controller.signal)
    .then((locations) => {
      if (!controller.signal.aborted) {
        show({ status: 'matches', query: request.query, locations });
      }
    })
    .catch(() => {
      if (!controller.signal.aborted) {
        show({ status: 'error', message: 'Could not search for cities. Please try again.' });
      }
    });

  return () => controller.abort();
}

function loadWeather(selection: SelectedLocation, show: (view: WeatherView) => void) {
  const controller = new AbortController();
  fetchCurrentWeather(selection.location, selection.units, controller.signal)
    .then((weather) => {
      if (!controller.signal.aborted) {
        show({
          status: 'success',
          fetchedAt: Date.now(),
          location: selection.location,
          units: selection.units,
          weather,
        });
      }
    })
    .catch(() => {
      if (!controller.signal.aborted) {
        show({ status: 'error', message: 'Could not load the weather. Please try again.' });
      }
    });

  return () => controller.abort();
}

export function useWeatherSearch() {
  const [activeRequest, setActiveRequest] = useState<SearchRequest | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<SelectedLocation | null>(null);
  const [view, setView] = useState<WeatherView>({ status: 'idle' });

  useEffect(() => {
    if (!activeRequest) return;
    return loadLocations(activeRequest, setView);
  }, [activeRequest]);

  useEffect(() => {
    if (!selectedLocation) return;
    return loadWeather(selectedLocation, setView);
  }, [selectedLocation]);

  function handleSearchCity(request: SearchRequest) {
    setSelectedLocation(null);
    setView({ status: 'searching', query: request.query });
    setActiveRequest(request);
  }

  function handleSelect(location: LocationMatch) {
    if (!activeRequest) return;
    setView({ status: 'loading', location });
    setSelectedLocation({ location, units: activeRequest.units });
  }

  function handleRetry() {
    if (selectedLocation) {
      setView({ status: 'loading', location: selectedLocation.location });
      setSelectedLocation({ ...selectedLocation });
    } else if (activeRequest) {
      setView({ status: 'searching', query: activeRequest.query });
      setActiveRequest({ ...activeRequest });
    }
  }

  return { view, handleSearch: handleSearchCity, handleSelect, handleRetry };
}
