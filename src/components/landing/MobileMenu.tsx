"use client";

import { useRef, useState } from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

/** The nav's section links for phones, where the bar only fits the wordmark and the WhatsApp pill. */
export default function MobileMenu({ links }: { links: [href: string, label: string][] }) {
  const [open, setOpen] = useState(false);
  const pending = useRef<string | null>(null); // the section to scroll to once the sheet has let go of the page
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Abrir menú"
        className="inline-flex size-11 items-center justify-center rounded-full border-2 border-ground-deep text-ink transition-[border-color,scale] duration-200 hover:border-ink-soft active:scale-[0.97] md:hidden"
      >
        <Menu aria-hidden className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="top"
        aria-describedby={undefined}
        onCloseAutoFocus={(e) => {
          if (!pending.current) return;
          e.preventDefault(); // don't hand focus back to the menu button: that pulls the page back up
          history.replaceState(null, "", pending.current);
          document.querySelector(pending.current)?.scrollIntoView();
          pending.current = null;
        }}
        className="menu-sheet gap-0 border-ground-deep bg-ground px-4 pb-6 text-ink [&>button:last-child]:top-2.5 [&>button:last-child]:right-4 [&>button:last-child]:flex [&>button:last-child]:size-11 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-full [&>button:last-child]:border-2 [&>button:last-child]:border-ground-deep [&>button:last-child]:opacity-100 [&>button:last-child]:focus:ring-0 [&>button:last-child]:focus:ring-offset-0 [&>button:last-child>svg]:size-5">
        <SheetTitle className="display flex h-16 items-center text-[1.6rem] tracking-[-0.04em]">AXG25</SheetTitle>
        <ul className="border-t-2 border-ink">
          {links.map(([href, label], i) => (
            <li key={href} className="border-b border-ink/15" style={{ "--i": i } as React.CSSProperties}>
              {/* the open sheet locks the page's scroll, so the jump waits for it to close (onCloseAutoFocus) */}
              <a
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  pending.current = href;
                  setOpen(false);
                }}
                className="display block py-4 text-[1.5rem]"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
