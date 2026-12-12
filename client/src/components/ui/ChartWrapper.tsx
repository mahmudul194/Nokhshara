'use client';

import { m } from 'framer-motion';
import { DURATION, EASE_OUT_EXPO, useSharedInView } from '@/lib/motion';

export interface ChartDatum {
  label: string;
  value: number;
  secondaryValue?: number;
}

export function ChartWrapper({
  title,
  data,
  valuePrefix = 'BDT ',
}: {
  title: string;
  data: ChartDatum[];
  valuePrefix?: string;
  height?: number;
  type?: 'bar' | 'line';
  primaryColor?: string;
  secondaryColor?: string;
}) {
  const max = Math.max(...data.map((d) => Math.max(d.value, d.secondaryValue || 0)), 1);
  const { ref, inView } = useSharedInView<HTMLDivElement>();

  return (
    <div ref={ref} className="border border-[#D2CFC5] bg-[#FFFFFF] p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="kicker text-[#4A4A48]">{title}</p>
        <div className="flex items-center gap-4 text-[13px] text-[#4A4A48]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-[#1B3B2B]" /> Primary
          </span>
          {data.some((d) => typeof d.secondaryValue === 'number') && (
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-[#C84B31]" /> Secondary
            </span>
          )}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="py-12 text-center text-[15px] text-[#4A4A48]">No chart data available.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-flow-col sm:auto-cols-fr gap-4 items-end min-h-[220px] pt-4">
          {data.map((item, idx) => {
            const h1 = Math.max(8, Math.round((item.value / max) * 180));
            const h2 =
              typeof item.secondaryValue === 'number'
                ? Math.max(6, Math.round((item.secondaryValue / max) * 180))
                : null;
            return (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <div className="flex items-end gap-1.5 h-[184px]">
                  <m.div
                    title={`${item.label}: ${valuePrefix}${item.value.toLocaleString()}`}
                    initial={{ scaleY: 0 }}
                    animate={inView ? { scaleY: 1 } : { scaleY: 0 }}
                    transition={{ duration: DURATION.section, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
                    style={{ height: `${h1}px`, transformOrigin: 'bottom' }}
                    className="w-7 bg-[#1B3B2B]"
                  />
                  {h2 !== null && (
                    <m.div
                      title={`${item.label} secondary: ${valuePrefix}${item.secondaryValue?.toLocaleString()}`}
                      initial={{ scaleY: 0 }}
                      animate={inView ? { scaleY: 1 } : { scaleY: 0 }}
                      transition={{ duration: DURATION.section, delay: idx * 0.04 + 0.06, ease: EASE_OUT_EXPO }}
                      style={{ height: `${h2}px`, transformOrigin: 'bottom' }}
                      className="w-4 bg-[#C84B31]"
                    />
                  )}
                </div>
                <span className="text-[13px] text-[#4A4A48] tabular-nums">{item.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
