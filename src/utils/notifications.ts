/**
 * Native (iOS / Android) push notification helpers.
 *
 * expo-notifications remote push was removed from Expo Go in SDK 53.
 * This file is the ONLY place that imports expo-notifications.
 * _layout.tsx must not import it directly so the web bundle never tries to
 * resolve the missing native module.
 */

import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

// ─── Expo Go guard ────────────────────────────────────────────────────────────

/**
 * Returns true when running inside the Expo Go client (SDK 53+ dropped remote
 * push support there).  Push token registration is skipped silently so the app
 * still works — it just won't receive remote notifications until you build a
 * proper development/production build.
 */
function isExpoGo(): boolean {
  // 'storeClient' = Expo Go. 'standalone' = production. 'bare' = dev build.
  return Constants.executionEnvironment === 'storeClient';
}

// ─── Android channel ─────────────────────────────────────────────────────────

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('orders', {
    name: 'Orders',
    description: 'Notifications for new customer orders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'notification',           // filename without extension in res/raw/
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#4A90E2',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: false,
    enableLights: true,
    enableVibrate: true,
    showBadge: true,
  });
}

// ─── Foreground handler ───────────────────────────────────────────────────────

export function configureForegroundHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// ─── Permission + token ───────────────────────────────────────────────────────

async function requestPermission(): Promise<boolean> {
  if (!Device.isDevice) return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true },
  });

  if (status !== 'granted') {
    Alert.alert(
      'Notifications disabled',
      'Enable notifications in Settings to receive new order alerts.',
      [{ text: 'OK' }],
    );
    return false;
  }
  return true;
}

async function getExpoPushToken(): Promise<string | null> {
  if (isExpoGo()) {
    console.warn(
      '[notifications] Expo Go does not support remote push since SDK 53. ' +
      'Use a development build to test push notifications.',
    );
    return null;
  }

  const projectId: string | undefined =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.expoConfig?.extra?.expoProjectId ??
    Constants.easConfig?.projectId;

  if (!projectId || projectId === 'YOUR_EAS_PROJECT_ID') {
    console.warn(
      '[notifications] EAS project ID is not configured. ' +
      'Set extra.eas.projectId in app.json to your project ID from expo.dev/accounts.',
    );
    return null;
  }

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch (err) {
    console.warn('[notifications] Could not get push token:', err);
    return null;
  }
}

// ─── Event listener wrappers ──────────────────────────────────────────────────
// These return plain cleanup functions so _layout.tsx never needs to import
// expo-notifications directly (which would break the web bundle).

type ForegroundHandler = (title: string | null, body: string | null) => void;
type TapHandler = (orderNumber: string | undefined) => void;

export function addForegroundNotificationListener(handler: ForegroundHandler): () => void {
  const sub = Notifications.addNotificationReceivedListener((notification) => {
    const { title, body } = notification.request.content;
    handler(title ?? null, body ?? null);
  });
  return () => sub.remove();
}

export function addNotificationTapListener(handler: TapHandler): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as Record<string, unknown>;
    handler(data?.order_number as string | undefined);
  });
  return () => sub.remove();
}

// ─── Main entry point ─────────────────────────────────────────────────────────

/**
 * Call once after the user authenticates.
 * Returns the Expo push token, or null if unavailable / running in Expo Go.
 */
export async function setupNotifications(): Promise<string | null> {
  await ensureAndroidChannel();
  const permitted = await requestPermission();
  if (!permitted) return null;
  return getExpoPushToken();
}
