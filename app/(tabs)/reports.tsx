import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, FlatList,
  RefreshControl, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  reportsApi, ReportFilters, ReportSummary,
  ReportOrder, ReportProduct, ReportCustomer,
} from '../../src/api/reports';
import { formatCurrency, formatDate, getErrorMessage } from '../../src/utils/helpers';
import LoadingView from '../../src/components/LoadingView';
import ErrorView from '../../src/components/ErrorView';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../src/theme';

type Tab    = 'summary' | 'orders' | 'products' | 'customers';
type Preset = ReportFilters['date_preset'];

const TABS: Array<{ key: Tab; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }> = [
  { key: 'summary',   label: 'Summary',   icon: 'stats-chart-outline' },
  { key: 'orders',    label: 'Orders',    icon: 'receipt-outline' },
  { key: 'products',  label: 'Products',  icon: 'cube-outline' },
  { key: 'customers', label: 'Customers', icon: 'people-outline' },
];

const PRESETS: Array<{ key: Preset; label: string }> = [
  { key: 'today',      label: 'Today' },
  { key: 'this_week',  label: 'This Week' },
  { key: 'this_month', label: 'Month' },
];

function MetricCard({ label, value, icon, colorIndex }: {
  label: string; value: string | number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  colorIndex: number;
}) {
  const palette = Colors.kpi[colorIndex % Colors.kpi.length];
  return (
    <View style={[metricStyles.card, { backgroundColor: palette.bg }, Shadow.colored(palette.bg)]}>
      <View style={metricStyles.deco} />
      <View style={[metricStyles.iconWrap, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
        <Ionicons name={icon} size={18} color={Colors.textInverse} />
      </View>
      <Text style={metricStyles.value} numberOfLines={1}>{value}</Text>
      <Text style={metricStyles.label}>{label}</Text>
    </View>
  );
}

const metricStyles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    overflow: 'hidden',
    minHeight: 100,
  },
  deco: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.15)',
    top: -25,
    right: -20,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radius.xs,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  value: { ...Typography.h2, color: Colors.textInverse, marginBottom: 2 },
  label: { ...Typography.caption, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: 0.4 },
});

function ListRow({ children }: { children: React.ReactNode }) {
  return <View style={rowStyles.row}>{children}</View>;
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadow.xs,
  },
});

export default function ReportsScreen() {
  const [tab, setTab]       = useState<Tab>('summary');
  const [preset, setPreset] = useState<Preset>('this_month');
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [summary,   setSummary]   = useState<ReportSummary | null>(null);
  const [orders,    setOrders]    = useState<ReportOrder[]>([]);
  const [products,  setProducts]  = useState<ReportProduct[]>([]);
  const [customers, setCustomers] = useState<ReportCustomer[]>([]);

  async function fetchData(activeTab = tab, activePreset = preset) {
    try {
      setError('');
      const filters: ReportFilters = { date_preset: activePreset };
      if (activeTab === 'summary') {
        setSummary(await reportsApi.summary(filters));
      } else if (activeTab === 'orders') {
        setOrders((await reportsApi.orders(filters)).data ?? []);
      } else if (activeTab === 'products') {
        setProducts((await reportsApi.products(filters)).data ?? []);
      } else {
        setCustomers((await reportsApi.customers(filters)).data ?? []);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(useCallback(() => { setLoading(true); fetchData(); }, [tab, preset]));

  function switchTab(t: Tab)     { setTab(t);     setLoading(true); setError(''); }
  function switchPreset(p: Preset) { setPreset(p); setLoading(true); setError(''); }

  const Header = (
    <View style={styles.controls}>
      {/* Tab row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabRow}
      >
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
            onPress={() => switchTab(t.key)}
          >
            <Ionicons
              name={t.icon}
              size={14}
              color={tab === t.key ? Colors.textInverse : Colors.textMuted}
            />
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Preset chips */}
      <View style={styles.presetRow}>
        {PRESETS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[styles.presetChip, preset === p.key && styles.presetChipActive]}
            onPress={() => switchPreset(p.key)}
          >
            <Text style={[styles.presetText, preset === p.key && styles.presetTextActive]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.headerSection}>
          <Text style={styles.pageTitle}>Reports</Text>
        </View>
        {Header}
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.headerSection}>
          <Text style={styles.pageTitle}>Reports</Text>
        </View>
        {Header}
        <ErrorView message={error} onRetry={() => fetchData()} />
      </SafeAreaView>
    );
  }

  // ── Summary tab ──
  if (tab === 'summary') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchData(); }}
              tintColor={Colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerSection}>
            <Text style={styles.pageTitle}>Reports</Text>
          </View>
          {Header}

          {summary && (
            <>
              <View style={styles.metricsGrid}>
                <MetricCard label="Total Orders"  value={summary.total_orders}                       icon="receipt-outline"  colorIndex={0} />
                <MetricCard label="Total Revenue" value={formatCurrency(summary.total_revenue)}      icon="cash-outline"     colorIndex={1} />
              </View>
              <View style={styles.metricsGrid}>
                <MetricCard label="Avg Order"     value={formatCurrency(summary.avg_order_value)}    icon="trending-up-outline" colorIndex={3} />
                {summary.top_product_name ? (
                  <View style={styles.topProductCard}>
                    <Text style={styles.tpLabel}>Top Product</Text>
                    <Text style={styles.tpName} numberOfLines={2}>{summary.top_product_name}</Text>
                    <View style={styles.tpBadge}>
                      <Ionicons name="trophy-outline" size={12} color={Colors.warning} />
                      <Text style={styles.tpBadgeText}>Best Seller</Text>
                    </View>
                  </View>
                ) : <View style={{ flex: 1 }} />}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Orders tab ──
  if (tab === 'orders') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <FlatList
          data={orders}
          keyExtractor={(o) => o.order_number}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchData(); }}
              tintColor={Colors.primary}
            />
          }
          ListHeaderComponent={
            <>
              <View style={styles.headerSection}>
                <Text style={styles.pageTitle}>Reports</Text>
              </View>
              {Header}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>No orders in this period.</Text>}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ListRow>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowPrimary}>{item.order_number}</Text>
                <Text style={styles.rowSub}>{formatDate(item.created_at)} · {item.payment_method}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.rowAmount}>{formatCurrency(item.total)}</Text>
                <View style={[styles.statusPill, { backgroundColor: Colors.primaryLight }]}>
                  <Text style={[styles.statusPillText, { color: Colors.primary }]}>
                    {item.status}
                  </Text>
                </View>
              </View>
            </ListRow>
          )}
        />
      </SafeAreaView>
    );
  }

  // ── Products tab ──
  if (tab === 'products') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <FlatList
          data={products}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchData(); }}
              tintColor={Colors.primary}
            />
          }
          ListHeaderComponent={
            <>
              <View style={styles.headerSection}>
                <Text style={styles.pageTitle}>Reports</Text>
              </View>
              {Header}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>No product data yet.</Text>}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <ListRow>
              <View style={[styles.rankBadge, { backgroundColor: index < 3 ? Colors.warning + '20' : Colors.bgInput }]}>
                <Text style={[styles.rankText, { color: index < 3 ? Colors.warning : Colors.textMuted }]}>
                  #{index + 1}
                </Text>
              </View>
              <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                <Text style={styles.rowPrimary}>{item.name}</Text>
                <Text style={styles.rowSub}>{item.category} · {item.units_sold} units sold</Text>
              </View>
              <Text style={styles.rowAmount}>{formatCurrency(item.revenue)}</Text>
            </ListRow>
          )}
        />
      </SafeAreaView>
    );
  }

  // ── Customers tab ──
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={customers}
        keyExtractor={(c) => String(c.id)}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchData(); }}
            tintColor={Colors.primary}
          />
        }
        ListHeaderComponent={
          <>
            <View style={styles.headerSection}>
              <Text style={styles.pageTitle}>Reports</Text>
            </View>
            {Header}
          </>
        }
        ListEmptyComponent={<Text style={styles.empty}>No customer data yet.</Text>}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ListRow>
            <View style={styles.customerAvatar}>
              <Text style={styles.avatarInitial}>
                {item.first_name?.[0]?.toUpperCase() ?? '?'}
              </Text>
            </View>
            <View style={{ flex: 1, marginLeft: Spacing.sm }}>
              <Text style={styles.rowPrimary}>{item.first_name} {item.last_name}</Text>
              <Text style={styles.rowSub}>{item.email} · {item.order_count} orders</Text>
            </View>
            <Text style={styles.rowAmount}>{formatCurrency(item.total_spent)}</Text>
          </ListRow>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },

  headerSection: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  pageTitle: { ...Typography.h1, color: Colors.textPrimary },

  scrollContent: { paddingBottom: 32 },

  controls: {
    backgroundColor: Colors.bgApp,
    paddingBottom: Spacing.md,
  },
  tabRow: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText:       { ...Typography.labelSm, color: Colors.textMuted },
  tabTextActive: { color: Colors.textInverse },

  presetRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  presetChip: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetChipActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  presetText:       { ...Typography.labelSm, color: Colors.textSecondary },
  presetTextActive: { color: Colors.primary },

  metricsGrid: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },

  topProductCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    justifyContent: 'space-between',
    ...Shadow.sm,
  },
  tpLabel:     { ...Typography.caption, color: Colors.textMuted, marginBottom: 4 },
  tpName:      { ...Typography.labelLg, color: Colors.textPrimary, flex: 1 },
  tpBadge:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.sm },
  tpBadgeText: { ...Typography.caption, color: Colors.warning, fontWeight: '600' },

  rowPrimary: { ...Typography.labelMd, color: Colors.textPrimary, marginBottom: 2 },
  rowSub:     { ...Typography.caption, color: Colors.textMuted },
  rowAmount:  { ...Typography.labelLg, color: Colors.success, fontWeight: '700' },

  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    marginTop: 4,
  },
  statusPillText: { ...Typography.caption, textTransform: 'capitalize', fontWeight: '600' },

  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: Radius.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: { ...Typography.labelSm },

  customerAvatar: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: { ...Typography.labelLg, color: Colors.primary },

  empty: { ...Typography.bodyMd, color: Colors.textMuted, textAlign: 'center', paddingTop: 60, paddingHorizontal: Spacing.xl },
});
