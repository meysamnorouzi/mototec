import { ChevronIcon } from "@/components/icons";

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="مسیر" className="text-xs text-white/50 sm:text-sm">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 ? <ChevronIcon size={14} className="text-white/25" /> : null}
              {item.href && !last ? (
                <a href={item.href} className="transition hover:text-fire">
                  {item.label}
                </a>
              ) : (
                <span className={last ? "line-clamp-1 text-white/85" : undefined} aria-current={last ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
