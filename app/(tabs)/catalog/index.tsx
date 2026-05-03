import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../src/theme';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

type MenuItem = {
  label: string;
  description: string;
  icon: IoniconsName;
  route: string;
  colorIndex: number;
};

const MENU: MenuItem[] = [
  {
    label: 'Products',
    description: 'Manage your product listings, pricing, and availability',
    icon: 'cube-outline',
    route: '/(tabs)/catalog/products',
    colorIndex: 0,
  },
  {
    label: 'Categories',
    description: 'Organize products into browsable categories',
    icon: 'folder-outline',
    route: '/(tabs)/catalog/categories',
    colorIndex: 2,
  },
];

export default function CatalogHomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Catalog</Text>
        <Text style={styles.subtitle}>Manage your store content</Text>
      </View>

      <View style={styles.body}>
        {MENU.map((item) => {
          const palette = Colors.kpi[item.colorIndex];
          return (
            <TouchableOpacity
              key={item.label}
              style={styles.card}
              onPress={() => router.push(item.route as never)}
              activeOpacity={0.75}
            >
              {/* Decorative arc */}
              <View style={[styles.cardDeco, { backgroundColor: palette.bg + '15' }]} />

              <View style={[styles.iconWrap, { backgroundColor: palette.bg }]}>
                <Ionicons name={item.icon} size={26} color={Colors.textInverse} />
              </View>

              <View style={styles.cardText}>
                <Text style={styles.cardLabel}>{item.label}</Text>
                <Text style={styles.cardDesc}>{item.description}</Text>
              </View>

              <View style={[styles.chevronWrap, { backgroundColor: palette.bg + '15' }]}>
                <Ionicons name="chevron-forward" size={18} color={palette.bg} />
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Add Product shortcut */}
        <TouchableOpacity
          style={styles.addShortcut}
          onPress={() => router.push('/(tabs)/catalog/products/add' as never)}
          activeOpacity={0.75}
        >
          <View style={styles.addIconWrap}>
            <Ionicons name="add" size={22} color={Colors.primary} />
          </View>
          <Text style={styles.addText}>Add New Product</Text>
          <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },

  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  title:    { ...Typography.h1, color: Colors.textPrimary },
  subtitle: { ...Typography.bodyMd, color: Colors.textMuted, marginTop: 4 },

  body: { paddingHorizontal: Spacing.xl, gap: Spacing.md },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
    overflow: 'hidden',
    ...Shadow.md,
  },
  cardDeco: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    top: -40,
    right: -20,
  },
  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.sm,
  },
  cardText:  { flex: 1 },
  cardLabel: { ...Typography.h3, color: Colors.textPrimary, marginBottom: 4 },
  cardDesc:  { ...Typography.caption, color: Colors.textMuted, lineHeight: 16 },
  chevronWrap: {
    width: 32,
    height: 32,
    borderRadius: Radius.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },

  addShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginTop: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary + '30',
    borderStyle: 'dashed',
  },
  addIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.xs,
  },
  addText: { flex: 1, ...Typography.labelLg, color: Colors.primary },
});
