"use client";

import { TrackPageState } from "@/components/analytics";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center px-5 pt-24 text-center">
      <TrackPageState state="error" description={`page_error: ${error.message || "unknown"}`} />
      <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-fire/40 bg-fire/10 font-tech text-2xl text-fire">
        !
      </span>
      <h1 className="text-3xl font-black">ارتباط با فروشگاه برقرار نشد</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-mute">
        دریافت محصولات یا بلاگ ممکن نشد. چند لحظه بعد دوباره امتحان کنید.
      </p>
      <button type="button" onClick={reset} className="btn btn-fire mt-8">
        تلاش دوباره
      </button>
    </section>
  );
}
