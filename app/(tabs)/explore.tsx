// This screen is intentionally hidden (href: null in the tab layout).
// It exists only because Expo Router detects all files in app/(tabs)/.
import { Redirect } from 'expo-router';

export default function ExploreScreen() {
  return <Redirect href="/(tabs)" />;
}
