import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'auth_access_token';
const REFRESH_KEY = 'auth_refresh_token';
const VENDOR_KEY = 'auth_vendor';

// expo-secure-store has no web implementation.
// Fall back to localStorage on web so the app stays functional.
const store = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      try { return globalThis.localStorage?.getItem(key) ?? null; } catch { return null; }
    }
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      try { globalThis.localStorage?.setItem(key, value); } catch {}
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      try { globalThis.localStorage?.removeItem(key); } catch {}
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export async function getTokens(): Promise<{ access: string | null; refresh: string | null }> {
  const [access, refresh] = await Promise.all([
    store.get(ACCESS_KEY),
    store.get(REFRESH_KEY),
  ]);
  return { access, refresh };
}

export async function setTokens(tokens: { access: string; refresh: string }): Promise<void> {
  await Promise.all([
    store.set(ACCESS_KEY, tokens.access),
    store.set(REFRESH_KEY, tokens.refresh),
  ]);
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    store.remove(ACCESS_KEY),
    store.remove(REFRESH_KEY),
  ]);
}

export async function setVendor(vendor: object): Promise<void> {
  await store.set(VENDOR_KEY, JSON.stringify(vendor));
}

export async function getVendor<T>(): Promise<T | null> {
  const raw = await store.get(VENDOR_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

export async function clearVendor(): Promise<void> {
  await store.remove(VENDOR_KEY);
}
