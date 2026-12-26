import { useState } from "react";

const MAX_STEPS = 50;

/** Giá trị có hoàn tác và làm lại */
export function useHistory<T>(initial: T) {
  const [state, setState] = useState({ past: [] as T[], present: initial, future: [] as T[] });

  return {
    value: state.present,
    set: (next: T) =>
      setState((s) => ({
        past: [...s.past, s.present].slice(-MAX_STEPS),
        present: next,
        future: [],
      })),
    undo: () =>
      setState((s) =>
        s.past.length
          ? {
              past: s.past.slice(0, -1),
              present: s.past[s.past.length - 1],
              future: [s.present, ...s.future],
            }
          : s,
      ),
    redo: () =>
      setState((s) =>
        s.future.length
          ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) }
          : s,
      ),
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
