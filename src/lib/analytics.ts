/**
 * Google Analytics 4 events, sent through Google Tag Manager's dataLayer.
 *
 * The site only pushes events here. Tag Manager has one GA4 event tag that forwards every
 * event below (see analytics/gtm-container.json), so names and parameters live in this file
 * and nowhere else. Page views are not sent from here: GA4's enhanced measurement records them,
 * including the page changes made without a reload.
 */

import { site } from "@/lib/site";
import type { Product } from "@/lib/types";

/** Every event the site sends. Tag Manager's trigger matches exactly this list. */
export type AnalyticsEvent =
  | "view_item_list"
  | "select_item"
  | "view_item"
  | "generate_lead"
  | "search"
  | "page_not_found"
  | "exception";

/**
 * Event parameters outside the ecommerce object. Each one is a Data Layer Variable in Tag Manager.
 * Tag Manager remembers the last value pushed for a key, so every event clears the keys it does
 * not use; otherwise a phone click could carry the search term of an earlier search.
 */
const PARAM_KEYS = [
  "method",
  "link_location",
  "product_id",
  "product_name",
  "stock_status",
  "search_term",
  "results_count",
  "description",
  "value",
  "currency",
] as const;

type ParamKey = (typeof PARAM_KEYS)[number];
type Params = Partial<Record<ParamKey, string | number>>;

/** A product as GA4 expects it inside `ecommerce.items`. */
export type GaItem = {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_variant?: string;
  item_category?: string;
  item_category2?: string;
  item_category3?: string;
  item_category4?: string;
  item_category5?: string;
  item_list_id?: string;
  item_list_name?: string;
  index?: number;
  price?: number;
  quantity?: number;
};

export type ItemList = { id: string; name: string };

type Ecommerce = {
  currency?: string;
  value?: number;
  item_list_id?: string;
  item_list_name?: string;
  items: GaItem[];
};

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** GA4 needs an ISO currency. Prices are in toman; Iran's ISO currency is IRR (rial), ten per toman. Same rule as seo.php. */
export const CURRENCY = "IRR";
const RIAL_PER_UNIT = site.currency.includes("تومان") ? 10 : 1;

export function gaPrice(price: number | null | undefined): number | undefined {
  return price == null || !Number.isFinite(price) ? undefined : price * RIAL_PER_UNIT;
}

/** The id used for a product everywhere in GA, so lists, views and leads join up in reports. */
export function gaItemId(product: Pick<Product, "id" | "sku">): string {
  return product.sku || String(product.id);
}

export function gaItem(product: Product, extra: { list?: ItemList; index?: number } = {}): GaItem {
  const [c1, c2, c3, c4, c5] = product.categories.map((category) => category.name).filter(Boolean);
  return clean({
    item_id: gaItemId(product),
    item_name: product.name,
    item_brand: product.brand || undefined,
    item_variant: product.model || undefined,
    item_category: c1,
    item_category2: c2,
    item_category3: c3,
    item_category4: c4,
    item_category5: c5,
    item_list_id: extra.list?.id,
    item_list_name: extra.list?.name,
    index: extra.index,
    price: gaPrice(product.price),
    quantity: 1,
  });
}

function clean<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined && v !== "")) as T;
}

export function track(event: AnalyticsEvent, params: Params = {}, ecommerce?: Ecommerce) {
  if (typeof window === "undefined") return;
  const dataLayer = (window.dataLayer = window.dataLayer || []);
  const reset = Object.fromEntries(PARAM_KEYS.map((key) => [key, undefined]));
  // Clear the previous ecommerce object first, as Google asks, so items never leak between events.
  dataLayer.push({ ecommerce: null });
  dataLayer.push({ event, ...reset, ...clean(params), ...(ecommerce ? { ecommerce } : {}) });
}

/* ───────── Product being viewed: lets a call or Instagram click on a product page carry the product ───────── */

let viewing: Product | null = null;

export function trackViewItem(product: Product) {
  viewing = product;
  const item = gaItem(product);
  track(
    "view_item",
    { stock_status: product.stockStatus },
    { currency: CURRENCY, value: item.price ?? 0, items: [item] },
  );
}

export function leaveItem(product: Product) {
  if (viewing?.id === product.id) viewing = null;
}

/* ───────── Lists and clicks on them ───────── */

export function trackItemList(list: ItemList, products: Product[]) {
  if (products.length === 0) return;
  track("view_item_list", {}, {
    item_list_id: list.id,
    item_list_name: list.name,
    // GA4 accepts up to 200 items per event.
    items: products.slice(0, 200).map((product, index) => gaItem(product, { list, index })),
  });
}

export function trackSelectItem(item: GaItem) {
  track("select_item", {}, { item_list_id: item.item_list_id, item_list_name: item.item_list_name, items: [item] });
}

/* ───────── Leads: phone, Instagram direct, WhatsApp, Telegram, email ───────── */

export type LeadMethod = "phone" | "instagram" | "whatsapp" | "telegram" | "email";

export function leadMethod(href: string): LeadMethod | null {
  const url = href.trim().toLowerCase();
  if (url.startsWith("tel:")) return "phone";
  if (url.startsWith("mailto:")) return "email";
  let host = "";
  try {
    host = new URL(url, window.location.href).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  if (host === "wa.me" || host.endsWith("whatsapp.com")) return "whatsapp";
  if (host === "t.me" || host === "telegram.me" || host.endsWith("telegram.org")) return "telegram";
  if (host === "instagram.com" || host.endsWith(".instagram.com") || host === "instagr.am" || host === "ig.me") return "instagram";
  return null;
}

export function trackLead(method: LeadMethod, location: string) {
  const product = viewing && window.location.pathname.startsWith("/product/") ? viewing : null;
  const price = product ? gaPrice(product.price) : undefined;
  track("generate_lead", {
    method,
    link_location: location,
    product_id: product ? gaItemId(product) : undefined,
    product_name: product?.name,
    stock_status: product?.stockStatus,
    value: price,
    currency: price != null ? CURRENCY : undefined,
  });
}

/* ───────── Search, missing pages, errors ───────── */

export function trackSearch(term: string, resultsCount: number) {
  track("search", { search_term: term, results_count: resultsCount });
}

export function trackNotFound() {
  track("page_not_found");
}

export function trackException(description: string) {
  track("exception", { description: description.slice(0, 100) });
}
