import { useLayoutEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import './RubberSegment.css';

type Props = {
  children: React.ReactElement;
  items: { id: string; label: string }[];
  active: number;
  onChange: (index: number) => void;
};

export default function RubberSegment({ items, active, onChange, children }: Props) {
  const reduced = useReducedMotion();
  const left = useMotionValue(active);
  const right = useMotionValue(active + 1);
  const step = 100 / (items.length + 1);
  const clipPath = useTransform(
    () => `inset(0 ${100 - right.get() * step}% 0 ${left.get() * step}% round 9px)`,
  );
  const drag = useRef<{ id: number; x: number; width: number } | null>(null);
  const moved = useRef(false);
  const keyboard = useRef(false);

  function slide(index: number) {
    if (reduced || keyboard.current) {
      left.jump(index);
      right.jump(index + 1);
      keyboard.current = false;
      return;
    }
    const forward = index > left.get();
    const spring = { type: 'spring' as const, duration: 0.32, bounce: 0.08 };
    animate(left, index, { ...spring, delay: forward ? 0.055 : 0 });
    animate(right, index + 1, { ...spring, delay: forward ? 0 : 0.055 });
  }

  useLayoutEffect(() => {
    slide(active);
    return () => {
      left.stop();
      right.stop();
    };
  }, [active, reduced]);

  return (
    <nav
      className="rubber-segment"
      aria-label="Разделы"
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || event.pointerId !== start.id) return;
        const delta = event.clientX - start.x;
        if (!moved.current && Math.abs(delta) < 4) return;
        moved.current = true;
        const position = Math.max(0, Math.min(items.length - 1, active + delta / start.width));
        left.jump(position);
        right.jump(position + 1);
      }}
      onPointerCancel={() => {
        drag.current = null;
        slide(active);
      }}
      onPointerUp={(event) => {
        if (event.pointerId !== drag.current?.id) return;
        drag.current = null;
        if (!moved.current) return;
        const next = Math.round(left.get());
        slide(next);
        onChange(next);
        window.location.hash = items[next].id;
      }}
    >
      {items.map(({ id, label }, index) => (
        <a
          key={id}
          href={'#' + id}
          aria-current={active === index ? 'location' : undefined}
          draggable={false}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            moved.current = false;
            if (index !== active) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = {
              id: event.pointerId,
              x: event.clientX,
              width: event.currentTarget.offsetWidth,
            };
          }}
          onClick={(event) => {
            if (moved.current && event.detail) {
              event.preventDefault();
              return;
            }
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            keyboard.current = !event.detail && index !== active;
            onChange(index);
          }}
        >
          {label}
        </a>
      ))}
      {children}
      <motion.div className="segment-thumb" style={{ clipPath }} aria-hidden="true">
        {items.map((item) => (
          <span key={item.id}>{item.label}</span>
        ))}
        <span />
      </motion.div>
    </nav>
  );
}
