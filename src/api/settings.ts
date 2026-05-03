import { api } from './client';
import type { ApiEnvelope } from './types';

export type VendorProfile = {
  id: number;
  full_name: string;
  email: string;                // read-only
  phone?: string;
  contact_email?: string;
  store_name: string;
  store_slug: string;           // read-only
  subdomain?: string;           // read-only
  instagram_handle?: string;
  youtube_url?: string;
  threads_url?: string;
  cod_enabled: boolean;
  logo_url?: string;
};

export type ProfileUpdatePayload = {
  full_name?: string;
  phone?: string;
  contact_email?: string;
  store_name?: string;
  instagram_handle?: string;
  youtube_url?: string;
  threads_url?: string;
  cod_enabled?: boolean;
};

export type PickupAddress = {
  id?: number;
  label: string;
  contact_name: string;
  contact_phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  locality?: string;
  city: string;
  district?: string;
  state: string;
  country?: string;
  pincode: string;
  is_default?: boolean;
  notes?: string;
} | null;

export type ShippingConfig = {
  flat_delivery_charge: number;
  free_shipping_above?: number | null;
  delivery_integrated: boolean;  // read-only
  shiprocket_email?: string;
  shiprocket_pickup_location?: string;
};

export type ShippingUpdatePayload = {
  flat_delivery_charge: number;
  free_shipping_above?: number | null;
  shiprocket_pickup_location?: string;
};

export type UploadResponse = { url: string; path: string };

export const settingsApi = {
  getProfile: () =>
    api.get<ApiEnvelope<VendorProfile>>('settings/profile/')
      .then(({ data }) => data.data),

  updateProfile: (payload: ProfileUpdatePayload) =>
    api.put<ApiEnvelope<VendorProfile>>('settings/profile/', payload)
      .then(({ data }) => data.data),

  getAddress: () =>
    api.get<ApiEnvelope<PickupAddress>>('settings/address/')
      .then(({ data }) => data.data),

  updateAddress: (payload: Omit<NonNullable<PickupAddress>, 'id' | 'is_default'>) =>
    api.put<ApiEnvelope<PickupAddress>>('settings/address/', payload)
      .then(({ data }) => data.data),

  getShipping: () =>
    api.get<ApiEnvelope<ShippingConfig>>('settings/shipping/')
      .then(({ data }) => data.data),

  updateShipping: (payload: ShippingUpdatePayload) =>
    api.put<ApiEnvelope<ShippingConfig>>('settings/shipping/', payload)
      .then(({ data }) => data.data),

  uploadImage: (formData: FormData, context?: 'logo' | 'banner' | 'product' | 'other') => {
    if (context) formData.append('context', context);
    return api.post<ApiEnvelope<UploadResponse>>('settings/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(({ data }) => data.data);
  },
};
