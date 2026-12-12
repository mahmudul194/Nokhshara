'use client';

import { useEffect, useState } from 'react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null;
      setLabel(target?.dataset.cursor || null);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
        opacity: pos.x < 0 ? 0 : 1,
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
