"use client";

import { useState } from "react";
import { track } from "./Stats";
import WhatsAppIcon from "./WhatsAppIcon";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { WORKERS } from "./workers";

const ROLES = [...WORKERS.map((w) => w.role), "Uno a mi medida"];

const label = "text-[14px] font-semibold text-ink";
const field =
  "mt-2 w-full rounded-[14px] border-2 border-ground-deep bg-ground px-4 py-3 text-[16px] text-ink placeholder:text-ink-soft transition-colors focus:border-cobalt focus:bg-paper focus:outline-none";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", business: "", role: "", need: "" });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = `Hola, vengo de la web de AXG25.

*Nombre:* ${form.name}
*Negocio:* ${form.business}
*Helper que me interesa:* ${form.role || "No sé todavía"}
*Lo que más tiempo me quita:* ${form.need}`;
    track("formulario");
    window.open(whatsappLink(msg), "_blank", "noopener");
  };

  return (
    <form onSubmit={onSubmit} className="rounded-[28px] bg-paper p-6 shadow-[0_24px_60px_-30px_oklch(0.2_0.02_265/0.4)] sm:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Tu nombre</span>
          <input required autoComplete="name" value={form.name} onChange={set("name")} className={field} placeholder="Tere Gómez" />
        </label>
        <label className="block">
          <span className={label}>Tu negocio</span>
          <input required autoComplete="organization" value={form.business} onChange={set("business")} className={field} placeholder="La Fonda de Tere" />
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className={label}>¿Qué helper te sirve? <span className="font-normal text-ink-soft">(opcional)</span></legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <label key={r} className="cursor-pointer">
              <input type="radio" name="role" value={r} checked={form.role === r} onChange={set("role")} className="peer sr-only" />
              <span className="inline-block rounded-full border-2 border-ground-deep px-3.5 py-1.5 text-[14px] transition-colors hover:border-ink-soft peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt">
                {r}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 block">
        <span className={label}>¿Qué te quita más tiempo hoy?</span>
        <textarea
          required
          rows={3}
          value={form.need}
          onChange={set("need")}
          className={`${field} resize-none`}
          placeholder="Contesto WhatsApp entre cliente y cliente y se me pierden pedidos."
        />
      </label>

      <label className="mt-6 flex cursor-pointer items-start gap-3 text-[14px] leading-snug text-ink-soft">
        <input required type="checkbox" className="mt-0.5 size-[18px] shrink-0 accent-ink" />
        <span>
          Autorizo a AXG25 a tratar mis datos según la{" "}
          <a href="/privacidad" target="_blank" className="font-semibold text-ink underline underline-offset-4">
            política de tratamiento de datos
          </a>
          .
        </span>
      </label>

      <button
        type="submit"
        className="mt-7 flex w-full items-center justify-center gap-3 rounded-full bg-tomato-deep px-6 py-4 text-[17px] font-bold text-paper shadow-[0_10px_20px_-8px_oklch(0.53_0.2_30/0.55)] transition-[background-color,translate,scale] duration-200 hover:-translate-y-0.5 hover:bg-[oklch(0.46_0.19_30)] active:translate-y-0 active:scale-[0.97]"
      >
        <WhatsAppIcon />
        Enviar por WhatsApp
      </button>
      <p className="mt-4 text-center text-[14px] leading-relaxed text-ink-soft">
        Se abre WhatsApp con tu mensaje listo; tú decides si lo envías. O escríbenos directo al{" "}
        <a href={whatsappLink()} target="_blank" rel="noopener" className="whitespace-nowrap font-semibold text-ink underline decoration-tomato decoration-2 underline-offset-4">
          {WHATSAPP_DISPLAY}
        </a>
        .
      </p>
    </form>
  );
}
