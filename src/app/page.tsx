import Figure from "@/components/landing/Figure";
import Team from "@/components/landing/Team";
import ContactForm from "@/components/landing/ContactForm";
import EyeTracker from "@/components/landing/EyeTracker";
import StickyCTA from "@/components/landing/StickyCTA";
import WhatsAppIcon from "@/components/landing/WhatsAppIcon";
import { WORKERS } from "@/components/landing/workers";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

const wrap = "mx-auto w-full max-w-[76rem] px-4 sm:px-8";

// hero cast: size + vertical offset per figure so the line-up feels like a group photo
const CAST = [
  { i: 0, w: "sm:w-[15%]" },
  { i: 1, w: "sm:w-[17%]" },
  { i: 2, w: "sm:w-[14%]" },
  { i: 3, w: "sm:w-[16%]" },
  { i: 4, w: "sm:w-[15%]" },
  { i: 5, w: "sm:w-[16%]" },
];

const TRADES = [
  { name: "Restaurantes", line: "Pedidos y domicilios por WhatsApp, sin dejar la cocina.", color: "var(--tomato)" },
  { name: "Barberías", line: "La agenda llena sin contestar con las tijeras en la mano.", color: "var(--sun)" },
  { name: "Clínicas", line: "Citas, confirmaciones y recordatorios para que nadie falte.", color: "var(--mint)" },
  { name: "Odontologías", line: "Valoraciones agendadas y dudas de tratamiento resueltas.", color: "var(--cobalt)" },
  { name: "Estudios de tatuaje", line: "Cotizaciones, referencias y cuidados antes y después.", color: "var(--lilac)" },
  { name: "Tiendas online", line: "Compradores atendidos, pedidos al día e inventario en orden.", color: "var(--tangerine)" },
];

const STEPS = [
  { t: "Nos escribes", d: "Por WhatsApp nos cuentas cómo atiendes hoy y qué se te escapa." },
  { t: "Lo armamos", d: "Con tus servicios, precios, horarios y tu forma de hablarle a la gente." },
  { t: "Lo pruebas", d: "Antes de que hable con un cliente, lo revisas y lo ajustamos contigo." },
  { t: "Empieza a trabajar", d: "Y nosotros lo cuidamos y lo mejoramos con lo que preguntan tus clientes." },
];

const NIGHT = [
  ["23:48", "Jhon Fredy", "tomó un pedido para mañana temprano"],
  ["01:15", "Manuela", "le respondió a un comprador por su envío"],
  ["03:12", "Yuli", "contestó una llamada y agendó una valoración"],
  ["05:30", "Don Jairo", "avisó que el arroz alcanza hasta el jueves"],
  ["06:02", "Mafe", "confirmó las citas del día para el equipo"],
];

const CUSTOM = ["Cobrar a quien está atrasado", "Responder reseñas", "Enviar cotizaciones", "Hacer seguimiento a clientes", "Confirmar entregas"];

export default function Home() {
  return (
    <>
      <EyeTracker />

      <header className="sticky top-0 z-40 border-b border-ground-deep/80 bg-ground/90 backdrop-blur-md">
        <nav className={`${wrap} flex h-16 items-center justify-between`} aria-label="Principal">
          <a href="#inicio" className="display text-[1.6rem] tracking-[-0.04em]">
            AXG25
          </a>
          <div className="flex items-center gap-7">
            <ul className="hidden items-center gap-7 text-[15px] font-medium text-ink-soft md:flex">
              <li><a className="transition-colors hover:text-ink" href="#equipo">El equipo</a></li>
              <li><a className="transition-colors hover:text-ink" href="#a-tu-medida">A tu medida</a></li>
              <li><a className="transition-colors hover:text-ink" href="#como-funciona">Cómo funciona</a></li>
            </ul>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[14px] font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5"
            >
              <WhatsAppIcon className="size-4" />
              Escríbenos
            </a>
          </div>
        </nav>
      </header>

      <main id="inicio">
        {/* HERO */}
        <section id="hero" className="overflow-hidden">
          <div className={`${wrap} pt-12 sm:pt-20`}>
            <h1 className="display max-w-[14ch] text-[clamp(3rem,9vw,6rem)]">Refuerzos para tu equipo. Las 24 horas.</h1>
            <div className="mt-6 flex flex-col gap-8">
              <p className="max-w-[46ch] text-[1.15rem] leading-relaxed text-ink-soft sm:text-[1.25rem]">
                Trabajadores virtuales con IA que se encargan de lo repetitivo para que tú y tu gente se dediquen a atender bien. Y si necesitas uno que no está aquí, te lo armamos.
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                <a
                  id="cta-hero"
                  href={whatsappLink("Hola, quiero contratar un trabajador virtual para mi negocio.")}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-3 rounded-full bg-tomato-deep px-7 py-4 text-[17px] font-bold text-paper shadow-[0_12px_24px_-10px_oklch(0.53_0.2_30/0.6)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[oklch(0.46_0.19_30)]"
                >
                  <WhatsAppIcon />
                  Contratar un trabajador
                </a>
                <a href="#equipo" className="text-[16px] font-semibold underline decoration-2 underline-offset-[6px] decoration-ink/30 transition-colors hover:decoration-ink">
                  Conoce al equipo
                </a>
              </div>
            </div>
          </div>

          <div className={`${wrap} mt-10 sm:mt-14`}>
            <div className="flex items-end border-b-[3px] border-ink sm:justify-between sm:gap-[1%]">
              {CAST.map(({ i, w }) => {
                const x = WORKERS[i];
                return (
                  <div key={x.id} className={`${w} relative -mb-[3px] w-[19%] shrink-0 ${i > 0 ? "-ml-[2.4%] sm:ml-0" : ""}`} style={{ zIndex: 6 - Math.abs(i - 2.5) * 2 | 0 }}>
                    <Figure w={x} blinkDelay={i * 0.9} title={`${x.name}, ${x.role.toLowerCase()}`} />
                  </div>
                );
              })}
            </div>
            <div className="mt-3 hidden justify-between text-[13px] font-semibold text-ink-soft sm:flex">
              {CAST.map(({ i, w }) => (
                <p key={i} className={`${w} text-center`}>
                  {WORKERS[i].name} · {WORKERS[i].short}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* TEAM */}
        <section id="equipo" className="pt-24 sm:pt-36">
          <div className={wrap}>
            <h2 className="display text-[clamp(2.4rem,6vw,4.2rem)]">Conoce al equipo.</h2>
            <p className="mt-4 max-w-[48ch] text-[1.1rem] leading-relaxed text-ink-soft">
              Cada uno le ayuda a tu equipo con un oficio distinto. Toca a uno para ver qué hace y cómo le habla a tus clientes.
            </p>
            <div className="mt-8">
              <Team />
            </div>
          </div>
        </section>

        {/* 24/7 */}
        <section className="pt-24 sm:pt-32">
          <div className={wrap}>
            <div className="grid gap-10 rounded-[28px] bg-mint px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-end">
              <div>
                <p className="display max-w-[16ch] text-[clamp(2rem,5vw,3.4rem)]">Tu equipo descansa. Ellos cubren la noche.</p>
                <p className="mt-4 max-w-[40ch] text-[1.1rem] leading-relaxed">
                  No reemplazan a tu gente: le quitan lo repetitivo para que llegue descansada y atienda mejor. Lo que necesita criterio humano, se lo pasan a tu gente.
                </p>
                <div className="mt-10 flex w-full max-w-[22rem] items-end border-b-[3px] border-ink" aria-hidden>
                  {[5, 1, 4].map((i, k) => (
                    <div key={i} className={`-mb-[3px] w-1/3 ${k ? "-ml-[3%]" : ""}`}>
                      <Figure w={WORKERS[i]} blinkDelay={i * 1.3} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[20px] bg-ink p-5 text-paper sm:p-7">
                <p className="flex items-center justify-between text-[14px] font-semibold">
                  Mientras tu equipo descansaba
                  <span className="mono text-[12px] uppercase tracking-[0.08em] text-paper/75">Ejemplo</span>
                </p>
                <ul className="mono mt-4 space-y-3 text-[12.5px] leading-snug sm:text-[13px]">
                  {NIGHT.map(([t, who, what]) => (
                    <li key={t} className="grid grid-cols-[3.4rem_1fr] gap-3">
                      <span className="text-sun">{t}</span>
                      <span>
                        <b className="font-bold">{who}</b> {what}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOM */}
        <section id="a-tu-medida" className="pt-24 sm:pt-36">
          <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-20`}>
            <div className="mx-auto w-48 sm:w-64 lg:w-full">
              <Figure blank title="Tu trabajador a la medida" />
            </div>
            <div>
              <h2 className="display text-[clamp(2.4rem,6vw,4.2rem)]">¿Y el tuyo?</h2>
              <p className="mt-4 max-w-[46ch] text-[1.1rem] leading-relaxed text-ink-soft">
                Si en tu negocio hay una tarea que se repite, se la podemos dar a un trabajador virtual. Nos cuentas qué hace falta y lo armamos a la medida.
              </p>
              <ul className="mt-7 flex flex-wrap gap-2.5">
                {CUSTOM.map((c) => (
                  <li key={c} className="rounded-full border-2 border-dashed border-ink/40 px-4 py-2 text-[15px]">
                    {c}
                  </li>
                ))}
                <li>
                  <a
                    href={whatsappLink("Hola, necesito un trabajador virtual a la medida para mi negocio.")}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <WhatsAppIcon className="size-4" />
                    Pedir el mío
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* TRADES */}
        <section className="pt-24 sm:pt-36">
          <div className={wrap}>
            <h2 className="display max-w-[16ch] text-[clamp(2.4rem,6vw,4.2rem)]">Para negocios que atienden gente.</h2>
            <ul className="mt-10 border-t-2 border-ink">
              {TRADES.map((t) => (
                <li key={t.name} className="grid gap-1 border-b border-ink/15 py-5 sm:grid-cols-[minmax(0,20rem)_1fr] sm:items-baseline sm:gap-8 sm:py-6">
                  <p className="display flex items-center gap-3 text-[clamp(1.5rem,3vw,2rem)]">
                    <span aria-hidden className="size-3.5 shrink-0 rounded-full border-2 border-ink" style={{ background: t.color }} />
                    {t.name}
                  </p>
                  <p className="pl-[1.625rem] text-[1.1rem] text-ink-soft sm:pl-0">{t.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PROCESS */}
        <section id="como-funciona" className="pt-24 sm:pt-36">
          <div className={wrap}>
            <h2 className="display text-[clamp(2.4rem,6vw,4.2rem)]">Así lo contratas.</h2>
            <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.t} className="grid grid-cols-[3rem_1fr] gap-x-4 sm:block">
                  <span className="display flex size-12 items-center justify-center rounded-full border-[3px] border-ink text-[1.4rem]" style={{ background: WORKERS[i].color }}>
                    {i + 1}
                  </span>
                  <div>
                  <h3 className="display text-[1.6rem] sm:mt-5">{s.t}</h3>
                  <p className="mt-2 max-w-[30ch] text-[1.1rem] leading-relaxed text-ink-soft">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-12 text-[14px] text-ink-soft">
              Los construimos con n8n, modelos de OpenAI y WhatsApp, en servidores propios. Tú no tienes que aprender nada de eso.
            </p>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contacto" className="pt-24 pb-24 sm:pt-36 sm:pb-32">
          <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16`}>
            <div>
              <h2 className="display max-w-[12ch] text-[clamp(2.4rem,6vw,4.2rem)]">Cuéntanos qué necesitas.</h2>
              <p className="mt-4 max-w-[40ch] text-[1.1rem] leading-relaxed text-ink-soft">
                Llenas esto, se abre WhatsApp y hablamos de tu negocio. Sin formularios eternos.
              </p>
              <div className="mt-8 flex w-[60%] max-w-[18rem] items-end gap-[2%] lg:mt-10 lg:w-[70%] lg:max-w-none" aria-hidden>
                {[0, 3, 1].map((i) => (
                  <div key={i} className="w-1/3">
                    <Figure w={WORKERS[i]} blinkDelay={i} />
                  </div>
                ))}
              </div>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-ground-deep pb-28 pt-10 md:pb-10">
        <div className={`${wrap} flex flex-col gap-3 text-[14px] text-ink-soft sm:flex-row sm:items-center sm:justify-between`}>
          <p>
            <span className="display text-[1.2rem] text-ink">AXG25</span> · Trabajadores virtuales con IA · © 2026
          </p>
          <a href={whatsappLink()} target="_blank" rel="noopener" className="font-semibold text-ink hover:underline underline-offset-4">
            WhatsApp {WHATSAPP_DISPLAY}
          </a>
        </div>
      </footer>

      <StickyCTA />
    </>
  );
}
