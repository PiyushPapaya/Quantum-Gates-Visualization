import { useEffect, useRef, useState } from 'react';
import { measure } from '../quantum/simulator';
import { prefersReducedMotion } from './useAnimatedState';

const FILL_FRAMES = 40;

// Measurement results of one state. They no longer count once the state changes.
export function useShots(state) {
  const [record, setRecord] = useState(null);
  const filling = useRef(0);
  const shots = record?.state === state ? record : null;
  useEffect(() => () => cancelAnimationFrame(filling.current), [state]);

  const runShots = (count) => {
    cancelAnimationFrame(filling.current);
    const results = Array.from({ length: count }, () => measure(state));
    let current = shots ?? { state, counts: Array(2 ** state.n).fill(0), total: 0 };
    const perFrame = prefersReducedMotion() ? count : Math.ceil(count / FILL_FRAMES);
    const fill = () => {
      const counts = [...current.counts];
      const batch = results.splice(0, perFrame);
      batch.forEach((i) => counts[i]++);
      current = { state, counts, total: current.total + batch.length, last: batch.at(-1) };
      setRecord(current);
      if (results.length) filling.current = requestAnimationFrame(fill);
    };
    fill();
  };
  return { shots, runShots, resetShots: () => setRecord(null) };
}
