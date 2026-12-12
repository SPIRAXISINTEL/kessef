// Procurement API - extends backend for purchase order management
import { apiClient, type ListParams } from './api.client';

export const procurementApi = {
  getSuppliers: (params?: ListParams) =>
    apiClient.get('procurement/suppliers', { params }),

  getOrders: (params?: ListParams) =>
    apiClient.get('procurement/orders', { params }),

  getReceptions: (params?: ListParams) =>
    apiClient.get('procurement/receptions', { params }),

  getContracts: (params?: ListParams) =>
    apiClient.get('procurement/contracts', { params }),
};
