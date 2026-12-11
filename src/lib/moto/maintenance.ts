import type { MotoModel, ServiceFamily } from "./models";

/**
 * Periodic service by engine family, with intervals shortened for Iranian riding:
 * dust, heat, short trips and variable fuel. Always defer to the owner's manual.
 */

export type ServiceItem = {
  id: string;
  label: string;
  everyKm?: number;
  everyMonths?: number;
  note?: string;
  /** MotoTec category that helps with this job. */
  gear?: string;
};

const chain: ServiceItem[] = [
  { id: "chain-lube", label: "روغن‌کاری زنجیر", everyKm: 500, note: "بعد از باران یا شستشو هم لازم است" },
  { id: "chain-adjust", label: "تنظیم خلاصی زنجیر", everyKm: 1000, note: "۲ تا ۳ سانتی‌متر بازی وسط زنجیر" },
];

const tires = (km: number): ServiceItem[] => [
  { id: "tire-pressure", label: "چک باد لاستیک", everyKm: 300, everyMonths: 1, gear: "compressors", note: "سرد چک شود" },
  { id: "tires", label: "تعویض لاستیک‌ها", everyKm: km, note: "یا وقتی آج به ۱٫۶ میلی‌متر رسید", gear: "tpms" },
];

export const schedules: Record<ServiceFamily, { label: string; items: ServiceItem[] }> = {
  "carb-air": {
    label: "هواخنک کاربراتوری",
    items: [
      { id: "oil", label: "تعویض روغن موتور", everyKm: 1000, everyMonths: 2 },
      { id: "oil-screen", label: "شستشوی توری روغن", everyKm: 3000 },
      { id: "air-filter", label: "تمیزکاری فیلتر هوا", everyKm: 3000, note: "در شهرهای پرگردوخاک زودتر" },
      { id: "spark-plug", label: "تعویض شمع", everyKm: 4000 },
      { id: "valves", label: "تنظیم سوپاپ", everyKm: 4000, note: "صدای تق‌تق از سرسیلندر یعنی دیر شده" },
      { id: "carb", label: "سرویس و تنظیم کاربراتور", everyKm: 6000 },
      ...chain,
      { id: "chain-kit", label: "تعویض زنجیر و دنده‌ها", everyKm: 15000 },
      { id: "brakes", label: "لنت یا کفشک ترمز", everyKm: 8000 },
      { id: "clutch-cable", label: "روغن‌کاری و تنظیم سیم کلاچ و گاز", everyKm: 3000 },
      ...tires(15000),
      { id: "battery", label: "چک یا تعویض باتری", everyMonths: 24, gear: "usb-chargers" },
    ],
  },
  "fi-air": {
    label: "هواخنک/روغن‌خنک انژکتوری",
    items: [
      { id: "oil", label: "تعویض روغن موتور", everyKm: 2000, everyMonths: 4 },
      { id: "oil-filter", label: "تعویض فیلتر روغن", everyKm: 4000 },
      { id: "air-filter", label: "تعویض فیلتر هوا", everyKm: 8000 },
      { id: "spark-plug", label: "تعویض شمع", everyKm: 8000 },
      { id: "valves", label: "تنظیم سوپاپ", everyKm: 10000 },
      { id: "throttle", label: "تمیزکاری دریچه گاز و انژکتور", everyKm: 10000 },
      ...chain,
      { id: "chain-kit", label: "تعویض زنجیر و دنده‌ها", everyKm: 20000 },
      { id: "brakes", label: "لنت ترمز", everyKm: 10000 },
      { id: "brake-fluid", label: "تعویض روغن ترمز", everyMonths: 24 },
      ...tires(18000),
      { id: "battery", label: "چک یا تعویض باتری", everyMonths: 30 },
    ],
  },
  "fi-liquid": {
    label: "آب‌خنک انژکتوری",
    items: [
      { id: "oil", label: "تعویض روغن موتور", everyKm: 3000, everyMonths: 6, note: "دفترچه ممکن است بیشتر بگوید؛ در گرما و ترافیک ایران کوتاه‌تر بگیرید" },
      { id: "oil-filter", label: "تعویض فیلتر روغن", everyKm: 3000 },
      { id: "air-filter", label: "تعویض فیلتر هوا", everyKm: 9000 },
      { id: "spark-plug", label: "تعویض شمع", everyKm: 12000 },
      { id: "valves", label: "چک لقی سوپاپ", everyKm: 15000 },
      { id: "coolant", label: "تعویض ضدیخ", everyKm: 20000, everyMonths: 24, note: "سطح مخزن را هر ماه ببینید" },
      ...chain,
      { id: "chain-kit", label: "تعویض زنجیر و دنده‌ها", everyKm: 20000 },
      { id: "brakes", label: "لنت ترمز", everyKm: 10000 },
      { id: "brake-fluid", label: "تعویض روغن ترمز", everyMonths: 24 },
      ...tires(15000),
      { id: "battery", label: "چک یا تعویض باتری", everyMonths: 30 },
    ],
  },
  "cvt-scooter": {
    label: "اسکوتر CVT",
    items: [
      { id: "oil", label: "تعویض روغن موتور", everyKm: 2000, everyMonths: 4 },
      { id: "gear-oil", label: "تعویض روغن دنده (گیربکس عقب)", everyKm: 6000 },
      { id: "air-filter", label: "تعویض فیلتر هوا", everyKm: 6000 },
      { id: "cvt-filter", label: "تمیزکاری فیلتر محفظه CVT", everyKm: 6000 },
      { id: "belt", label: "تعویض تسمه CVT", everyKm: 15000, note: "ترک یا ساییدگی دیدید زودتر" },
      { id: "rollers", label: "تعویض وزنه‌ها (رولرها)", everyKm: 12000 },
      { id: "clutch-shoes", label: "چک لنت کلاچ گریز از مرکز", everyKm: 20000 },
      { id: "spark-plug", label: "تعویض شمع", everyKm: 8000 },
      { id: "valves", label: "تنظیم سوپاپ", everyKm: 8000 },
      { id: "brakes", label: "لنت ترمز", everyKm: 8000 },
      { id: "brake-fluid", label: "تعویض روغن ترمز", everyMonths: 24 },
      ...tires(12000),
      { id: "battery", label: "چک یا تعویض باتری", everyMonths: 24 },
    ],
  },
  electric: {
    label: "برقی",
    items: [
      { id: "battery-health", label: "چک سلامت باتری و شارژر", everyMonths: 6, note: "باتری را زیر ۲۰٪ نگذارید و در گرما شارژ نکنید" },
      { id: "connectors", label: "چک سوکت‌ها و نفوذ آب", everyKm: 3000, everyMonths: 6 },
      { id: "brakes", label: "لنت ترمز", everyKm: 6000 },
      { id: "brake-fluid", label: "تعویض روغن ترمز", everyMonths: 24 },
      { id: "hub-bearing", label: "چک بلبرینگ موتور توی چرخ", everyKm: 10000 },
      { id: "suspension", label: "چک کمک‌فنرها", everyKm: 10000 },
      ...tires(10000),
      { id: "lock", label: "قفل دیسک و ردیاب", everyMonths: 12, note: "موتور برقی سبک است و زیاد دزدیده می‌شود", gear: "disc-locks" },
    ],
  },
};

export type ItemStatus = {
  item: ServiceItem;
  status: "overdue" | "soon" | "ok";
  /** km left until due, negative when overdue. */
  kmLeft: number | null;
  monthsLeft: number | null;
  /** 0–1: how far through its interval the item is. */
  wear: number;
};

/**
 * Assumes everything due at the last full service was done then.
 * An item is overdue when one of its km milestones (or its months) has passed since.
 */
export function serviceStatus(model: MotoModel, odometer: number, lastServiceKm: number, monthsSince: number): ItemStatus[] {
  const items = schedules[model.serviceFamily].items;
  const last = Math.min(Math.max(0, lastServiceKm), odometer);

  return items
    .map((item) => {
      let kmLeft: number | null = null;
      let wearKm = 0;
      if (item.everyKm) {
        const next = (Math.floor(last / item.everyKm) + 1) * item.everyKm;
        kmLeft = next - odometer;
        wearKm = 1 - kmLeft / item.everyKm;
      }
      let monthsLeft: number | null = null;
      let wearMonths = 0;
      if (item.everyMonths) {
        monthsLeft = item.everyMonths - monthsSince;
        wearMonths = monthsSince / item.everyMonths;
      }

      const overdue = (kmLeft !== null && kmLeft <= 0) || (monthsLeft !== null && monthsLeft <= 0);
      const soonKm = kmLeft !== null && item.everyKm ? kmLeft <= Math.max(150, item.everyKm * 0.15) : false;
      const soonMonths = monthsLeft !== null ? monthsLeft <= 1 : false;
      const status: ItemStatus["status"] = overdue ? "overdue" : soonKm || soonMonths ? "soon" : "ok";

      return { item, status, kmLeft, monthsLeft, wear: Math.min(1, Math.max(wearKm, wearMonths)) };
    })
    .sort((a, b) => b.wear - a.wear);
}
