import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Button, Text, TextInput, View, StyleSheet, ScrollView } from "react-native";
import * as Location from "expo-location";
import { fetchWeather } from "./openWeather";
import { saveEntry } from "./entries";
import { formatDate } from "./date";
import type { Energy, Entry } from "./energy";
import { loadEntries } from "./entries";

export function TodayScreen() {
    const [energy, setEnergy] = useState<Energy | null>(null);
    const [note, setNote] = useState("");
    const [status, setStatus] = useState("Valitse energia ja tallenna.");
    const [loading, setLoading] = useState(false);
    const [lastEntry, setLastEntry] = useState<Entry | null>(null);
    const [entries, setEntries] = useState<Entry[]>([]);

    useEffect(() => {
        loadEntries().then(setEntries);
    }, []);

    const energyButtons: Energy[] = useMemo(() => [1, 2, 3, 4, 5], []);

    const onSave = async () => {

        if (energy === null) {
            Alert.alert("Valitse energiataso", "Valitse arvo 1–5 ennen tallennusta.");
            return;
        }

        try {
            setLoading(true);
            setStatus("Pyydetään sijaintilupa...");

            const perm = await Location.requestForegroundPermissionsAsync();
            if (perm.status !== "granted") {
                Alert.alert("Sijaintilupa puuttuu", "Et voi hakea säätä ilman sijaintilupaa.");
                return;
            }

            setStatus("Haetaan sijainti...");
            const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;

            setStatus("Haetaan sää...");
            const w = await fetchWeather(lat, lon);

            const entry: Entry = {
                id: String(Date.now()),
                dateISO: new Date().toISOString(),
                energy,
                note: note.trim() ? note.trim() : undefined,
                location: { lat, lon },
                weather: w,
            };

            setStatus("Tallennetaan...");
            await saveEntry(entry);
            const updated = await loadEntries();
            setEntries(updated);

            setLastEntry(entry);
            setNote("");
            setStatus("Tallennettu.");
        } catch (e: any) {
            setStatus("Virhe.");
            Alert.alert("Virhe", e?.message ?? "Tuntematon virhe");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView>
            <View style={styles.container}>
                <Text style={styles.header1}>MoodForecast</Text>
                <Text>Seuraa sään vaikutusta energiatasoosi!</Text>

                <Text style={styles.header2}>Energiataso (1–5)</Text>
                <View style={styles.energylevels}>
                    {energyButtons.map((n) => (
                        <Button key={n} title={String(n)} onPress={() => setEnergy(n)} />
                    ))}
                </View>
                <Text>Valittu: {energy ?? "—"}</Text>

                <Text style={styles.header2}>Muistiinpano (valinnainen)</Text>
                <TextInput
                    value={note}
                    onChangeText={setNote}
                    placeholder="esim. huonosti nukuttu..."
                    style={styles.notebox}
                />

                <Button title={loading ? "Tallennetaan..." : "Hae sää & tallenna"} onPress={onSave} disabled={loading} />
                {loading && <ActivityIndicator />}

                <Text>Tila: {status}</Text>

                {lastEntry && (
                    <View style={styles.latestEntry}>
                        <Text style={styles.header3}>Viimeisin merkintä</Text>
                        <Text>Päivä: {formatDate(lastEntry.dateISO)}</Text>
                        <Text>Energia: {lastEntry.energy}</Text>
                        <Text>Sää: {lastEntry.weather.description}</Text>
                        <Text>Lämpötila: {lastEntry.weather.tempC} °C</Text>
                        <Text>Tuuli: {lastEntry.weather.windMs} m/s</Text>
                        {lastEntry.note && <Text>Muistiinpano: {lastEntry.note}</Text>}
                    </View>
                )}

                {entries.length > 0 ? (
                    <View style={{ marginTop: 16 }}>
                        <Text style={styles.header1}>Kaikki merkinnät</Text>

                        {entries.map((e) => (
                            <View
                                key={e.id}
                                style={styles.latestEntry}
                            >
                                <Text>Päivä: {formatDate(e.dateISO)}</Text>
                                <Text>Energia: {e.energy}</Text>
                                <Text>Sää: {e.weather.description}</Text>
                                <Text>Lämpötila: {e.weather.tempC} °C</Text>
                                <Text>Tuuli: {e.weather.windMs} m/s</Text>
                                {e.note && <Text>Muistiinpano: {e.note}</Text>}
                            </View>
                        ))}
                    </View>
                ) : null}

            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 12,
        marginTop: 40,
    },

    header1: {
        fontSize: 20,
        fontWeight: 700
    },

    header2: {
        fontWeight: 600,
        marginTop: 12
    },

    header3: {
        fontWeight: 600
    },

    energylevels: {
        flexDirection: "row",
        gap: 10,
        flexWrap: "wrap"
    },

    notebox: {
        borderWidth: 1,
        padding: 10,
        borderRadius: 8
    },

    latestEntry: {
        marginTop: 12,
        padding: 12,
        borderWidth: 1,
        borderRadius: 10,
        gap: 6
    },

}
);