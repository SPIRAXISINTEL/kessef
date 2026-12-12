export type RealtimeEvent =
  | "live.stock"
  | "live.sales"
  | "live.alerts"
  | "live.pos"
  | "live.picking"
  | "live.kpi";

export const realtimeChannels: RealtimeEvent[] = ["live.stock", "live.sales", "live.alerts", "live.pos", "live.picking", "live.kpi"];

export function createRealtimeUrl(base = window.location.origin) {
  return `${base.replace(/\/$/, "")}/api/v1/realtime`;
}