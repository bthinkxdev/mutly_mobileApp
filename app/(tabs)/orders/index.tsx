import React, { useCallback, memo, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, TextInput, ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ordersApi, OrderListItem, OrderStatus } from '../../../src/api/orders';
import { formatCurrency, formatDate, getErrorMessage } from '../../../src/utils/helpers';
import StatusBadge from '../../../src/components/StatusBadge';
import LoadingView from '../../../src/components/LoadingView';
import ErrorView from '../../../src/components/ErrorView';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../src/theme';

type OrderCardProps = { item: OrderListItem; onPress: (orderNumber: string) => void };

const OrderCard = memo(function OrderCard({ item, onPress }: OrderCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item.order_number)} activeOpacity={0.75}>
      <View style={styles.cardTop}>
        <View style={styles.orderMeta}>
          <Text style={styles.orderNum}>{item.order_number}</Text>
          <Text style={styles.date}>{formatDate(item.created_at)}</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardBottom}>
        <View style={styles.customerInfo}>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarText}>{item.customer_name?.[0]?.toUpperCase() ?? '?'}</Text>
          </View>
          <View>
            <Text style={styles.customerName}>{item.customer_name}</Text>
            {item.customer_phone ? (
              <Text style={styles.customerPhone}>{item.customer_phone}</Text>
            ) : null}
          </View>
        </View>
        <View style={styles.totalWrap}>
          <Text style={styles.total}>{formatCurrency(item.total)}</Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
        </View>
      </View>
    </TouchableOpacity>
  );
});

const FILTERS: Array<{ label: string; value: OrderStatus | 'all' }> = [
  { label: 'All',       value: 'all' },
  { label: 'Placed',    value: 'placed' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Shipped',   value: 'shipped' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

const PAGE_SIZE = 20;

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  async function fetchOrders(
    status: OrderStatus | 'all' = 'all',
    q = '',
    pageNum = 1,
  ) {
    try {
      setError('');
      const params = {
        ...(status !== 'all' ? { status } : {}),
        ...(q.trim() ? { search: q.trim() } : {}),
        page: pageNum,
      };
      const result = await ordersApi.list(params);
      const items = result;
      const count = result.length;
      console.log('API RESULT:', result);
      if (pageNum === 1) {
        setOrders(items);
      } else {
        setOrders(prev => [...prev, ...items]);
      }
      setPage(pageNum);
      setTotalCount(count);
      setHasMore(pageNum * PAGE_SIZE < count);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }

  useFocusEffect(useCallback(() => {
    setLoading(true);
    setPage(1);
    fetchOrders(filter, search, 1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, search]));

  const handlePress = useCallback((orderNumber: string) => {
    router.push(`/(tabs)/orders/${orderNumber}` as never);
  }, [router]);

  const renderItem = useCallback(({ item }: { item: OrderListItem }) => (
    <OrderCard item={item} onPress={handlePress} />
  ), [handlePress]);

  function handleFilterChange(value: OrderStatus | 'all') {
    setFilter(value);
    setOrders([]);
    setPage(1);
    setHasMore(false);
  }

  function handleSearch(text: string) {
    setSearch(text);
    setPage(1);
    if (text.trim().length >= 2 || text.trim().length === 0) {
      setOrders([]);
      setLoading(true);
      fetchOrders(filter, text, 1);
    }
  }

  function handleLoadMore() {
    if (!hasMore || loadingMore || loading) return;
    setLoadingMore(true);
    fetchOrders(filter, search, page + 1);
  }

  const ListFooter = loadingMore ? (
    <View style={styles.footerLoader}>
      <ActivityIndicator color={Colors.primary} size="small" />
    </View>
  ) : null;

  if (loading) return <LoadingView />;
  if (error)   return <ErrorView message={error} onRetry={() => fetchOrders(filter, search)} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ── Page header ── */}
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Orders</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{totalCount}</Text>
        </View>
      </View>

      {/* ── Search bar ── */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search order #, customer name…"
          placeholderTextColor={Colors.textPlaceholder}
          value={search}
          onChangeText={handleSearch}
          returnKeyType="search"
          onSubmitEditing={() => fetchOrders(filter, search, 1)}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => { setSearch(''); setOrders([]); setLoading(true); fetchOrders(filter, '', 1); }}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Filter chips ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.value}
            style={[styles.chip, filter === f.value && styles.chipActive]}
            onPress={() => handleFilterChange(f.value)}
          >
            <Text style={[styles.chipText, filter === f.value && styles.chipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Orders list ── */}
      <FlatList
        data={orders}
        keyExtractor={(o) => o.order_number}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchOrders(filter, search, 1); }}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="receipt-outline" size={48} color={Colors.border} />
            <Text style={styles.emptyText}>No orders found</Text>
          </View>
        }
        ListFooterComponent={ListFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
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
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  pageTitle: { ...Typography.h1, color: Colors.textPrimary },
  countBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  countText: { ...Typography.labelSm, color: Colors.primary },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.sm,
    height: 46,
    ...Shadow.xs,
  },
  searchIcon:  { marginRight: Spacing.sm },
  searchInput: { flex: 1, fontSize: 15, color: Colors.textPrimary },

  filterScroll:  { flexGrow: 0, marginBottom: Spacing.md },
  filterContent: { paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive:     { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText:       { ...Typography.labelSm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },

  list: { paddingHorizontal: Spacing.xl, paddingBottom: 32 },

  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  cardTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  orderMeta:  {},
  orderNum:   { ...Typography.labelLg, color: Colors.primary, marginBottom: 2 },
  date:       { ...Typography.caption, color: Colors.textMuted },
  cardDivider:{ height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  customerInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText:    { ...Typography.labelMd, color: Colors.primary },
  customerName:  { ...Typography.labelMd, color: Colors.textPrimary },
  customerPhone: { ...Typography.caption, color: Colors.textMuted },
  totalWrap:     { flexDirection: 'row', alignItems: 'center', gap: 2 },
  total:         { ...Typography.labelLg, color: Colors.success, fontWeight: '700' },

  emptyWrap: { alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { ...Typography.bodyMd, color: Colors.textMuted },

  footerLoader: { paddingVertical: Spacing.lg, alignItems: 'center' },
});
