import type { CSSProperties } from "react";

const words = [
  "Helmet Bluetooth",
  "بلوتوث کلاه",
  "Heated Gloves",
  "دستکش گرمایشی",
  "Action Cam",
  "دوربین",
  "Phone Mount",
  "هولدر موبایل",
  "Smart Riding",
  "گجت موتورسواری",
];

/** Two crossed racing-tape strips. */
export function RacingTape() {
  return (
    <section aria-hidden className="relative z-10 -mt-12 h-44 overflow-hidden sm:h-52">
      <Strip className="top-14 -rotate-[2.5deg] bg-gradient-to-l from-blaze via-fire to-ember text-black" speed="38s" />
      <Strip className="top-20 rotate-[2deg] border-y border-white/10 bg-carbon/95 text-white/70" speed="46s" reverse />
    </section>
  );
}

function Strip({ className, speed, reverse = false }: { className: string; speed: string; reverse?: boolean }) {
  return (
    <div className={`marquee absolute -inset-x-10 py-3.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] ${className}`} dir="ltr">
      <div className={`marquee-track ${reverse ? "reverse" : ""}`} style={{ "--speed": speed } as CSSProperties}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {words.map((word) => (
              <span key={`${copy}-${word}`} className="flex items-center gap-6 pe-6 text-lg font-extrabold uppercase sm:text-xl">
                <span className={/[a-z]/i.test(word) ? "font-tech italic tracking-wider" : ""}>{word}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" className="opacity-70">
                  <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
