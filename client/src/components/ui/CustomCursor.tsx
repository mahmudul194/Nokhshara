'use client';

import { useEffect, useState } from 'react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || isTouch || reduced) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null;
      setLabel(target?.dataset.cursor || null);
    };

    const onLeave = () => {
      setVisible(false);
      setLabel(null);
    };

    const onTouch = () => {
      setEnabled(false);
      setVisible(false);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    window.addEventListener('touchstart', onTouch, { passive: true, once: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.removeEventListener('touchstart', onTouch);
    };
  }, []);

  if (!enabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
      }}
      className={`pointer-events-none fixed left-0 top-0 z-[9999] hidden lg:flex items-center justify-center rounded-full transition-[width,height,background-color] duration-150 ${
        label
          ? 'h-16 w-16 bg-[#1B3B2B] text-[#F5F4F0] text-[10px] font-semibold uppercase tracking-[0.16em]'
          : 'h-3 w-3 bg-[#C84B31]'
      }`}
    >
      {label || null}
    </div>
  );
}
