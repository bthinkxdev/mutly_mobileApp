import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/auth';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../src/theme';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

type MenuItem = { label: string; icon: IoniconsName; route: string; description?: string };

const STORE_MENU: MenuItem[] = [
  { label: 'Profile',          icon: 'person-outline',    route: '/(tabs)/settings/profile',  description: 'Name, contact info' },
  { label: 'Pickup Address',   icon: 'location-outline',  route: '/(tabs)/settings/address',  description: 'Store pickup location' },
  { label: 'Shipping Config',  icon: 'car-outline',       route: '/(tabs)/settings/shipping', description: 'Delivery zones & rates' },
];

function SettingsRow({ item, isLast, onPress }: { item: MenuItem; isLast: boolean; onPress: () => void }) {
  return (
    <>
      <TouchableOpacity style={styles.settingsRow} onPress={onPress} activeOpacity={0.7}>
        <View style={styles.rowIconWrap}>
          <Ionicons name={item.icon} size={19} color={Colors.primary} />
        </View>
        <View style={styles.rowText}>
          <Text style={styles.rowLabel}>{item.label}</Text>
          {item.description ? (
            <Text style={styles.rowDesc}>{item.description}</Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      </TouchableOpacity>
      {!isLast && <View style={styles.rowDivider} />}
    </>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { logout, vendor } = useAuthStore();

  function handleLogout() {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ],
    );
  }

  const initial = vendor?.full_name?.[0]?.toUpperCase() ?? 'V';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Page title */}
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Settings</Text>
        </View>

        {/* ── Profile hero card ── */}
        {vendor && (
          <View style={styles.profileCard}>
            {/* Gradient-ish background */}
            <View style={styles.profileCardBg} />

            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initial}</Text>
              </View>
              <View style={styles.onlineDot} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{vendor.full_name}</Text>
              <Text style={styles.profileStore}>{vendor.store_name}</Text>
              <View style={styles.emailRow}>
                <Ionicons name="mail-outline" size={13} color={Colors.textMuted} />
                <Text style={styles.profileEmail}>{vendor.email}</Text>
              </View>
            </View>
          </View>
        )}

        {/* ── Store settings section ── */}
        <Text style={styles.sectionLabel}>Store Settings</Text>
        <View style={styles.settingsCard}>
          {STORE_MENU.map((item, idx) => (
            <SettingsRow
              key={item.label}
              item={item}
              isLast={idx === STORE_MENU.length - 1}
              onPress={() => router.push(item.route as never)}
            />
          ))}
        </View>

        {/* ── App info section ── */}
        <Text style={styles.sectionLabel}>App</Text>
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.settingsRow} activeOpacity={0.7}>
            <View style={styles.rowIconWrap}>
              <Ionicons name="information-circle-outline" size={19} color={Colors.textSecondary} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>App Version</Text>
            </View>
            <Text style={styles.rowVersion}>1.0.0</Text>
          </TouchableOpacity>
        </View>

        {/* ── Logout ── */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <View style={styles.logoutIconWrap}>
            <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
          </View>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.footerNote}>
          Vendor Admin · {vendor?.store_name ?? 'Your Store'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.bgApp },
  scroll: { paddingBottom: 48 },

  pageHeader: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  pageTitle: { ...Typography.h1, color: Colors.textPrimary },

  profileCard: {
    marginHorizontal: Spacing.xl,
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.xxl,
    overflow: 'hidden',
    ...Shadow.colored(Colors.primary),
  },
  profileCardBg: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.primaryDark,
    top: -80,
    right: -60,
    opacity: 0.5,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText: { ...Typography.h2, color: Colors.textInverse, fontWeight: '700' },
  onlineDot: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.success,
    bottom: 2,
    right: 2,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  profileInfo:  { flex: 1 },
  profileName:  { ...Typography.h3, color: Colors.textInverse, marginBottom: 2 },
  profileStore: { ...Typography.labelMd, color: 'rgba(255,255,255,0.8)', marginBottom: 6 },
  emailRow:     { flexDirection: 'row', alignItems: 'center', gap: 4 },
  profileEmail: { ...Typography.caption, color: 'rgba(255,255,255,0.7)', flex: 1 },

  sectionLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },

  settingsCard: {
    marginHorizontal: Spacing.xl,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    marginBottom: Spacing.xl,
    ...Shadow.sm,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    gap: Spacing.md,
  },
  rowIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.xs,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowText:    { flex: 1 },
  rowLabel:   { ...Typography.labelMd, color: Colors.textPrimary },
  rowDesc:    { ...Typography.caption, color: Colors.textMuted, marginTop: 2 },
  rowDivider: { height: 1, backgroundColor: Colors.border, marginLeft: 68 },
  rowVersion: { ...Typography.caption, color: Colors.textMuted },

  logoutBtn: {
    marginHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.dangerBg,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.danger + '30',
    ...Shadow.xs,
  },
  logoutIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.xs,
    backgroundColor: Colors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.xs,
  },
  logoutText: { ...Typography.labelLg, color: Colors.danger, flex: 1 },

  footerNote: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
});
