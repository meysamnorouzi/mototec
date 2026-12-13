import { ArrowIcon } from "@/components/icons";
import { SplitWords } from "@/components/split-words";
import { formatNumber } from "@/lib/format";
import { models, priceAsOf } from "@/lib/moto/models";

type Mark = "full" | "part" | "none";

const features = ["راهنمای خرید", "مقایسه تعاملی", "مشخصات فنی", "قیمت روز", "قطعه بر اساس مدل", "سرویس و عیب‌یابی", "گجت برای هر مدل"];

const competitors: { name: string; url: string; kind: string; marks: Mark[] }[] = [
  { name: "پدال", url: "https://www.pedal.ir/motorcycle/731142-guide-to-buying-a-motorcycle-in-iran/", kind: "مجله و راهنما", marks: ["full", "part", "part", "part", "none", "none", "none"] },
  { name: "باما", url: "https://bama.ir/motorcycle-reviews/honda", kind: "آگهی و مشخصات", marks: ["none", "none", "full", "part", "none", "none", "none"] },
  { name: "یوزرو", url: "https://www.yuzro.com/category/motorcycle/motorcycle-comparison/", kind: "مقاله مقایسه", marks: ["part", "part", "part", "none", "none", "none", "none"] },
  { name: "مستر کاسکت", url: "https://mrkasket.com/motorcycle/up-to-400-million/", kind: "فهرست بر اساس بودجه", marks: ["full", "none", "part", "part", "none", "none", "none"] },
  { name: "دکتر موتوری", url: "https://drmotori.com/motorcycle-models", kind: "فروشگاه قطعه", marks: ["none", "none", "none", "none", "full", "none", "none"] },
  { name: "کالانت ۲۴", url: "https://kalanet24.com/", kind: "قطعه با عکس", marks: ["none", "none", "none", "none", "full", "none", "none"] },
  { name: "موتوریار", url: "https://motoryar.com/", kind: "فروشگاه قطعه", marks: ["none", "none", "none", "none", "full", "none", "none"] },
  { name: "ایساتیس موتور", url: "https://isatismotor.com/", kind: "فروشگاه قطعه", marks: ["none", "none", "none", "none", "full", "none", "none"] },
  { name: "نبض قیمت و خبرگزاری‌ها", url: "https://nabzgheymat.ir/", kind: "جدول قیمت روز", marks: ["none", "none", "none", "full", "none", "none", "none"] },
];

const ours: Mark[] = ["full", "full", "full", "part", "part", "full", "full"];

const findings = [
  {
    title: "هیچ سایت ایرانی مشاور خرید تعاملی ندارد",
    text: "راهنماها مقاله‌اند: «بهترین موتور تا ۴۰۰ میلیون». هیچ‌کدام سؤال نمی‌پرسند و نتیجه را بر اساس کار، بودجه و قد آدم تنظیم نمی‌کنند.",
  },
  {
    title: "مقایسه موتور هنوز مقاله‌ای است",
    text: "باما برای خودرو ابزار مقایسه بیش از ۱۰۰ مشخصه دارد، ولی بخش موتورش فقط فهرست مدل‌ها و مشخصات است. یوزرو و پدال مقایسه را در متن می‌نویسند.",
  },
  {
    title: "قطعه بر اساس مدل، استاندارد شده؛ گجت نه",
    text: "دکتر موتوری، موتوریار، ایساتیس و کالانت قطعه را با برند، مدل و کد فنی پیدا می‌کنند. هیچ‌کس گجت و لوازم جانبی را به مدل موتور وصل نکرده است.",
  },
  {
    title: "خدمات مالکان فقط در خودرو هست",
    text: "بم‌خودرو، مدیران‌خودرو و بهمن نوبت‌دهی آنلاین و سرویس در محل دارند. برای موتورسیکلت چیزی مشابه پیدا نشد.",
  },
  {
    title: "برقی‌ها رشد می‌کنند و قوانینشان گنگ است",
    text: "کویر چند مدل برقی دارد. موتور برقی هم پلاک و گواهینامه می‌خواهد و خریدار این را نمی‌داند.",
  },
  {
    title: "قیمت‌ها هر چند هفته عوض می‌شوند",
    text: "۱۲۵ها حدود ۲۳۰ تا ۳۱۰ میلیون، ۲۰۰ تا ۲۵۰های داخلی ۳۵۰ تا ۶۰۰ میلیون و وارداتی‌ها از یک میلیارد به بالا هستند. داده باید بدون بیلد دوباره به‌روز شود.",
  },
];

const have = [
  "فروشگاه گجت با ووکامرس و دسته‌های مرتب (دوربین، اینترکام، هولدر، شارژر، قفل، TPMS)",
  "بلاگ و سئوی کامل با seo.php، نقشه سایت و llms.txt",
  "وردپرس هدلس که بدون بیلد دوباره محصول و نوشته را نشان می‌دهد",
  "همین آزمایشگاه: مشاور خرید، مقایسه، سرویس، عیب‌یاب و گجت برای هر مدل",
];

const need = [
  "بانک مدل‌های موتور در وردپرس، با قیمت و مشخصات بازبینی‌شده و تاریخ به‌روزرسانی",
  "فیلد «سازگار با مدل‌های موتور» روی محصولات ووکامرس، تا گجت و قطعه دقیق به مدل وصل شود",
  "ثبت ناشناس جواب‌های مشاور، برای دیدن تقاضای واقعی (بودجه‌ها، کاربری‌ها، مدل‌های پرطرفدار)",
  "نوشته‌های بلاگ برای هر مدل پرطرفدار: «بهترین گجت‌ها برای NMAX» و مشابه",
  "شریک سرویس‌کار در چند شهر، برای تبدیل یادآور سرویس به نوبت واقعی",
  "یادآور سرویس با پیامک یا تلگرام برای خریداران موتوتک",
];

const sources = [
  { label: "پدال: راهنمای خرید موتور از ۲۵۰ میلیون تا ۱٫۲ میلیارد", url: "https://www.pedal.ir/motorcycle/731142-guide-to-buying-a-motorcycle-in-iran/" },
  { label: "یوزرو: بایگانی مقایسه موتورسیکلت", url: "https://www.yuzro.com/category/motorcycle/motorcycle-comparison/" },
  { label: "مستر کاسکت: بهترین موتور تا ۴۰۰ میلیون", url: "https://mrkasket.com/motorcycle/up-to-400-million/" },
  { label: "ایمالز: بهترین موتورهای بازار ایران", url: "https://emalls.ir/Text/347458/" },
  { label: "باما: مشخصات فنی موتورسیکلت‌ها", url: "https://bama.ir/motorcycle-reviews/yamaha" },
  { label: "باما: مقایسه خودرو", url: "https://bama.ir/car-comparison" },
  { label: "نبض قیمت: قیمت موتورسیکلت ۱۹ آبان ۱۴۰۵", url: "https://nabzgheymat.ir/" },
  { label: "ایران‌جیب: قیمت موتورسیکلت ۲۷ مهر ۱۴۰۵", url: "https://www.iranjib.ir/" },
  { label: "تیتر یک اقتصاد: قیمت موتورسیکلت ۳ شهریور ۱۴۰۵", url: "https://titre1eghtesad.com/" },
  { label: "دکتر موتوری: قطعات بر اساس مدل", url: "https://drmotori.com/motorcycle-models" },
  { label: "کالانت ۲۴: قطعات موتورسیکلت", url: "https://kalanet24.com/" },
  { label: "موتوریار", url: "https://motoryar.com/" },
  { label: "ایساتیس موتور", url: "https://isatismotor.com/" },
  { label: "کرمان‌موتور: سرویس در محل", url: "https://emdad.kermanmotor.com/periodic-service" },
  { label: "خودرو۴۵: شرایط گواهینامه موتور", url: "https://khodro45.com/mag/motorcycle-driving-license-terms/" },
  {
    label: "عکس سه‌بعدی نینجا ۴۰۰: Mr.choppers، ویکی‌مدیا (CC BY-SA 4.0، بُرش‌خورده و برجسته‌شده)",
    url: "https://commons.wikimedia.org/wiki/File:Kawasaki_Ninja_400_KRT_Edition_(facelift_model)_right_side.jpg",
  },
];

function MarkCell({ mark, strong = false }: { mark: Mark; strong?: boolean }) {
  if (mark === "full")
    return <span className={`mx-auto block h-3 w-3 rounded-full ${strong ? "bg-fire shadow-[0_0_12px_#ff6b00]" : "bg-white/80"}`} aria-label="دارد" />;
  if (mark === "part")
    return (
      <span
        className={`mx-auto block h-3 w-3 rounded-full border-2 ${strong ? "border-fire" : "border-white/50"}`}
        style={{ background: `linear-gradient(90deg, ${strong ? "#ff6b00" : "rgb(255 255 255 / 0.5)"} 50%, transparent 50%)` }}
        aria-label="تا حدی"
      />
    );
  return <span className="mx-auto block h-px w-3 bg-white/20" aria-label="ندارد" />;
}

/** Links back with "../" so the secret path lives only in the route folder name. */
export function Insight() {
  const priced = models.filter((model) => model.priceSource === "report").sort((a, b) => a.priceMin - b.priceMin);
  const scale = Math.max(...priced.map((model) => model.priceMax));

  return (
    <div className="relative">
      <section className="relative isolate overflow-hidden pt-28 sm:pt-32">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -top-40 right-1/4 h-96 w-96 rounded-full bg-fire/20 blur-[140px]" />
        <div className="relative mx-auto max-w-7xl px-5 pb-10">
          <p className="hud fade-up flex items-center gap-3 text-[11px] text-fire">
            <span className="h-px w-8 bg-fire/70" />
            Market insight · آذر ۱۴۰۵
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-black leading-[1.2] sm:text-6xl">
            <SplitWords text="بازار موتور ایران؛ چه هست و چه نیست" base={120} />
          </h1>
          <p className="fade-up mt-4 max-w-2xl text-sm leading-8 text-white/60" style={{ "--d": "400ms" } as React.CSSProperties}>
            بررسی سایت‌های راهنمای خرید، مشخصات، قیمت روز، قطعه و خدمات موتورسیکلت در ایران، و جایی که موتوتک می‌تواند اول باشد.
          </p>
          <a href="../" className="btn btn-fire fade-up mt-8" style={{ "--d": "550ms" } as React.CSSProperties}>
            برگشت به آزمایشگاه
            <ArrowIcon size={16} className="arrow" />
          </a>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-5 pb-28">
        <section>
          <p className="hud text-[10px] text-white/40" data-reveal>
            Findings
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {findings.map((finding, index) => (
              <li key={finding.title} data-reveal style={{ "--d": `${(index % 3) * 100}ms` } as React.CSSProperties}>
                <div data-tilt="5" className="spot surface h-full rounded-[1.75rem] p-6">
                  <span className="font-tech text-xs text-fire">0{index + 1}</span>
                  <h2 className="mt-3 text-lg font-black leading-8">{finding.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-white/60">{finding.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section data-reveal>
          <p className="hud text-[10px] text-white/40">Competitor map</p>
          <h2 className="mt-2 text-2xl font-black">چه کسی چه چیزی دارد</h2>
          <div className="surface mt-5 overflow-x-auto rounded-[1.75rem]">
            <table className="w-full min-w-[52rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-black/30">
                  <th className="p-4 text-start text-xs font-medium text-white/45">سایت</th>
                  {features.map((feature) => (
                    <th key={feature} className="p-4 text-center text-[11px] font-medium text-white/55">
                      {feature}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {competitors.map((site) => (
                  <tr key={site.name} className="border-b border-white/5">
                    <th className="p-4 text-start">
                      <a href={site.url} target="_blank" rel="noreferrer noopener" className="text-sm font-bold hover:text-fire">
                        {site.name}
                      </a>
                      <span className="block text-[11px] font-normal text-white/40">{site.kind}</span>
                    </th>
                    {site.marks.map((mark, index) => (
                      <td key={index} className="p-4 text-center">
                        <MarkCell mark={mark} />
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-fire/[0.06]">
                  <th className="p-4 text-start">
                    <span className="text-sm font-black text-fire">موتوتک لب</span>
                    <span className="block text-[11px] font-normal text-white/50">این آزمایشگاه</span>
                  </th>
                  {ours.map((mark, index) => (
                    <td key={index} className="p-4 text-center">
                      <MarkCell mark={mark} strong />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-white/40">● دارد · ◐ تا حدی (مقاله یا بخشی از کار) · — ندارد. بر اساس بررسی آذر ۱۴۰۵.</p>
        </section>

        <section data-reveal>
          <p className="hud text-[10px] text-white/40">Price bands · {priceAsOf}</p>
          <h2 className="mt-2 text-2xl font-black">کجای بازار پر است، کجا خالی</h2>
          <div className="surface mt-5 rounded-[1.75rem] p-5 sm:p-6">
            <ul className="space-y-2.5">
              {priced.map((model, index) => (
                <li key={model.id} className="grid grid-cols-[9rem_1fr_6rem] items-center gap-3 text-xs sm:grid-cols-[13rem_1fr_7rem]">
                  <span className="truncate text-white/75">{model.nameFa}</span>
                  <span className="relative h-2.5 rounded-full bg-white/[0.04]">
                    <span
                      className="bar-grow absolute inset-y-0 rounded-full"
                      style={{
                        right: `${(model.priceMin / scale) * 100}%`,
                        width: `${Math.max(1.2, ((model.priceMax - model.priceMin) / scale) * 100)}%`,
                        background: `linear-gradient(90deg, ${model.color}, #ff6b00)`,
                        boxShadow: "0 0 14px rgba(255,107,0,0.45)",
                        "--d": `${index * 50}ms`,
                      } as React.CSSProperties}
                    />
                  </span>
                  <span className="text-left font-tech text-white/55">
                    {formatNumber(model.priceMin)} تا {formatNumber(model.priceMax)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] leading-6 text-white/40">
              میلیون تومان، از جدول‌های قیمت شهریور تا آبان ۱۴۰۵. فاصله ۶۰۰ میلیون تا ۱ میلیارد کم‌مدل است: جای خوبی برای راهنمای «بهترین انتخاب در این بازه».
            </p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div data-reveal className="surface rounded-[1.75rem] p-6">
            <p className="hud text-[10px] text-emerald-300/80">What we have</p>
            <h2 className="mt-2 text-xl font-black">داریم</h2>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-white/75">
              {have.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal style={{ "--d": "120ms" } as React.CSSProperties} className="surface rounded-[1.75rem] p-6">
            <p className="hud text-[10px] text-fire">What we need</p>
            <h2 className="mt-2 text-xl font-black">لازم داریم</h2>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-white/75">
              {need.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fire" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section data-reveal>
          <p className="hud text-[10px] text-white/40">Sources</p>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {sources.map((source) => (
              <li key={source.url + source.label}>
                <a href={source.url} target="_blank" rel="noreferrer noopener" className="group flex items-center gap-2 text-white/60 hover:text-fire">
                  <ArrowIcon size={12} className="shrink-0 text-white/30 group-hover:text-fire" />
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
