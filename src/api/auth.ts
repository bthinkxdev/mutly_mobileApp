import { api } from './client';
import { getTokens } from '../utils/storage';
import type { ApiEnvelope } from './types';

export type Vendor = {
  id: number;
  full_name: string;
  email: string;
  store_name: string;
  store_slug: string;
  logo?: string;
};

export type OtpRequestResponse = { cooldown_seconds: number };
export type OtpVerifyResponse = { access: string; refresh: string; vendor: Vendor };

export const authApi = {
  requestOtp: (email: string) =>
    api.post<ApiEnvelope<OtpRequestResponse>>('auth/otp/request/', { email })
      .then(({ data }) => data.data),

  verifyOtp: (email: string, otp: string) =>
    api.post<ApiEnvelope<OtpVerifyResponse>>('auth/otp/verify/', { email, otp })
      .then(({ data }) => data.data),

  logout: async () => {
    const { refresh } = await getTokens();
    if (!refresh) return;
    await api.post('auth/logout/', { refresh }).catch(() => {});
  },
};
