"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ElementType, type ReactNode } from "react";

// True once the element has been on screen; motion keyed to it plays once, where someone can see it.
export function useSeen<T extends Element>(options: IntersectionObserverInit = { threshold: 0.3 }) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      options,
    );
    io.observe(el);
    return () => io.disconnect();
  }, []); // options are read once, at mount
  return [ref, seen] as const;
}

const noop = () => () => {};
// False on the server and during hydration, true once the client has taken over.
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

// Children stay visible until this has mounted ("armed"), so a page without JS still shows everything;
// CSS hides armed children and plays their entrance once the element is seen (see .play in globals.css).
const ON_SCREEN = { rootMargin: "0px 0px -15% 0px" };

export default function Play({ as: Tag = "div", className = "", children }: { as?: ElementType; className?: string; children: ReactNode }) {
  // a share of the element's own height never shows on a phone when the list is taller than the screen
  // (the plans: 1.500 px), so lists play as soon as their top is on screen
  const [ref, seen] = useSeen<HTMLElement>(ON_SCREEN);
  const armed = useHydrated();
  return (
    <Tag ref={ref} className={`play ${className}`} data-armed={armed || undefined} data-play={seen || undefined}>
      {children}
    </Tag>
  );
}
