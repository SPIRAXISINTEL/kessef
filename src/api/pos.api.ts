// Maps to: apps/backend-api-nestjs/src/modules/pos-orders/pos.controller.ts
import { apiClient } from './api.client';

export const posApi = {
  getSessions: () =>
    apiClient.get('pos/sessions'),

  openSession: (payload: { userId: string; warehouseId: string }) =>
    apiClient.post('pos/sessions', payload),

  closeSession: (id: string, payload: { closingCash: number; notes?: string }) =>
    apiClient.post(`pos/sessions/${id}/close`, payload),

  createSale: (dto: Record<string, unknown>) =>
    apiClient.post('pos/sales', dto),

  getSales: (sessionId?: string) =>
    apiClient.get('pos/sales', { params: { sessionId } }),

  getSalesSummary: (sessionId?: string) =>
    apiClient.get('pos/sales/summary', { params: { sessionId } }),
};
