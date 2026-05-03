import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, Alert, TextInput,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { inventoryApi, InventoryProduct, StockUpdate } from '../../../src/api/inventory';
import { getErrorMessage } from '../../../src/utils/helpers';
import LoadingView from '../../../src/components/LoadingView';
import ErrorView from '../../../src/components/ErrorView';

// key = "product_91" | "variant_34"
type EditMap = Record<string, string>;

function editKey(type: 'product' | 'variant', id: number) { return `${type}_${id}`; }

export default function InventoryScreen() {
  const [items, setItems] = useState<InventoryProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [edits, setEdits] = useState<EditMap>({});
  const [saving, setSaving] = useState(false);

  async function fetchInventory() {
    try {
      setError('');
      const result = await inventoryApi.list();
      setItems(result.data);
      setEdits({});
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(useCallback(() => { fetchInventory(); }, []));

  function handleEdit(type: 'product' | 'variant', id: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    setEdits((prev) => ({ ...prev, [editKey(type, id)]: value }));
  }

  async function handleBulkSave() {
    const updates: StockUpdate[] = Object.entries(edits)
      .filter(([, v]) => v !== '' && !isNaN(Number(v)))
      .map(([key, stock]) => {
        const [type, idStr] = key.split('_');
        return { type: type as 'product' | 'variant', id: Number(idStr), stock: Number(stock) };
      });

    if (!updates.length) return Alert.alert('No changes', 'Edit stock values first.');

    setSaving(true);
    try {
      const result = await inventoryApi.bulkUpdate(updates);
      let msg = `${result.updated.length} item(s) updated.`;
      if (result.errors.length > 0) msg += `\n${result.errors.length} error(s) occurred.`;
      Alert.alert('Saved', msg);
      fetchInventory();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={fetchInventory} />;

  const hasChanges = Object.values(edits).some((v) => v !== '');

  return (
    <View style={styles.container}>
      {hasChanges && (
        <TouchableOpacity style={[styles.saveBar, saving && { opacity: 0.6 }]} onPress={handleBulkSave} disabled={saving}>
          <Text style={styles.saveBarText}>{saving ? 'Saving…' : `Save ${Object.keys(edits).length} change(s)`}</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.product_id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchInventory(); }} />}
        ListEmptyComponent={<Text style={styles.empty}>No inventory items.</Text>}
        renderItem={({ item }) => {
          if (!item.uses_variant_flow) {
            const k = editKey('product', item.product_id);
            const currentVal = edits[k] !== undefined ? edits[k] : String(item.base_stock ?? 0);
            return (
              <View style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{item.product_name}</Text>
                  <Text style={styles.tag}>Simple product</Text>
                </View>
                <StockField
                  value={currentVal}
                  edited={edits[k] !== undefined}
                  onChange={(v) => handleEdit('product', item.product_id, v)}
                />
              </View>
            );
          }

          return (
            <View style={styles.variantGroup}>
              <Text style={styles.productName}>{item.product_name}</Text>
              {item.variants.map((v) => {
                const k = editKey('variant', v.id);
                const currentVal = edits[k] !== undefined ? edits[k] : String(v.stock_quantity);
                return (
                  <View key={v.id} style={styles.variantRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.sku}>{v.sku}</Text>
                      {!v.is_active && <Text style={styles.inactiveTag}>Inactive</Text>}
                    </View>
                    <StockField
                      value={currentVal}
                      edited={edits[k] !== undefined}
                      onChange={(val) => handleEdit('variant', v.id, val)}
                    />
                  </View>
                );
              })}
              {item.variants.length === 0 && <Text style={styles.noVariants}>No variants</Text>}
            </View>
          );
        }}
      />
    </View>
  );
}

function StockField({ value, edited, onChange }: { value: string; edited: boolean; onChange: (v: string) => void }) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>Stock</Text>
      <TextInput
        style={[fieldStyles.input, edited && fieldStyles.inputEdited]}
        value={value}
        onChangeText={onChange}
        keyboardType="number-pad"
        selectTextOnFocus
      />
    </View>
  );
}
const fieldStyles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  label: { fontSize: 10, color: '#9CA3AF', marginBottom: 4 },
  input: { width: 60, backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, paddingVertical: 6, textAlign: 'center', fontSize: 15, fontWeight: '700', color: '#111827' },
  inputEdited: { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  saveBar: { backgroundColor: '#4F46E5', padding: 14, alignItems: 'center' },
  saveBarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  list: { padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4 },
  variantGroup: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4 },
  productName: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 4 },
  tag: { fontSize: 11, color: '#6B7280' },
  variantRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  sku: { fontSize: 13, fontWeight: '600', color: '#374151' },
  inactiveTag: { fontSize: 11, color: '#9CA3AF' },
  noVariants: { fontSize: 13, color: '#9CA3AF', marginTop: 4 },
  empty: { textAlign: 'center', color: '#9CA3AF', marginTop: 60, fontSize: 15 },
});
