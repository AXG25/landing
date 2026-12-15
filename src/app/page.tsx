import Figure from "@/components/landing/Figure";
import Team from "@/components/landing/Team";
import ContactForm from "@/components/landing/ContactForm";
import Play from "@/components/landing/Play";
import Plans from "@/components/landing/Plans";
import MobileMenu from "@/components/landing/MobileMenu";
import feet from "@/components/landing/feet.json";
import StickyCTA from "@/components/landing/StickyCTA";
import Stats from "@/components/landing/Stats";
import WhatsAppIcon from "@/components/landing/WhatsAppIcon";
import { WORKERS } from "@/components/landing/workers";
import { Plus } from "lucide-react";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { getRates, INCLUDED, number, PLANS } from "@/lib/plans";
import { Check } from "lucide-react";

const wrap = "mx-auto w-full max-w-[76rem] px-4 sm:px-8";

const NAV: [href: string, label: string][] = [
  ["#equipo", "El equipo"],
  ["#a-tu-medida", "A tu medida"],
  ["#como-funciona", "Cómo funciona"],
  ["#planes", "Planes"],
  ["#preguntas", "Preguntas"],
];

// each category, then every business that fits it, as one line of text
const TRADES = [
  { name: "Belleza y cuidado personal", list: "Barberías, peluquerías, cosmetologías, centros de estética, spas, salones de uñas, cejas y pestañas.", color: "var(--lilac)" },
  { name: "Salud", list: "Clínicas odontológicas, consultorios médicos, fisioterapia, psicología, nutrición, ópticas y laboratorios.", color: "var(--mint)" },
  { name: "Mascotas", list: "Veterinarias, peluquerías caninas, tiendas de mascotas, guarderías y hoteles para mascotas.", color: "var(--sun)" },
  { name: "Comida", list: "Restaurantes, pizzerías, heladerías, panaderías, pastelerías, cafeterías y comidas rápidas.", color: "var(--tomato)" },
  { name: "Tiendas", list: "Tiendas en línea, tiendas de ropa, minimercados, tiendas de barrio, droguerías, ferreterías y papelerías.", color: "var(--tangerine)" },
  { name: "Estudios y servicios", list: "Estudios de tatuaje, gimnasios, academias, fotógrafos, talleres de carros y motos, y lavaderos.", color: "var(--cobalt)" },
];

const STEPS = [
  { t: "Nos escribes", d: "Por WhatsApp nos cuentas cómo atiendes hoy y qué se te escapa." },
  { t: "Lo armamos", d: "Con tus servicios, precios, horarios y tu forma de hablarle a la gente." },
  { t: "Lo pruebas", d: "Antes de que hable con un cliente, lo revisas y lo ajustamos contigo." },
  { t: "Empieza a trabajar", d: "Y nosotros lo cuidamos y lo mejoramos con lo que preguntan tus clientes." },
];

const NIGHT = [
  ["23:48", "Jhon", "tomó un pedido para mañana temprano"],
  ["01:15", "Manuela", "le respondió a un comprador por su envío"],
  ["03:12", "Yuli", "contestó una llamada y agendó una valoración"],
  ["05:30", "Jairo", "avisó que el arroz alcanza hasta el jueves"],
  ["06:02", "Mafe", "confirmó las citas del día para el equipo"],
];

// seconds into the 5s float where each hero figure starts: uneven, so no two neighbours rise together
const BEAT: Record<string, number> = { mafe: 0.4, fernando: 2.9, manuela: 1.6, yuli: 3.7, jhon: 1.1, jairo: 4.4 };
const beat = (n: string) => ({ "--d": `${-BEAT[n]}s` }) as React.CSSProperties;

const FAQ: { q: string; a: React.ReactNode }[] = [
  { q: "¿Qué es un helper?", a: "Un asistente con inteligencia artificial que atiende a tus clientes por ti, a cualquier hora: agenda citas, toma pedidos, contesta llamadas y resuelve dudas con tus precios, tus horarios y tu forma de hablar." },
  { q: "¿Funciona con el WhatsApp de mi negocio?", a: "Sí. Tus clientes le escriben al WhatsApp de tu negocio como siempre y el helper les contesta. En la primera llamada te explicamos cómo queda conectado tu número." },
  { q: "¿Qué pasa si un cliente quiere hablar con una persona?", a: "El helper te pasa la conversación con un resumen de lo que el cliente necesita, para que no tengas que volver a preguntarle. Lo mismo hace con lo delicado, como una urgencia." },
  { q: "¿Y si le preguntan algo que no sabe?", a: "No inventa. Responde solo con la información de tu negocio y, si no tiene la respuesta, te pasa la conversación." },
  { q: "¿Necesito saber de tecnología?", a: "No. Nos cuentas cómo atiendes y nosotros lo armamos, lo conectamos y lo cuidamos. Tú solo lo pruebas antes de que empiece a atender." },
  { q: "¿Puedo cambiar precios, horarios o servicios después?", a: "Sí. Nos escribes y lo actualizamos. Además, lo vamos mejorando con lo que preguntan tus clientes." },
  {
    q: "¿Cuánto cuesta y en cuánto tiempo queda listo?",
    a: (
      <>
        Hay cuatro{" "}
        <a href="#planes" className="font-semibold text-ink underline decoration-tomato decoration-2 underline-offset-4">planes mensuales</a>
        , desde 35 USD al mes, y uno personalizado si atiendes a más de {number.format(PLANS.at(-1)!.perMonth)} clientes al mes. La fecha de entrega depende de lo que haga tu helper y de cómo atiendes hoy: te la damos en una llamada corta por WhatsApp.
      </>
    ),
  },
  {
    q: "¿Qué pasa con los datos de mis clientes?",
    a: (
      <>
        Se usan solo para atenderlos en nombre de tu negocio: nunca los vendemos ni los usamos para otra cosa. Te lo contamos todo en nuestra{" "}
        <a href="/privacidad" className="font-semibold text-ink underline decoration-tomato decoration-2 underline-offset-4">política de tratamiento de datos</a>.
      </>
    ),
  },
];

const CUSTOM = ["Cobrar a quien está atrasado", "Responder reseñas", "Enviar cotizaciones", "Hacer seguimiento a clientes", "Confirmar entregas"];

export default async function Home() {
  const rates = await getRates();
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ground-deep/80 bg-ground/90 backdrop-blur-md">
        <nav className={`${wrap} flex h-16 items-center justify-between`} aria-label="Principal">
          <a href="#inicio" className="display text-[1.6rem] tracking-[-0.04em]">
            AXG25
          </a>
          <div className="flex items-center gap-2 md:gap-7">
            <ul className="hidden items-center gap-5 text-[15px] lg:gap-7 font-medium text-ink-soft md:flex">
              {NAV.map(([href, label]) => (
                <li key={href}><a className="transition-colors hover:text-ink" href={href}>{label}</a></li>
              ))}
            </ul>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[14px] font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]"
            >
              <WhatsAppIcon className="size-4" />
              Escríbenos
            </a>
            <MobileMenu links={NAV} />
          </div>
        </nav>
      </header>

      <main id="inicio">
        {/* HERO */}
        <section id="hero" className="overflow-hidden">
          <div className={`${wrap} grid items-center gap-y-8 pt-12 sm:pt-20 pb-6 lg:grid-cols-[1.08fr_1fr] lg:gap-x-4 lg:pt-14`}>
            <div>
            {/* the arrival: the headline focuses in, then the copy, while the cast settles over its shadows */}
            <h1 className="display max-w-[14ch] text-[clamp(3rem,6.4vw,4.9rem)]">
              <span className="arrive block">Refuerzos para tu equipo.</span>
              <span className="arrive block" style={{ "--a": "140ms" } as React.CSSProperties}>Las 24 horas.</span>
            </h1>
            <div className="mt-6 flex flex-col gap-8">
              <p className="arrive max-w-[46ch] text-[1.15rem] leading-relaxed text-ink-soft sm:text-[1.25rem]" style={{ "--a": "280ms" } as React.CSSProperties}>
                Helpers: asistentes con IA que se encargan de lo repetitivo para que tú y tu gente se puedan concentrar en lo realmente importante. Y si necesitas uno que no está aquí, te lo armamos.
              </p>
              <div className="arrive flex flex-wrap items-center gap-x-6 gap-y-4" style={{ "--a": "380ms" } as React.CSSProperties}>
                <a
                  id="cta-hero"
                  href={whatsappLink("Hola, quiero contratar un helper para mi negocio.")}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-3 rounded-full bg-tomato-deep px-7 py-4 text-[17px] font-bold text-paper shadow-[0_12px_24px_-10px_oklch(0.53_0.2_30/0.6)] transition-[translate,scale,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[oklch(0.46_0.19_30)] active:translate-y-0 active:scale-[0.97]"
                >
                  <WhatsAppIcon />
                  Contratar un helper
                </a>
                <a href="#equipo" className="text-[16px] font-semibold underline decoration-2 underline-offset-[6px] decoration-ink/30 transition-colors hover:decoration-ink">
                  Conoce al equipo
                </a>
              </div>
            </div>
          </div>

            {/* the cast's group shot, one layer per figure (scripts/characters/plush.py → cast), each floating on its own beat;
                the front row's floor shadows (measured by plush.py) stay on the floor and breathe with their figure */}
            <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
              <div aria-hidden className="cast-floor absolute inset-0">
                {Object.entries(feet.hero).map(([n, [x, y, width]]) => (
                  <span key={n} className="floor floor-bob" style={{ left: `${x}%`, top: `${y + 6.5}%`, width: `${width * 0.85}%`, ...beat(n) }} />
                ))}
              </div>
              <div
                role="img"
                aria-label={`El equipo: ${WORKERS.map((x) => `${x.name}, ${x.role.toLowerCase()}`).join("; ")}.`}
                className="arrive-cast relative"
                style={{ aspectRatio: `${feet.heroSize[0]} / ${feet.heroSize[1]}` }}
              >
                {Object.entries(feet.cast).map(([n, [left, top, width, w, h]]) => (
                  <img
                    key={n}
                    src={`/workers/cast-${n}.webp`}
                    alt=""
                    width={w}
                    height={h}
                    fetchPriority="high"
                    draggable={false}
                    className="bob absolute h-auto select-none"
                    style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, ...beat(n) }}
                  />
                ))}
              </div>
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
                <div className="mt-8 flex w-full max-w-[24rem]" aria-hidden>
                  {[5, 1, 4].map((i, k) => (
                    <div key={i} className={`w-[38%] ${k ? "-ml-[7%]" : ""}`}>
                      <Figure w={WORKERS[i]} float delay={k * 1.3} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[20px] bg-ink p-5 text-paper sm:p-7">
                <p className="flex items-center justify-between text-[14px] font-semibold">
                  Mientras tu equipo descansaba
                  <span className="mono text-[12px] uppercase tracking-[0.08em] text-paper/75">Ejemplo</span>
                </p>
                {/* the night writes itself, line by line, once it scrolls into view */}
                <Play as="ul" className="log mono mt-4 space-y-3 text-[12.5px] leading-snug sm:text-[13px]">
                  {NIGHT.map(([t, who, what], i) => (
                    <li key={t} className="grid grid-cols-[3.4rem_1fr] gap-3" style={{ "--i": i } as React.CSSProperties}>
                      <span className="text-sun">{t}</span>
                      <span>
                        <b className="font-bold">{who}</b> {what}
                      </span>
                    </li>
                  ))}
                </Play>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOM */}
        <section id="a-tu-medida" className="pt-24 sm:pt-36">
          <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-20`}>
            <div className="mx-auto w-48 sm:w-64 lg:w-full">
              <Figure blank float title="Tu helper a la medida" />
            </div>
            <div>
              <h2 className="display text-[clamp(2.4rem,6vw,4.2rem)]">¿Y el tuyo?</h2>
              <p className="mt-4 max-w-[46ch] text-[1.1rem] leading-relaxed text-ink-soft">
                Si en tu negocio hay una tarea que se repite, se la podemos dar a un helper. Nos cuentas qué hace falta y lo armamos a la medida.
              </p>
              <ul className="mt-7 flex flex-wrap gap-2.5">
                {CUSTOM.map((c) => (
                  <li key={c} className="rounded-full border-2 border-dashed border-ink/40 px-4 py-2 text-[15px]">
                    {c}
                  </li>
                ))}
                <li>
                  <a
                    href={whatsappLink("Hola, necesito un helper a la medida para mi negocio.")}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]"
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
                  <p className="pl-[1.625rem] text-[1.1rem] text-ink-soft sm:pl-0">{t.list}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PROCESS */}
        <section id="como-funciona" className="pt-24 sm:pt-36">
          <div className={wrap}>
            <h2 className="display text-[clamp(2.4rem,6vw,4.2rem)]">Así lo contratas.</h2>
            <Play as="ol" className="steps mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.t} className="grid grid-cols-[3rem_1fr] gap-x-4 sm:block" style={{ "--i": i } as React.CSSProperties}>
                  <span className="display flex size-12 items-center justify-center rounded-full border-[3px] border-ink text-[1.4rem]" style={{ background: WORKERS[i].color }}>
                    {i + 1}
                  </span>
                  <div>
                  <h3 className="display text-[1.6rem] sm:mt-5">{s.t}</h3>
                  <p className="mt-2 max-w-[30ch] text-[1.1rem] leading-relaxed text-ink-soft">{s.d}</p>
                  </div>
                </li>
              ))}
            </Play>
          </div>
        </section>

        {/* PLANS */}
        <section id="planes" className="pt-24 sm:pt-36">
          <div className={wrap}>
            <h2 className="display text-[clamp(2.4rem,6vw,4.2rem)]">Planes y precios.</h2>
            <p className="mt-4 max-w-[48ch] text-[1.1rem] leading-relaxed text-ink-soft">
              Todos incluyen lo mismo y cambian en cuántos clientes atiende tu helper. Pagas mes a mes o el año por adelantado, en dólares.
            </p>
            <ul aria-label="Todos los planes incluyen" className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-[15px] font-semibold text-ink sm:flex sm:flex-wrap sm:gap-x-7">
              {INCLUDED.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check aria-hidden strokeWidth={3} className="size-4 shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[14px] text-ink-soft">No incluyen llamadas ni recibir imágenes de tus clientes.</p>
            <Plans rates={rates} />
            <p className="mt-6 max-w-[62ch] text-[14px] leading-relaxed text-ink-soft">
              Precios en dólares (USD). En otras monedas el valor es aproximado, con la tasa del día de{" "}
              <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener" className="whitespace-nowrap underline underline-offset-4 hover:text-ink">ExchangeRate-API</a>
              . En una llamada corta por WhatsApp te ayudamos a elegir el que le sirve a tu negocio.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section id="preguntas" className="pt-24 sm:pt-36">
          <div className={wrap}>
            <h2 className="display text-[clamp(2.4rem,6vw,4.2rem)]">Preguntas frecuentes.</h2>
            <div className="mt-10 border-t-2 border-ink">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-ink/15">
                  <summary className="display flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[clamp(1.2rem,2.4vw,1.5rem)] [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus aria-hidden className="size-6 shrink-0 transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <p className="max-w-[62ch] pb-6 text-[1.1rem] leading-relaxed text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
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
              <div className="mt-6 flex w-[72%] max-w-[22rem] lg:mt-8 lg:w-[80%] lg:max-w-[26rem]" aria-hidden>
                {[0, 3, 1].map((i, k) => (
                  <div key={i} className={`w-[38%] ${k ? "-ml-[7%]" : ""}`}>
                    <Figure w={WORKERS[i]} float delay={k * 1.1} />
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
            <span className="display text-[1.2rem] text-ink">AXG25</span> · Helpers con IA · © 2026
          </p>
          <div className="flex gap-6">
            <a href="/privacidad" className="hover:underline underline-offset-4">Tratamiento de datos</a>
            <a href={whatsappLink()} target="_blank" rel="noopener" className="font-semibold text-ink hover:underline underline-offset-4">
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
      </footer>

      <StickyCTA />
      <Stats />
    </>
  );
}
