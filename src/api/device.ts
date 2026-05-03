import type { ApiEnvelope } from './types';
import { api } from './client';

type RegisterPayload = {
  token: string;
  platform: 'android' | 'ios';
};

export const deviceApi = {
  /**
   * Register (or refresh) the device's Expo push token with the backend.
   * Safe to call every launch — the backend uses update_or_create.
   */
  registerToken: (payload: RegisterPayload) =>
    api.post<ApiEnvelope<null>>('device/register/', payload),
};
