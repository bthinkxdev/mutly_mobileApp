import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, Switch,
  ActivityIndicator, Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi, ProductDetail, Variant, Category } from '../../../../src/api/catalog';
import { formatCurrency, getErrorMessage } from '../../../../src/utils/helpers';
import LoadingView from '../../../../src/components/LoadingView';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../../src/theme';

type VariantFormState = {
  sku: string;
  price: string;
  mrp: string;
  stock_quantity: string;
  weight: string;
  is_active: boolean;
  display_order: string;
};

const EMPTY_VARIANT_FORM: VariantFormState = {
  sku: '', price: '', mrp: '', stock_quantity: '',
  weight: '', is_active: true, display_order: '',
};

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const numId = Number(id);

  // Product fields
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [baseMrp, setBaseMrp] = useState('');
  const [baseStock, setBaseStock] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isGstApplicable, setIsGstApplicable] = useState(false);
  const [gstPercentage, setGstPercentage] = useState('');
  const [hsnCode, setHsnCode] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('');
  const [supplier, setSupplier] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Variant management
  const [variants, setVariants] = useState<Variant[]>([]);
  const [variantModalVisible, setVariantModalVisible] = useState(false);
  const [editingVariant, setEditingVariant] = useState<Variant | null>(null);
  const [variantForm, setVariantForm] = useState<VariantFormState>(EMPTY_VARIANT_FORM);
  const [savingVariant, setSavingVariant] = useState(false);

  useEffect(() => {
    if (isNaN(numId)) { router.back(); return; }
    Promise.all([
      catalogApi.getProduct(numId),
      catalogApi.listCategories(),
    ]).then(([p, cats]) => {
      setProduct(p);
      setName(p.name);
      setBrand(p.brand ?? '');
      setDescription(p.description ?? '');
      setBasePrice(p.base_price);
      setBaseMrp(p.base_mrp ?? '');
      setBaseStock(p.base_stock != null ? String(p.base_stock) : '');
      setCategoryId(p.category_id ?? null);
      setIsActive(p.is_active);
      setIsFeatured(p.is_featured ?? false);
      setIsBestseller(p.is_bestseller ?? false);
      setIsGstApplicable(p.is_gst_applicable ?? false);
      setGstPercentage(p.gst_percentage ?? '');
      setHsnCode(p.hsn_code ?? '');
      setLowStockThreshold(p.low_stock_threshold != null ? String(p.low_stock_threshold) : '');
      setSupplier(p.supplier ?? '');
      setCategories(cats);
      // Only show active variants
      setVariants((p.variants ?? []).filter(v => v.is_active));
    }).catch((err) => Alert.alert('Error', getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [numId]);

  async function handleSave() {
    if (!name.trim()) return Alert.alert('Error', 'Product name is required.');
    if (!basePrice || isNaN(Number(basePrice))) return Alert.alert('Error', 'Enter a valid base price.');
    if (isGstApplicable && (!gstPercentage || isNaN(Number(gstPercentage)))) {
      return Alert.alert('Error', 'Enter a valid GST percentage.');
    }

    setSaving(true);
    try {
      await catalogApi.updateProduct(numId, {
        name: name.trim(),
        brand: brand.trim() || undefined,
        description: description.trim() || undefined,
        base_price: basePrice,
        base_mrp: baseMrp || undefined,
        base_stock: product && !product.uses_variant_flow && baseStock ? Number(baseStock) : undefined,
        ...(categoryId ? { category: categoryId } : {}),
        is_active: isActive,
        is_featured: isFeatured,
        is_bestseller: isBestseller,
        is_gst_applicable: isGstApplicable,
        gst_percentage: isGstApplicable ? gstPercentage : undefined,
        hsn_code: hsnCode.trim() || undefined,
        low_stock_threshold: lowStockThreshold ? Number(lowStockThreshold) : undefined,
        supplier: supplier.trim() || undefined,
      });
      router.back();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  // ── Variant helpers ──────────────────────────────────────────────────────

  function openAddVariant() {
    setEditingVariant(null);
    setVariantForm(EMPTY_VARIANT_FORM);
    setVariantModalVisible(true);
  }

  function openEditVariant(v: Variant) {
    setEditingVariant(v);
    setVariantForm({
      sku: v.sku,
      price: v.price,
      mrp: v.mrp,
      stock_quantity: String(v.stock_quantity),
      weight: v.weight ?? '',
      is_active: v.is_active,
      display_order: String(v.display_order),
    });
    setVariantModalVisible(true);
  }

  function handleDeleteVariant(v: Variant) {
    Alert.alert('Delete Variant', `Delete variant "${v.sku}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await catalogApi.deleteVariant(v.id);
            setVariants(prev => prev.filter(x => x.id !== v.id));
          } catch (err) {
            Alert.alert('Error', getErrorMessage(err));
          }
        },
      },
    ]);
  }

  async function handleSaveVariant() {
    const { sku, price, mrp, stock_quantity, weight, is_active, display_order } = variantForm;
    if (!sku.trim()) return Alert.alert('Error', 'SKU is required.');
    if (!price || isNaN(Number(price))) return Alert.alert('Error', 'Enter a valid price.');
    if (!mrp || isNaN(Number(mrp))) return Alert.alert('Error', 'Enter a valid MRP.');
    if (stock_quantity === '' || isNaN(Number(stock_quantity))) return Alert.alert('Error', 'Enter a valid stock quantity.');

    setSavingVariant(true);
    const payload = {
      sku: sku.trim().toUpperCase(),
      price,
      mrp,
      stock_quantity: Number(stock_quantity),
      weight: weight.trim() || undefined,
      is_active,
      display_order: display_order ? Number(display_order) : undefined,
    };

    try {
      if (editingVariant) {
        const updated = await catalogApi.updateVariant(editingVariant.id, payload);
        setVariants(prev => prev.map(v => v.id === updated.id ? updated : v));
      } else {
        const created = await catalogApi.createVariant(numId, payload);
        setVariants(prev => [...prev, created]);
      }
      setVariantModalVisible(false);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSavingVariant(false);
    }
  }

  // ────────────────────────────────────────────────────────────────────────

  if (loading || !product) return <LoadingView />;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* ── Basic Info ─────────────────────────────── */}
        <Text style={styles.sectionHeader}>Basic Info</Text>
        <Field label="Product Name *">
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={Colors.textPlaceholder} />
        </Field>
        <Field label="Brand">
          <TextInput style={styles.input} value={brand} onChangeText={setBrand} placeholder="Optional" placeholderTextColor={Colors.textPlaceholder} />
        </Field>
        <Field label="Description">
          <TextInput style={[styles.input, styles.textarea]} value={description} onChangeText={setDescription} placeholder="Optional" placeholderTextColor={Colors.textPlaceholder} multiline numberOfLines={3} />
        </Field>
        <Field label="Supplier">
          <TextInput style={styles.input} value={supplier} onChangeText={setSupplier} placeholder="Optional" placeholderTextColor={Colors.textPlaceholder} />
        </Field>

        {/* ── Pricing ─────────────────────────────────── */}
        <Text style={styles.sectionHeader}>Pricing</Text>
        <Field label="Base Price *">
          <TextInput style={styles.input} value={basePrice} onChangeText={setBasePrice} keyboardType="decimal-pad" placeholderTextColor={Colors.textPlaceholder} />
        </Field>
        <Field label="MRP">
          <TextInput style={styles.input} value={baseMrp} onChangeText={setBaseMrp} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={Colors.textPlaceholder} />
        </Field>

        {/* ── Stock (simple products only) ─────────────── */}
        {!product.uses_variant_flow && (
          <>
            <Text style={styles.sectionHeader}>Stock</Text>
            <Field label="Base Stock">
              <TextInput style={styles.input} value={baseStock} onChangeText={setBaseStock} keyboardType="number-pad" placeholder="0" placeholderTextColor={Colors.textPlaceholder} />
            </Field>
            <Field label="Low Stock Threshold">
              <TextInput style={styles.input} value={lowStockThreshold} onChangeText={setLowStockThreshold} keyboardType="number-pad" placeholder="e.g. 5" placeholderTextColor={Colors.textPlaceholder} />
            </Field>
          </>
        )}

        {/* ── Category ────────────────────────────────── */}
        <Text style={styles.sectionHeader}>Category</Text>
        <View style={styles.chipRow}>
          {categories.map((c) => (
            <TouchableOpacity key={c.id} style={[styles.chip, categoryId === c.id && styles.chipActive]} onPress={() => setCategoryId(c.id)}>
              <Text style={[styles.chipText, categoryId === c.id && styles.chipTextActive]}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Tax ─────────────────────────────────────── */}
        <Text style={styles.sectionHeader}>Tax</Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>GST Applicable</Text>
          <Switch value={isGstApplicable} onValueChange={setIsGstApplicable} trackColor={{ true: Colors.primary }} />
        </View>
        {isGstApplicable && (
          <>
            <Field label="GST %">
              <TextInput style={styles.input} value={gstPercentage} onChangeText={setGstPercentage} keyboardType="decimal-pad" placeholder="5.00" placeholderTextColor={Colors.textPlaceholder} />
            </Field>
            <Field label="HSN Code">
              <TextInput style={styles.input} value={hsnCode} onChangeText={setHsnCode} placeholder="e.g. 61044200" placeholderTextColor={Colors.textPlaceholder} />
            </Field>
          </>
        )}

        {/* ── Visibility ──────────────────────────────── */}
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

        {/* ── Variants ────────────────────────────────── */}
        {product.uses_variant_flow && (
          <>
            <View style={styles.variantSectionHeader}>
              <Text style={styles.sectionHeader}>Variants ({variants.length})</Text>
              <TouchableOpacity style={styles.addVariantBtn} onPress={openAddVariant}>
                <Ionicons name="add" size={15} color={Colors.textInverse} />
                <Text style={styles.addVariantBtnText}>Add</Text>
              </TouchableOpacity>
            </View>

            {variants.length === 0 ? (
              <View style={styles.variantEmpty}>
                <Text style={styles.variantEmptyText}>No variants yet. Tap Add to create one.</Text>
              </View>
            ) : (
              variants.map((v) => (
                <View key={v.id} style={styles.variantCard}>
                  <View style={styles.variantLeft}>
                    <Text style={styles.variantSku}>{v.sku}</Text>
                    <Text style={styles.variantMeta}>
                      {formatCurrency(v.price)}  ·  MRP {formatCurrency(v.mrp)}  ·  Stock {v.stock_quantity}
                    </Text>
                    {!v.is_active && <Text style={styles.variantInactiveBadge}>Inactive</Text>}
                  </View>
                  <View style={styles.variantActions}>
                    <TouchableOpacity onPress={() => openEditVariant(v)} hitSlop={8} style={styles.variantActionBtn}>
                      <Ionicons name="pencil-outline" size={17} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteVariant(v)} hitSlop={8} style={styles.variantActionBtn}>
                      <Ionicons name="trash-outline" size={17} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </>
        )}

        {/* ── Read-only Info ───────────────────────────── */}
        <Text style={styles.sectionHeader}>Info</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Rating</Text>
          <Text style={styles.infoVal}>{product.average_rating ?? '—'} ({product.total_reviews ?? 0} reviews)</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Current Price</Text>
          <Text style={styles.infoVal}>{formatCurrency(product.base_price)}</Text>
        </View>

        {/* ── Save ────────────────────────────────────── */}
        <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator color={Colors.textInverse} /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
        </TouchableOpacity>

      </ScrollView>

      {/* ── Variant Modal ───────────────────────────────── */}
      <Modal
        visible={variantModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setVariantModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingVariant ? 'Edit Variant' : 'Add Variant'}</Text>
              <TouchableOpacity onPress={() => setVariantModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Field label="SKU *">
                <TextInput
                  style={styles.input}
                  value={variantForm.sku}
                  onChangeText={(t) => setVariantForm(f => ({ ...f, sku: t }))}
                  placeholder="e.g. PROD-RED-L"
                  placeholderTextColor={Colors.textPlaceholder}
                  autoCapitalize="characters"
                />
              </Field>
              <Field label="Price *">
                <TextInput
                  style={styles.input}
                  value={variantForm.price}
                  onChangeText={(t) => setVariantForm(f => ({ ...f, price: t }))}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={Colors.textPlaceholder}
                />
              </Field>
              <Field label="MRP *">
                <TextInput
                  style={styles.input}
                  value={variantForm.mrp}
                  onChangeText={(t) => setVariantForm(f => ({ ...f, mrp: t }))}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={Colors.textPlaceholder}
                />
              </Field>
              <Field label="Stock Quantity *">
                <TextInput
                  style={styles.input}
                  value={variantForm.stock_quantity}
                  onChangeText={(t) => setVariantForm(f => ({ ...f, stock_quantity: t }))}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={Colors.textPlaceholder}
                />
              </Field>
              <Field label="Weight (kg)">
                <TextInput
                  style={styles.input}
                  value={variantForm.weight}
                  onChangeText={(t) => setVariantForm(f => ({ ...f, weight: t }))}
                  keyboardType="decimal-pad"
                  placeholder="Optional"
                  placeholderTextColor={Colors.textPlaceholder}
                />
              </Field>
              <Field label="Display Order">
                <TextInput
                  style={styles.input}
                  value={variantForm.display_order}
                  onChangeText={(t) => setVariantForm(f => ({ ...f, display_order: t }))}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={Colors.textPlaceholder}
                />
              </Field>
              <View style={[styles.switchRow, { marginTop: Spacing.md }]}>
                <Text style={styles.switchLabel}>Active</Text>
                <Switch
                  value={variantForm.is_active}
                  onValueChange={(v) => setVariantForm(f => ({ ...f, is_active: v }))}
                  trackColor={{ true: Colors.primary }}
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setVariantModalVisible(false)}
                  disabled={savingVariant}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalSaveBtn, savingVariant && { opacity: 0.6 }]}
                  onPress={handleSaveVariant}
                  disabled={savingVariant}
                >
                  {savingVariant ? (
                    <ActivityIndicator color={Colors.textInverse} size="small" />
                  ) : (
                    <Text style={styles.modalSaveText}>{editingVariant ? 'Update' : 'Create'}</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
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
  safe:      { flex: 1, backgroundColor: Colors.bgApp },
  container: { flex: 1 },
  content:   { padding: Spacing.xl, paddingBottom: 48 },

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

  // Variants
  variantSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  addVariantBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  addVariantBtnText: { ...Typography.labelSm, color: Colors.textInverse },
  variantEmpty: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.sm,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  variantEmptyText: { ...Typography.bodySm, color: Colors.textMuted },
  variantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadow.xs,
  },
  variantLeft:        { flex: 1 },
  variantSku:         { ...Typography.labelMd, color: Colors.textPrimary },
  variantMeta:        { ...Typography.caption, color: Colors.textMuted, marginTop: 3 },
  variantInactiveBadge: {
    ...Typography.caption,
    color: Colors.danger,
    marginTop: 3,
  },
  variantActions:    { flexDirection: 'row', gap: Spacing.sm },
  variantActionBtn:  { padding: Spacing.xs },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  infoLabel: { ...Typography.bodySm, color: Colors.textMuted },
  infoVal:   { ...Typography.bodySm, color: Colors.textPrimary, fontWeight: '500' },

  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: Spacing.xxl,
  },
  saveBtnText: { ...Typography.labelLg, color: Colors.textInverse },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Colors.bgCard,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: { ...Typography.h3, color: Colors.textPrimary },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  modalCancelBtn: {
    flex: 1,
    borderRadius: Radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalCancelText: { ...Typography.labelMd, color: Colors.textSecondary },
  modalSaveBtn: {
    flex: 1,
    borderRadius: Radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  modalSaveText: { ...Typography.labelMd, color: Colors.textInverse },
});
