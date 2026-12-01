import type { ViewId } from '../types';

export interface AppState { view: ViewId; sound: boolean }
type Listener<S> = (state: Readonly<S>, prev: Readonly<S>) => void;

function createStore<S extends object>(initial: S) {
  let state: Readonly<S> = Object.freeze({ ...initial });
  const listeners = new Set<Listener<S>>();
  return {
    get: () => state,
    set(patch: Partial<S>) {
      const prev = state;
      state = Object.freeze({ ...state, ...patch });
      listeners.forEach((fn) => fn(state, prev));
    },
    subscribe(fn: Listener<S>) {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
  };
}

export const store = createStore<AppState>({ view: 'home', sound: false });
