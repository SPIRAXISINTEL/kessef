import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

// Matches NestJS main.ts: app.setGlobalPrefix('api/v1') on port 4000
// API Gateway also serves at /api/v1/ on port 3000
const API_BASE = '/api/v1/';

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach JWT + tenant headers
// Matches api-gateway CORS allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-ID']
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('kessef.jwt');
  const tenantId = localStorage.getItem('kessef.tenantId') ?? 'tenant-kessef-ma';

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['X-Tenant-ID'] = tenantId;
  config.headers['Branch-ID'] = localStorage.getItem('kessef.branchId') ?? 'branch-casablanca';
  config.headers['Warehouse-ID'] = localStorage.getItem('kessef.warehouseId') ?? 'wh-casa-nord';
  config.headers['Accept-Language'] = localStorage.getItem('kessef.locale') ?? 'fr-MA';

  return config;
});

// Response interceptor: handle 401 refresh, retry, logging
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as (typeof error.config & { _retry?: boolean }) | undefined;

    // 401 → attempt refresh token endpoint
    if (error.response?.status === 401 && config && !config._retry) {
      config._retry = true;
      const refreshToken = localStorage.getItem('kessef.refreshToken');
      if (refreshToken) {
        try {
          const refreshed = await axios.post(`${API_BASE}auth/refresh`, { refreshToken });
          const newToken = refreshed.data?.accessToken ?? refreshed.data?.access_token;
          if (newToken) {
            localStorage.setItem('kessef.jwt', newToken);
            if (refreshed.data?.refreshToken) {
              localStorage.setItem('kessef.refreshToken', refreshed.data.refreshToken);
            }
            config.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(config);
          }
        } catch {
          localStorage.removeItem('kessef.jwt');
          localStorage.removeItem('kessef.refreshToken');
        }
      }
    }

    console.error('[KESSEF API Error]', {
      url: config?.url,
      method: config?.method,
      status: error.response?.status,
      message: error.message,
    });

    return Promise.reject(error);
  },
);

export type ListParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  warehouseId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};
