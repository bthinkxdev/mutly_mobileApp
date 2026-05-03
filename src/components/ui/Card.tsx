import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { Colors, Radius, Shadow, Spacing } from '../../theme';

type CardProps = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  padding?: number;
  variant?: 'default' | 'flush';
};

export default function Card({ children, style, padding = Spacing.lg, variant = 'default' }: CardProps) {
  return (
    <View style={[styles.card, variant === 'flush' && styles.flush, { padding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    ...Shadow.sm,
  },
  flush: {
    padding: 0,
    overflow: 'hidden',
  },
});
