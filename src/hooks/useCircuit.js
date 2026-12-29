import { useReducer } from 'react';

// Circuit with undo and redo. Changes with the same tag, such as the steps
// of one slider movement, count as a single change.
function reducer({ past, present, future, tag }, action) {
  switch (action.type) {
    case 'undo':
      return past.length
        ? { past: past.slice(0, -1), present: past.at(-1), future: [present, ...future] }
        : { past, present, future };
    case 'redo':
      return future.length
        ? { past: [...past, present], present: future[0], future: future.slice(1) }
        : { past, present, future };
    default: {
      const merge = action.tag && action.tag === tag;
      return { past: merge ? past : [...past, present], present: action.circuit, future: [], tag: action.tag };
    }
  }
}

export function useCircuit(initial) {
  const [{ past, present, future }, dispatch] = useReducer(reducer, { past: [], present: initial, future: [] });
  return {
    circuit: present,
    change: (circuit, tag) => dispatch({ type: 'change', circuit, tag }),
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
