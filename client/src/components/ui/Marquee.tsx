'use client';

export function Marquee({
  items,
  dark = false,
}: {
  items: string[];
  dark?: boolean;
}) {
  if (!items.length) return null;

  // Ensure each half of the track exceeds wide viewports (1920px+) so -50% wraps seamlessly
  const copiesPerHalf = Math.max(4, Math.ceil(12 / items.length));
  const halfTrack = Array.from({ length: copiesPerHalf }, () => items).flat();
  const repeated = [...halfTrack, ...halfTrack];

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
          <div key={`${item}-${idx}`} className="flex items-center shrink-0">
            <span className="px-8 kicker whitespace-nowrap">{item}</span>
            <span className="text-[#C84B31] text-xs select-none">/</span>
          </div>
        ))}
      </div>
    </div>
  );
}
