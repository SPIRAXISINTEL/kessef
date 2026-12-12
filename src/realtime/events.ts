export const realtimeEventMap = {
  stockUpdated: "live.stock.updated",
  saleCompleted: "live.pos.ticket.completed",
  alertRaised: "live.alert.critical",
  pickingAssigned: "live.wms.picking.assigned",
  kpiRefreshed: "live.kpi.refreshed",
} as const;