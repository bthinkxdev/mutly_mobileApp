import React from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle, TextStyle,
} from 'react-native';
import { Colors, Radius, Shadow, Typography } from '../../theme';

type Variant = 'primary' | 'danger' | 'ghost' | 'outline';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'sm' | 'md' | 'lg';
};

const VAR_CONFIG: Record<Variant, { bg: string; text: string; border?: string }> = {
  primary: { bg: Colors.primary,  text: Colors.textInverse },
  danger:  { bg: Colors.danger,   text: Colors.textInverse },
  ghost:   { bg: 'transparent',   text: Colors.primary },
  outline: { bg: 'transparent',   text: Colors.primary, border: Colors.primary },
};

const SIZE_CONFIG = {
  sm: { paddingVertical: 8,  paddingHorizontal: 16, fontSize: 13, borderRadius: Radius.xs },
  md: { paddingVertical: 13, paddingHorizontal: 20, fontSize: 15, borderRadius: Radius.sm },
  lg: { paddingVertical: 16, paddingHorizontal: 24, fontSize: 16, borderRadius: Radius.sm },
};

export default function Button({
  label, onPress, variant = 'primary', loading = false,
  disabled = false, style, textStyle, size = 'lg',
}: ButtonProps) {
  const cfg = VAR_CONFIG[variant];
  const sz  = SIZE_CONFIG[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: cfg.bg,
          paddingVertical: sz.paddingVertical,
          paddingHorizontal: sz.paddingHorizontal,
          borderRadius: sz.borderRadius,
          borderWidth: cfg.border ? 1.5 : 0,
          borderColor: cfg.border ?? 'transparent',
        },
        (variant === 'primary' || variant === 'danger') && !isDisabled && Shadow.colored(cfg.bg),
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={cfg.text} size="small" />
        : <Text style={[styles.label, { color: cfg.text, fontSize: sz.fontSize }, textStyle]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base:     { alignItems: 'center', justifyContent: 'center' },
  label:    { ...Typography.labelLg, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  pressed:  { opacity: 0.88, transform: [{ scale: 0.985 }] },
});
