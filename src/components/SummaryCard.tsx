import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, Spacing, Typography } from '../theme';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  label: string;
  value: string | number;
  icon?: IoniconsName;
  colorIndex?: number;
  halfWidth?: boolean;
};

export default function SummaryCard({
  label, value, icon = 'stats-chart-outline', colorIndex = 0, halfWidth = false,
}: Props) {
  const palette = Colors.kpi[colorIndex % Colors.kpi.length];

  return (
    <View style={[styles.card, halfWidth && styles.half, { backgroundColor: palette.bg }, Shadow.colored(palette.bg)]}>
      {/* Decorative circle */}
      <View style={[styles.deco, { backgroundColor: palette.shade }]} />

      <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
        <Ionicons name={icon} size={20} color={Colors.textInverse} />
      </View>

      <Text style={styles.value} numberOfLines={1}>{value}</Text>
      <Text style={styles.label} numberOfLines={2}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    flex: 1,
  },
  half: {
    marginHorizontal: Spacing.xs,
  },
  deco: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    top: -30,
    right: -30,
    opacity: 0.4,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: Radius.xs,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  value: {
    ...Typography.h1,
    color: Colors.textInverse,
    marginBottom: 4,
  },
  label: {
    ...Typography.labelSm,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
