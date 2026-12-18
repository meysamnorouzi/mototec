export const site = {
  nameFa: "موتوتک",
  nameEn: "MotoTec",
  domain: "mototec.ir",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://mototec.ir",
  slogan: "تکنولوژی بیشتر برای مسیر بهتر",
  headline: "موتورسواری، یک قدم جلوتر",
  tagline: "گجت موتورسواری",
  /** The home page's title in Google: brand first, then what people search for (kept under ~60 characters). */
  homeTitle: "موتوتک | گجت موتورسواری، اینترکام کلاه و دوربین ثبت وقایع",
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

/** Site ownership tags for Google Search Console, Bing Webmaster Tools and Yandex Webmaster. */
export const verification = {
  google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  bing: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || "",
  yandex: process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION || "",
};

// Google Tag Manager container (GTM-XXXXXXX). GA4 and any other tags are set up inside GTM.
// Only letters, digits and "-" are kept, since the id is written into an inline script.
export const gtmId = (process.env.NEXT_PUBLIC_GTM_ID || "").replace(/[^A-Za-z0-9-]/g, "");
