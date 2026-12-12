import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right';
}

export function DataTable<T>({
  columns,
  rows,
  keyExtractor,
  emptyText = 'No records found.',
  headers,
  children,
}: {
  columns?: Column<T>[];
  rows?: T[];
  keyExtractor?: (row: T, idx: number) => string;
  emptyText?: string;
  headers?: string[];
  children?: ReactNode;
}) {
  if (headers && children !== undefined) {
    return (
      <div className="w-full overflow-x-auto border border-[#D2CFC5] bg-[#FFFFFF]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#D2CFC5] bg-[#EAE8E1]">
              {headers.map((h) => (
                <th
                  key={h}
                  className="px-4 sm:px-5 py-3.5 sm:py-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#4A4A48] whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D2CFC5] text-[15px] [&_tr]:min-h-[56px] [&_td]:px-5 [&_td]:py-4">
            {children}
          </tbody>
        </table>
      </div>
    );
  }

  const cols = columns || [];
  const dataRows = rows || [];

  return (
    <div className="w-full overflow-x-auto border border-[#D2CFC5] bg-[#FFFFFF]">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-[#D2CFC5] bg-[#EAE8E1]">
            {cols.map((col) => (
              <th
                key={col.key}
                className={`px-4 sm:px-5 py-3.5 sm:py-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#4A4A48] whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#D2CFC5]">
          {dataRows.length === 0 ? (
            <tr>
              <td colSpan={cols.length || 1} className="px-5 py-10 text-center text-[15px] text-[#4A4A48]">
                {emptyText}
              </td>
            </tr>
          ) : (
            dataRows.map((row, idx) => (
              <tr
                key={keyExtractor ? keyExtractor(row, idx) : String(idx)}
                className="min-h-[56px] hover:bg-[#F5F4F0]/80 transition-colors"
              >
                {cols.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-4 text-[15px] text-[#111111] align-middle ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
