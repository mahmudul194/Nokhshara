'use client';

export function Marquee({
  items,
  dark = false,
}: {
  items: string[];
  dark?: boolean;
}) {
  const repeated = [...items, ...items];

  return (
    <div
      className={`w-full overflow-hidden border-y py-4 ${
        dark
          ? 'bg-[#161A18] text-[#F5F4F0] border-[#2C332E]'
          : 'bg-[#EAE8E1] text-[#111111] border-[#D2CFC5]'
      }`}
    >
      <div className="ticker-track">
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center">
            <span className="px-8 kicker whitespace-nowrap">{item}</span>
            <span className="text-[#C84B31] text-xs select-none">/</span>
          </div>
        ))}
      </div>
    </div>
  );
}
