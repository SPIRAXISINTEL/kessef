// Maps to: apps/backend-api-nestjs/src/modules/auth/auth.controller.ts
// Routes: POST /auth/login, POST /auth/register, GET /auth/me, POST /auth/change-password, POST /auth/logout
import { apiClient } from './api.client';

export const authApi = {
  login: (payload: { email: string; password: string }) =>
    apiClient.post('auth/login', payload),

  register: (payload: { email: string; password: string; name: string; tenantId?: string }) =>
    apiClient.post('auth/register', payload),

  me: () =>
    apiClient.get('auth/me'),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiClient.post('auth/change-password', payload),

  logout: () =>
    apiClient.post('auth/logout'),
};
