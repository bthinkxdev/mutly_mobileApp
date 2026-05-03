import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { clearTokens, getTokens, setTokens } from "../utils/storage";

/**
 * Resolve the API base URL for the current runtime:
 *
 *  Web      → same host as the page (works for both dev and prod)
 *  DEV native (Expo Go / dev build on physical device or emulator)
 *           → derive the host from the Metro bundler URL that Expo Go
 *             already connected to.  This gives the real LAN IP of the
 *             dev machine, e.g. "192.168.1.42", so the Android/iOS device
 *             can actually reach Django running on the same machine.
 *  PROD native → swap in your real backend domain below.
 */
function resolveBaseUrl(): string {
  // return "http://localhost:8000/api/admin/";
  return "https://bthinkx.shop/api/admin/";
}

const BASE_URL = resolveBaseUrl();

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (v: string) => void;
  reject: (e: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
}

export function createApiClient(): AxiosInstance {
  const client = axios.create({ baseURL: BASE_URL, timeout: 15000 });

  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      try {
        const { access } = await getTokens();
        if (access) {
          config.headers = config.headers ?? {};
          config.headers.Authorization = `Bearer ${access}`;
        }
      } catch (err) {
        console.warn("Failed to read auth tokens before request", err);
      }
      return config;
    }
  );

  client.interceptors.response.use(
    (res: AxiosResponse) => res,
    async (error) => {
      const original = error.config;
      if (error.response?.status !== 401 || original._retry)
        return Promise.reject(error);

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return client(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { refresh } = await getTokens();
        if (!refresh) throw new Error("No refresh token");

        const { data } = await axios.post(`${BASE_URL}auth/token/refresh/`, {
          refresh,
        });
        await setTokens({
          access: data.data.access,
          refresh: data.data.refresh ?? refresh,
        });
        processQueue(null, data.data.access);
        original.headers.Authorization = `Bearer ${data.data.access}`;
        return client(original);
      } catch (err) {
        processQueue(err, null);
        await clearTokens();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
  );

  return client;
}

export const api = createApiClient();
