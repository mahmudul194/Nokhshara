'use client';

export interface ChartPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export function ChartWrapper({
  title,
  data,
  height = 220,
  valuePrefix = '৳',
}: {
  title?: string;
  data: ChartPoint[];
  height?: number;
  valuePrefix?: string;
}) {
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.value, d.secondaryValue || 0)));

  return (
    <div className="border border-[#E7E5DF] bg-white p-6">
      {title && <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#52525B] mb-5">{title}</h3>}
      {data.length === 0 ? (
        <div style={{ height }} className="flex items-center justify-center text-sm text-[#71717A]">
          No data available
        </div>
      ) : (
        <div style={{ height }} className="flex items-end gap-3 pt-4">
          {data.map((point) => {
            const pct = Math.max(5, Math.round((point.value / maxVal) * 100));
            const secPct =
              point.secondaryValue !== undefined
                ? Math.max(4, Math.round((point.secondaryValue / maxVal) * 100))
                : null;
            return (
              <div key={point.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1 h-full">
                  <div
                    style={{ height: `${pct}%` }}
                    title={`${point.label}: ${valuePrefix}${point.value.toLocaleString()}`}
                    className="w-full max-w-[26px] bg-[#141416] group-hover:bg-[#8C6239] transition-colors duration-200"
                  />
                  {secPct !== null && (
                    <div
                      style={{ height: `${secPct}%` }}
                      title={`${point.label} (Secondary): ${valuePrefix}${point.secondaryValue?.toLocaleString()}`}
                      className="w-full max-w-[16px] bg-[#D6C3A5]"
                    />
                  )}
                </div>
                <span className="text-[13px] text-[#71717A] truncate max-w-full">{point.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
