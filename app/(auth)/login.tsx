import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { authApi } from '../../src/api/auth';
import { getErrorMessage } from '../../src/utils/helpers';
import Button from '../../src/components/ui/Button';
import Input from '../../src/components/ui/Input';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../src/theme';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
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

  async function handleRequestOtp() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await authApi.requestOtp(trimmed);
      if (result.cooldown_seconds > 0) startCooldown(result.cooldown_seconds);
      router.push({ pathname: '/otp' as never, params: { email: trimmed } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const canSend = !loading && cooldown === 0 && email.trim().includes('@');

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
          {/* Top decorative strip */}
          <View style={styles.topStrip}>
            <View style={styles.decoCircleLg} />
            <View style={styles.decoCircleSm} />
          </View>

          <View style={styles.body}>
            {/* Brand mark */}
            <View style={styles.logoWrap}>
              <View style={styles.logoInner}>
                <Ionicons name="storefront" size={32} color={Colors.textInverse} />
              </View>
            </View>

            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in to your vendor dashboard to manage your store
            </Text>

            {/* Card */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Email Address</Text>
              <Input
                placeholder="you@example.com"
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={handleRequestOtp}
                returnKeyType="send"
                editable={!loading}
                error={error || undefined}
                leftIcon={<Ionicons name="mail-outline" size={18} color={Colors.textMuted} />}
                containerStyle={{ marginBottom: 0 }}
              />

              <Button
                label={cooldown > 0 ? `Resend in ${cooldown}s` : 'Continue with OTP'}
                onPress={handleRequestOtp}
                loading={loading}
                disabled={!canSend}
                style={styles.cta}
              />
            </View>

            <View style={styles.footer}>
              <Ionicons name="shield-checkmark-outline" size={14} color={Colors.textMuted} />
              <Text style={styles.footnote}>  Secured with one-time password. No password needed.</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.bgApp },
  flex:    { flex: 1 },
  scroll:  { flexGrow: 1 },

  topStrip: {
    height: 220,
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },
  decoCircleLg: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.primaryDark,
    top: -120,
    right: -80,
    opacity: 0.6,
  },
  decoCircleSm: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primaryMid,
    bottom: -60,
    left: -40,
    opacity: 0.5,
  },

  body: { paddingHorizontal: Spacing.xl, marginTop: -60 },

  logoWrap: {
    alignSelf: 'center',
    marginBottom: Spacing.xl,
    ...Shadow.lg,
  },
  logoInner: {
    width: 72,
    height: 72,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.bgCard,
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
    paddingHorizontal: Spacing.lg,
  },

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
    marginBottom: Spacing.sm,
  },
  cta: { marginTop: Spacing.lg },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: Spacing.xxl,
  },
  footnote: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
