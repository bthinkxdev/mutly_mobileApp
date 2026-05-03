import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator, Switch,
} from 'react-native';
import { settingsApi, VendorProfile } from '../../../src/api/settings';
import { getErrorMessage } from '../../../src/utils/helpers';
import LoadingView from '../../../src/components/LoadingView';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [storeName, setStoreName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [codEnabled, setCodEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.getProfile()
      .then((data) => {
        setProfile(data);
        setFullName(data.full_name);
        setPhone(data.phone ?? '');
        setContactEmail(data.contact_email ?? '');
        setStoreName(data.store_name);
        setInstagram(data.instagram_handle ?? '');
        setCodEnabled(data.cod_enabled);
      })
      .catch((err) => Alert.alert('Error', getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    if (!fullName.trim()) return Alert.alert('Error', 'Full name is required.');
    setSaving(true);
    try {
      const updated = await settingsApi.updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim() || undefined,
        contact_email: contactEmail.trim() || undefined,
        store_name: storeName.trim() || undefined,
        instagram_handle: instagram.trim() || undefined,
        cod_enabled: codEnabled,
      });
      setProfile(updated);
      Alert.alert('Saved', 'Profile updated successfully.');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !profile) return <LoadingView />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Full Name *</Text>
      <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholderTextColor="#9CA3AF" />

      <Text style={styles.label}>Email (read-only)</Text>
      <TextInput style={[styles.input, styles.disabled]} value={profile.email} editable={false} />

      <Text style={styles.label}>Phone</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor="#9CA3AF" />

      <Text style={styles.label}>Support Email</Text>
      <TextInput style={styles.input} value={contactEmail} onChangeText={setContactEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#9CA3AF" />

      <Text style={styles.label}>Store Name</Text>
      <TextInput style={styles.input} value={storeName} onChangeText={setStoreName} placeholderTextColor="#9CA3AF" />

      <Text style={styles.label}>Store Slug (read-only)</Text>
      <TextInput style={[styles.input, styles.disabled]} value={profile.store_slug} editable={false} />

      <Text style={styles.label}>Instagram Handle</Text>
      <TextInput style={styles.input} value={instagram} onChangeText={setInstagram} placeholder="@yourhandle" placeholderTextColor="#9CA3AF" autoCapitalize="none" />

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Cash on Delivery (COD)</Text>
        <Switch value={codEnabled} onValueChange={setCodEnabled} trackColor={{ true: '#4F46E5' }} />
      </View>

      <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Profile</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111827' },
  disabled: { backgroundColor: '#F3F4F6', color: '#9CA3AF' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  switchLabel: { fontSize: 14, fontWeight: '500', color: '#374151' },
  saveBtn: { backgroundColor: '#4F46E5', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
