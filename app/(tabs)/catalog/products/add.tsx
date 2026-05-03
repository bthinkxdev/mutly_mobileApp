import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { catalogApi, Category } from '../../../../src/api/catalog';
import { getErrorMessage } from '../../../../src/utils/helpers';
import { Colors, Radius, Spacing, Typography } from '../../../../src/theme';

export default function AddProductScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [baseMrp, setBaseMrp] = useState('');
  const [baseStock, setBaseStock] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [usesVariantFlow, setUsesVariantFlow] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isGstApplicable, setIsGstApplicable] = useState(false);
  const [gstPercentage, setGstPercentage] = useState('');
  const [hsnCode, setHsnCode] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('');
  const [supplier, setSupplier] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    catalogApi.listCategories().then(setCategories).catch(() => {});
  }, []);

  async function handleSave() {
    if (!name.trim()) return Alert.alert('Error', 'Product name is required.');
    if (!basePrice.trim() || isNaN(Number(basePrice))) return Alert.alert('Error', 'Enter a valid base price.');
    if (!categoryId) return Alert.alert('Error', 'Select a category.');
    if (isGstApplicable && (!gstPercentage || isNaN(Number(gstPercentage)))) {
      return Alert.alert('Error', 'Enter a valid GST percentage.');
    }

    setSaving(true);
    try {
      const product = await catalogApi.createProduct({
        name: name.trim(),
        brand: brand.trim() || undefined,
        description: description.trim() || undefined,
        category: categoryId,
        base_price: basePrice,
        base_mrp: baseMrp || undefined,
        base_stock: !usesVariantFlow && baseStock ? Number(baseStock) : undefined,
        uses_variant_flow: usesVariantFlow,
        is_active: isActive,
        is_featured: isFeatured,
        is_bestseller: isBestseller,
        is_gst_applicable: isGstApplicable,
        gst_percentage: isGstApplicable ? gstPercentage : undefined,
        hsn_code: hsnCode.trim() || undefined,
        low_stock_threshold: lowStockThreshold ? Number(lowStockThreshold) : undefined,
        supplier: supplier.trim() || undefined,
      });
      // For variant-flow products, go to edit screen so variants can be added immediately
      if (usesVariantFlow) {
        router.replace(`/(tabs)/catalog/products/${product.id}` as never);
      } else {
        router.back();
      }
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

      <Text style={styles.sectionHeader}>Basic Info</Text>
      <Field label="Product Name *">
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Banarasi Silk Saree" placeholderTextColor={Colors.textPlaceholder} />
      </Field>
      <Field label="Brand">
        <TextInput style={styles.input} value={brand} onChangeText={setBrand} placeholder="e.g. FabCraft" placeholderTextColor={Colors.textPlaceholder} />
      </Field>
      <Field label="Description">
        <TextInput style={[styles.input, styles.textarea]} value={description} onChangeText={setDescription} placeholder="Optional" placeholderTextColor={Colors.textPlaceholder} multiline numberOfLines={3} />
      </Field>
      <Field label="Supplier">
        <TextInput style={styles.input} value={supplier} onChangeText={setSupplier} placeholder="Optional" placeholderTextColor={Colors.textPlaceholder} />
      </Field>

      <Text style={styles.sectionHeader}>Pricing</Text>
      <Field label="Base Price *">
        <TextInput style={styles.input} value={basePrice} onChangeText={setBasePrice} placeholder="0.00" placeholderTextColor={Colors.textPlaceholder} keyboardType="decimal-pad" />
      </Field>
      <Field label="MRP">
        <TextInput style={styles.input} value={baseMrp} onChangeText={setBaseMrp} placeholder="0.00" placeholderTextColor={Colors.textPlaceholder} keyboardType="decimal-pad" />
      </Field>

      <Text style={styles.sectionHeader}>Category *</Text>
      <View style={styles.chipRow}>
        {categories.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[styles.chip, categoryId === c.id && styles.chipActive]}
            onPress={() => setCategoryId(c.id)}
          >
            <Text style={[styles.chipText, categoryId === c.id && styles.chipTextActive]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionHeader}>Stock</Text>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Uses Variant Flow</Text>
        <Switch value={usesVariantFlow} onValueChange={setUsesVariantFlow} trackColor={{ true: Colors.primary }} />
      </View>
      {!usesVariantFlow && (
        <>
          <Field label="Base Stock">
            <TextInput style={styles.input} value={baseStock} onChangeText={setBaseStock} placeholder="0" placeholderTextColor={Colors.textPlaceholder} keyboardType="number-pad" />
          </Field>
          <Field label="Low Stock Threshold">
            <TextInput style={styles.input} value={lowStockThreshold} onChangeText={setLowStockThreshold} placeholder="e.g. 5" placeholderTextColor={Colors.textPlaceholder} keyboardType="number-pad" />
          </Field>
        </>
      )}

      <Text style={styles.sectionHeader}>Tax</Text>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>GST Applicable</Text>
        <Switch value={isGstApplicable} onValueChange={setIsGstApplicable} trackColor={{ true: Colors.primary }} />
      </View>
      {isGstApplicable && (
        <>
          <Field label="GST %">
            <TextInput style={styles.input} value={gstPercentage} onChangeText={setGstPercentage} placeholder="5.00" placeholderTextColor={Colors.textPlaceholder} keyboardType="decimal-pad" />
          </Field>
          <Field label="HSN Code">
            <TextInput style={styles.input} value={hsnCode} onChangeText={setHsnCode} placeholder="e.g. 61044200" placeholderTextColor={Colors.textPlaceholder} />
          </Field>
        </>
      )}

      <Text style={styles.sectionHeader}>Visibility</Text>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Active</Text>
        <Switch value={isActive} onValueChange={setIsActive} trackColor={{ true: Colors.primary }} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Featured</Text>
        <Switch value={isFeatured} onValueChange={setIsFeatured} trackColor={{ true: Colors.primary }} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Bestseller</Text>
        <Switch value={isBestseller} onValueChange={setIsBestseller} trackColor={{ true: Colors.primary }} />
      </View>

      {usesVariantFlow && (
        <View style={styles.variantNote}>
          <Text style={styles.variantNoteText}>
            After saving, you'll be taken to the edit screen to add variants.
          </Text>
        </View>
      )}

      <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
        <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save Product'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgApp },
  content:   { padding: Spacing.xl, paddingBottom: 40 },

  sectionHeader: {
    ...Typography.caption,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  label: { ...Typography.labelMd, color: Colors.textSecondary, marginBottom: 6, marginTop: Spacing.md },
  input: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  textarea: { minHeight: 80, textAlignVertical: 'top' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive:     { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText:       { ...Typography.labelSm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  switchLabel: { ...Typography.bodyMd, color: Colors.textPrimary },

  variantNote: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    marginTop: Spacing.lg,
  },
  variantNoteText: { ...Typography.bodySm, color: Colors.primary },

  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: Spacing.xxl,
  },
  saveBtnText: { ...Typography.labelLg, color: Colors.textInverse },
});
