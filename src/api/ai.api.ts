// Maps to: apps/backend-api-nestjs/src/modules/ai/ai.controller.ts
import { apiClient } from './api.client';

export const aiApi = {
  getInsights: (type?: string) =>
    apiClient.get('ai/insights', { params: { type } }),

  getPredictions: (model?: string, entityId?: string) =>
    apiClient.get('ai/predictions', { params: { model, entityId } }),

  getAnomalies: (startDate?: string, endDate?: string) =>
    apiClient.get('ai/anomalies', { params: { startDate, endDate } }),

  getRecommendations: (category?: string) =>
    apiClient.get('ai/recommendations', { params: { category } }),

  analyzeData: (dataType: string, parameters: Record<string, unknown>) =>
    apiClient.post('ai/analyze', { dataType, parameters }),

  getModelsStatus: () =>
    apiClient.get('ai/models'),

  trainModel: (id: string) =>
    apiClient.post(`ai/models/${id}/train`),
};
