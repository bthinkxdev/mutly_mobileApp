import { Stack } from 'expo-router';

export default function InventoryLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: '#fff' }, headerTintColor: '#111827', headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ title: 'Inventory' }} />
    </Stack>
  );
}
