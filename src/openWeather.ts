export type WeatherNow = { tempC: number; windMs: number; description: string };

type OwmResponse = {
  weather: { description: string }[];
  main: { temp: number };
  wind: { speed: number };
};

export async function fetchWeather(lat: number, lon: number): Promise<WeatherNow> {
  const key = process.env.EXPO_PUBLIC_OWM_API_KEY;
  if (!key) throw new Error("Puuttuu EXPO_PUBLIC_OWM_API_KEY (.env)");

  const url =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?lat=${lat}&lon=${lon}&units=metric&appid=${key}`;

  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenWeatherMap virhe ${res.status}: ${text}`);
  }

  const json = (await res.json()) as OwmResponse;
  return {
    tempC: json.main.temp,
    windMs: json.wind.speed,
    description: json.weather?.[0]?.description ?? "no description",
  };
}
