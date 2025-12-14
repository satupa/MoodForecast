import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Entry } from "./energy";

const STORAGE_KEY = "energy_entries_v1";

export async function loadEntries(): Promise<Entry[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Entry[]) : [];
}

export async function saveEntry(entry: Entry): Promise<void> {
  const existing = await loadEntries();
  const updated = [entry, ...existing];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
