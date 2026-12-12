// Maps to: apps/backend-api-nestjs/src/modules/fiscal/fiscal.controller.ts
import { apiClient, type ListParams } from './api.client';

export const fiscalApi = {
  getFiscalYears: () =>
    apiClient.get('fiscal/fiscal-years'),

  createInvoice: (dto: Record<string, unknown>) =>
    apiClient.post('fiscal/invoices', dto),

  getInvoices: (params?: ListParams) =>
    apiClient.get('fiscal/invoices', { params }),

  validateInvoice: (id: string) =>
    apiClient.post(`fiscal/invoices/${id}/validate`),

  submitInvoiceToTPI: (id: string) =>
    apiClient.post(`fiscal/invoices/${id}/submit`),

  getVatDeclarations: () =>
    apiClient.get('fiscal/vat-declarations'),

  generateVatDeclaration: (period: string) =>
    apiClient.post('fiscal/vat-declarations', { period }),
};
