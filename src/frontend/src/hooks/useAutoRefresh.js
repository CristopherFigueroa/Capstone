"use client";

import { useEffect, useRef } from "react";

/**
 * Refresca los datos automáticamente al volver a la pestaña y de forma periódica
 * solo mientras la pestaña está visible.
 */
export default function useAutoRefresh(callback, intervalMs = 30000, enabled = true) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const runIfVisible = () => {
      if (document.visibilityState === "visible") {
        savedCallback.current();
      }
    };

    const timer = setInterval(runIfVisible, intervalMs);
    document.addEventListener("visibilitychange", runIfVisible);
    window.addEventListener("focus", runIfVisible);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", runIfVisible);
      window.removeEventListener("focus", runIfVisible);
    };
  }, [intervalMs, enabled]);
}
