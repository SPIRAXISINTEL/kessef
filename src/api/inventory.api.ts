// Maps to: apps/backend-api-nestjs/src/modules/inventory/inventory.controller.ts
import { apiClient, type ListParams } from './api.client';

export const inventoryApi = {
  getProducts: (params?: ListParams) =>
    apiClient.get('inventory/products', { params }),

  createProduct: (dto: Record<string, unknown>) =>
    apiClient.post('inventory/products', dto),

  getStockLevels: (warehouseId?: string) =>
    apiClient.get('inventory/stock', { params: { warehouseId } }),

  createStockMovement: (dto: Record<string, unknown>) =>
    apiClient.post('inventory/movements', dto),

  getStockMovements: (params?: ListParams & { type?: string }) =>
    apiClient.get('inventory/movements', { params }),

  getStockValuation: (warehouseId?: string, method = 'fifo') =>
    apiClient.get('inventory/valuation', { params: { warehouseId, method } }),
};
