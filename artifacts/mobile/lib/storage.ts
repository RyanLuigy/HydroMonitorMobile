import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DataPoint, EventItem } from '@/context/AppContext';

const KEYS = {
  SETTINGS: '@hydromonitor/settings',
  SERIES: '@hydromonitor/series',
  EVENTS: '@hydromonitor/events',
} as const;

interface AppSettings {
  alertThreshold: number;
  maxDepth: number;
  notificationsEnabled: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  alertThreshold: 40,
  maxDepth: 100,
  notificationsEnabled: true,
};

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export async function loadSeries(): Promise<DataPoint[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SERIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveSeries(series: DataPoint[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SERIES, JSON.stringify(series));
  } catch {
    // ignore
  }
}

export async function loadEvents(): Promise<EventItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.EVENTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveEvents(events: EventItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.EVENTS, JSON.stringify(events));
  } catch {
    // ignore
  }
}
