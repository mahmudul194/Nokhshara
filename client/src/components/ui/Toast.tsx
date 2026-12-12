'use client';

import { useEffect } from 'react';
import { CheckCircle2, X, AlertCircle } from 'lucide-react';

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

  if (!toast) return null;

  const isErr = toast.tone === 'error';

  return (
    <div
      role="status"
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 border px-5 py-3.5 shadow-md text-[15px] ${
        isErr
          ? 'border-[#9F1239] bg-[#FFF1F2] text-[#9F1239]'
          : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
      }`}
    >
      {isErr ? <AlertCircle className="h-5 w-5 shrink-0" /> : <CheckCircle2 className="h-5 w-5 shrink-0" />}
      <span>{toast.text}</span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss notification" className="p-1">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
