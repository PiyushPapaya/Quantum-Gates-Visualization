import { useLayoutEffect, useRef, useState } from 'react';
import { sameState } from '../quantum/simulator';

const DURATION = 700;

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Follows states[step]. When the step moves by one, forwards or backwards, it
// passes through between(i, t), the states on the way from states[i] to states[i + 1].
export function useAnimatedState(states, step, between) {
  const target = states[step];
  const [shown, setShown] = useState(target);
  const settled = useRef(target);

  useLayoutEffect(() => {
    const from = settled.current;
    settled.current = target;

    let path = null;
    if (!prefersReducedMotion() && !sameState(from, target)) {
      if (step > 0 && sameState(from, states[step - 1])) {
        path = (t) => between(step - 1, t);
      } else if (step < states.length - 1 && sameState(from, states[step + 1])) {
        path = (t) => between(step, 1 - t);
      }
    }
    if (!path) {
      setShown(target);
      return undefined;
    }

    let frame;
    const start = performance.now();
    const tick = (now) => {
      const x = Math.min(1, Math.max(0, (now - start) / DURATION));
      setShown(x === 1 ? target : path(x * x * (3 - 2 * x)));
      if (x < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}
