"use client";

import { useEffect, useRef } from "react";

import {
  leadMethod,
  trackException,
  trackItemList,
  trackLead,
  trackNotFound,
  trackSelectItem,
  type GaItem,
  type ItemList,
} from "@/lib/analytics";
import type { Product } from "@/lib/types";

/**
 * One click listener for the whole site, mounted once in the root layout:
 * - a product card (any link with data-ga-item) sends select_item;
 * - a phone, Instagram, WhatsApp, Telegram or email link sends generate_lead.
 * Where the click happened comes from the nearest data-ga-area, else header/footer, else the page type.
 */
export function AnalyticsRuntime() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;

      const item = link.getAttribute("data-ga-item");
      if (item) {
        try {
          trackSelectItem(JSON.parse(item) as GaItem);
        } catch {
          /* A malformed attribute must never break navigation. */
        }
        return;
      }

      const method = leadMethod(link.getAttribute("href") || "");
      if (method) trackLead(method, areaOf(link));
    }

    // Capture phase: runs before any handler that navigates away or stops the event.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

function areaOf(element: Element): string {
  const marked = element.closest("[data-ga-area]")?.getAttribute("data-ga-area");
  if (marked) return marked;
  if (element.closest("header")) return "header";
  if (element.closest("footer")) return "footer";
  const path = window.location.pathname;
  if (path === "/") return "home";
  const section = path.split("/").filter(Boolean)[0] ?? "other";
  return { product: "product_page", shop: "shop", blog: "blog", contact: "contact_page", about: "about_page" }[section] ?? section;
}

/** Sends view_item_list once for each distinct set of products shown in a list. */
export function TrackItemList({ list, products }: { list: ItemList; products: Product[] }) {
  const key = `${list.id}|${products.map((product) => product.id).join(",")}`;
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (sent.current === key) return;
    sent.current = key;
    trackItemList(list, products);
    // `key` covers the list and its products.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}

/** Drop-in marker for pages that should report themselves: a missing page or a store that did not load. */
export function TrackPageState({ state, description = "" }: { state: "not_found" | "error"; description?: string }) {
  useEffect(() => {
    if (state === "not_found") trackNotFound();
    else trackException(description || "error");
  }, [state, description]);

  return null;
}
