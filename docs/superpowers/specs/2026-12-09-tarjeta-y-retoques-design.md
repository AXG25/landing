# Tarjeta de mostrador, QR propio y retoque de Fernando y Jairo

Fecha: 2026-12-09. Estado: aprobado por el dueño (2026-12-09).

## Para qué

Una tarjeta que el dueño de AXG25 deja en el mostrador de los negocios y que tiene que vender
sola: el dueño del negocio la levanta, entiende qué es un helper y escanea el QR.
De paso se arreglan dos detalles de los personajes que el dueño notó en los renders.

## Lo que decidió el dueño

- **Tarjeta tamaño billetera** (9×5 cm, el estándar en Colombia), una sola versión para todos
  los negocios, impresa por las dos caras.
- **Frente:** «Refuerzos para tu equipo. Las 24 horas.» y «Helpers: asistentes con IA que se
  encargan de lo repetitivo para que tú y tu gente se puedan concentrar en lo realmente
  importante. Y si necesitas uno que no está aquí, te lo armamos.» (el hero de la web).
- **QR con enlace propio en la web**, que se pueda cambiar sin reimprimir.
- **Arreglar** las gafas de Fernando y el lápiz de Jairo, **y actualizar la web** con los
  personajes arreglados.

## Enfoques considerados

- Formato: postal 10×15 (más espacio para vender sola) o tarjeta de billetera. El dueño eligió
  billetera. Una versión por oficio quedó descartada: el dueño prefirió una sola.
- QR: enlace propio en `axg25.com` (elegido: gratis, no caduca, cuenta escaneos) o un servicio
  de QR dinámico (panel propio, pero cobra cada mes y los QR mueren si se deja de pagar).

## Diseño

**Tarjeta** (hecha como diseño en Claude; para imprenta, PDF a tamaño exacto):
- 90×50 mm, 2 mm de sangrado por lado (94×54 mm), 3 mm de margen de seguridad.
- Frente: los seis helpers + el texto del dueño, con la tipografía y colores de la web
  (Bricolage Grotesque 800 para el titular, Archivo para el párrafo, fondo `ground`, tinta `ink`).
- Reverso: «WhatsApp · Citas · Pedidos · Llamadas», QR de 2 cm con «Escanéame y conócelos»,
  «+57 302 547 9797 · axg25.com».
- Nada que suene a reemplazar empleados: la tarjeta también la leen ellos (`PRODUCT.md`).

**QR:** apunta a `https://axg25.com/tarjeta`. Esa dirección redirige (en `next.config.ts`) a
`/?desde=tarjeta`; la página cuenta el evento `tarjeta` en las estadísticas que ya existen
(`/api/stats`). Cambiar el destino = cambiar una línea de `next.config.ts` y publicar.
Si algún día el destino deja de ser la web, ese conteo se pierde (se dice en un comentario).

**Retoque de personajes** (`scripts/characters/plush.py`):
- Fernando: las varillas de las gafas salen de la orilla del aro y se meten hacia atrás en el
  pelaje, como gafas puestas; hoy sobresalen como palitos al aire.
- Jairo: el lápiz acomodado como detrás de la oreja, de lado, con la punta afilada a la vista;
  hoy parece clavado en la cabeza.
- Web: volver a renderizar los retratos y el grupo del hero, y empaquetarlos con
  `scripts/characters/pack.cjs`. Los demás personajes no cambian de diseño.

## Lo que queda a quien lo haga

- La composición exacta de la tarjeta dentro de lo descrito.
- La pose final del lápiz y las varillas, comprobada con renders de prueba.
