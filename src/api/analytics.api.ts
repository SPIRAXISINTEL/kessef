// Analytics API - aggregated views from multiple backend modules
import { apiClient, type ListParams } from './api.client';

export const analyticsApi = {
  getSalesAnalytics: (params?: ListParams) =>
    apiClient.get('analytics/sales', { params }),

  getLogisticsAnalytics: (params?: ListParams) =>
    apiClient.get('analytics/logistics', { params }),

  getFinanceAnalytics: (params?: ListParams) =>
    apiClient.get('analytics/finance', { params }),

  getFranchiseAnalytics: (params?: ListParams) =>
    apiClient.get('analytics/franchises', { params }),
};
