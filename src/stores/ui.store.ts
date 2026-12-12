import { createStore } from "./createStore";

export const uiStore = createStore({ theme: "light", rtl: false, density: "comfortable", sidebar: "floating" });