'use client';

import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { X } from 'lucide-react';
import { drawerTransition } from '@/lib/motion';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  side?: 'right' | 'left';
  children: ReactNode;
  widthClass?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
  widthClass = 'max-w-lg',
}: DrawerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const initialX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#141416]/40 backdrop-blur-xs"
          />
          <m.aside
            initial={{ x: initialX }}
            animate={{ x: 0 }}
            exit={{ x: initialX }}
            transition={drawerTransition}
            className={`relative z-10 flex h-full w-full ${widthClass} flex-col bg-[#FAF9F6] border-[#E7E5DF] ${
              side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#E7E5DF] px-6 py-5">
              {title ? <h2 className="text-lg font-semibold text-[#141416]">{title}</h2> : <span />}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#52525B] hover:text-[#141416] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-minimal p-6">{children}</div>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
