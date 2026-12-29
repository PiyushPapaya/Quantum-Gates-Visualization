import { useEffect, useRef, useState } from 'react';

const THRESHOLD = 6;

// Pointer drag for mouse, pen and touch. `begin(event, item)` goes on
// pointerdown. A press that does not move stays an ordinary click.
export function useDrag(onDrop) {
  const [drag, setDrag] = useState(null); // { item, x, y, slot }
  const press = useRef(null);
  const drop = useRef(onDrop);
  drop.current = onDrop;

  useEffect(() => {
    const slotAt = (x, y) => {
      const element = document.elementFromPoint(x, y)?.closest('[data-slot]');
      if (!element) return null;
      const [wire, col] = element.dataset.slot.split(',').map(Number);
      return { wire, col };
    };
    const move = (event) => {
      if (!press.current || event.pointerId !== press.current.id) return;
      const { item, x, y, moved } = press.current;
      if (!moved && Math.hypot(event.clientX - x, event.clientY - y) < THRESHOLD) return;
      press.current.moved = true;
      setDrag({ item, x: event.clientX, y: event.clientY, slot: slotAt(event.clientX, event.clientY) });
    };
    const end = (event) => {
      if (!press.current || event.pointerId !== press.current.id) return;
      const { item, moved } = press.current;
      press.current = null;
      setDrag(null);
      if (!moved) return;
      // The browser sends a click after a mouse drag that ends on the same element
      const swallow = (click) => click.stopPropagation();
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
      const slot = event.type === 'pointerup' && slotAt(event.clientX, event.clientY);
      if (slot) drop.current(item, slot);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, []);

  const begin = (event, item) => {
    if (event.button !== 0) return;
    event.target.releasePointerCapture?.(event.pointerId);
    press.current = { id: event.pointerId, item, x: event.clientX, y: event.clientY, moved: false };
  };
  return { drag, begin };
}
