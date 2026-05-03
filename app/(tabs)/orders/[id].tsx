import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ordersApi, OrderDetail, OrderStatus } from '../../../src/api/orders';
import { formatCurrency, formatDate, variantSnapshotLabel, getErrorMessage } from '../../../src/utils/helpers';
import StatusBadge from '../../../src/components/StatusBadge';
import LoadingView from '../../../src/components/LoadingView';
import ErrorView from '../../../src/components/ErrorView';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../src/theme';

const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed:    ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped:   ['delivered'],
  delivered: [],
  cancelled: [],
};

function SectionCard({ title, icon, children }: {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  children: React.ReactNode;
}) {
  return (
    <View style={sectionStyles.card}>
      <View style={sectionStyles.header}>
        <View style={sectionStyles.iconBox}>
          <Ionicons name={icon} size={16} color={Colors.primary} />
        </View>
        <Text style={sectionStyles.title}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: Radius.xs,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { ...Typography.labelLg, color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
});

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row:   { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, gap: Spacing.md },
  label: { ...Typography.bodySm, color: Colors.textMuted, flex: 1 },
  value: { ...Typography.bodySm, color: Colors.textPrimary, fontWeight: '500', flex: 2, textAlign: 'right' },
});

function TotalRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={totalStyles.row}>
      <Text style={[totalStyles.label, bold && totalStyles.bold]}>{label}</Text>
      <Text style={[totalStyles.value, bold && totalStyles.boldValue]}>{value}</Text>
    </View>
  );
}

const totalStyles = StyleSheet.create({
  row:       { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  label:     { ...Typography.bodyMd, color: Colors.textSecondary },
  value:     { ...Typography.bodyMd, color: Colors.textPrimary },
  bold:      { fontWeight: '700', color: Colors.textPrimary },
  boldValue: { fontWeight: '700', fontSize: 17, color: Colors.textPrimary },
});

export default function OrderDetailScreen() {
  const { id: orderNumber } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => { if (orderNumber) fetchOrder(); }, [orderNumber]);

  async function fetchOrder() {
    try {
      setError('');
      const result = await ordersApi.detail(orderNumber);
      setOrder(result);
      navigation.setOptions({ title: orderNumber });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(newStatus: OrderStatus) {
    if (!order) return;
    Alert.alert(
      'Update Status',
      `Mark order as "${newStatus}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setUpdating(true);
            try {
              const result = await ordersApi.updateStatus(order.order_number, newStatus);
              setOrder((prev) => prev ? { ...prev, status: result.status } : prev);
            } catch (err) {
              Alert.alert('Error', getErrorMessage(err));
            } finally {
              setUpdating(false);
            }
          },
        },
      ],
    );
  }

  if (loading) return <LoadingView />;
  if (error || !order) return <ErrorView message={error || 'Order not found'} onRetry={fetchOrder} />;

  const nextStatuses = STATUS_TRANSITIONS[order.status] ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Order Hero Card ── */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.orderNum}>{order.order_number}</Text>
              <Text style={styles.orderDate}>Placed on {formatDate(order.created_at)}</Text>
            </View>
            <StatusBadge status={order.status} />
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroBottom}>
            <View>
              <Text style={styles.heroLabel}>Payment</Text>
              <Text style={styles.heroValue}>
                {order.payment.method} · <Text style={{ color: order.payment.status === 'paid' ? Colors.success : Colors.warning }}>{order.payment.status}</Text>
              </Text>
            </View>
            <View style={styles.totalPill}>
              <Text style={styles.totalPillText}>{formatCurrency(order.total)}</Text>
            </View>
          </View>
        </View>

        {/* ── Delivery Address ── */}
        <SectionCard title="Delivery Address" icon="location-outline">
          <InfoRow label="Name"    value={order.address.full_name} />
          <InfoRow label="Phone"   value={order.address.phone} />
          <InfoRow label="Address" value={order.address.address_line} />
          <InfoRow label="City"    value={`${order.address.city}, ${order.address.state}`} />
          <InfoRow label="PIN"     value={order.address.pincode} />
        </SectionCard>

        {/* ── Items ── */}
        <SectionCard title={`Items (${order.items.length})`} icon="cube-outline">
          {order.items.map((item) => {
            const variantLabel = variantSnapshotLabel(item.variant_snapshot);
            return (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemQtyBadge}>
                  <Text style={styles.itemQtyText}>×{item.quantity}</Text>
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.product_name}</Text>
                  {variantLabel ? (
                    <Text style={styles.itemVariant}>{variantLabel}</Text>
                  ) : null}
                </View>
                <Text style={styles.itemPrice}>{formatCurrency(item.line_total)}</Text>
              </View>
            );
          })}

          <View style={styles.totalDivider} />
          <TotalRow label="Subtotal" value={formatCurrency(order.subtotal)} />
          <TotalRow label="Shipping" value={formatCurrency(order.shipping)} />
          {parseFloat(order.gst_total) > 0 && (
            <TotalRow label="GST" value={formatCurrency(order.gst_total)} />
          )}
          <View style={styles.totalDivider} />
          <TotalRow label="Total" value={formatCurrency(order.total)} bold />
        </SectionCard>

        {/* ── Shipment ── */}
        {order.shipment && (
          <SectionCard title="Shipment" icon="car-outline">
            {order.shipment.courier_name && (
              <InfoRow label="Courier" value={order.shipment.courier_name} />
            )}
            {order.shipment.awb_code && (
              <InfoRow label="AWB" value={order.shipment.awb_code} />
            )}
            {order.shipment.current_status && (
              <InfoRow label="Status" value={order.shipment.current_status} />
            )}
            {order.shipment.is_cancelled && (
              <Text style={styles.cancelledText}>Shipment Cancelled</Text>
            )}
          </SectionCard>
        )}

        {/* ── Status Actions ── */}
        {nextStatuses.length > 0 && (
          <View style={styles.actionsCard}>
            <Text style={styles.actionsTitle}>Update Status</Text>
            {updating && (
              <ActivityIndicator color={Colors.primary} style={{ marginBottom: Spacing.md }} />
            )}
            <View style={styles.actionsRow}>
              {nextStatuses.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.actionBtn,
                    s === 'cancelled' ? styles.actionBtnDanger : styles.actionBtnPrimary,
                    updating && styles.actionBtnDisabled,
                  ]}
                  onPress={() => handleStatusUpdate(s)}
                  disabled={updating}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={s === 'cancelled' ? 'close-circle-outline' : 'checkmark-circle-outline'}
                    size={16}
                    color={Colors.textInverse}
                  />
                  <Text style={styles.actionBtnText}>Mark {s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.bgApp },
  content: { padding: Spacing.lg, paddingBottom: 40 },

  heroCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  heroTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  orderNum:   { ...Typography.h2, color: Colors.primary },
  orderDate:  { ...Typography.caption, color: Colors.textMuted, marginTop: 4 },
  heroDivider:{ height: 1, backgroundColor: Colors.border, marginBottom: Spacing.md },
  heroBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel:  { ...Typography.caption, color: Colors.textMuted, marginBottom: 2 },
  heroValue:  { ...Typography.labelMd, color: Colors.textPrimary },
  totalPill: {
    backgroundColor: Colors.successBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  totalPillText: { ...Typography.h3, color: Colors.success, fontWeight: '700' },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  itemQtyBadge: {
    width: 30,
    height: 30,
    borderRadius: Radius.xs,
    backgroundColor: Colors.bgInput,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemQtyText: { ...Typography.labelMd, color: Colors.textSecondary },
  itemInfo:    { flex: 1 },
  itemName:    { ...Typography.labelMd, color: Colors.textPrimary },
  itemVariant: { ...Typography.caption, color: Colors.textMuted, marginTop: 2 },
  itemPrice:   { ...Typography.labelLg, color: Colors.textPrimary, fontWeight: '700' },

  totalDivider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },

  cancelledText: { ...Typography.labelMd, color: Colors.danger, marginTop: Spacing.sm },

  actionsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    ...Shadow.sm,
  },
  actionsTitle: {
    ...Typography.labelLg,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.sm,
    flex: 1,
    justifyContent: 'center',
  },
  actionBtnPrimary:  { backgroundColor: Colors.primary },
  actionBtnDanger:   { backgroundColor: Colors.danger },
  actionBtnDisabled: { opacity: 0.5 },
  actionBtnText:     { ...Typography.labelMd, color: Colors.textInverse, textTransform: 'capitalize' },
});
