import Link from "next/link";

import { TrackPageState } from "@/components/analytics";
import { ArrowIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 text-center">
      <TrackPageState state="not_found" />
      <div className="grid-bg absolute inset-0" />
      <div className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-fire/30 shadow-[0_0_120px_-10px_rgba(255,107,0,0.5),inset_0_0_120px_-10px_rgba(255,107,0,0.35)]" />
      <div className="relative">
        <p className="font-tech text-[9rem] font-bold italic leading-none text-fire sm:text-[13rem]" dir="ltr">
          404
        </p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">از مسیر خارج شدی!</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-mute">
          این صفحه پیدا نشد. ممکن است محصول یا دسته هنوز در فروشگاه ثبت نشده باشد.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/shop" className="btn btn-fire">
            بازگشت به فروشگاه
            <ArrowIcon size={18} className="arrow" />
          </Link>
          <Link href="/" className="btn btn-ghost">
            صفحه اصلی
          </Link>
        </div>
      </div>
    </section>
  );
}
