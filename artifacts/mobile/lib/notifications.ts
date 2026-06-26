import { Platform, Vibration } from 'react-native';

type ToastType = 'critical' | 'normal';

let showToastFn:
  | ((title: string, body: string, type: ToastType) => void)
  | null = null;

export function setShowToastFn(
  fn: (title: string, body: string, type: ToastType) => void,
) {
  showToastFn = fn;
}

function vibrateCritical() {
  if (Platform.OS === 'web') return;
  try {
    Vibration.vibrate([0, 800, 200, 500]);
  } catch {
    // ignore
  }
}

function vibrateNormal() {
  if (Platform.OS === 'web') return;
  try {
    Vibration.vibrate([0, 200, 100, 200]);
  } catch {
    // ignore
  }
}

export function sendAlertNotification(
  sensorName: string,
  distance: number,
  threshold: number,
): void {
  vibrateCritical();

  showToastFn?.(
    'Alerta de Nível Crítico',
    `${sensorName}: ${distance.toFixed(1)}cm (limite: ${threshold}cm)`,
    'critical',
  );
}

export function sendNormalNotification(
  sensorName: string,
  distance: number,
): void {
  vibrateNormal();

  showToastFn?.(
    'Nível Normalizado',
    `${sensorName}: ${distance.toFixed(1)}cm`,
    'normal',
  );
}
