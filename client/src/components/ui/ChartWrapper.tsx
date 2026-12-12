'use client';

import { motion } from 'framer-motion';
import { EDITORIAL_EASE } from '@/lib/motion';

export interface ChartPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export function ChartWrapper({
  title,
  data,
  height = 200,
  valuePrefix = '৳',
}: {
  title?: string;
  data: ChartPoint[];
  height?: number;
  valuePrefix?: string;
}) {
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.value, d.secondaryValue || 0)));

  return (
    <div className="border border-[#E7E5DF] bg-white p-5">
      {title && <h3 className="kicker text-[#52525B] mb-4">{title}</h3>}
      {data.length === 0 ? (
        <div style={{ height }} className="flex items-center justify-center text-xs text-[#71717A]">
          No data available
        </div>
      ) : (
        <div style={{ height }} className="flex items-end gap-2 pt-4">
          {data.map((point, idx) => {
            const pct = Math.max(4, Math.round((point.value / maxVal) * 100));
            const secPct =
              point.secondaryValue !== undefined
                ? Math.max(3, Math.round((point.secondaryValue / maxVal) * 100))
                : null;
            return (
              <div key={point.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1 h-full">
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.45, delay: idx * 0.03, ease: EDITORIAL_EASE }}
                    style={{ height: `${pct}%`, originY: 1 }}
                    title={`${point.label}: ${valuePrefix}${point.value.toLocaleString()}`}
                    className="w-full max-w-[22px] bg-[#141416] group-hover:bg-[#8C6239] transition-colors"
                  />
                  {secPct !== null && (
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.45, delay: idx * 0.03 + 0.05, ease: EDITORIAL_EASE }}
                      style={{ height: `${secPct}%`, originY: 1 }}
                      title={`${point.label} (Secondary): ${valuePrefix}${point.secondaryValue?.toLocaleString()}`}
                      className="w-full max-w-[14px] bg-[#D6C3A5]"
                    />
                  )}
                </div>
                <span className="text-[10px] text-[#71717A] truncate max-w-full">{point.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
