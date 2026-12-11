import type { MotoModel } from "./models";

/** MotoTec gadget categories that suit a bike, and why. Slugs match the WooCommerce categories. */
export type GearPick = { slug: string; title: string; why: string };

const always: GearPick[] = [
  { slug: "dashcam", title: "دوربین ثبت وقایع", why: "برای تصادف، بیمه و ثبت مسیر؛ مهم‌ترین گجت هر موتورسوار" },
  { slug: "helmet-bluetooth", title: "بلوتوث و اینترکام کلاه", why: "مکالمه، مسیریاب و موسیقی بدون برداشتن دست از فرمان" },
];

const bySegment: Record<MotoModel["segment"], GearPick[]> = {
  commuter: [
    { slug: "phone-holders", title: "هولدر موبایل", why: "برای مسیریاب و کار پیک" },
    { slug: "usb-chargers", title: "شارژر USB", why: "موبایل در طول روز خالی نمی‌شود" },
    { slug: "disc-locks", title: "قفل دیسک", why: "موتورهای پرطرفدار بیشتر دزدیده می‌شوند" },
  ],
  scooter: [
    { slug: "phone-holders", title: "هولدر موبایل", why: "مسیریاب جلوی چشم" },
    { slug: "usb-chargers", title: "شارژر USB", why: "شارژ موبایل از برق اسکوتر" },
    { slug: "disc-locks", title: "قفل دیسک", why: "اسکوترها سبک‌اند و راحت جابه‌جا می‌شوند" },
  ],
  electric: [
    { slug: "disc-locks", title: "قفل دیسک و ضدسرقت", why: "موتور برقی بی‌صدا و سبک است؛ اولین هدف سارق" },
    { slug: "phone-holders", title: "هولدر موبایل", why: "دیدن برد و مسیر" },
    { slug: "lighting", title: "چراغ LED کم‌مصرف", why: "دیده‌شدن در شب بدون کم کردن برد" },
  ],
  naked: [
    { slug: "camera-intercom", title: "دوربین کلاه", why: "ثبت رانندگی و پیچ‌ها" },
    { slug: "phone-holders", title: "هولدر موبایل ضدلرزش", why: "لرزش تک‌سیلندر به دوربین موبایل آسیب می‌زند" },
    { slug: "disc-locks", title: "قفل دیسک", why: "نیکدهای گران‌قیمت محبوب سارقان‌اند" },
  ],
  sport: [
    { slug: "camera-intercom", title: "دوربین کلاه", why: "ثبت پیست و جاده" },
    { slug: "tpms", title: "سنسور باد لاستیک", why: "باد درست در سرعت بالا حیاتی است" },
    { slug: "disc-locks", title: "قفل دیسک", why: "برای پارک در شهر" },
  ],
  cruiser: [
    { slug: "travel-accessories", title: "لوازم سفر", why: "کیف و باکس برای سفرهای طولانی" },
    { slug: "tpms", title: "سنسور باد لاستیک", why: "کروزر سنگین است و باد کم را حس نمی‌کنی" },
    { slug: "lighting", title: "چراغ کمکی", why: "جاده‌های شب" },
  ],
  adventure: [
    { slug: "compressors", title: "کمپرسور باد", why: "کم و زیاد کردن باد بین خاکی و آسفالت" },
    { slug: "tpms", title: "سنسور باد لاستیک", why: "پنچری را در جاده دور زودتر بفهمی" },
    { slug: "travel-accessories", title: "لوازم سفر", why: "باکس و کیف برای سفر" },
    { slug: "lighting", title: "چراغ کمکی", why: "جاده‌های خاکی بی‌چراغ" },
  ],
};

export function gearFor(model: MotoModel): GearPick[] {
  const seen = new Set<string>();
  return [...always, ...bySegment[model.segment]].filter((pick) => {
    if (seen.has(pick.slug)) return false;
    seen.add(pick.slug);
    return true;
  });
}
