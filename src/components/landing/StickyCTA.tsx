"use client";

import { useEffect, useState } from "react";
import WhatsAppIcon from "./WhatsAppIcon";
import { whatsappLink } from "@/lib/whatsapp";

// Phone only: appears once the hero's own button has scrolled away.
export default function StickyCTA() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const target = document.getElementById("cta-hero");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(target);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-ground-deep bg-ground/95 p-3 backdrop-blur-md transition-transform duration-300 ease-[var(--ease-out)] md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!show}
    >
      <a
        href={whatsappLink("Hola, quiero contratar un helper para mi negocio.")}
        target="_blank"
        rel="noopener"
        tabIndex={show ? 0 : -1}
        className="flex items-center justify-center gap-2.5 rounded-full bg-tomato-deep py-3.5 text-[16px] font-bold text-paper transition-transform duration-150 active:scale-[0.97]"
      >
        <WhatsAppIcon />
        Contratar un helper
      </a>
    </div>
  );
}
