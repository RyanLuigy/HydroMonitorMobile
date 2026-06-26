import React, { createContext, useContext, useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useArduinoData } from "@/hooks/useArduinoData";
import {
  sendAlertNotification,
  sendNormalNotification,
} from "@/lib/notifications";
import { loadSettings, saveSettings, loadSeries, saveSeries, loadEvents, saveEvents } from "@/lib/storage";

export interface DataPoint {
  time: number;
  value: number;
}

export interface Sensor {
  id: string;
  name: string;
  location: string;
  distance: number;
  maxDepth: number;
  alertThreshold: number;
  alert: boolean;
  online: boolean;
  lastUpdated: number;
}

export interface EventItem {
  id: string;
  sensorId: string;
  message: string;
  time: number;
  severity: string;
}

export type Period = "30m";

const MAX_SERIES_POINTS = 500;
const THING_SENSOR_ID = "thing-1";

interface AppContextType {
  sensors: Sensor[];
  selectedSensorId: string;
  setSelectedSensorId: (id: string) => void;
  selectedSensor: Sensor;
  series: DataPoint[];
  events: EventItem[];
  alertThreshold: number;
  setAlertThreshold: (n: number) => void;
  maxDepth: number;
  setMaxDepth: (n: number) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (v: boolean) => void;
  notificationPermission: boolean;
  credsLoaded: boolean;
  hasCreds: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage: string | null;
  loaded: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [selectedSensorId, setSelectedSensorId] = useState(THING_SENSOR_ID);
  const [alertThreshold, setAlertThreshold] = useState(40);
  const [maxDepth, setMaxDepth] = useState(100);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState(false);
  const [localSeries, setLocalSeries] = useState<DataPoint[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const prevAlert = useRef(false);
  const sensorNameRef = useRef("HydroMonitor");
  const loadedRef = useRef(false);

  // Restore persisted state on mount
  useEffect(() => {
    (async () => {
      const [settings, series, evts] = await Promise.all([
        loadSettings(),
        loadSeries(),
        loadEvents(),
      ]);
      setAlertThreshold(settings.alertThreshold);
      setMaxDepth(settings.maxDepth);
      setNotificationsEnabled(settings.notificationsEnabled);
      setLocalSeries(series);
      setEvents(evts);
      loadedRef.current = true;
      setLoaded(true);
    })();
  }, []);

  // Persist settings whenever they change
  useEffect(() => {
    if (!loadedRef.current) return;
    saveSettings({ alertThreshold, maxDepth, notificationsEnabled });
  }, [alertThreshold, maxDepth, notificationsEnabled]);

  // Persist series (debounced)
  const seriesSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!loadedRef.current) return;
    if (seriesSaveRef.current) clearTimeout(seriesSaveRef.current);
    seriesSaveRef.current = setTimeout(() => {
      saveSeries(localSeries);
    }, 2000);
  }, [localSeries]);

  // Persist events
  useEffect(() => {
    if (!loadedRef.current) return;
    saveEvents(events);
  }, [events]);

  const { data: arduinoData, isFetching, isError, error, credsLoaded, hasCreds } = useArduinoData();

  useEffect(() => {
    setNotificationPermission(notificationsEnabled);
  }, [notificationsEnabled]);

  useEffect(() => {
    if (!arduinoData) return;

    const now = Date.now();
    const point: DataPoint = { time: now, value: arduinoData.distance };

    setLocalSeries((prev) => {
      if (prev.length > 0 && now - prev[prev.length - 1].time < 2000) {
        const updated = [...prev];
        updated[updated.length - 1] = point;
        return updated;
      }
      const next = [...prev, point];
      return next.length > MAX_SERIES_POINTS ? next.slice(-MAX_SERIES_POINTS) : next;
    });

    const isAlert = arduinoData.distance <= alertThreshold;
    if (isAlert !== prevAlert.current) {
      prevAlert.current = isAlert;

      const event: EventItem = {
        id: `e-${now}`,
        sensorId: THING_SENSOR_ID,
        message: isAlert
          ? `Alerta ativo: distância ${arduinoData.distance.toFixed(2)}cm`
          : `Alerta normalizado: distância ${arduinoData.distance.toFixed(2)}cm`,
        time: now,
        severity: isAlert ? "critical" : "safe",
      };
      setEvents((prev) => [event, ...prev].slice(0, 50));

      if (notificationsEnabled) {
        if (isAlert) {
          sendAlertNotification(
            sensorNameRef.current,
            arduinoData.distance,
            alertThreshold,
          );
        } else {
          sendNormalNotification(
            sensorNameRef.current,
            arduinoData.distance,
          );
        }
      }
    }
  }, [arduinoData, notificationsEnabled, alertThreshold]);

  const series = useMemo(() => {
    const now = Date.now();
    const cutoff = now - 30 * 60 * 1000;

    const filtered = localSeries.filter((p) => p.time >= cutoff);
    return filtered;
  }, [localSeries]);

  const sensors: Sensor[] = useMemo(() => {
    if (!hasCreds || !arduinoData) return [];
    return [
      {
        id: THING_SENSOR_ID,
        name: "HydroMonitor",
        location: "Arduino IoT Cloud",
        distance: arduinoData.distance,
        maxDepth,
        alertThreshold,
        alert: arduinoData.distance <= alertThreshold,
        online: true,
        lastUpdated: Date.now(),
      },
    ];
  }, [hasCreds, arduinoData, alertThreshold, maxDepth]);

  const selectedSensor = useMemo(
    () =>
      sensors.find((s) => s.id === selectedSensorId) ?? {
        id: THING_SENSOR_ID,
        name: "Aguardando dados...",
        location: "\u2014",
        distance: 0,
        maxDepth,
        alertThreshold,
        alert: false,
        online: false,
        lastUpdated: 0,
      },
    [sensors, selectedSensorId, alertThreshold, maxDepth]
  );

  const contextValue = useMemo(
    () => ({
      sensors,
      selectedSensorId,
      setSelectedSensorId,
      selectedSensor,
      series,
      events,
      alertThreshold,
      setAlertThreshold,
      maxDepth,
      setMaxDepth,
      notificationsEnabled,
      setNotificationsEnabled,
      notificationPermission,
      credsLoaded,
      hasCreds,
      isFetching,
      isError,
      errorMessage: error ? String(error) : null,
      loaded,
    }),
    [
      sensors,
      selectedSensorId,
      selectedSensor,
      series,
      events,
      alertThreshold,
      maxDepth,
      notificationsEnabled,
      notificationPermission,
      credsLoaded,
      hasCreds,
      isFetching,
      isError,
      error,
      loaded,
    ]
  );

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
