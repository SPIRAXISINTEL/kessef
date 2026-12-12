// CRM API - extends beyond current backend; routes prepared for NestJS module expansion
import { apiClient, type ListParams } from './api.client';

export const crmApi = {
  getCustomers: (params?: ListParams) =>
    apiClient.get('crm/customers', { params }),

  getCustomerLoyalty: (customerId: string) =>
    apiClient.get(`crm/customers/${customerId}/loyalty`),

  getCampaigns: (params?: ListParams) =>
    apiClient.get('crm/campaigns', { params }),

  getSupportTickets: (params?: ListParams) =>
    apiClient.get('crm/support', { params }),
};
