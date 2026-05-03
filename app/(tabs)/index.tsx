import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, RefreshControl,
  StyleSheet, TouchableOpacity, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { dashboardApi, DashboardSummary } from '../../src/api/dashboard';
import { useAuthStore } from '../../src/store/auth';
import { formatCurrency, getErrorMessage } from '../../src/utils/helpers';
import SummaryCard from '../../src/components/SummaryCard';
import LoadingView from '../../src/components/LoadingView';
import ErrorView from '../../src/components/ErrorView';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../src/theme';

const { width } = Dimensions.get('window');
const CARD_W = (width - Spacing.xl * 2 - Spacing.md) / 2;

type KpiDef = {
  label: string;
  getValue: (d: DashboardSummary) => string | number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  colorIndex: number;
};

const KPI_DEFS: KpiDef[] = [
  { label: 'Orders Today',   getValue: (d) => d.orders.today,                         icon: 'receipt-outline',       colorIndex: 0 },
  { label: 'Revenue Today',  getValue: (d) => formatCurrency(d.revenue.today),         icon: 'cash-outline',          colorIndex: 1 },
  { label: 'Pending Orders', getValue: (d) => d.pending_orders,                        icon: 'time-outline',          colorIndex: 3 },
  { label: 'Low Stock',      getValue: (d) => d.low_stock_count,                       icon: 'warning-outline',       colorIndex: 4 },
  { label: 'Week Orders',    getValue: (d) => d.orders.week,                           icon: 'trending-up-outline',   colorIndex: 2 },
  { label: 'Week Revenue',   getValue: (d) => formatCurrency(d.revenue.week),          icon: 'wallet-outline',        colorIndex: 5 },
];

function StatRow({ icon, label, value, color }: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string; value: string | number; color: string;
}) {
  return (
    <View style={statStyles.row}>
      <View style={[statStyles.iconBox, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={statStyles.label}>{label}</Text>
      <Text style={[statStyles.value, { color }]}>{value}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  row:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
  iconBox: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  label:   { flex: 1, ...Typography.bodySm, color: Colors.textSecondary },
  value:   { ...Typography.labelLg, fontWeight: '700' },
});

export default function DashboardScreen() {
  const { vendor, logout } = useAuthStore();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  async function fetchSummary() {
    try {
      setError('');
      const result = await dashboardApi.summary();
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(useCallback(() => { fetchSummary(); }, []));

  if (loading) return <LoadingView />;
  if (error)   return <ErrorView message={error} onRetry={fetchSummary} />;

  const firstName = vendor?.full_name?.split(' ')[0] ?? 'Admin';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchSummary(); }}
            tintColor={Colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.vendorName}>{firstName}</Text>
            {vendor?.store_name ? (
              <Text style={styles.storeName}>{vendor.store_name}</Text>
            ) : null}
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn} hitSlop={8}>
            <Ionicons name="log-out-outline" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {data && (
          <>
            {/* ── KPI Grid ── */}
            <Text style={styles.sectionTitle}>Overview</Text>
            <View style={styles.kpiGrid}>
              {KPI_DEFS.map((kpi) => (
                <View key={kpi.label} style={{ width: CARD_W }}>
                  <SummaryCard
                    label={kpi.label}
                    value={kpi.getValue(data)}
                    icon={kpi.icon}
                    colorIndex={kpi.colorIndex}
                    halfWidth
                  />
                </View>
              ))}
            </View>

            {/* ── Inventory Alerts ── */}
            <Text style={styles.sectionTitle}>Inventory Alerts</Text>
            <View style={styles.alertCard}>
              <StatRow
                icon="alert-circle-outline"
                label="Out of Stock"
                value={data.out_of_stock_count}
                color={Colors.danger}
              />
              <View style={styles.divider} />
              <StatRow
                icon="warning-outline"
                label="Low Stock Items"
                value={data.low_stock_count}
                color={Colors.warning}
              />
              <View style={styles.divider} />
              <StatRow
                icon="cube-outline"
                label="Total Products"
                value={data.total_products}
                color={Colors.primary}
              />
            </View>

            {/* ── Quick Actions ── */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsRow}>
              {[
                { icon: 'receipt-outline' as const,    label: 'New Orders',    color: Colors.kpi[0].bg },
                { icon: 'cube-outline' as const,       label: 'Add Product',   color: Colors.kpi[2].bg },
                { icon: 'bar-chart-outline' as const,  label: 'Reports',       color: Colors.kpi[5].bg },
              ].map((action) => (
                <View key={action.label} style={[styles.actionCard, Shadow.sm]}>
                  <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                    <Ionicons name={action.icon} size={22} color={action.color} />
                  </View>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.bgApp },
  scroll: { padding: Spacing.xl, paddingBottom: 40 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xxl,
  },
  headerLeft: { flex: 1 },
  greeting:   { ...Typography.bodySm, color: Colors.textMuted, marginBottom: 2 },
  vendorName: { ...Typography.displayMd, color: Colors.textPrimary },
  storeName:  { ...Typography.labelMd, color: Colors.primary, marginTop: 2 },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.sm,
  },

  sectionTitle: {
    ...Typography.labelLg,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
  },

  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },

  alertCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.xl,
    ...Shadow.sm,
  },
  divider: { height: 1, backgroundColor: Colors.border },

  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: { ...Typography.labelSm, color: Colors.textSecondary, textAlign: 'center' },
});
