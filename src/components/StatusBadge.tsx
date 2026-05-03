import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { OrderStatus } from '../api/orders';
import { Colors, Radius, Typography } from '../theme';

const STATUS_CONFIG: Record<OrderStatus, { bg: string; text: string; dot: string; label: string }> = {
  placed:    { ...Colors.statusPlaced,    label: 'Placed' },
  confirmed: { ...Colors.statusConfirmed, label: 'Confirmed' },
  shipped:   { ...Colors.statusShipped,   label: 'Shipped' },
  delivered: { ...Colors.statusDelivered, label: 'Delivered' },
  cancelled: { ...Colors.statusCancelled, label: 'Cancelled' },
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_CONFIG[status] ?? { bg: '#F1F5F9', text: Colors.textSecondary, dot: Colors.textMuted, label: status };
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <View style={[styles.dot, { backgroundColor: cfg.dot }]} />
      <Text style={[styles.text, { color: cfg.text }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    gap: 5,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    ...Typography.labelSm,
  },
});
