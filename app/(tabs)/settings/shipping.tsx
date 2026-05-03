import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { settingsApi, ShippingConfig } from '../../../src/api/settings';
import { getErrorMessage } from '../../../src/utils/helpers';
import LoadingView from '../../../src/components/LoadingView';

export default function ShippingScreen() {
  const [config, setConfig] = useState<ShippingConfig | null>(null);
  const [flatCharge, setFlatCharge] = useState('');
  const [freeAbove, setFreeAbove] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.getShipping()
      .then((data) => {
        setConfig(data);
        setFlatCharge(String(data.flat_delivery_charge));
        setFreeAbove(data.free_shipping_above != null ? String(data.free_shipping_above) : '');
        setPickupLocation(data.shiprocket_pickup_location ?? '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    if (!flatCharge || isNaN(Number(flatCharge))) {
      return Alert.alert('Error', 'Enter a valid delivery charge.');
    }
    setSaving(true);
    try {
      const updated = await settingsApi.updateShipping({
        flat_delivery_charge: Number(flatCharge),
        free_shipping_above: freeAbove ? Number(freeAbove) : null,
        shiprocket_pickup_location: pickupLocation.trim() || undefined,
      });
      setConfig(updated);
      Alert.alert('Saved', 'Shipping config updated.');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !config) return <LoadingView />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Flat Delivery Charge (₹) *</Text>
      <TextInput
        style={styles.input}
        value={flatCharge}
        onChangeText={setFlatCharge}
        keyboardType="decimal-pad"
        placeholder="e.g. 80"
        placeholderTextColor="#9CA3AF"
      />

      <Text style={styles.label}>Free Shipping Above (₹)</Text>
      <TextInput
        style={styles.input}
        value={freeAbove}
        onChangeText={setFreeAbove}
        keyboardType="decimal-pad"
        placeholder="e.g. 999 (leave blank to disable)"
        placeholderTextColor="#9CA3AF"
      />

      <Text style={styles.label}>Shiprocket Pickup Location</Text>
      <TextInput
        style={styles.input}
        value={pickupLocation}
        onChangeText={setPickupLocation}
        placeholder="e.g. Primary"
        placeholderTextColor="#9CA3AF"
      />

      {/* Read-only info */}
      <View style={styles.infoBox}>
        <Text style={styles.infoLabel}>Delivery Integration</Text>
        <Text style={styles.infoVal}>{config.delivery_integrated ? '✓ Shiprocket Connected' : 'Not connected'}</Text>
        {config.shiprocket_email && (
          <>
            <Text style={[styles.infoLabel, { marginTop: 8 }]}>Shiprocket Email</Text>
            <Text style={styles.infoVal}>{config.shiprocket_email}</Text>
          </>
        )}
      </View>

      <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Shipping Config</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111827' },
  infoBox: { backgroundColor: '#F3F4F6', borderRadius: 10, padding: 14, marginTop: 20 },
  infoLabel: { fontSize: 11, fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase' },
  infoVal: { fontSize: 14, color: '#374151', fontWeight: '500', marginTop: 2 },
  saveBtn: { backgroundColor: '#4F46E5', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
