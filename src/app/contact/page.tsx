import { ClockIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, SendIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { pageMeta } from "@/lib/seo";
import { optionalContact, site } from "@/lib/site";

export const metadata = pageMeta({
  title: "تماس و مشاوره خرید",
  description: `سفارش، استعلام قیمت و موجودی و مشاوره خرید تجهیزات موتورسواری با موتوتک: تماس و واتس‌اپ ${site.phoneDisplay} و اینستاگرام.`,
  path: "/contact",
  image: "/images/dashcam-road.jpg",
});

export default function ContactPage() {
  const channels = [
    {
      icon: InstagramIcon,
      label: "دایرکت اینستاگرام",
      value: `@${site.instagramHandle}`,
      href: optionalContact.instagram,
      ltr: true,
    },
    optionalContact.telegram
      ? { icon: SendIcon, label: "تلگرام", value: "پیام در تلگرام", href: optionalContact.telegram, ltr: false }
      : null,
    optionalContact.whatsapp
      ? { icon: PhoneIcon, label: "واتساپ", value: "پیام در واتساپ", href: optionalContact.whatsapp, ltr: false }
      : null,
    optionalContact.email
      ? { icon: MailIcon, label: "ایمیل", value: optionalContact.email, href: `mailto:${optionalContact.email}`, ltr: true }
      : null,
  ].filter((item) => item != null);

  return (
    <>
      <PageHeader
        eyebrow="Contact · تماس"
        title="سفارش، موجودی، مشاوره"
        description="قیمت، موجودی و جزئیات ارسال را از همین‌جا بپرسید؛ سریع جواب می‌دهیم."
        image="/images/dashcam-road.jpg"
        imageAlt="جاده از دید دوربین ثبت وقایع"
        compact
      />

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4">
          <a
            href={`tel:${site.phoneTel}`}
            data-reveal
            className="group relative isolate block overflow-hidden rounded-[2rem] bg-gradient-to-br from-ember via-fire to-blaze p-8 text-black sm:p-10"
          >
            <div className="absolute inset-0 -z-10 opacity-20 [background-image:repeating-linear-gradient(-45deg,transparent_0_14px,rgba(0,0,0,0.35)_14px_16px)]" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-black text-fire transition duration-500 group-hover:rotate-12 group-hover:scale-110">
              <PhoneIcon size={24} />
            </span>
            <p className="mt-8 text-sm font-medium text-black/70">تماس مستقیم برای سفارش و مشاوره</p>
            <p className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{site.phoneDisplay}</p>
          </a>

          <ul className="grid gap-4 sm:grid-cols-2">
            {channels.map(({ icon: Icon, label, value, href, ltr }, index) => (
              <li key={label} data-reveal style={{ "--d": `${(index + 1) * 90}ms` } as React.CSSProperties}>
                <a href={href} target="_blank" rel="noreferrer" data-tilt="6" className="spot surface group flex h-full flex-col rounded-[1.75rem] p-6">
                  <Icon size={24} className="text-fire" />
                  <span className="mt-6 text-xs text-white/50">{label}</span>
                  <span className="mt-1 text-lg font-bold transition group-hover:text-fire" dir={ltr ? "ltr" : undefined}>
                    {value}
                  </span>
                </a>
              </li>
            ))}
            {optionalContact.address ? (
              <li data-reveal className="surface flex flex-col rounded-[1.75rem] p-6">
                <PinIcon size={24} className="text-fire" />
                <span className="mt-6 text-xs text-white/50">آدرس</span>
                <span className="mt-1 text-sm leading-7">{optionalContact.address}</span>
              </li>
            ) : null}
            {optionalContact.hours ? (
              <li data-reveal className="surface flex flex-col rounded-[1.75rem] p-6">
                <ClockIcon size={24} className="text-fire" />
                <span className="mt-6 text-xs text-white/50">ساعت پاسخگویی</span>
                <span className="mt-1 text-sm leading-7">{optionalContact.hours}</span>
              </li>
            ) : null}
          </ul>
        </div>

        <form action={`sms:${site.phoneTel}`} data-reveal="scale" className="surface spot rounded-[2rem] p-7 sm:p-10">
          <p className="hud text-[10px] text-fire">Quick message</p>
          <h2 className="mt-3 text-2xl font-black">پیام کوتاه</h2>
          <p className="mt-2 text-sm leading-7 text-mute">با ارسال، پیام‌رسان گوشی باز می‌شود تا متن را برای موتوتک بفرستید.</p>
          <label className="mt-8 block text-sm text-white/70" htmlFor="body">
            متن پیام
          </label>
          <textarea
            id="body"
            name="body"
            rows={7}
            defaultValue="سلام، درباره محصولات موتوتک سؤال دارم."
            className="mt-3 w-full resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm leading-7 outline-none transition focus:border-fire/60 focus:bg-white/[0.05]"
          />
          <button type="submit" className="btn btn-fire mt-5 w-full">
            <SendIcon size={18} />
            آماده‌سازی پیام
          </button>
        </form>
      </div>
    </>
  );
}
