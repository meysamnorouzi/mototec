"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Browser path after hydration, so a rewritten static page can still see the real URL. */
export function useLocationPath() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => null,
  );
}
