import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { settingsApi } from '../../../src/api/settings';
import { getErrorMessage } from '../../../src/utils/helpers';
import LoadingView from '../../../src/components/LoadingView';

type FormState = {
  label: string;
  contact_name: string;
  contact_phone: string;
  line1: string;
  line2: string;
  landmark: string;
  locality: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  notes: string;
};

const EMPTY: FormState = {
  label: '', contact_name: '', contact_phone: '',
  line1: '', line2: '', landmark: '', locality: '',
  city: '', district: '', state: '', pincode: '', notes: '',
};

export default function AddressScreen() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.getAddress()
      .then((data) => {
        if (data) {
          setForm({
            label: data.label ?? '',
            contact_name: data.contact_name ?? '',
            contact_phone: data.contact_phone ?? '',
            line1: data.line1 ?? '',
            line2: data.line2 ?? '',
            landmark: data.landmark ?? '',
            locality: data.locality ?? '',
            city: data.city ?? '',
            district: data.district ?? '',
            state: data.state ?? '',
            pincode: data.pincode ?? '',
            notes: data.notes ?? '',
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    if (!form.contact_name.trim()) return Alert.alert('Error', 'Contact name is required.');
    if (!form.line1.trim()) return Alert.alert('Error', 'Address line 1 is required.');
    if (!form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
      return Alert.alert('Error', 'City, state and pincode are required.');
    }
    setSaving(true);
    try {
      await settingsApi.updateAddress({
        label: form.label || 'Main Warehouse',
        contact_name: form.contact_name,
        contact_phone: form.contact_phone,
        line1: form.line1,
        line2: form.line2 || undefined,
        landmark: form.landmark || undefined,
        locality: form.locality || undefined,
        city: form.city,
        district: form.district || undefined,
        state: form.state,
        pincode: form.pincode,
        notes: form.notes || undefined,
      });
      Alert.alert('Saved', 'Pickup address updated.');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingView />;

  const fields: Array<{ key: keyof FormState; label: string; required?: boolean; keyboard?: 'default' | 'phone-pad' | 'numeric' }> = [
    { key: 'label', label: 'Label' },
    { key: 'contact_name', label: 'Contact Name *', required: true },
    { key: 'contact_phone', label: 'Contact Phone', keyboard: 'phone-pad' },
    { key: 'line1', label: 'Address Line 1 *', required: true },
    { key: 'line2', label: 'Address Line 2' },
    { key: 'landmark', label: 'Landmark' },
    { key: 'locality', label: 'Locality' },
    { key: 'city', label: 'City *', required: true },
    { key: 'district', label: 'District' },
    { key: 'state', label: 'State *', required: true },
    { key: 'pincode', label: 'Pincode *', required: true, keyboard: 'numeric' },
    { key: 'notes', label: 'Notes' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {fields.map(({ key, label, keyboard }) => (
        <View key={key}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={styles.input}
            value={form[key]}
            onChangeText={(v) => update(key, v)}
            keyboardType={keyboard ?? 'default'}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      ))}
      <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Address</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111827' },
  saveBtn: { backgroundColor: '#4F46E5', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
