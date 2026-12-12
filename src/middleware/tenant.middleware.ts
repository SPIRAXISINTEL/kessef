import type { TenantContext } from "../types/domain";

export function withTenantHeaders(context: TenantContext) {
  return {
    "Tenant-ID": context.tenantId,
    "Branch-ID": context.branchId,
    "Warehouse-ID": context.warehouseId,
    "Accept-Language": context.locale,
  };
}