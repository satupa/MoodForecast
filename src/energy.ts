export type Energy = 1 | 2 | 3 | 4 | 5;

export type Entry = {
  id: string;
  dateISO: string;
  energy: Energy;
  note?: string;
  location: { lat: number; lon: number };
  weather: { tempC: number; windMs: number; description: string };
};
