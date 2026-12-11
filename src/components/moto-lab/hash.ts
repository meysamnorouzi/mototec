"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Lab state lives in the URL hash (#tab=advisor&a=use:city,…) so a result can be shared,
 * the back button steps through answers, and nothing ever reaches the server or its logs.
 */

const EVENT = "lab-hash";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

const read = () => window.location.hash.slice(1);

export function useHashParams() {
  const hash = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => new URLSearchParams(hash), [hash]);
}

/** Merge into the hash. `push` adds a history step (used for each advisor answer). */
export function setHash(patch: Record<string, string | null>, push = false) {
  const params = new URLSearchParams(read());
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === "") params.delete(key);
    else params.set(key, value);
  }
  const next = `#${params.toString().replace(/%3A/g, ":").replace(/%2C/g, ",")}`;
  if (next === window.location.hash) return;
  const url = `${window.location.pathname}${window.location.search}${next}`;
  if (push) window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
}
