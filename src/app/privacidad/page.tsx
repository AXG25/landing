import type { Metadata } from "next";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import Back from "./Back";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos — AXG25",
  description: "Qué datos personales trata AXG25, para qué y cómo ejercer tus derechos según la Ley 1581 de 2012.",
};

const h2 = "display mt-12 text-[1.7rem] leading-tight text-ink";
const list = "mt-3 list-disc space-y-2 pl-5";

export default function Privacidad() {
  const whatsapp = (
    <a href={whatsappLink("Hola, quiero hacer una consulta sobre mis datos personales.", { helpi: false })} target="_blank" rel="noopener" className="font-semibold text-ink underline decoration-tomato decoration-2 underline-offset-4">
      {WHATSAPP_DISPLAY}
    </a>
  );
  const email = (
    <a href="mailto:guerra.cuadros25@gmail.com" className="font-semibold text-ink underline decoration-tomato decoration-2 underline-offset-4">
      guerra.cuadros25@gmail.com
    </a>
  );
  return (
    <main className="mx-auto w-full max-w-[46rem] px-4 pt-10 pb-24 text-[1.05rem] leading-relaxed text-ink-soft sm:px-8 sm:pt-16">
      <div className="flex items-center justify-between">
        <a href="/" className="display text-[1.6rem] tracking-[-0.04em] text-ink">AXG25</a>
        <Back className="inline-flex items-center rounded-full border-2 border-ink px-4 py-2 text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-paper" />
      </div>
      <h1 className="display mt-10 text-[clamp(2.2rem,5vw,3.4rem)] leading-[1.05] text-ink">Política de tratamiento de datos personales</h1>
      <p className="mt-3 text-[14px]">Vigente desde el 7 de diciembre de 2026.</p>

      <p className="mt-8">
        En AXG25 cuidamos los datos personales de quienes nos escriben, de nuestros clientes y de los clientes de ellos. Aquí te contamos qué datos tratamos, para qué y cómo puedes ejercer tus derechos, según la Ley 1581 de 2012 y el Decreto 1074 de 2015.
      </p>

      <h2 className={h2}>Quién es el responsable</h2>
      <p className="mt-3">AXG25, Medellín, Colombia. Nos puedes escribir por WhatsApp al {whatsapp} o al correo {email}.</p>

      <h2 className={h2}>Qué datos tratamos y para qué</h2>
      <ul className={list}>
        <li>
          <strong className="text-ink">Lo que nos escribes por WhatsApp o en el formulario de contacto:</strong> tu nombre, el de tu negocio, tu número de WhatsApp y lo que nos cuentas. Lo usamos para responderte, entender tu negocio, cotizar, agendar llamadas, prestarte el servicio que contrates y, si nos autorizas, contarte de nuestros servicios.
        </li>
        <li>
          <strong className="text-ink">Los mensajes de los chats de prueba:</strong> lo que les escribes a los helpers en esta página se envía a un proveedor de inteligencia artificial solo para generar la respuesta, y no lo guardamos. Son negocios de ejemplo: no escribas datos personales en ellos.
        </li>
        <li>
          <strong className="text-ink">Tu dirección IP:</strong> la usamos por un día, solo en la memoria del servidor, para limitar los mensajes de prueba y contar visitantes sin repetirlos. No la guardamos.
        </li>
        <li>
          <strong className="text-ink">Estadísticas del sitio:</strong> contamos visitas, helpers probados y clics hacia WhatsApp como totales por día, sin cookies y sin nada que te identifique.
        </li>
      </ul>
      <p className="mt-3">No pedimos datos sensibles ni datos de niñas, niños o adolescentes.</p>

      <h2 className={h2}>Los datos de los clientes de nuestros clientes</h2>
      <p className="mt-3">
        Cuando un helper atiende a los clientes de un negocio, ese negocio es el responsable de esos datos y AXG25 actúa como encargado: los tratamos solo para prestar el servicio, según sus instrucciones y con medidas de seguridad. Nunca los vendemos ni los usamos para otra cosa. Cada negocio debe contar con la autorización de sus clientes y con su propia política de tratamiento de datos.
      </p>

      <h2 className={h2}>Proveedores</h2>
      <p className="mt-3">
        Para funcionar usamos proveedores de tecnología, como alojamiento web, mensajería e inteligencia artificial. Algunos están fuera de Colombia, por ejemplo en Estados Unidos. Solo les compartimos lo necesario para prestar el servicio y les exigimos proteger la información.
      </p>

      <h2 className={h2}>Tus derechos</h2>
      <ul className={list}>
        <li>Conocer, actualizar y corregir tus datos.</li>
        <li>Pedir prueba de la autorización que nos diste.</li>
        <li>Saber cómo hemos usado tus datos.</li>
        <li>Revocar la autorización o pedir que borremos tus datos, cuando no tengamos un deber legal o contractual de conservarlos.</li>
        <li>Consultar tus datos gratis.</li>
        <li>Presentar quejas ante la Superintendencia de Industria y Comercio, después de hacer tu consulta o reclamo con nosotros.</li>
      </ul>

      <h2 className={h2}>Cómo ejercerlos</h2>
      <p className="mt-3">Escríbenos por WhatsApp al {whatsapp} o al correo {email} con tu nombre, tu número y lo que necesitas.</p>
      <ul className={list}>
        <li>
          <strong className="text-ink">Consultas:</strong> te respondemos en máximo 10 días hábiles. Si no alcanzamos, te avisamos por qué y te respondemos en máximo 5 días hábiles más.
        </li>
        <li>
          <strong className="text-ink">Reclamos</strong> (corregir, actualizar, borrar o revocar): te respondemos en máximo 15 días hábiles. Si no alcanzamos, te avisamos por qué y te respondemos en máximo 8 días hábiles más.
        </li>
      </ul>

      <h2 className={h2}>Seguridad y conservación</h2>
      <p className="mt-3">
        Protegemos los datos con medidas técnicas y administrativas razonables, y los conservamos solo mientras los necesitemos para lo que dice esta política o mientras la ley lo exija.
      </p>

      <h2 className={h2}>Cambios</h2>
      <p className="mt-3">Si cambiamos esta política, publicaremos aquí la nueva versión con su fecha.</p>

      <Back className="mt-12 inline-flex items-center rounded-full border-2 border-ink px-4 py-2 text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-paper" />
    </main>
  );
}
