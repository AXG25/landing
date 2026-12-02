"use client";

import { useState } from "react";
import WhatsAppIcon from "./WhatsAppIcon";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

const TRADES = ["Restaurante", "Barbería", "Clínica", "Odontología", "Estudio de tatuaje", "Otro"];

const field =
  "mono w-full rounded-none border-0 border-b-2 border-[oklch(0.22_0.004_240/0.35)] bg-transparent px-0 py-2 text-[14px] text-paper-ink placeholder:text-[var(--paper-faint)] focus:border-signal focus:outline-none transition-colors";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", business: "", trade: "", need: "" });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = `Hola, vengo de la web de AXG25.

*Nombre:* ${form.name}
*Negocio:* ${form.business}${form.trade ? ` (${form.trade})` : ""}
*Lo que más tiempo me quita:* ${form.need}`;
    window.open(whatsappLink(msg), "_blank", "noopener");
  };

  return (
    <form onSubmit={onSubmit} className="ticket px-6 pt-7 pb-12 sm:px-9 sm:pt-9">
      <div className="flex items-baseline justify-between gap-4">
        <p className="display text-[1.7rem] uppercase">Nueva comanda</p>
        <p className="mono text-[11px] text-[var(--paper-faint)]">Para: AXG25</p>
      </div>
      <div className="dotted-rule my-5" />

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--paper-faint)]">Tu nombre</span>
          <input required autoComplete="name" value={form.name} onChange={set("name")} className={field} placeholder="Ej: Tere Gómez" />
        </label>
        <label className="block">
          <span className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--paper-faint)]">Tu negocio</span>
          <input required autoComplete="organization" value={form.business} onChange={set("business")} className={field} placeholder="Ej: La Fonda de Tere" />
        </label>
      </div>

      <fieldset className="mt-7">
        <legend className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--paper-faint)]">Tipo de negocio</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {TRADES.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="trade" value={t} checked={form.trade === t} onChange={set("trade")} className="peer sr-only" />
              <span className="mono inline-block rounded-[3px] border border-[oklch(0.22_0.004_240/0.35)] px-2.5 py-1.5 text-[11px] transition-colors hover:border-paper-ink peer-checked:border-paper-ink peer-checked:bg-paper-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal">
                {t}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-7 block">
        <span className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--paper-faint)]">¿Qué se te escapa hoy?</span>
        <textarea
          required
          rows={3}
          value={form.need}
          onChange={set("need")}
          className={`${field} resize-none`}
          placeholder="Ej: Contesto WhatsApp entre cliente y cliente y se me pierden pedidos."
        />
      </label>

      <div className="dotted-rule mt-8 mb-6" />

      <button
        type="submit"
        className="group flex w-full items-center justify-center gap-3 rounded-[6px] bg-signal px-6 py-4 text-[17px] font-bold text-paper shadow-[0_6px_14px_oklch(0.47_0.19_27/0.3)] transition-[background-color,transform,box-shadow] duration-200 hover:bg-signal-deep active:translate-y-px active:shadow-[0_2px_6px_oklch(0.47_0.19_27/0.3)]"
      >
        <WhatsAppIcon />
        Enviar por WhatsApp
      </button>
      <p className="mono mt-4 text-center text-[11px] leading-relaxed text-[var(--paper-faint)]">
        Se abre WhatsApp con tu mensaje listo; tú decides si lo envías.
        <br />O escríbenos directo al{" "}
        <a href={whatsappLink()} target="_blank" rel="noopener" className="text-paper-ink underline underline-offset-4 decoration-signal">
          {WHATSAPP_DISPLAY}
        </a>
      </p>
    </form>
  );
}
