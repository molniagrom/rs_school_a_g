type TemperatureUnits = 'metric' | 'imperial';

export function toCelsius(temperature: number, units: TemperatureUnits): number {
  return units === 'imperial' ? ((temperature - 32) * 5) / 9 : temperature;
}

export function formatTemperature(tempC: number | undefined, units: TemperatureUnits): string {
  if (tempC === undefined) return 'No weather yet';
  const value = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
  return `${Math.round(value)}°${units === 'imperial' ? 'F' : 'C'}`;
}
