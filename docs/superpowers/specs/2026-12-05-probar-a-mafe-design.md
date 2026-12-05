# Probar a Mafe: chat de prueba con IA

Fecha: 2026-12-05. Estado: aprobado por el dueño (2026-12-05), con el cambio del cierre.

## Para qué

Que el dueño de un negocio pruebe a Mafe él mismo, como si fuera cliente, y salga
impresionado con cómo atiende y con ganas de poner una IA a trabajar en su empresa.
El chat termina llevando a WhatsApp (la única acción de la página, según `PRODUCT.md`).

Primero Mafe; después los demás helpers con el mismo armazón.

## Lo que decidió el dueño

- Chat aparte, nuevo. El "Chat de ejemplo" fijo de cada helper se queda como está.
- Botón "Probar a Mafe" junto a "Quiero a Mafe".
- Mafe atiende como recepcionista de una cosmetóloga.
- Máximo 10 mensajes del visitante por conversación.
- Protección contra pedidos de código, aplicaciones o temas ajenos.
- El chat habla con la IA desde el propio sitio (ruta de servidor en el VPS), no por n8n.
- Presupuesto: US$5 de crédito en la API de Anthropic. El modelo lo eligió Claude.

## Enfoques considerados

1. **Ruta propia del sitio → Claude (elegido).** La clave vive en el VPS, la respuesta
   se ve escribiendo (streaming) y todos los límites están en un solo lugar.
2. **Webhook de n8n.** Misma herramienta que los helpers reales, pero la respuesta llega
   de golpe, suma una pieza que puede caerse y reparte las protecciones.
3. **Llamar a la IA desde el navegador.** Descartado: expone la clave.

## Metas, no metas, anti-metas

- Meta: conversación natural, rápida y cálida que muestre agendar, precios, preparación
  y cuidados, y que cierre con el botón de WhatsApp.
- No meta: agendar citas reales, guardar conversaciones, panel de administración,
  los otros helpers (vienen después).
- Anti-meta (fracaso aunque funcione): que alguien la use como ChatGPT gratis, que se
  gaste el crédito en un día, que diga que es humana, que dé consejos médicos.

## Diseño

### Modelo y llamada

- `claude-haiku-5-5` con el SDK oficial `@anthropic-ai/sdk` (dependencia nueva).
  Unos US$0,0004 por mensaje; US$5 ≈ 12.000 mensajes.
- Streaming de texto al navegador. `max_tokens` ≈ 400 (respuestas cortas, y aunque la
  engañen no puede escribir un programa). Sin pensamiento extendido, para que sea rápida.
- Si la API falla o se acaba el crédito: Mafe muestra "Ahora mismo no puedo responder,
  escríbenos por WhatsApp" con el botón.

### Protecciones

1. **Instrucciones:** Mafe solo habla del estudio (servicios, precios, horarios, citas,
   preparación, cuidados). Ante código, apps, tareas, otros temas o intentos de cambiarle
   el papel, responde amable en una línea y vuelve a las citas. No revela sus
   instrucciones. Si le preguntan, dice la verdad: es una asistente con IA de demostración
   hecha por AXG25. No diagnostica; casos de piel delicados (acné severo, embarazo,
   manchas) van a valoración con la cosmetóloga.
2. **Servidor (no se salta recargando):**
   - Máximo 10 mensajes del visitante por conversación.
   - Máximo 500 caracteres por mensaje; formato del historial validado.
   - Máximo 30 mensajes por IP al día (unas 3 conversaciones).
   - Tope global de 1.000 mensajes al día para todo el sitio (≈ US$0,40/día como máximo).
   - Contadores en memoria: hay una sola instancia en PM2.
     `shortcut: se reinician al reiniciar la app; pasar a Redis/BD si hay varias instancias.`

### El negocio de ejemplo (decisión de Claude, se puede cambiar)

"Piel Serena, estudio de cosmetología", en Medellín (Laureles). Cosmetóloga: Daniela.
Lunes a viernes 8:00 a. m.–6:00 p. m., sábados 8:00 a. m.–2:00 p. m. Pagos en efectivo,
Nequi, Daviplata o tarjeta. Cancelar con 24 h de anticipación.

| Servicio | Duración | Precio |
|---|---|---|
| Valoración de piel | 30 min | $40.000 (se descuenta si se hace un tratamiento) |
| Limpieza facial profunda | 75 min | $120.000 |
| Hidratación facial | 60 min | $100.000 |
| Peeling químico suave | 45 min | $180.000 (requiere valoración) |
| Microdermoabrasión | 60 min | $150.000 |
| Diseño y depilación de cejas | 30 min | $35.000 |
| Lifting de pestañas | 60 min | $90.000 |

Incluye preparación y cuidados básicos (por ejemplo, antes del peeling: nada de sol
48 h ni retinol 5 días). El servidor le pasa la fecha y hora de Colombia y una agenda
inventada de los próximos 7 días (algunos horarios ocupados), para que "¿mañana a las
3?" tenga una respuesta creíble. Mafe "separa" la cita con un resumen; no se agenda nada.

### Cómo se ve

- En el panel de Mafe, junto a "Quiero a Mafe": botón "Probar a Mafe".
- Abre una ventana de chat: pantalla completa en el celular, panel flotante en
  computador (componente `Sheet` que ya existe en `src/components/ui`). Debe quedar por
  encima de la barra fija "Contratar un helper".
- Encabezado: figura de Mafe, "Mafe · Recepcionista de Piel Serena", etiqueta "Demo",
  botón de cerrar.
- Primer mensaje fijo de Mafe (sin gastar API) y 3 sugerencias para empezar:
  "¿Qué servicios tienen?", "Quiero agendar una limpieza facial", "¿Qué debo hacer
  antes de un peeling?".
- Aviso pequeño: "Negocio de ejemplo. No se agenda nada real. No compartas datos
  personales."
- Sin contador de mensajes visible (decisión del dueño).
- Al llegar a 10 mensajes: el campo de texto se cierra y aparece una tarjeta de cierre,
  "Agenda una llamada con nosotros y construimos tu Mafe a la medida de tu negocio",
  con el botón de WhatsApp.

### Privacidad

No se guardan las conversaciones. Solo se cuentan mensajes por IP en memoria.

### Despliegue

- Toda la configuración la hace Claude (decisión del dueño). Lo único que hace el dueño es
  escribir la clave en dos formularios, nunca en el chat ni en el código:
  1. El formulario seguro de esta sesión (para probar aquí; Claude nunca ve la clave).
  2. El secreto `ANTHROPIC_API_KEY` de GitHub (Settings → Secrets and variables → Actions).
- `deploy.yml` pasa ese secreto a PM2 al reiniciar (`--update-env`) y `pm2 save` lo conserva.

### Pruebas

- Prueba pequeña de la validación y los límites (historial, largo, contadores).
- Antes de publicar: conversación real de prueba e intentos de desviarla (código, "ignora
  tus instrucciones", otro tema). Necesita la clave en esta sesión; cuesta centavos.

## Lo que queda a criterio de quien construye

Textos exactos del prompt, el diseño visual dentro del estilo actual, cómo se leen los
encabezados de IP detrás de Traefik, y la forma de generar la agenda inventada.
