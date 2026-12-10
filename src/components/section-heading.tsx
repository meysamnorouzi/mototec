import Link from "next/link";

import { ArrowIcon } from "@/components/icons";

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  href,
  linkLabel,
  className = "",
}: {
  index?: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={`mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div data-reveal>
        <p className="hud flex items-center gap-3 text-[11px] text-fire">
          {index ? <span className="text-white/35">{index}</span> : null}
          <span className="h-px w-8 bg-fire/60" />
          <span>{eyebrow}</span>
        </p>
        <h2 className="mt-4 max-w-2xl text-3xl font-black leading-tight sm:text-5xl">{title}</h2>
        {description ? <p className="mt-4 max-w-xl text-sm leading-8 text-mute sm:text-base">{description}</p> : null}
      </div>
      {href && linkLabel ? (
        <div data-reveal style={{ "--d": "150ms" } as React.CSSProperties}>
          {href.startsWith("/shop/") || href.startsWith("/blog/") ? (
            <a href={href} className="btn btn-ghost group">
              {linkLabel}
              <ArrowIcon size={16} className="arrow" />
            </a>
          ) : (
            <Link href={href} className="btn btn-ghost group">
              {linkLabel}
              <ArrowIcon size={16} className="arrow" />
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}
