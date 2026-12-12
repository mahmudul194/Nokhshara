import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export function DataTable({
  headers,
  children,
  className,
}: {
  headers: string[];
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx('w-full overflow-x-auto scrollbar-minimal border border-[#E7E5DF] bg-white', className)}>
      <table className="w-full border-collapse text-left text-[15px]">
        <thead>
          <tr className="border-b border-[#E7E5DF] bg-[#FAF9F6]">
            {headers.map((h) => (
              <th
                key={h}
                className="px-5 py-4 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#52525B] whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E7E5DF] [&_tr]:min-h-[56px] [&_td]:px-5 [&_td]:py-4">
          {children}
        </tbody>
      </table>
    </div>
  );
}
