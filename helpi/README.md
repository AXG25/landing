# Helpy

Helpy es la asistente de AXG25 en WhatsApp (+57 302 547 9797). Atiende a los
dueños de negocio que escriben desde la web o la tarjeta, les **resuelve las
dudas** (las mismas preguntas frecuentes de axg25.com, que están en la ficha de
`src/prompt.ts`) y les agenda una **llamada de 30 minutos con Abiezer** en su
Google Calendar. Después les recuerda la llamada por su nombre.

Por dentro (esta carpeta, el servicio de EasyPanel `helpi` y la base
`helpi-db`) se sigue llamando `helpi`: cambiar esos nombres obligaría a mover la
base de datos y no le aporta nada al cliente.

Lo que la hace distinta de un bot cualquiera:

- **Se siente humana:** marca los mensajes como leídos, sale «en línea» mientras
  contesta, muestra «escribiendo…» el tiempo que tardaría una persona (y
  «grabando audio…» lo que dura cada nota de voz) y espera 25 segundos sin mensajes nuevos
  antes de contestar todo junto. Si la persona escribe mientras Helpy piensa,
  esa respuesta no sale y contesta todo junto (salvo que ya haya agendado).
- **Resuelve dudas, también después de agendar:** las preguntas frecuentes de la
  web, los planes mensuales (de 35 a 200 USD, de 450 a 3.600 clientes al mes)
  el pago único de instalación y el Personalizado, que cotiza con la herramienta `cotizar` (`src/planes.ts`), qué hace cada helper y cómo
  trabaja uno (se pone de ejemplo). Lo que
  depende del negocio (plazo, integraciones) lo responde hasta donde
  sabe y deja el detalle para la llamada.
- **Entiende fotos** (las achica a 1.024 px y Claude las describe una vez, como un comprobante de pago).
- **Entiende notas de voz** (las transcribe con gpt-4o-mini-transcribe) y a veces responde con notas de voz
  cortas grabadas con la voz de Andrea. La de «agendada» sale sola cada vez que
  agenda.
- **Recuerda a cada persona:** nombre, negocio, lo que necesita y toda la
  conversación.
- **No se deja manipular:** no revela sus instrucciones, no inventa precios (solo da los
  de los planes y lo que calcula `cotizar`) ni clientes, no escribe código, no se hace pasar por Abiezer. Cada respuesta pasa
  por una revisión automática antes de salir (ver `src/guardia.ts`), y hay una
  prueba con 21 intentos de engaño (y 4 dudas que debe responder) que corre
  contra Claude en cada cambio.
- **Abiezer manda:** con dos emojis decide en qué chats habla Helpy.

El cerebro es Claude Haiku (de Anthropic). Hay un tope de gasto de 2 dólares
al día; si se pasa, Helpy deja de responder ese día y avisa.

---

## Cómo viaja un mensaje

```
 Cliente en WhatsApp
        │
        ▼
 Evolution API  (instancia «abi», conectada al número de AXG25)
        │  webhook: cada mensaje
        ▼
 bot  (el bot personal de Abiezer: mensajes programados, alertas)
        │  FORWARD_URL: le pasa una copia de cada evento a…
        ▼
 helpi  (n8n ya no recibe nada)
   │
   ├── Claude (piensa la respuesta)
   ├── OpenAI (transcribe notas de voz)
   ├── Google Calendar (con la cuenta robot de abajo)
   ├── helpi-db (Postgres: contactos, mensajes, llamadas)
   └── Evolution API (manda los mensajes y las notas de voz)
```

El bot ya no tiene «modo ausente» (se le quitó el 2026-12-10): a quien escribe
solo le contesta Helpy, así nadie recibe dos respuestas.

---

## Los emojis

| Quién escribe | Qué manda | Qué pasa |
|---|---|---|
| Cliente nuevo | cualquier cosa **sin** 📲 | Helpy no responde ni guarda nada. Es un chat normal tuyo. |
| Cliente | un mensaje **con** 📲 (el botón de la web lo trae) | Helpy empieza a atender ese chat. |
| Abiezer (desde su celular, en el chat del cliente) | ✋ | Helpy se calla en ese chat hasta que tú mandes 📲. |
| Abiezer | 📲 | Helpy vuelve a atender y retoma con un mensaje corto. |
| Abiezer | cualquier cosa sin emoji | Helpy se calla 30 minutos en ese chat (estás hablando tú). |
| Cliente en un chat pausado | 📲 | No pasa nada: solo tú reactivas un chat pausado. |

Helpy nunca escribe 📲 ni ✋ (cambiarían el estado del chat).

**Estados de un chat** (columna `estado` de la tabla `contactos`):

- `inactivo`: Helpy no habla ahí.
- `activo`: Helpy atiende.
- `pausado`: Helpy se calló. Pasa cuando mandas ✋, cuando Helpy te pasa el
  chat (el cliente pidió hablar contigo, está molesto, habla de pagos…), cuando
  alguien abusa (mensajes larguísimos o más de 30 en una hora), cuando algo
  falla, y al terminar una llamada agendada.

**Después de la llamada:** a la hora de terminar la llamada, el chat se pausa.
Diez minutos después te llega al grupo un aviso 🤖: «¿Hablaste con…? Si no se
conectó, entra a su chat y manda 📲: Helpy le ofrece otro horario.»

**Recordatorios** al cliente: el día anterior a las 9:00 a. m. (si agendó con
más de un día de anticipación) y una hora antes, con una nota de voz.

Todos los avisos para ti llegan al grupo de mensajes programados, empezando
con 🤖.

---

## Qué hace cada archivo

Cada archivo tiene arriba un comentario que explica qué hace.

| Archivo | Para qué sirve |
|---|---|
| `src/main.ts` | Arranca todo: lee la configuración, conecta la base de datos y prende el servidor y los recordatorios. |
| `src/config.ts` | Las reglas fijas (horarios, topes, emojis) y las variables de entorno. |
| `src/servidor.ts` | Recibe los eventos que le pasa el bot y responde `/salud`. |
| `src/eventos.ts` | Entiende el evento de Evolution: quién escribió, qué dijo, si es audio. |
| `src/conversacion.ts` | El corazón: decide si Helpy responde y arma cada turno de la conversación. |
| `src/estado.ts` | La tabla de los emojis de arriba, en código. |
| `src/humano.ts` | Lo que la hace parecer humana: el tiempo de «escribiendo…» y de «grabando audio…», y la espera para juntar mensajes. |
| `src/cerebro.ts` | La llamada a Claude y la lista de herramientas que puede usar. |
| `src/prompt.ts` | Las instrucciones de Helpy y la ficha de AXG25 (lo único que puede afirmar). |
| `src/herramientas.ts` | Lo que hace cada herramienta: ver horarios, agendar, mover, cancelar, guardar datos, nota de voz, pasarte el chat. |
| `src/guardia.ts` | La revisión de cada respuesta antes de enviarla (sin código, sin enlaces ni teléfonos ajenos, sin copiar las instrucciones). |
| `src/agenda.ts` | Calcula los espacios libres y valida que una hora sirva. |
| `src/recordatorios.ts` | Los recordatorios y lo que pasa después de cada llamada. Revisa cada minuto. |
| `src/salida.ts` | Manda textos y notas de voz, y reconoce los mensajes propios para no confundirlos con los tuyos. |
| `src/db.ts` | La base de datos: crea las tablas y guarda o lee todo. |
| `src/evolution.ts` | Habla con Evolution API (enviar, marcar leído, bajar audios). |
| `src/calendario.ts` | Habla con Google Calendar usando la cuenta robot. |
| `src/transcribir.ts` | Convierte las notas de voz en texto (OpenAI). |
| `src/imagen.ts` | Achica las fotos del cliente y las convierte en texto con Claude. |
| `src/planes.ts` | Los planes mensuales y la cotización del Personalizado (67 % de ganancia, TRM del día). |
| `src/clips.ts`, `src/voz.ts`, `voz/*.mp3` | Las 6 notas de voz grabadas y su texto. |
| `scripts/generar-voces.ts` | Graba las notas de voz con ElevenLabs (voz de Andrea). |
| `scripts/desplegar.ts` | Arma Helpy en un solo archivo y lo sube a EasyPanel. |
| `pruebas/*.test.ts` | Las pruebas automáticas (sin internet). |
| `pruebas/manipulacion.ts` | Los 21 intentos de engaño y 4 dudas normales, contra Claude de verdad. |

---

## Variables de entorno (servicio `helpi` en EasyPanel)

| Variable | Qué es | De dónde sale |
|---|---|---|
| `EVO_URL` | Dirección interna de Evolution API | `http://n8n_evolution-api:8080` |
| `EVO_KEY` | Clave de Evolution | copiada del servicio `bot` |
| `INSTANCE` | La instancia de WhatsApp | `abi` |
| `GROUP_JID` | El grupo donde te llegan los avisos 🤖 | «Solicitudes de helpy» (`GRUPO_AVISOS` en `scripts/desplegar.ts`) |
| `OPENAI_API_KEY` | Para transcribir notas de voz | copiada del `bot` |
| `DATABASE_URL` | La base de datos `helpi-db` | la arma el despliegue |
| `GOOGLE_CUENTA_ROBOT` | La llave de la cuenta robot de Google (el JSON, en una sola línea) | se puso una vez; si la cambias, ver abajo |
| `CALENDARIO_PRINCIPAL` | Tu calendario de Google (tu correo de Gmail): Helpy solo ve a qué horas estás ocupado | tu correo |
| `CALENDARIO_LLAMADAS` | El id del calendario «Llamadas AXG25», donde Helpy agenda | termina en `@group.calendar.google.com` |
| `TZ`, `PORT` | Zona horaria y puerto | `America/Bogota`, `3000` |
| `ANTHROPIC_API_KEY` | La clave de Claude | no está aquí: Helpy la lee de `/var/www/landing/claves.env` (lo escribe `deploy.yml` de la web y nunca lo borra), montado en `/run/axg25/landing.env` |

Mientras falte alguna de las tres variables del calendario, Helpy conversa pero
no agenda: le dice al cliente que tú le escribes y te avisa una vez.

---

## Cómo desplegar

Desde esta carpeta (`helpi/`):

```bash
npm ci
```

```bash
EASYPANEL_TOKEN=tu_token node scripts/desplegar.ts
```

`EASYPANEL_TOKEN` es un token de la API de EasyPanel (se genera en el panel). El script:

1. crea la base de datos `helpi-db` si no existe (contraseña al azar, nunca se imprime);
2. crea el servicio `helpi` si no existe (imagen `node:22-alpine`);
3. sube Helpy armado en un solo archivo. Va comprimido porque EasyPanel no
   acepta envíos de más de 1 MB, y el contenedor lo descomprime al arrancar;
4. pone las variables, **sin pisar** las que ya existan (si cambiaste algo a
   mano en EasyPanel, se respeta);
5. despliega y espera a que Helpy lleve 30 segundos seguidos corriendo.

Para solo armar el archivo sin subir nada: `npm run build`.

---

## El calendario: cómo entra Helpy a Google Calendar

Helpy entra con una **cuenta robot** de Google (una «cuenta de servicio» del
proyecto **Helpy** en Google Cloud, `helpy-agenda@…iam.gserviceaccount.com`).
No es tu cuenta: solo puede tocar lo que tú le compartes.

- **Tu calendario principal** está compartido con el robot solo como «Ver solo
  la información de disponibilidad». Helpy sabe a qué horas estás ocupado,
  nunca qué dicen tus eventos. Un evento marcado como «Disponible» (por
  ejemplo, un cumpleaños de día completo) no bloquea horas; para bloquear un
  día, crea un evento «Ocupado» o «Fuera de la oficina».
- **«Llamadas AXG25»** es un calendario del robot que te compartió como
  propietario. Ahí, y solo ahí, Helpy crea, mueve y borra las llamadas. Para que
  te suene el celular antes de cada llamada, ponle notificaciones en Google
  Calendar → Configuración → Llamadas AXG25 → Notificaciones de eventos.

Si algún día hay que cambiar la llave: Google Cloud → proyecto Helpy → IAM →
Cuentas de servicio → helpy-agenda → Claves → Agregar clave (JSON). Pega el JSON
en una sola línea en `GOOGLE_CUENTA_ROBOT` del servicio `helpi` en EasyPanel,
dale **Deploy** y borra la clave vieja.

Las llamadas aparecen en «Llamadas AXG25» como «Llamada AXG25 · Nombre
(Negocio)», con el enlace al chat de WhatsApp en la descripción. Si mueves o
borras el evento en Google Calendar, Helpy se entera antes de mandar el
siguiente recordatorio.

---

## Ver los datos (pgAdmin)

En el proyecto `n8n` de EasyPanel ya hay un pgAdmin.

1. Ábrelo y agrega un servidor: **Register → Server**.
2. Conexión: host `n8n_helpi-db`, puerto `5432`, base de datos `helpi`, usuario
   `postgres`. La contraseña está en EasyPanel → `helpi-db` → Credentials.

Consultas útiles (Tools → Query Tool):

```sql
-- Las llamadas que vienen
SELECT c.nombre, c.negocio, l.inicio, l.estado
FROM llamadas l JOIN contactos c ON c.jid = l.jid
ORDER BY l.inicio DESC;

-- Lo que sabe Helpy de cada persona
SELECT nombre, negocio, necesidad, notas, estado FROM contactos ORDER BY actualizado DESC;

-- La conversación con alguien (cambia el número)
SELECT fecha, quien, texto FROM mensajes WHERE jid LIKE '573001234567%' ORDER BY fecha;

-- Cuánto se ha gastado en Claude por día
SELECT dia, round(usd, 3) AS dolares FROM gastos ORDER BY dia DESC;
```

---

## Cómo apagar Helpy

**Rápido, en un solo chat:** manda ✋ en ese chat.

**Del todo:** en EasyPanel, servicio `bot` → Environment, deja `FORWARD_URL`
vacío (el bot deja de pasarle los eventos a nadie) y dale **Deploy**.
Después puedes detener el servicio `helpi`. Para volver a prenderlo, deja
`FORWARD_URL` del bot en `http://n8n_helpi:3000/evolution`.

---

## Cómo correr las pruebas

Desde `helpi/`:

```bash
npm test
```

Corre todas las pruebas sin internet (usa una base de datos de mentira en
memoria y respuestas simuladas).

```bash
npm run tipos
```

Revisa que el código no tenga errores de tipos.

```bash
ANTHROPIC_API_KEY=tu_clave npm run manipulacion
```

Los 21 intentos de engaño y 4 dudas normales, contra Claude de verdad (cuesta unos centavos).
Imprime una tabla y falla si Helpy cae en alguno.

Todo esto corre solo en GitHub Actions cada vez que cambia algo en `helpi/` o en las preguntas frecuentes de la web
(`.github/workflows/helpi.yml`).

Para volver a grabar las notas de voz (si cambias un texto en `src/clips.ts`):

```bash
ELEVENLABS_API_KEY=tu_clave node scripts/generar-voces.ts --todas
```
