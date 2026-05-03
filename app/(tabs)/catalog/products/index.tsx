import React, { useCallback, memo, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, Alert, Image,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi, ProductListItem } from '../../../../src/api/catalog';
import { formatCurrency, getErrorMessage } from '../../../../src/utils/helpers';
import LoadingView from '../../../../src/components/LoadingView';
import ErrorView from '../../../../src/components/ErrorView';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../../src/theme';

type ProductCardProps = {
  item: ProductListItem;
  onPress: (id: number) => void;
  onToggle: (item: ProductListItem) => void;
};

const ProductCard = memo(function ProductCard({ item, onPress, onToggle }: ProductCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(item.id)}
      activeOpacity={0.75}
    >
      {/* Left color accent */}
      <View style={[styles.accentBar, { backgroundColor: item.is_active ? Colors.success : Colors.border }]} />

      <View style={styles.cardContent}>
        {/* Product image / fallback icon */}
        <View style={[styles.productIconWrap, { backgroundColor: item.is_active ? Colors.primaryLight : Colors.bgInput }]}>
          {item.primary_image ? (
            <Image source={{ uri: item.primary_image }} style={styles.productImage} resizeMode="cover" />
          ) : (
            <Ionicons name="cube-outline" size={22} color={item.is_active ? Colors.primary : Colors.textMuted} />
          )}
        </View>

        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
          <View style={styles.productMeta}>
            {item.brand ? <Text style={styles.brand}>{item.brand}</Text> : null}
            {item.category_name ? (
              <View style={styles.categoryPill}>
                <Text style={styles.categoryText}>{item.category_name}</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.productFooter}>
            <Text style={styles.price}>{formatCurrency(item.base_price)}</Text>
            {item.uses_variant_flow && (
              <View style={styles.variantBadge}>
                <Ionicons name="layers-outline" size={10} color={Colors.primary} />
                <Text style={styles.variantText}>Variants</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              item.is_active ? styles.toggleActive : styles.toggleInactive,
            ]}
            onPress={() => onToggle(item)}
            hitSlop={8}
          >
            <View style={[
              styles.toggleDot,
              item.is_active ? styles.toggleDotActive : styles.toggleDotInactive,
            ]} />
          </TouchableOpacity>
          <Text style={[styles.toggleLabel, { color: item.is_active ? Colors.success : Colors.textMuted }]}>
            {item.is_active ? 'Live' : 'Off'}
          </Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} style={{ marginTop: 8 }} />
        </View>
      </View>
    </TouchableOpacity>
  );
});

export default function ProductsScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  async function fetchProducts() {
    try {
      setError('');
      const result = await catalogApi.listProducts();
      setProducts(result.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(useCallback(() => { fetchProducts(); }, []));

  const handlePress = useCallback((id: number) => {
    router.push(`/(tabs)/catalog/products/${id}` as never);
  }, [router]);

  const handleToggle = useCallback(async (product: ProductListItem) => {
    try {
      const result = await catalogApi.toggleProduct(product.id);
      setProducts((prev) => prev.map((p) => p.id === result.id ? { ...p, is_active: result.is_active } : p));
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    }
  }, []);

  const renderItem = useCallback(({ item }: { item: ProductListItem }) => (
    <ProductCard item={item} onPress={handlePress} onToggle={handleToggle} />
  ), [handlePress, handleToggle]);

  if (loading) return <LoadingView />;
  if (error)   return <ErrorView message={error} onRetry={fetchProducts} />;

  const activeCount = products.filter((p) => p.is_active).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.pageTitle}>Products</Text>
          <Text style={styles.pageSubtitle}>{activeCount} of {products.length} active</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(tabs)/catalog/products/add' as never)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={20} color={Colors.textInverse} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchProducts(); }}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="cube-outline" size={48} color={Colors.border} />
            <Text style={styles.emptyText}>No products yet</Text>
            <Text style={styles.emptyHint}>Tap + to add your first product</Text>
          </View>
        }
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  pageTitle:    { ...Typography.h1, color: Colors.textPrimary },
  pageSubtitle: { ...Typography.caption, color: Colors.textMuted, marginTop: 2 },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.colored(Colors.primary),
  },

  list: { paddingHorizontal: Spacing.xl, paddingBottom: 32 },

  card: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  accentBar:    { width: 4 },
  cardContent:  { flex: 1, flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
  productIconWrap: {
    width: 52,
    height: 52,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  productImage: { width: 52, height: 52, borderRadius: Radius.sm },
  productInfo:   { flex: 1 },
  productName:   { ...Typography.labelLg, color: Colors.textPrimary, marginBottom: 4 },
  productMeta:   { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 4, flexWrap: 'wrap' },
  brand:         { ...Typography.caption, color: Colors.textMuted },
  categoryPill: {
    backgroundColor: Colors.bgInput,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  categoryText: { ...Typography.caption, color: Colors.textSecondary },
  productFooter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  price:         { ...Typography.labelMd, color: Colors.success, fontWeight: '700' },
  variantBadge:  { flexDirection: 'row', alignItems: 'center', gap: 3 },
  variantText:   { ...Typography.caption, color: Colors.primary },

  cardActions: { alignItems: 'center', gap: 4, paddingRight: 4 },
  toggleBtn: {
    width: 38,
    height: 22,
    borderRadius: 11,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive:   { backgroundColor: Colors.success },
  toggleInactive: { backgroundColor: Colors.border },
  toggleDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.bgCard,
  },
  toggleDotActive:   { alignSelf: 'flex-end' },
  toggleDotInactive: { alignSelf: 'flex-start' },
  toggleLabel:       { ...Typography.caption, fontWeight: '600' },

  emptyWrap: { alignItems: 'center', paddingTop: 80, gap: Spacing.sm },
  emptyText: { ...Typography.bodyLg, color: Colors.textSecondary, fontWeight: '600' },
  emptyHint: { ...Typography.bodySm, color: Colors.textMuted },
});
