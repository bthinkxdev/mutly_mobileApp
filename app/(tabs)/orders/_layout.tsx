import { Stack } from 'expo-router';

export default function OrdersLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Orders', headerStyle: { backgroundColor: '#fff' }, headerTintColor: '#111827', headerShadowVisible: false }} />
      <Stack.Screen name="[id]" options={{ title: 'Order Detail', headerStyle: { backgroundColor: '#fff' }, headerTintColor: '#111827', headerShadowVisible: false }} />
    </Stack>
  );
}
