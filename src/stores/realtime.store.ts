import { createStore } from "./createStore";

export const realtimeStore = createStore({ connected: true, latencyMs: 42, lastEvent: "live.kpi.refreshed" });