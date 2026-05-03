/**
 * Web stub — expo-notifications has no web implementation.
 * All exports mirror notifications.ts so imports resolve on web without errors.
 */

export function configureForegroundHandler(): void {}

export async function setupNotifications(): Promise<string | null> {
  return null;
}

export function addForegroundNotificationListener(
  _handler: (title: string | null, body: string | null) => void,
): () => void {
  return () => {};
}

export function addNotificationTapListener(
  _handler: (orderNumber: string | undefined) => void,
): () => void {
  return () => {};
}
