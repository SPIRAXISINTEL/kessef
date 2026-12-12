// Maps to: apps/backend-api-nestjs/src/modules/inventory/wms.controller.ts
import { apiClient } from './api.client';

export const wmsApi = {
  getDashboard: () =>
    apiClient.get('wms/dashboard'),

  getInboundShipments: () =>
    apiClient.get('wms/inbound'),

  createInboundShipment: (dto: Record<string, unknown>) =>
    apiClient.post('wms/inbound', dto),

  getOutboundShipments: () =>
    apiClient.get('wms/outbound'),

  createOutboundShipment: (dto: Record<string, unknown>) =>
    apiClient.post('wms/outbound', dto),

  getPickingTasks: () =>
    apiClient.get('wms/picking'),

  createPickingTask: (dto: Record<string, unknown>) =>
    apiClient.post('wms/picking', dto),

  syncWithPCM: () =>
    apiClient.post('wms/sync'),
};
