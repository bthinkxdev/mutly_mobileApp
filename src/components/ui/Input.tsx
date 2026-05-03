import React, { useState } from 'react';
import {
  View, TextInput, Text, StyleSheet, ViewStyle, TextInputProps,
} from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../theme';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
};

export default function Input({
  label, error, leftIcon, rightIcon, containerStyle, style, ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[
        styles.box,
        focused && styles.boxFocused,
        error  && styles.boxError,
      ]}>
        {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
        <TextInput
          style={[styles.input, leftIcon ? styles.inputWithLeft : null, style]}
          placeholderTextColor={Colors.textPlaceholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />
        {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: Spacing.md },
  label: {
    ...Typography.labelMd,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgInput,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    minHeight: 52,
  },
  boxFocused: {
    borderColor: Colors.borderFocus,
    backgroundColor: Colors.bgInputFocused,
  },
  boxError: {
    borderColor: Colors.borderError,
    backgroundColor: '#FFF5F5',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.textPrimary,
    paddingVertical: Spacing.sm,
  },
  inputWithLeft: { marginLeft: Spacing.sm },
  iconLeft:  { marginRight: 2 },
  iconRight: { marginLeft: Spacing.sm },
  error: {
    ...Typography.labelSm,
    color: Colors.danger,
    marginTop: Spacing.xs,
    marginLeft: 2,
  },
});
