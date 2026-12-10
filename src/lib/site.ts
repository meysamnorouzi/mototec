export const site = {
  nameFa: "موتوتک",
  nameEn: "MotoTec",
  domain: "mototec.ir",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://mototec.ir",
  slogan: "تکنولوژی بیشتر برای مسیر بهتر",
  headline: "موتورسواری، یک قدم جلوتر",
  tagline: "گجت موتورسواری",
  description:
    "گجت‌ها و تجهیزات هوشمند موتورسواری؛ بلوتوث و اینترکام کلاه، دستکش گرمایشی، دوربین و لوازم جانبی موتورسیکلت و خودرو. ارسال به سراسر ایران.",
  phone: "09126990161",
  phoneDisplay: "۰۹۱۲۶۹۹۰۱۶۱",
  phoneTel: "+989126990161",
  instagramHandle: "mototec_ir",
  currency: process.env.NEXT_PUBLIC_CURRENCY || "تومان",
  /**
   * Home hero animation:
   * "ride" = close-up of the glowing exhaust, then the camera pulls back to the whole motorcycle riding at night.
   * "ring" = the logo's fire ring in WebGL with the floating emblem.
   */
  heroStyle: "ride" as "ride" | "ring",
};

export const optionalContact = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM || `https://instagram.com/${site.instagramHandle}`,
  telegram: process.env.NEXT_PUBLIC_TELEGRAM || "",
  email: process.env.NEXT_PUBLIC_EMAIL || "",
  address: process.env.NEXT_PUBLIC_ADDRESS || "",
  hours: process.env.NEXT_PUBLIC_HOURS || "",
};
