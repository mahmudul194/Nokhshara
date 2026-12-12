'use client';

import { useEffect } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { CheckCircle2, X, AlertCircle } from 'lucide-react';
import { DURATION, EASE_OUT_EXPO } from '@/lib/motion';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error';
  text: string;
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  const isErr = toast?.tone === 'error';

  return (
    <AnimatePresence>
      {toast && (
        <m.div
          key={toast.id}
          role="status"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 border px-5 py-3.5 shadow-md text-[15px] ${
            isErr
              ? 'border-[#B71C1C] bg-[#FBEAE8] text-[#B71C1C]'
              : 'border-[#1B5E20] bg-[#E8F2E9] text-[#1B5E20]'
          }`}
        >
          {isErr ? <AlertCircle className="h-5 w-5 shrink-0" /> : <CheckCircle2 className="h-5 w-5 shrink-0" />}
          <span>{toast.text}</span>
          <button type="button" onClick={onDismiss} aria-label="Dismiss notification" className="p-1 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
