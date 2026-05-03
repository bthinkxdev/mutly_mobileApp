import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { authApi } from '../../src/api/auth';
import { useAuthStore } from '../../src/store/auth';
import { getErrorMessage } from '../../src/utils/helpers';
import Button from '../../src/components/ui/Button';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../src/theme';

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const router = useRouter();
  const { login } = useAuthStore();

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const inputs = useRef<Array<TextInput | null>>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setTimeout(() => inputs.current[0]?.focus(), 100);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  function startCooldown(seconds: number) {
    setCooldown(seconds);
    timerRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) { clearInterval(timerRef.current!); return 0; }
        return prev - 1;
      });
    }, 1000);
  }

  function handleChange(text: string, index: number) {
    if (!/^\d*$/.test(text)) return;
    const updated = [...otp];
    updated[index] = text;
    setOtp(updated);
    setError('');
    if (text && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
    if (text && index === OTP_LENGTH - 1) {
      const full = [...updated].join('');
      if (full.length === OTP_LENGTH) handleVerify(full);
    }
  }

  function handleKeyPress(key: string, index: number) {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

  async function handleVerify(codeOverride?: string) {
    const code = codeOverride ?? otp.join('');
    if (code.length < OTP_LENGTH) { setError('Enter the complete 6-digit OTP.'); return; }
    if (!email) return;
    setLoading(true);
    setError('');
    try {
      const result = await authApi.verifyOtp(email, code);
      await login(result.vendor, { access: result.access, refresh: result.refresh });
    } catch (err) {
      setError(getErrorMessage(err));
      setOtp(Array(OTP_LENGTH).fill(''));
      setTimeout(() => inputs.current[0]?.focus(), 50);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!email || cooldown > 0) return;
    try {
      const result = await authApi.requestOtp(email);
      startCooldown(result.cooldown_seconds || 60);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const allFilled = otp.every(Boolean);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header bar */}
          <View style={styles.navBar}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <Ionicons name="chevron-back" size={20} color={Colors.primary} />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            {/* Icon */}
            <View style={styles.iconWrap}>
              <Ionicons name="mail" size={34} color={Colors.primary} />
            </View>

            <Text style={styles.title}>Check your inbox</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to{'\n'}
              <Text style={styles.emailHighlight}>{email}</Text>
            </Text>

            {/* OTP Card */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Verification Code</Text>

              <View style={styles.otpRow}>
                {otp.map((digit, i) => (
                  <TextInput
                    key={i}
                    ref={(ref) => { inputs.current[i] = ref; }}
                    style={[
                      styles.otpBox,
                      digit ? styles.otpBoxFilled : null,
                      error ? styles.otpBoxError : null,
                    ]}
                    value={digit}
                    onChangeText={(t) => handleChange(t, i)}
                    onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                    keyboardType="number-pad"
                    maxLength={1}
                    textAlign="center"
                    selectTextOnFocus
                    editable={!loading}
                  />
                ))}
              </View>

              {error ? (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle" size={14} color={Colors.danger} />
                  <Text style={styles.errorText}> {error}</Text>
                </View>
              ) : null}

              <Button
                label="Verify Code"
                onPress={() => handleVerify()}
                loading={loading}
                disabled={!allFilled || loading}
                style={styles.cta}
              />
            </View>

            {/* Resend */}
            <View style={styles.resendRow}>
              <Text style={styles.resendLabel}>Didn't receive the code? </Text>
              <Pressable onPress={handleResend} disabled={cooldown > 0}>
                <Text style={[styles.resendLink, cooldown > 0 && styles.resendDisabled]}>
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.bgApp },
  flex:   { flex: 1 },
  scroll: { flexGrow: 1 },

  navBar: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  backBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  backText: { ...Typography.bodyMd, color: Colors.primary, fontWeight: '600' },

  body: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xxl },

  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: Radius.xl,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.xl,
    ...Shadow.sm,
  },

  title: {
    ...Typography.displayMd,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xxl,
  },
  emailHighlight: { color: Colors.textPrimary, fontWeight: '700' },

  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadow.md,
    marginBottom: Spacing.xl,
  },
  cardLabel: {
    ...Typography.labelMd,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },

  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 60,
    backgroundColor: Colors.bgInput,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  otpBoxFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
    color: Colors.primaryDark,
  },
  otpBoxError: {
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerBg,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  errorText: {
    ...Typography.labelSm,
    color: Colors.danger,
  },

  cta: { marginTop: Spacing.sm },

  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: Spacing.xxl,
  },
  resendLabel:    { ...Typography.bodySm, color: Colors.textMuted },
  resendLink:     { ...Typography.bodySm, color: Colors.primary, fontWeight: '700' },
  resendDisabled: { color: Colors.textMuted },
});
