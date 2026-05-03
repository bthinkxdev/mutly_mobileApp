import { Stack } from 'expo-router';

export default function CatalogLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: '#fff' }, headerTintColor: '#111827', headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ title: 'Catalog' }} />
      <Stack.Screen name="products/index" options={{ title: 'Products' }} />
      <Stack.Screen name="products/[id]" options={{ title: 'Edit Product' }} />
      <Stack.Screen name="products/add" options={{ title: 'Add Product' }} />
      <Stack.Screen name="categories/index" options={{ title: 'Categories' }} />
    </Stack>
  );
}
