// Realtime API — Kafka consumer status and Supabase realtime channels
import { apiClient } from './api.client';

export const realtimeApi = {
  getToken: () =>
    apiClient.post('realtime/token'),

  getChannels: () =>
    apiClient.get('realtime/channels'),

  acknowledgeAlert: (alertId: string) =>
    apiClient.post(`realtime/alerts/${alertId}/acknowledge`),
};
