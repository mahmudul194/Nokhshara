'use client';

import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { CheckCircle2, ImagePlus, Loader2, X, AlertCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#E6E5E0]">
      <div className="space-y-1">
        <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#111111] leading-tight">
          {title}
        </h1>
        {description && <p className="text-[15px] text-[#62625E]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  tone = 'default',
  href,
}: {
  label: string;
  value: ReactNode;
  subtext?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  href?: string;
}) {
  const toneClass =
    tone === 'success'
      ? 'text-[#166534]'
      : tone === 'warning'
        ? 'text-[#92400E]'
        : tone === 'danger'
          ? 'text-[#9F1239]'
          : 'text-[#111111]';

  const inner = (
    <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 transition-colors hover:border-[#C9C7BE] h-full flex flex-col justify-between gap-3">
      <p className="text-[13px] font-medium text-[#62625E]">{label}</p>
      <div>
        <div className={`text-[28px] font-semibold tracking-[-0.02em] tabular-nums leading-none ${toneClass}`}>
          {value}
        </div>
        {subtext && <p className="text-[13px] text-[#7A7A75] mt-2">{subtext}</p>}
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block h-full">
        {inner}
      </a>
    );
  }
  return inner;
}

const STATUS_MAP: Record<string, string> = {
  published: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',
  approved: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',
  paid: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',
  delivered: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',
  released: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',
  resolved: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',
  active: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',
  verified: 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]',

  pending: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  requested: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  processing: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  in_progress: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  open: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  held: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  shipped: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  packed: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',

  rejected: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]',
  suspended: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]',
  cancelled: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]',
  refunded: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]',
  blocked: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]',
  failed: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]',

  draft: 'bg-[#F4F4F2] text-[#52524E] border-[#E6E5E0]',
  archived: 'bg-[#F4F4F2] text-[#52524E] border-[#E6E5E0]',
  closed: 'bg-[#F4F4F2] text-[#52524E] border-[#E6E5E0]',
  inactive: 'bg-[#F4F4F2] text-[#52524E] border-[#E6E5E0]',
};

export function StatusPill({ status, label }: { status: string; label?: string }) {
  const key = (status || '').toLowerCase();
  const cls = STATUS_MAP[key] || 'bg-[#F4F4F2] text-[#52524E] border-[#E6E5E0]';
  const text = label || key.replace(/_/g, ' ');
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-medium capitalize whitespace-nowrap ${cls}`}>
      {text}
    </span>
  );
}

export function SlideOver({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111111]/35 backdrop-blur-[2px]"
          />
          <m.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[540px] flex-col bg-white border-l border-[#E6E5E0]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E6E5E0] px-6 py-5">
              <div className="min-w-0">
                <h2 className="text-[19px] font-semibold text-[#111111] truncate">{title}</h2>
                {subtitle && <p className="text-[13px] text-[#62625E] mt-0.5 truncate">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E6E5E0] text-[#52524E] hover:bg-[#F4F4F2] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-5"
            >
              {children}
            </div>
            {footer && (
              <div className="border-t border-[#E6E5E0] bg-[#FAFAF8] px-6 py-4 flex flex-wrap items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function AdminToast({
  toast,
  onClose,
}: {
  toast: { id: string; tone: 'success' | 'error'; text: string } | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3800);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  return (
    <AnimatePresence>
      {toast && (
        <m.div
          key={toast.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className={`fixed bottom-6 right-6 z-[70] flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[14px] font-medium shadow-sm ${
            toast.tone === 'success'
              ? 'border-[#BBF7D0] bg-[#ECFDF3] text-[#166534]'
              : 'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]'
          }`}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
          <button type="button" onClick={onClose} className="ml-2 opacity-70 hover:opacity-100 cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function AdminButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap';
  const sz = size === 'sm' ? 'h-9 px-3 text-[13px]' : 'h-10 px-4 text-[14px]';
  const v =
    variant === 'primary'
      ? 'bg-[#1B3B2B] text-white hover:bg-[#142D20]'
      : variant === 'danger'
        ? 'bg-[#9F1239] text-white hover:bg-[#881337]'
        : variant === 'ghost'
          ? 'text-[#52524E] hover:bg-[#F0EFEA] hover:text-[#111111]'
          : 'border border-[#D9D8D2] bg-white text-[#111111] hover:bg-[#F7F7F5]';
  return (
    <button className={`${base} ${sz} ${v} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function TabBar({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<{ id: string; label: string; count?: number }>;
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 border-b border-[#E6E5E0] overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative flex items-center gap-2 px-4 py-3 text-[14px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
              isActive ? 'text-[#111111]' : 'text-[#62625E] hover:text-[#111111]'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  isActive ? 'bg-[#1B3B2B] text-white' : 'bg-[#ECEBE6] text-[#52524E]'
                }`}
              >
                {tab.count}
              </span>
            )}
            {isActive && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1B3B2B]" />}
          </button>
        );
      })}
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await apiFetch<{ url: string }>('/media/upload', { method: 'POST', body: form });
      onChange(res.url);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[13px] font-medium text-[#3F3F3C]">{label}</label>
      <div className="flex items-start gap-3">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E6E5E0] bg-[#F4F3EE] flex items-center justify-center">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-5 w-5 text-[#9A9A94]" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[13px] font-medium text-[#111111] hover:bg-[#F7F7F5] cursor-pointer">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input type="file" accept="image/*" onChange={onFile} className="hidden" disabled={uploading} />
            </label>
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or paste image URL"
            className="w-full h-9 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[13px] text-[#111111] focus:border-[#1B3B2B] focus:outline-none"
          />
          {err && <p className="text-[12px] text-[#9F1239]">{err}</p>}
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-[#111111]/40 backdrop-blur-[2px]"
          />
          <m.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="relative z-10 w-full max-w-[420px] rounded-2xl border border-[#E6E5E0] bg-white p-6 space-y-4"
          >
            <h3 className="text-[18px] font-semibold text-[#111111]">{title}</h3>
            <p className="text-[14px] text-[#62625E] leading-relaxed">{message}</p>
            <div className="flex justify-end gap-2.5 pt-2">
              <AdminButton variant="secondary" onClick={onCancel}>
                Cancel
              </AdminButton>
              <AdminButton variant="danger" onClick={onConfirm}>
                {confirmLabel}
              </AdminButton>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
