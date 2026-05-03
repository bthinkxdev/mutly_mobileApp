import { Stack } from 'expo-router';

export default function SettingsLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: '#fff' }, headerTintColor: '#111827', headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ title: 'Settings' }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="address" options={{ title: 'Address' }} />
      <Stack.Screen name="shipping" options={{ title: 'Shipping Config' }} />
    </Stack>
  );
}
