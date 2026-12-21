import axios, { AxiosError, AxiosRequestConfig } from 'axios';

/**
 * Resolve the API base URL once, at module load.
 *
 * In production a missing NEXT_PUBLIC_API_URL is a deploy misconfiguration that
 * would otherwise silently point every request at localhost, so we fail loud.
 * In development we fall back to the local Django dev server for convenience.
 */
function resolveBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (configured) return configured;

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'NEXT_PUBLIC_API_URL is not set. Refusing to start with an implicit ' +
        'localhost API URL in production.'
    );
  }

  console.warn(
    '[apiClient] NEXT_PUBLIC_API_URL is not set; falling back to ' +
      'http://127.0.0.1:8000/api/ for local development.'
  );
  return 'http://127.0.0.1:8000/api/';
}

const BASE_URL = resolveBaseUrl();

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

function getAccessToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;
}

function getRefreshToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem(REFRESH_TOKEN_KEY) : null;
}

function clearTokens() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

function redirectToLogin() {
  // Bounce to login only in the browser, and avoid a redirect loop if we're
  // already on an auth page.
  if (typeof window === 'undefined') return;
  const { pathname } = window.location;
  if (pathname.startsWith('/login') || pathname.startsWith('/register')) return;
  window.location.href = '/login';
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Single-flight refresh: when several requests 401 at once we only hit the
 * refresh endpoint once and queue the rest until the new access token lands
 * (or the refresh fails, in which case they all reject).
 */
let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function flushQueue(error: unknown, token: string | null) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (token) resolve(token);
    else reject(error);
  });
  pendingQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;

    // Only attempt a refresh on a genuine 401 that we haven't already retried,
    // and never for the refresh call itself (that would recurse).
    const isAuthRefreshCall = originalRequest?.url?.includes('/auth/token/refresh');
    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRefreshCall
    ) {
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearTokens();
      redirectToLogin();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      // A refresh is already in flight — wait for it, then retry with the token.
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          resolve: (token: string) => {
            originalRequest.headers = originalRequest.headers ?? {};
            (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          },
          reject,
        });
      });
    }

    isRefreshing = true;
    try {
      // Use a bare axios call so this request skips the interceptors above.
      // Join slash-safe so it works whether or not BASE_URL has a trailing slash.
      const refreshUrl = `${BASE_URL.replace(/\/+$/, '')}/auth/token/refresh/`;
      const { data } = await axios.post(refreshUrl, {
        refresh: refreshToken,
      });
      const newAccess: string = data.access;
      if (typeof window !== 'undefined') {
        localStorage.setItem(ACCESS_TOKEN_KEY, newAccess);
        // SimpleJWT may rotate the refresh token; persist it when present.
        if (data.refresh) localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);
      }
      flushQueue(null, newAccess);

      originalRequest.headers = originalRequest.headers ?? {};
      (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${newAccess}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      flushQueue(refreshError, null);
      clearTokens();
      redirectToLogin();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;
