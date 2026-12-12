export type TenantContext = {
  tenantId: string;
  branchId: string;
  warehouseId: string;
  locale: "fr-MA" | "ar-MA" | "en-US";
};

export type KpiStatus = "normal" | "alerte" | "critique" | "ia";

export type WarehouseZone = {
  name: string;
  occupancy: number;
  skuCount: number;
  capacity: number;
  freeSlots: number;
  temperature: string;
  status: KpiStatus;
};