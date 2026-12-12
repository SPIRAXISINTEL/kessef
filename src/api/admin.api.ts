// Maps to: apps/backend-api-nestjs/src/modules/users/users.controller.ts
import { apiClient } from './api.client';

export const adminApi = {
  getUsers: () =>
    apiClient.get('users'),

  getUser: (id: string) =>
    apiClient.get(`users/${id}`),

  createUser: (dto: Record<string, unknown>) =>
    apiClient.post('users', dto),

  updateUser: (id: string, dto: Record<string, unknown>) =>
    apiClient.put(`users/${id}`, dto),

  deleteUser: (id: string) =>
    apiClient.delete(`users/${id}`),
};
