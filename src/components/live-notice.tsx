import { TrackPageState } from "@/components/analytics";

export function LiveNotice({ status }: { status: "loading" | "error" }) {
  if (status === "loading") {
    return (
      <div className="flex min-h-[70svh] flex-col items-center justify-center gap-5 px-5 pt-24 text-center" role="status">
        <span className="spin-ring h-12 w-12" />
        <p className="hud text-[11px] text-white/50">در حال بارگذاری…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-center justify-center px-5 pt-24 text-center">
      {/* Reported to GA so a WordPress outage shows up as a spike of "exception" events. */}
      <TrackPageState state="error" description="store_load_failed" />
      <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-fire/40 bg-fire/10 text-2xl text-fire">
        !
      </span>
      <p className="text-xl font-bold">ارتباط با فروشگاه برقرار نشد</p>
      <p className="mt-3 text-sm leading-7 text-mute">
        صفحه را یک‌بار تازه کنید. اگر ادامه داشت، افزونه موتوتک هدلس را دوباره روی وردپرس بگذارید.
      </p>
    </div>
  );
}

export function CardSkeletons({ count = 4, className = "" }: { count?: number; className?: string }) {
  return (
    <ul className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-4 ${className}`} aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <li key={index} className="overflow-hidden rounded-[1.75rem] border border-white/5">
          <div className="skeleton aspect-[4/5]" />
          <div className="space-y-3 bg-carbon p-5">
            <div className="skeleton h-3 w-1/3 rounded-full" />
            <div className="skeleton h-4 w-4/5 rounded-full" />
            <div className="skeleton h-4 w-1/2 rounded-full" />
          </div>
        </li>
      ))}
    </ul>
  );
}
