/**
 * "What's wrong with my bike": a short symptom tree that ends in likely causes,
 * a safe check the owner can do, how urgent it is and who should fix it.
 * It is a first guess for owners, not a workshop diagnosis.
 */

export type Urgency = "red" | "amber" | "green";

export type Diagnosis = {
  id: string;
  title: string;
  urgency: Urgency;
  causes: { label: string; likelihood: number }[];
  diy: string[];
  workshop: string;
  gear?: { slug: string; label: string }[];
};

export type SymptomNode = {
  id: string;
  question: string;
  options: { label: string; next: string }[];
};

export const urgencyLabels: Record<Urgency, string> = {
  red: "فوری؛ با این وضع سوار نشو",
  amber: "به‌زودی رسیدگی کن",
  green: "عجله‌ای نیست",
};

export const symptomNodes: Record<string, SymptomNode> = {
  start: {
    id: "start",
    question: "موتورت چه مشکلی دارد؟",
    options: [
      { label: "روشن نمی‌شود", next: "no-start" },
      { label: "ریپ می‌زند یا خاموش می‌شود", next: "idle" },
      { label: "دود غیرعادی دارد", next: "smoke" },
      { label: "صدای عجیب می‌دهد", next: "noise" },
      { label: "داغ می‌کند", next: "heat" },
      { label: "ترمز ضعیف است یا صدا دارد", next: "brake" },
      { label: "کم‌قدرت شده", next: "power" },
      { label: "باتری و برق", next: "elec" },
      { label: "لرزش دارد", next: "vibrate" },
    ],
  },
  "no-start": {
    id: "no-start",
    question: "وقتی استارت می‌زنی چه اتفاقی می‌افتد؟",
    options: [
      { label: "هیچ صدایی نمی‌آید، چراغ‌ها کم‌نورند", next: "d-battery" },
      { label: "استارت می‌چرخد ولی روشن نمی‌شود", next: "no-start-crank" },
      { label: "فقط تق‌تق می‌کند", next: "d-starter" },
      { label: "موتور برقی است و حرکت نمی‌کند", next: "d-ev-nogo" },
    ],
  },
  "no-start-crank": {
    id: "no-start-crank",
    question: "بوی بنزین می‌آید؟",
    options: [
      { label: "بله، بوی بنزین تند است", next: "d-flooded" },
      { label: "نه، بویی نمی‌آید", next: "d-fuel" },
      { label: "مطمئن نیستم", next: "d-spark" },
    ],
  },
  idle: {
    id: "idle",
    question: "کی بیشتر پیش می‌آید؟",
    options: [
      { label: "فقط صبح‌ها و در سرما", next: "d-choke" },
      { label: "همیشه؛ با گاز دادن بهتر می‌شود", next: "d-carb" },
      { label: "بعد از بنزین زدن شروع شد", next: "d-bad-fuel" },
    ],
  },
  smoke: {
    id: "smoke",
    question: "رنگ دود چیست؟",
    options: [
      { label: "سفید و غلیظ، بوی شیرین", next: "d-smoke-white" },
      { label: "آبی یا خاکستری، بوی روغن سوخته", next: "d-smoke-blue" },
      { label: "سیاه", next: "d-smoke-black" },
    ],
  },
  noise: {
    id: "noise",
    question: "صدا از کجاست؟",
    options: [
      { label: "تق‌تق از سرسیلندر", next: "d-valves" },
      { label: "جرق‌جرق از زنجیر و چرخ عقب", next: "d-chain" },
      { label: "جیغ یا سایش هنگام ترمز", next: "d-brake-pads" },
      { label: "صدای سایش یا لرزش در شروع حرکت (اسکوتر)", next: "d-cvt" },
    ],
  },
  heat: {
    id: "heat",
    question: "موتورت چه نوعی است؟",
    options: [
      { label: "آب‌خنک؛ فن کار نمی‌کند یا آمپر بالاست", next: "d-coolant" },
      { label: "هواخنک؛ در ترافیک داغ می‌کند", next: "d-air-heat" },
      { label: "روغن زود کم می‌شود", next: "d-smoke-blue" },
    ],
  },
  brake: {
    id: "brake",
    question: "ترمز چطور است؟",
    options: [
      { label: "دسته ترمز نرم است و تا ته می‌رود", next: "d-brake-fluid" },
      { label: "جیغ می‌کشد یا صدای فلز می‌دهد", next: "d-brake-pads" },
      { label: "هنگام ترمز فرمان می‌لرزد", next: "d-disc" },
    ],
  },
  power: {
    id: "power",
    question: "کم‌قدرتی چطور است؟",
    options: [
      { label: "دور بالا می‌رود ولی سرعت نه", next: "d-clutch" },
      { label: "در سربالایی نفس ندارد، مصرف زیاد شده", next: "d-air-filter" },
      { label: "برقی است و برد کم شده", next: "d-ev-range" },
    ],
  },
  elec: {
    id: "elec",
    question: "مشکل برق چیست؟",
    options: [
      { label: "باتری مدام خالی می‌شود", next: "d-charging" },
      { label: "چراغ‌ها کم و زیاد می‌شوند", next: "d-regulator" },
      { label: "بعد از نصب شارژر یا دوربین شروع شد", next: "d-accessory" },
    ],
  },
  vibrate: {
    id: "vibrate",
    question: "لرزش کجاست؟",
    options: [
      { label: "در سرعت مشخصی فرمان می‌لرزد", next: "d-wheel" },
      { label: "با بالا رفتن دور، کل موتور می‌لرزد", next: "d-mounts" },
      { label: "باد لاستیک را مدتی است چک نکرده‌ام", next: "d-tire-pressure" },
    ],
  },
};

export const diagnoses: Record<string, Diagnosis> = {
  "d-battery": {
    id: "d-battery",
    title: "باتری ضعیف یا سوکت شل",
    urgency: "amber",
    causes: [
      { label: "باتری خالی یا فرسوده", likelihood: 0.7 },
      { label: "سر باتری شل یا اکسیدشده", likelihood: 0.2 },
      { label: "فیوز اصلی سوخته", likelihood: 0.1 },
    ],
    diy: ["سر باتری را تمیز و سفت کن", "اگر هندل دارد، با هندل روشن کن و ۲۰ دقیقه بران", "ولتاژ باتری خاموش باید بالای ۱۲٫۴ ولت باشد"],
    workshop: "باطری‌سازی یا برق‌کار موتور",
    gear: [{ slug: "usb-chargers", label: "شارژر استاندارد فیوزدار" }],
  },
  "d-starter": {
    id: "d-starter",
    title: "رله یا دینام استارت",
    urgency: "amber",
    causes: [
      { label: "باتری نیمه‌شارژ", likelihood: 0.5 },
      { label: "رله استارت خراب", likelihood: 0.3 },
      { label: "زغال دینام استارت ساییده", likelihood: 0.2 },
    ],
    diy: ["اول باتری را شارژ کن", "اتصال سیم‌های رله را چک کن"],
    workshop: "برق‌کار موتور",
  },
  "d-ev-nogo": {
    id: "d-ev-nogo",
    title: "قطعی در مدار موتور برقی",
    urgency: "amber",
    causes: [
      { label: "کلید ترمز درگیر مانده (حرکت را قطع می‌کند)", likelihood: 0.35 },
      { label: "فیوز یا سوکت اصلی باتری", likelihood: 0.35 },
      { label: "کنترلر خطا داده", likelihood: 0.3 },
    ],
    diy: ["دسته‌های ترمز را چند بار فشار بده و رها کن", "پایه جک را کامل بالا بزن", "سوکت باتری را جدا و دوباره وصل کن"],
    workshop: "نمایندگی یا تعمیرکار موتور برقی",
  },
  "d-flooded": {
    id: "d-flooded",
    title: "موتور خفه شده (بنزین زیادی)",
    urgency: "green",
    causes: [
      { label: "ساسات زیادی یا استارت پشت‌سرهم", likelihood: 0.6 },
      { label: "سوزن ژیگلور کاربراتور گیر کرده", likelihood: 0.3 },
      { label: "شمع خیس شده", likelihood: 0.1 },
    ],
    diy: ["ساسات را ببند، ۱۰ دقیقه صبر کن", "با گاز کامل استارت بزن", "شمع را باز کن و خشک کن"],
    workshop: "اگر تکرار شد: سرویس کاربراتور",
  },
  "d-fuel": {
    id: "d-fuel",
    title: "بنزین به موتور نمی‌رسد",
    urgency: "amber",
    causes: [
      { label: "شیر بنزین بسته یا روی رزرو", likelihood: 0.3 },
      { label: "فیلتر یا شیلنگ بنزین گرفته", likelihood: 0.35 },
      { label: "پمپ بنزین (انژکتوری)", likelihood: 0.35 },
    ],
    diy: ["شیر بنزین را روی رزرو بگذار", "صدای پمپ را هنگام باز کردن سوییچ گوش کن (انژکتوری)"],
    workshop: "مکانیک موتور",
  },
  "d-spark": {
    id: "d-spark",
    title: "جرقه یا سوخت",
    urgency: "amber",
    causes: [
      { label: "شمع کثیف یا فرسوده", likelihood: 0.45 },
      { label: "وایر یا کوئل", likelihood: 0.25 },
      { label: "نرسیدن بنزین", likelihood: 0.3 },
    ],
    diy: ["شمع را باز کن؛ اگر سیاه و دوده‌ای است عوضش کن", "فاصله دهانه شمع ۰٫۷ میلی‌متر"],
    workshop: "مکانیک موتور",
  },
  "d-choke": {
    id: "d-choke",
    title: "سختی روشن شدن در سرما",
    urgency: "green",
    causes: [
      { label: "ساسات تنظیم نیست", likelihood: 0.4 },
      { label: "روغن غلیظ‌تر از استاندارد", likelihood: 0.3 },
      { label: "باتری در سرما ضعیف است", likelihood: 0.3 },
    ],
    diy: ["یک دقیقه با ساسات گرم کن", "روغن با گرانروی دفترچه بریز"],
    workshop: "تنظیم کاربراتور",
  },
  "d-carb": {
    id: "d-carb",
    title: "کاربراتور یا دریچه گاز کثیف",
    urgency: "amber",
    causes: [
      { label: "ژیگلور دور آرام گرفته", likelihood: 0.5 },
      { label: "نشتی هوا از مانیفولد", likelihood: 0.25 },
      { label: "فیلتر هوا کثیف", likelihood: 0.25 },
    ],
    diy: ["فیلتر هوا را تمیز کن", "پیچ دور آرام را کمی بیشتر کن"],
    workshop: "سرویس کاربراتور یا شستشوی انژکتور",
  },
  "d-bad-fuel": {
    id: "d-bad-fuel",
    title: "بنزین بی‌کیفیت یا آب در باک",
    urgency: "amber",
    causes: [
      { label: "آب یا رسوب در بنزین", likelihood: 0.6 },
      { label: "فیلتر بنزین گرفته", likelihood: 0.4 },
    ],
    diy: ["تا جای ممکن با بنزین تازه پر کن", "پیچ تخلیه کاسه کاربراتور را باز کن"],
    workshop: "تخلیه باک و سرویس سوخت‌رسانی",
  },
  "d-smoke-white": {
    id: "d-smoke-white",
    title: "دود سفید: ضدیخ یا بخار",
    urgency: "red",
    causes: [
      { label: "در هوای سرد فقط بخار است (طبیعی)", likelihood: 0.4 },
      { label: "واشر سرسیلندر و ورود ضدیخ (آب‌خنک‌ها)", likelihood: 0.45 },
      { label: "ترک سرسیلندر", likelihood: 0.15 },
    ],
    diy: ["اگر بعد از گرم شدن قطع شد، طبیعی است", "سطح مخزن ضدیخ را چک کن؛ اگر کم می‌شود سوار نشو"],
    workshop: "مکانیک موتور (تست نشتی)",
  },
  "d-smoke-blue": {
    id: "d-smoke-blue",
    title: "روغن‌سوزی",
    urgency: "amber",
    causes: [
      { label: "رینگ پیستون ساییده", likelihood: 0.45 },
      { label: "کاسه‌نمد گیت سوپاپ", likelihood: 0.4 },
      { label: "روغن بیش از حد پر شده", likelihood: 0.15 },
    ],
    diy: ["سطح روغن را روی جک وسط چک کن", "مصرف روغن هر ۱۰۰۰ کیلومتر را یادداشت کن"],
    workshop: "تعمیر موتور (کمپرس‌گیری)",
  },
  "d-smoke-black": {
    id: "d-smoke-black",
    title: "سوخت زیادی (مخلوط غنی)",
    urgency: "amber",
    causes: [
      { label: "فیلتر هوا گرفته", likelihood: 0.45 },
      { label: "تنظیم کاربراتور یا ساسات باز مانده", likelihood: 0.4 },
      { label: "سنسور (انژکتوری)", likelihood: 0.15 },
    ],
    diy: ["فیلتر هوا را تمیز یا عوض کن", "مطمئن شو ساسات کامل بسته است"],
    workshop: "تنظیم سوخت",
  },
  "d-valves": {
    id: "d-valves",
    title: "لقی سوپاپ",
    urgency: "amber",
    causes: [
      { label: "سوپاپ تنظیم نیست", likelihood: 0.6 },
      { label: "سفتی تایمینگ شل شده", likelihood: 0.3 },
      { label: "روغن کم", likelihood: 0.1 },
    ],
    diy: ["سطح روغن را چک کن"],
    workshop: "تنظیم سوپاپ و سفت‌کن تایم",
  },
  "d-chain": {
    id: "d-chain",
    title: "زنجیر خشک یا شل",
    urgency: "amber",
    causes: [
      { label: "زنجیر خشک است", likelihood: 0.45 },
      { label: "زنجیر شل یا کشیده شده", likelihood: 0.35 },
      { label: "دندانه‌های گلویی ساییده", likelihood: 0.2 },
    ],
    diy: ["زنجیر را بشور و روغن بزن", "خلاصی وسط زنجیر ۲ تا ۳ سانت باشد"],
    workshop: "تعویض کیت زنجیر و دنده",
  },
  "d-brake-pads": {
    id: "d-brake-pads",
    title: "لنت تمام شده",
    urgency: "red",
    causes: [
      { label: "لنت به فلز رسیده", likelihood: 0.6 },
      { label: "گردوخاک روی دیسک", likelihood: 0.25 },
      { label: "لنت بی‌کیفیت", likelihood: 0.15 },
    ],
    diy: ["از شکاف کالیپر ضخامت لنت را ببین (زیر ۲ میلی‌متر = تعویض)"],
    workshop: "تعویض لنت؛ اگر دیسک خط افتاده، تراش یا تعویض دیسک",
  },
  "d-brake-fluid": {
    id: "d-brake-fluid",
    title: "هوا در مدار ترمز یا روغن کم",
    urgency: "red",
    causes: [
      { label: "روغن ترمز کهنه یا هواگرفته", likelihood: 0.55 },
      { label: "نشتی کالیپر یا شیلنگ", likelihood: 0.3 },
      { label: "لنت بسیار ساییده", likelihood: 0.15 },
    ],
    diy: ["سطح مخزن ترمز روی فرمان را ببین", "دور کالیپر را برای نشتی نگاه کن"],
    workshop: "هواگیری و تعویض روغن ترمز (DOT 4)",
  },
  "d-disc": {
    id: "d-disc",
    title: "دیسک ترمز تاب برداشته",
    urgency: "amber",
    causes: [
      { label: "دیسک تاب دارد", likelihood: 0.6 },
      { label: "بلبرینگ چرخ لق است", likelihood: 0.25 },
      { label: "پیچ‌های دیسک شل", likelihood: 0.15 },
    ],
    diy: ["چرخ را بالا ببر و ببین دیسک موقع چرخش تاب دارد یا نه"],
    workshop: "تراش یا تعویض دیسک",
  },
  "d-cvt": {
    id: "d-cvt",
    title: "تسمه یا کلاچ CVT",
    urgency: "amber",
    causes: [
      { label: "لنت کلاچ گریز از مرکز ساییده", likelihood: 0.4 },
      { label: "وزنه‌ها (رولرها) تخت شده‌اند", likelihood: 0.35 },
      { label: "تسمه ترک یا ساییده", likelihood: 0.25 },
    ],
    diy: ["کیلومتر آخرین تعویض تسمه را چک کن"],
    workshop: "سرویس کامل پولی و تسمه",
  },
  "d-coolant": {
    id: "d-coolant",
    title: "خنک‌کاری کار نمی‌کند",
    urgency: "red",
    causes: [
      { label: "ضدیخ کم است", likelihood: 0.4 },
      { label: "فن یا فیوز فن", likelihood: 0.35 },
      { label: "ترموستات یا واترپمپ", likelihood: 0.25 },
    ],
    diy: ["موتور را خاموش کن و صبر کن خنک شود", "سطح مخزن ضدیخ را ببین؛ درب رادیاتور را داغ باز نکن"],
    workshop: "سیستم خنک‌کاری",
  },
  "d-air-heat": {
    id: "d-air-heat",
    title: "داغی هواخنک در ترافیک",
    urgency: "green",
    causes: [
      { label: "ترافیک طولانی در گرما (طبیعی)", likelihood: 0.45 },
      { label: "روغن کهنه یا کم", likelihood: 0.35 },
      { label: "مخلوط سوخت رقیق", likelihood: 0.2 },
    ],
    diy: ["روغن را به‌موقع عوض کن", "در ترافیک طولانی چند دقیقه خاموش کن"],
    workshop: "تنظیم سوخت اگر رفع نشد",
  },
  "d-clutch": {
    id: "d-clutch",
    title: "کلاچ سُر می‌خورد",
    urgency: "amber",
    causes: [
      { label: "صفحه کلاچ ساییده", likelihood: 0.5 },
      { label: "سیم کلاچ بدون خلاصی", likelihood: 0.3 },
      { label: "روغن نامناسب (اصطکاک‌کاه خودرو)", likelihood: 0.2 },
    ],
    diy: ["خلاصی سر دسته کلاچ ۱۰ تا ۲۰ میلی‌متر باشد", "روغن مخصوص موتورسیکلت (JASO MA) بریز"],
    workshop: "تعویض صفحه کلاچ",
  },
  "d-air-filter": {
    id: "d-air-filter",
    title: "تنفس موتور گرفته",
    urgency: "green",
    causes: [
      { label: "فیلتر هوا کثیف", likelihood: 0.5 },
      { label: "شمع فرسوده", likelihood: 0.3 },
      { label: "اگزوز یا انباری کربن گرفته", likelihood: 0.2 },
    ],
    diy: ["فیلتر هوا را باز کن و جلوی نور ببین", "شمع را عوض کن"],
    workshop: "سرویس دوره‌ای",
  },
  "d-ev-range": {
    id: "d-ev-range",
    title: "افت ظرفیت باتری",
    urgency: "green",
    causes: [
      { label: "عمر طبیعی باتری (چرخه شارژ)", likelihood: 0.45 },
      { label: "باد کم لاستیک", likelihood: 0.3 },
      { label: "ترمز درگیر مانده", likelihood: 0.25 },
    ],
    diy: ["باد لاستیک را تنظیم کن", "چرخ را بچرخان، باید آزاد بچرخد", "باتری را کامل خالی نکن"],
    workshop: "تست سلول‌های باتری",
    gear: [{ slug: "compressors", label: "کمپرسور باد همراه" }],
  },
  "d-charging": {
    id: "d-charging",
    title: "شارژ نشدن باتری",
    urgency: "amber",
    causes: [
      { label: "آفتامات (رگولاتور) خراب", likelihood: 0.4 },
      { label: "باتری فرسوده", likelihood: 0.35 },
      { label: "مصرف‌کننده پنهان (گجت مستقیم به باتری)", likelihood: 0.25 },
    ],
    diy: ["ولتاژ باتری روشن و دور ۳۰۰۰ باید ۱۳٫۵ تا ۱۴٫۵ ولت باشد"],
    workshop: "برق‌کار موتور",
    gear: [{ slug: "usb-chargers", label: "شارژر با سوییچ خاموش‌شونده" }],
  },
  "d-regulator": {
    id: "d-regulator",
    title: "نوسان برق",
    urgency: "amber",
    causes: [
      { label: "سوکت سیم‌پیچ یا آفتامات سوخته", likelihood: 0.5 },
      { label: "اتصال بدنه ضعیف", likelihood: 0.3 },
      { label: "لامپ پرمصرف غیراستاندارد", likelihood: 0.2 },
    ],
    diy: ["سوکت آفتامات را برای سوختگی ببین", "سیم بدنه را تمیز و سفت کن"],
    workshop: "برق‌کار موتور",
    gear: [{ slug: "lighting", label: "چراغ LED کم‌مصرف" }],
  },
  "d-accessory": {
    id: "d-accessory",
    title: "نصب غیراستاندارد گجت",
    urgency: "amber",
    causes: [
      { label: "گجت مستقیم به باتری وصل شده و همیشه روشن است", likelihood: 0.6 },
      { label: "نبود فیوز روی مسیر گجت", likelihood: 0.4 },
    ],
    diy: ["گجت را جدا کن و ببین مشکل می‌رود یا نه"],
    workshop: "نصب دوباره پشت سوییچ با فیوز",
    gear: [
      { slug: "usb-chargers", label: "شارژر USB فیوزدار" },
      { slug: "dashcam", label: "دوربین با نصب استاندارد" },
    ],
  },
  "d-wheel": {
    id: "d-wheel",
    title: "بالانس یا تاب چرخ",
    urgency: "amber",
    causes: [
      { label: "چرخ بالانس نیست", likelihood: 0.45 },
      { label: "رینگ تاب دارد", likelihood: 0.3 },
      { label: "بلبرینگ فرمان یا چرخ لق", likelihood: 0.25 },
    ],
    diy: ["باد هر دو لاستیک را تنظیم کن"],
    workshop: "بالانس چرخ و چک فرمان",
    gear: [{ slug: "tpms", label: "سنسور باد لاستیک" }],
  },
  "d-mounts": {
    id: "d-mounts",
    title: "دسته‌موتور یا پیچ‌های شل",
    urgency: "amber",
    causes: [
      { label: "لاستیک دسته‌موتور فرسوده", likelihood: 0.45 },
      { label: "پیچ‌های بدنه یا اگزوز شل", likelihood: 0.35 },
      { label: "تنظیم نبودن سوخت", likelihood: 0.2 },
    ],
    diy: ["پیچ‌های اگزوز، رکاب و قاب را سفت کن"],
    workshop: "تعویض دسته‌موتور",
  },
  "d-tire-pressure": {
    id: "d-tire-pressure",
    title: "باد لاستیک اشتباه",
    urgency: "amber",
    causes: [
      { label: "باد کم (رایج‌ترین علت لرزش و مصرف زیاد)", likelihood: 0.7 },
      { label: "لاستیک ناهموار ساییده شده", likelihood: 0.3 },
    ],
    diy: ["باد را سرد و طبق برچسب زیر زین یا دفترچه تنظیم کن", "هفته‌ای یک بار چک کن"],
    workshop: "آپاراتی",
    gear: [
      { slug: "compressors", label: "کمپرسور باد همراه" },
      { slug: "tpms", label: "سنسور باد لاستیک (TPMS)" },
    ],
  },
};

export function isDiagnosis(id: string) {
  return id in diagnoses;
}
