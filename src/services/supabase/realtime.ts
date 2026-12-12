import { supabaseClient } from "./client";

export const supabaseRealtime = {
  subscribeStock: (warehouseId: string) => supabaseClient.channel(`stock:${warehouseId}`),
  subscribeSales: (branchId: string) => supabaseClient.channel(`sales:${branchId}`),
  subscribeAlerts: (tenantId: string) => supabaseClient.channel(`alerts:${tenantId}`),
};