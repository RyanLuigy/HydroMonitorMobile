import { useQuery } from "@tanstack/react-query";
import { getAccessToken, fetchSensorData } from "@/lib/arduinoApi";

const CLIENT_ID = process.env.EXPO_PUBLIC_ARDUINO_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.EXPO_PUBLIC_ARDUINO_CLIENT_SECRET ?? "";
const THING_ID = process.env.EXPO_PUBLIC_ARDUINO_THING_ID ?? "";

const HAS_CREDS = !!(CLIENT_ID && CLIENT_SECRET && THING_ID);

export interface ArduinoReading {
  distance: number;
  alert: boolean;
  lastUpdated: string;
}

async function fetchArduinoData(): Promise<ArduinoReading | null> {
  if (!HAS_CREDS) return null;

  const token = await getAccessToken(CLIENT_ID, CLIENT_SECRET);
  const raw = await fetchSensorData(token, THING_ID);

  let list = raw;
  if (raw && Array.isArray(raw.data)) {
    list = raw.data;
  }
  if (raw && Array.isArray(raw.properties)) {
    list = raw.properties;
  }
  if (!Array.isArray(list)) {
    throw new Error("Formato inesperado: " + JSON.stringify(raw).slice(0, 200));
  }

  let distance = 0;
  let alert = false;
  let lastUpdated = "";

  for (const prop of list) {
    const name: string = prop.name || prop.variable || "";
    const value: string = String(prop.value ?? prop.last_value ?? "");
    const time: string = prop.updated_at || prop.last_value_at || "";

    if (name === "distancia") {
      distance = Math.round((parseFloat(value) || 0) * 100) / 100;
      if (time) lastUpdated = time;
    } else if (name === "alerta") {
      alert = value === "true" || value === "1";
    }
  }

  return { distance, alert, lastUpdated };
}

export function useArduinoData() {
  const query = useQuery({
    queryKey: ["arduino-data"],
    queryFn: fetchArduinoData,
    enabled: true,
    refetchInterval: 10000,
    staleTime: 5000,
    retry: 2,
    retryDelay: 3000,
  });

  return {
    ...query,
    credsLoaded: true,
    hasCreds: HAS_CREDS,
  };
}
