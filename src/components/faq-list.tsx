import type { Faq } from "@/lib/types";

export function FaqList({ items, idPrefix = "faq" }: { items: Faq[]; idPrefix?: string }) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <details
          key={`${item.question}-${index}`}
          name={idPrefix}
          data-reveal
          style={{ "--d": `${index * 70}ms` } as React.CSSProperties}
          className="faq group surface rounded-2xl transition-colors duration-500 open:border-fire/35 open:bg-fire/[0.04]"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-sm font-semibold leading-7 sm:px-6 sm:text-base [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-4">
              <span className="font-tech text-xs text-fire/70">{String(index + 1).padStart(2, "0")}</span>
              {item.question}
            </span>
            <span
              className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 transition duration-500 group-open:rotate-[135deg] group-open:border-fire group-open:bg-fire group-open:text-black"
              aria-hidden
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          <p className="max-w-3xl px-5 pb-6 ps-14 text-sm leading-8 text-mute sm:px-6 sm:ps-[3.75rem]">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
