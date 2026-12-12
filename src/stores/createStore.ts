export type StoreState<T> = {
  state: T;
  setState: (patch: Partial<T>) => void;
};

export function createStore<T extends Record<string, unknown>>(initialState: T): StoreState<T> {
  let state = initialState;
  return {
    get state() {
      return state;
    },
    setState: (patch) => {
      state = { ...state, ...patch };
    },
  };
}