import { Breadcrumbs } from "@/components/breadcrumbs";
import { SplitWords } from "@/components/split-words";
import { responsiveImage } from "@/lib/images";

export function PageHeader({
  eyebrow,
  title,
  description,
  image,
  imageAlt = "",
  crumbs,
  compact = false,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image: string;
  imageAlt?: string;
  crumbs?: { href?: string; label: string }[];
  compact?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header
      className={`relative isolate overflow-hidden bg-void ${compact ? "min-h-[46svh] md:min-h-[52vh]" : "min-h-[58svh] md:min-h-[70vh]"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...responsiveImage(image)}
        sizes="100vw"
        alt={imageAlt}
        fetchPriority="high"
        decoding="async"
        className="header-drift absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-void/20" />
      <div className="absolute inset-0 bg-gradient-to-l from-void/80 via-transparent to-transparent" />
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-fire/25 blur-[120px]" />

      <div
        className={`relative mx-auto flex max-w-7xl flex-col justify-end px-5 pb-12 pt-32 md:pb-16 ${compact ? "min-h-[46svh] md:min-h-[52vh]" : "min-h-[58svh] md:min-h-[70vh]"}`}
      >
        {crumbs ? (
          <div className="fade-up mb-6" style={{ "--d": "50ms" } as React.CSSProperties}>
            <Breadcrumbs items={crumbs} />
          </div>
        ) : null}
        <p className="hud fade-up flex items-center gap-3 text-[11px] text-fire" style={{ "--d": "100ms" } as React.CSSProperties}>
          <span className="h-px w-8 bg-fire/70" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl text-4xl font-black leading-[1.2] sm:text-5xl md:text-6xl">
          <SplitWords text={title} base={150} />
        </h1>
        {description ? (
          <p
            className="fade-up mt-5 max-w-2xl text-sm leading-8 text-white/65 md:text-base"
            style={{ "--d": "450ms" } as React.CSSProperties}
          >
            {description}
          </p>
        ) : null}
        {children ? (
          <div className="fade-up mt-8" style={{ "--d": "550ms" } as React.CSSProperties}>
            {children}
          </div>
        ) : null}
      </div>
      <div className="fire-line absolute inset-x-0 bottom-0 opacity-40" />
    </header>
  );
}
