import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack, router, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';
import { useAuthStore } from '../src/store/auth';
import LoadingView from '../src/components/LoadingView';
import {
  addNotificationTapListener,
  configureForegroundHandler,
  setupNotifications,
} from '../src/utils/notifications';
import { deviceApi } from '../src/api/device';

// ─── Auth guard ───────────────────────────────────────────────────────────────

function AuthGuard() {
  const { isAuthenticated, isLoading, hydrate } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();
  const navigating = useRef(false);

  useEffect(() => {
    hydrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (navigating.current) return;

    const segs = segments as string[];
    const inAuth = segs[0] === '(auth)';

    if (!isAuthenticated && !inAuth) {
      navigating.current = true;
      router.replace('/(auth)/login' as never);
      setTimeout(() => { navigating.current = false; }, 500);
    } else if (isAuthenticated && inAuth) {
      navigating.current = true;
      router.replace('/(tabs)' as never);
      setTimeout(() => { navigating.current = false; }, 500);
    }
  }, [isAuthenticated, isLoading, segments]);

  return null;
}

// ─── Notification setup ───────────────────────────────────────────────────────

function NotificationSetup() {
  const { isAuthenticated } = useAuthStore();
  const tokenRegistered = useRef(false);

  // Set foreground handler immediately — safe on all platforms (web stub is a no-op).
  useEffect(() => {
    configureForegroundHandler();
  }, []);

  // Wire up the notification tap listener once, regardless of auth state.
  useEffect(() => {
    const removeTap = addNotificationTapListener((orderNumber) => {
      if (!orderNumber) return;
      router.push(`/(tabs)/orders/${orderNumber}` as never);
    });

    return () => removeTap();
  }, []);

  // Register push token with backend once per authenticated session.
  useEffect(() => {
    if (!isAuthenticated || tokenRegistered.current) return;

    let cancelled = false;

    async function register() {
      const token = await setupNotifications();
      if (cancelled || !token) return;

      const platform = Platform.OS === 'ios' ? 'ios' : 'android';
      try {
        await deviceApi.registerToken({ token, platform });
        tokenRegistered.current = true;
      } catch (err) {
        console.warn('[notifications] Token registration failed:', err);
      }
    }

    register();
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  // Reset flag on logout so the next login re-registers.
  useEffect(() => {
    if (!isAuthenticated) tokenRegistered.current = false;
  }, [isAuthenticated]);

  return null;
}

// ─── Root layout ──────────────────────────────────────────────────────────────

export default function RootLayout() {
  const { isLoading } = useAuthStore();

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
      <AuthGuard />
      <NotificationSetup />
      {isLoading && <View style={StyleSheet.absoluteFill}><LoadingView /></View>}
    </SafeAreaProvider>
  );
}
