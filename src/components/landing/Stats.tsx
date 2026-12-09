"use client";

import { useEffect } from "react";

/** Counts an event in the site stats (see /api/stats). */
export const track = (event: string) => navigator.sendBeacon?.("/api/stats", event);

/** Counts the visit, a scan of the counter card's QR, and every click on a WhatsApp link. */
export default function Stats() {
  useEffect(() => {
    track("visita");
    if (new URLSearchParams(location.search).get("desde") === "tarjeta") track("tarjeta"); // scanned the counter card
    const click = (e: MouseEvent) => (e.target as Element).closest?.('a[href^="https://wa.me/"]') && track("whatsapp");
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
