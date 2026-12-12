// Maps to: apps/backend-api-nestjs/src/modules/accounting/accounting.controller.ts
import { apiClient, type ListParams } from './api.client';
import type { CreateJournalEntryDto } from '../types/api.types';

export const accountingApi = {
  getChartOfAccounts: () =>
    apiClient.get('accounting/accounts'),

  createJournalEntry: (dto: CreateJournalEntryDto) =>
    apiClient.post('accounting/journal-entries', dto),

  getJournalEntries: (params?: ListParams) =>
    apiClient.get('accounting/journal-entries', { params }),

  postJournalEntry: (id: string) =>
    apiClient.post(`accounting/journal-entries/${id}/post`),

  getTrialBalance: (startDate: string, endDate: string) =>
    apiClient.get('accounting/reports/trial-balance', { params: { startDate, endDate } }),

  getBalanceSheet: (asOfDate: string) =>
    apiClient.get('accounting/reports/balance-sheet', { params: { asOfDate } }),

  getIncomeStatement: (startDate: string, endDate: string) =>
    apiClient.get('accounting/reports/income-statement', { params: { startDate, endDate } }),
};
