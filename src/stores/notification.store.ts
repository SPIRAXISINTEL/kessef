import { createStore } from "./createStore";

export const notificationStore = createStore({ unread: 9, critical: 3, channel: "operations" });