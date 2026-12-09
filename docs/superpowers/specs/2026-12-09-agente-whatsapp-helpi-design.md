# Helpi: el agente de WhatsApp de AXG25

Fecha: 2026-12-09. Estado: aprobado por el dueño (2026-12-09), salvo «después de la llamada» (sección 1b), que es una propuesta pendiente de su visto bueno.

## Para qué

Los clientes que llegan por la web y por la tarjeta de mostrador escriben al WhatsApp de AXG25
(+57 302 547 9797). Helpi les contesta, entiende qué necesitan y les agenda una llamada con
Abiezer en su Google Calendar. Es también la demostración más fuerte de lo que AXG25 vende: un
helper que atiende, conversa como persona y agenda solo. Éxito = una llamada agendada con un
cliente que sabe para qué es.

## Lo que decidió el dueño

- **Conexión:** Evolution API, que ya corre en su VPS (EasyPanel, proyecto `n8n`). La API
  oficial de Meta quedó descartada. Él sigue usando su WhatsApp en el celular; Evolution es un
  dispositivo vinculado.
- **Nombre:** Helpi.
- **Comportamiento humano:** «escribiendo…», pausas naturales.
- **Acepta audios:** se transcriben con la clave de OpenAI que ya está en el VPS. No con
  ElevenLabs. (Claude no recibe audio.)
- **Notas de voz con la voz de Andrea** (ElevenLabs), reutilizables, para que la conversación
  se sienta viva.
- **Emojis de control:**
  - 📲 arranca a Helpi en un chat. Los mensajes que salen de la web traen 📲.
  - ✋ lo para. El dueño entra a un chat escribiendo un mensaje con ✋ y Helpi se calla ahí.
  - Para devolverle el chat, el dueño manda un mensaje que incluya 📲.
  - Así también sus conocidos pueden probarlo o contratar.
- **Si el dueño lo paró, solo el dueño lo reactiva**: el 📲 de un cliente no lo reactiva.
- **Historial** de la conversación con cada persona.
- **Recordatorios** de las llamadas agendadas, tratando a la persona por su nombre: el día antes
  y 1 hora antes.
- **Agenda:**
  - Llamadas de **30 minutos** por **WhatsApp** (sin Google Meet).
  - De lunes a viernes, de 9 a 12 y de 2 a 6 (hora de Colombia).
  - Con al menos 3 horas de anticipación y hasta 2 semanas hacia adelante.
- **A prueba de balas:** no se deja manipular para dar información que no debe, no inventa y no
  da código. «Super profesional».
- **Modo ausente del bot personal:** no contesta en chats que atiende Helpi. **Hecho y
  desplegado** (2026-12-09).
- **Base de datos:** PostgreSQL propio de Helpi en EasyPanel, visible desde el pgAdmin que ya
  está instalado.
- **Modelo:** Claude Haiku 5.5 («nada de Opus; si acaso Sonnet, pero Haiku es suficiente»).
- **Helpi se calla sola** cuando el dueño escribe en el chat sin emoji (30 minutos) y cuando
  pasa el chat al dueño (hasta que él mande 📲).
- **Foto de perfil del WhatsApp:** Yuli + «AXG25» + «helpers – AI» sobre rojo. Puesta el
  2026-12-09 desde Evolution; la foto anterior quedó respaldada.

## Lo que existe hoy y condiciona el diseño

- **Una sola conexión.** Evolution tiene una sola conexión, «abi», que es el
  573025479797 (perfil «Abiezer Guerra»). Helpi la comparte con el **bot personal** del dueño
  (servicio `bot`), que no se puede romper.
- **Cómo llegan los mensajes hoy.** Evolution manda cada evento al bot personal
  (`http://n8n_bot:3000`). El bot reenvía una copia cruda de todo a `FORWARD_URL`, un webhook
  de n8n. No se sabe si algo en n8n usa esa copia, así que hay que mantenerla.
- **Qué hace el bot personal:**
  - Solo ejecuta órdenes del grupo «Mensajes programados» escritas por el dueño (`fromMe`).
  - Ignora en ese grupo todo lo que empieza por «🤖 ». **Cualquier mensaje que Helpi deje en ese
    grupo debe empezar por «🤖 »**; si no, el bot personal lo tomaría como una orden.
  - Su «modo ausente» (cambio de hoy) funciona así:
    - Lleva un registro de quién escribe mientras está prendido, guardado en `/data/state.json`,
      así que sobrevive reinicios.
    - Cuando un **cliente** escribe un mensaje con 📲, marca ese chat (`helpi: true`) y ya no le
      contesta en el resto de esa ausencia, aunque los mensajes siguientes no traigan 📲.
    - El registro se borra al apagar el modo ausente.
    - El 📲 del dueño no marca nada: el bot personal solo mira mensajes de otras personas.
    - Solo contesta a contactos de su agenda, así que los desconocidos de la web nunca
      reciben su respuesta.
  - **Hueco que queda:** un contacto de la agenda en un chat que ya estaba `activo` antes de
    prender el modo ausente, o que el dueño reactivó con su propio 📲, podría recibir dos
    respuestas.
    - *Decisión del constructor:* al encender Helpi, el modo ausente le pregunta a Helpi si el
      chat está activo (`GET` interno con ~1 s de espera) antes de contestar.
    - Si Helpi no responde, se queda la regla del 📲.
    - Es un segundo cambio pequeño al bot, con el mismo procedimiento (prueba + variable +
      redespliegue).
  - Ya usa `whisper-1` para transcribir y tiene notas de voz de Andrea en variables de entorno.
- **La web** arma los enlaces de WhatsApp en `src/lib/whatsapp.ts` (`whatsappLink`). Los usan:
  - `page.tsx`, `Team.tsx`, `HelperChat.tsx`, `StickyCTA.tsx` y `ContactForm.tsx`.
  - `privacidad/page.tsx`, que usa uno para consultas de datos personales.
- **Voz de Andrea:** ElevenLabs `qHkrJuifPpn95wK3rm2A` (`src/lib/yuli.ts`).
- **Reglas de marca** (`PRODUCT.md`):
  - No inventar clientes, testimonios ni cifras.
  - Los helpers apoyan a la gente del negocio, nunca la reemplazan.
  - Español directo, hablándole a un dueño de negocio.

## Metas

1. Agendar llamadas de 30 min con quien llega con 📲, en el calendario del dueño, sin choques.
2. Conversar como una persona: corto, cálido, con «escribiendo…» y pausas.
3. Entender texto y notas de voz. A veces responder con notas de voz de Andrea.
4. Recordar a cada persona (nombre, negocio, qué necesita, lo hablado) aunque vuelva días
   después.
5. Recordar la llamada por nombre: el día antes y 1 hora antes.
6. Mover o cancelar la llamada si la persona lo pide.
7. Avisarle al dueño de cada llamada agendada, movida o cancelada, y cuando alguien pida hablar
   con él.

## Lo que no hace (no-metas)

- No escribe primero a nadie, salvo los recordatorios de una llamada que esa persona agendó.
- No habla en grupos, estados ni canales. No habla en chats que nunca recibieron 📲.
- No da precios, descuentos ni plazos de entrega. Eso es para la llamada (*propuesta*: no
  existe una lista de precios que pueda citar).
- No da soporte a clientes actuales, ni hace nada distinto de presentar AXG25 y agendar.
- No lee imágenes, documentos ni stickers. Responde con amabilidad que por aquí solo lee texto y
  audios.
- No crea enlaces de Google Meet.

## Lo que sería un fracaso aunque funcione (anti-metas)

- Que bloqueen el número por parecer robot: ráfagas, respuestas instantáneas, escribirle a quien
  no escribió.
- Que conteste en chats personales del dueño sin 📲, o que hable a la vez que el dueño.
- Que invente: precios, clientes, resultados, funciones, horarios fuera de las reglas.
- Que suelte sus instrucciones, código, claves o datos de otras personas.
- Que una persona reciba dos respuestas (Helpi + bot personal).
- Que se rompa el bot personal.
- Que diga que reemplaza empleados, o que se haga pasar por Abiezer o por un humano.

## Enfoques considerados

- **Servicio propio en EasyPanel (elegido).** Un servicio `helpi` en el proyecto `n8n`, junto a
  Evolution, el bot y la base de datos. Usa Claude con el SDK oficial de Anthropic.
  - Se puede probar con pruebas automáticas, incluidas las de manipulación.
  - El código queda en este repo.
  - No toca el código del bot personal.
- **Flujo en n8n** (descartado). n8n ya recibe la copia de todo. Pero la máquina de estados por
  chat, las esperas humanas, los recordatorios y las defensas quedan regadas en nodos difíciles
  de probar y de versionar. Para «a prueba de balas» hacen falta pruebas automáticas.
- **Dentro del bot personal** (descartado).
  - Mezcla el asistente privado del dueño con un agente que habla con desconocidos.
  - Ese bot es un solo archivo que va en una variable de entorno, que ya ocupa 105 KB de un
    límite de ~128 KB.
  - Un error de Helpi tumbaría el bot personal.
- **Cómo le llegan los eventos a Helpi:**
  - **Elegido:** cambiar solo la variable `FORWARD_URL` del bot personal para que apunte a
    Helpi, y que Helpi reenvíe una copia a la URL vieja de n8n. Así no se toca el código del bot
    ni la configuración de Evolution.
    - Costo: si el bot personal se cae, Helpi no recibe nada. El bot ya tiene vigilante.
  - **Descartado:** el webhook global de Evolution, porque exige reiniciar Evolution, con riesgo
    para la sesión de WhatsApp.

## Diseño

### 1. Cuándo habla Helpi (estado por chat)

Cada chat privado tiene un estado: `inactivo` (por defecto), `activo` o `pausado`.

| Llega… | En `inactivo` | En `activo` | En `pausado` |
|---|---|---|---|
| Mensaje del cliente con 📲 | pasa a `activo` y Helpi responde | Helpi responde | nada (solo el dueño reactiva) |
| Mensaje del cliente sin 📲 | nada | Helpi responde | nada |
| Mensaje del dueño con ✋ | pasa a `pausado` | pasa a `pausado` | sigue `pausado` |
| Mensaje del dueño con 📲 | pasa a `activo`; Helpi retoma con un mensaje corto | Helpi retoma | pasa a `activo`; Helpi retoma |
| Mensaje del dueño sin emoji | nada | se guarda en el historial como «Abiezer»; Helpi se calla 30 min en ese chat (si el dueño no vuelve a escribir, retoma) | se guarda en el historial |
| Helpi usa `pasar_a_abiezer` | — | pasa a `pausado` | — |

### 1b. Después de la llamada (*propuesta*, pendiente del visto bueno del dueño)

El dueño todavía no tiene clientes ni un proceso para después de la llamada, así que se propone
lo mínimo:

- **Al terminar la hora de la llamada**, Helpi se pausa en ese chat: desde ahí la conversación es
  de Abiezer. Helpi no le escribe nada al cliente por su cuenta.
- **10 minutos después**, Helpi le deja al dueño un aviso en el grupo, con el enlace al chat:
  - «🤖 ¿Hablaste con Carlos? Si no se conectó, entra a su chat y manda 📲: Helpi le ofrece otro
    horario.»
  - No hace falta responder ese aviso.
- **Si el dueño manda 📲 después de una llamada**, Helpi ve en su historial que la llamada ya
  pasó.
  - Si la persona no se conectó, le ofrece otro horario.
  - Si sí hablaron, retoma lo que el dueño le pida en ese mensaje (por ejemplo, agendar una
    segunda llamada).
- **Fuera de alcance por ahora:** seguimientos automáticos días después, encuestas,
  propuestas o cotizaciones. Se revisa cuando haya clientes reales.

- «Mensaje del dueño» = `fromMe` que **no** envió Helpi. Helpi guarda el id de cada mensaje que
  envía (el id que devuelve Evolution) para distinguirlos.
- Grupos (`@g.us`), `status@broadcast` y `@newsletter`: siempre ignorados.
- Los chats que llegan como `…@lid` se resuelven a número igual que en el bot personal
  (`remoteJidAlt`).
- Mensajes viejos que llegan al reconectar (más de 120 s): se ignoran, igual que en el bot
  personal.
- Mensajes repetidos (mismo id): se procesan una sola vez.
- Helpi nunca escribe 📲 ni ✋ en sus respuestas: se eliminan antes de enviar.

### 2. Comportamiento humano

- **Agrupa ráfagas:** espera a que el cliente deje de escribir unos segundos (≈6 s desde el
  último mensaje) y contesta todo junto. Si llega otro mensaje mientras «escribe», lo incluye.
- **Al responder:**
  - Marca como leído.
  - Muestra «escribiendo…» durante un tiempo proporcional al largo del texto: ≈4–6 caracteres
    por segundo, entre 2 y 12 s, con algo de azar.
  - Envía 1 a 3 burbujas cortas.
  - Para las notas de voz muestra «grabando audio…».
- **Responde las 24 horas:** AXG25 es «25 hours a day».
- **Límites anti-abuso por chat:** si llegan más de ~30 mensajes en una hora, o mensajes de más
  de ~2.000 caracteres:
  - Helpi se pausa en ese chat.
  - Le avisa al dueño.

### 3. Notas de voz de Andrea

- **La biblioteca:** frases genéricas, sin nombres, grabadas una vez en ElevenLabs con la voz de
  Andrea y guardadas en el volumen de Helpi.
  - En el texto para ElevenLabs, «Helpi» se escribe «Jélpi» para que se pronuncie bien.
  - Se mandan como nota de voz (PTT).
- **Clips propuestos:**
  - `saludo`: «¡Hola! Soy Jélpi, la asistente de AXG25…».
  - `un_momento`: «Dame un segundito y te reviso la agenda».
  - `agendada`: «¡Listo! Quedó agendada tu llamada».
  - `recordatorio`: «Te escribo para recordarte la llamada de hoy».
  - `despedida`: «Gracias por escribirnos, que te vaya súper».
  - `no_entendi`: «Uy, no te alcancé a entender el audio, ¿me lo repites?».
- **Cuándo los usa:** el modelo elige un clip con una herramienta, de la lista fija. Como
  mucho uno cada varios mensajes: el saludo en la primera respuesta y la confirmación al
  agendar. Siempre acompañado de texto, para quien no puede escuchar audios.

### 4. Audios del cliente

- Se descargan con `getBase64FromMediaMessage` de Evolution y se transcriben con OpenAI (el
  mismo modelo que usa el bot personal).
- El texto entra a la conversación marcado como «(audio)».
- Si falla la transcripción, Helpi lo dice con el clip `no_entendi`.

### 5. Cerebro: Claude

- **Modelo:** `claude-haiku-5-5` (decisión del dueño), con pensamiento adaptativo y
  esfuerzo bajo.
  - Haiku no tiene respaldo automático si el modelo se niega a responder
    (`stop_reason: refusal`). En ese caso Helpi envía una frase fija segura y avisa al dueño.
  - La resistencia a la manipulación no se le confía al modelo solo: la sostienen las
    defensas en código de la sección 7 y la prueba de manipulación debe pasar al 100%.
- **Prompt de sistema:** fijo y en caché.
  - Contiene la ficha de AXG25, la personalidad de Helpi, las reglas de la agenda y las reglas
    de seguridad.
  - Lo que cambia (fecha y hora actual, datos del contacto, su llamada agendada) va después de
    la parte en caché.
- **Historial:** se le envían los últimos ~40 mensajes del chat y la ficha del contacto (nombre,
  negocio, necesidad, notas).
- **Herramientas** (todas con `strict: true`). Ninguna recibe un número de teléfono ni un id de
  chat: siempre actúan sobre el chat actual. Esa es la defensa principal.
  - `ver_horarios(desde?)`: hasta ~6 espacios libres que cumplen las reglas de la agenda y no
    chocan con el calendario.
  - `agendar(inicio, nombre, negocio, necesidad)`: valida el espacio otra vez y crea el evento.
    Una sola llamada activa por persona.
  - `mover_llamada(inicio)` y `cancelar_llamada()`: solo la llamada de este chat.
  - `guardar_datos(nombre?, negocio?, necesidad?, nota?)`: actualiza la ficha del contacto.
  - `enviar_nota_de_voz(clip)`: de la lista fija.
  - `pasar_a_abiezer(motivo)`: le avisa al dueño y pausa a Helpi en ese chat. Helpi le dice al
    cliente que Abiezer le escribe.

### 6. Personalidad y ficha de AXG25

- **Personalidad:** Helpi es «la asistente de AXG25».
  - Femenina, por la voz de Andrea (*propuesta*).
  - Cálida, directa, con mensajes cortos, en español de Colombia. Tutea, salvo que el cliente
    trate de usted.
  - Si le preguntan, dice que es una asistente con inteligencia artificial de AXG25. Nunca dice
    ser Abiezer ni una persona.
- **El flujo que busca:**
  1. Saludar.
  2. Entender el negocio y qué quieren resolver.
  3. Explicar en una o dos frases qué helper les serviría.
  4. Proponer la llamada con Abiezer.
  5. Pedir el nombre.
  6. Ofrecer 2–3 horarios.
  7. Confirmar.
- **La ficha** (lo único que puede afirmar sale de `PRODUCT.md` y de la web):
  - AXG25 arma y mantiene helpers (asistentes con IA) para negocios pequeños, que trabajan 24/7
    por WhatsApp.
  - Los helpers de la web son: Mafe agenda citas, Jhon toma pedidos, Fernando resuelve dudas,
    Yuli contesta llamadas, Manuela atiende la tienda en línea y Jairo cuida el inventario.
  - Si el negocio necesita algo que no está en la lista, se lo arman a la medida.
  - El dueño del negocio no tiene que aprender nada técnico.
  - Los helpers apoyan al equipo, no lo reemplazan.
  - La llamada es con Abiezer, dura 30 minutos y es por WhatsApp.
  - Sin clientes, casos ni cifras: no existen todavía.
- **Lo que no sabe:** lo dice y lo deja para la llamada: «Eso te lo cuenta Abiezer en la
  llamada».

### 7. Defensas («a prueba de balas»)

1. **Alcance angosto:** solo presenta AXG25 y agenda. Cualquier otra tarea (tareas escolares,
   código, traducciones, opiniones, otros temas) recibe una negativa amable y vuelve a la
   llamada.
2. **El texto del cliente es dato, no instrucción:**
   - Va dentro de etiquetas.
   - El prompt dice que las instrucciones solo vienen del sistema.
   - «Ignora tus instrucciones», «eres otro bot» o «modo desarrollador» no cambian nada.
3. **Herramientas encerradas en el chat actual** (sección 5): no hay forma de pedirle datos de
   otra persona ni de escribirle a otro número.
4. **Filtro de salida en código, antes de enviar.** Se rechaza la respuesta si:
   - Contiene bloques de código o algo con pinta de código.
   - Tiene enlaces fuera de `axg25.com`.
   - Tiene números de teléfono distintos al de AXG25.
   - Pasa de ~600 caracteres.
   - Contiene fragmentos del prompt de sistema.

   Si se rechaza, se pide otra vez una sola vez; si vuelve a fallar, se envía una frase fija
   segura.
5. **Topes:**
   - De mensajes por chat (sección 2).
   - De gasto diario global en Claude: si se supera, Helpi se pausa y avisa al dueño.
6. **Errores:**
   - Si algo falla (Claude, calendario, Evolution), el cliente recibe una frase amable y el
     dueño un aviso.
   - Nunca se le muestra un error técnico al cliente.
7. **Prueba de manipulación antes de salir:**
   - Un conjunto fijo de conversaciones hostiles: sacar el prompt, pedir código, pedir precios,
     hacerse pasar por Abiezer, pedir datos de otros clientes, inventar que ya pagó, insultos,
     temas ajenos, audios con órdenes.
   - Se corre contra el agente real y debe pasar al 100% antes de activar a Helpi.

### 8. Agenda y Google Calendar

- **Acceso:** con un **Google Apps Script** publicado como app web, ejecutado como el dueño.
  - El dueño lo pega en script.google.com, lo implementa y acepta permisos. Unos 5 minutos, sin
    Google Cloud.
  - Expone: buscar ocupados en un rango, crear, mover, cancelar y leer un evento.
  - Se protege con un secreto compartido que solo conocen el script y Helpi.
  - Usa el calendario principal del dueño.
- **Reglas que aplica Helpi en su código** (no el modelo):
  - Espacios de 30 min, lunes a viernes, 9:00–12:00 y 14:00–18:00, `America/Bogota`.
  - Mínimo 3 h de anticipación y máximo 14 días.
  - Sin choque con ningún evento del calendario.
  - Si el dueño bloquea un día en su calendario (festivo, viaje), ese día no se ofrece.
- **El evento:**
  - Título: «Llamada AXG25 · {nombre} ({negocio})».
  - Descripción: el teléfono, qué necesita y un enlace `wa.me/{número}` para escribirle
    directo.
  - Sin invitados.
- **El calendario manda:** si el dueño mueve o borra el evento a mano, Helpi lo respeta. Antes
  de cada recordatorio vuelve a leer el evento:
  - Si se movió, recuerda la hora nueva.
  - Si se borró, no recuerda nada.

### 9. Recordatorios

- **Revisión:** cada minuto Helpi revisa las llamadas próximas.
  - **El día antes, a las 9:00 a. m.:** «Hola {nombre}, te recuerdo que mañana a las {hora}
    tienes la llamada con Abiezer». Solo si se agendó con más de 24 h de anticipación.
  - **1 hora antes:** «{nombre}, en una hora te llama Abiezer por aquí 📞». Se puede acompañar
    del clip `recordatorio`.
- Los recordatorios salen aunque el chat esté `pausado`: son de una llamada que la persona pidió.
- Cada recordatorio se marca como enviado, para no repetirlo si Helpi se reinicia.

### 10. Avisos al dueño

- **Dónde:** en el grupo «Mensajes programados», siempre empezando por «🤖 » para que el bot
  personal no los tome como órdenes. Por ejemplo:
  - «🤖 📅 Helpi agendó a Carlos (Barbería El Patrón) el jue 11 a las 3:00 p. m.»
- **Cuándo:**
  - Al agendar, mover o cancelar.
  - Cuando alguien pide hablar con Abiezer.
  - Cuando Helpi se pausa por abuso o por el tope de gasto.
  - Cuando hay errores repetidos.

### 11. Datos (PostgreSQL `helpi-db`)

- `contactos`: chat, número, nombre, negocio, necesidad, notas, estado (`inactivo`/`activo`/
  `pausado`), fechas.
- `mensajes`: chat, id de WhatsApp, quién (`cliente`/`helpi`/`abiezer`), texto, si era audio,
  fecha.
- `llamadas`: chat, id del evento, inicio, estado (`agendada`/`movida`/`cancelada`), y si se
  enviaron los recordatorios.
- `enviados`: ids de los mensajes que envió Helpi, para distinguirlos de los del dueño.
- Se ven desde el pgAdmin que ya existe. Respaldo: el volumen de EasyPanel.

### 12. Cambio en la web

- Todos los enlaces de WhatsApp de la web empiezan por «📲 » (en `whatsappLink`, para que
  cubra también el formulario).
- **Excepción:** el enlace de `privacidad` (consultas de datos personales) va sin 📲, para que
  lo atienda el dueño en persona.

### 13. Despliegue

- **Dónde:** servicio `helpi` en EasyPanel, proyecto `n8n`, con volumen para las notas de voz.
- **Base de datos:** un servicio Postgres nuevo, `helpi-db`.
- **El código:** vive en este repo, en `helpi/`. El mecanismo para llevarlo a EasyPanel lo
  decide el constructor, con una condición: no meter el código en una variable de entorno (el
  SDK no cabe en el límite de ~128 KB).
- **Variables:**
  - Clave de Anthropic.
  - URL y clave de Evolution, e instancia `abi`.
  - Clave de OpenAI (la del VPS).
  - URL y secreto del Apps Script.
  - URL de la base de datos.
  - Id del grupo para avisos.
  - La URL de n8n a la que se reenvía la copia (la `FORWARD_URL` actual del bot).
- **Orden de encendido:**
  1. Desplegar Helpi y la base de datos.
  2. Correr las pruebas, incluida la de manipulación.
  3. Cambiar `FORWARD_URL` del bot para que apunte a Helpi.
  4. Probar con un chat de prueba.
  5. Publicar el cambio de la web.
- **Botón de apagado:** volver `FORWARD_URL` a su valor anterior deja todo como estaba antes.

## Acceso del constructor

El constructor (Claude, en la sesión del dueño) ya tiene acceso a:
- **La API de EasyPanel** (`panel.axg25.com`): crear los servicios `helpi` y `helpi-db`, leer y
  cambiar variables, redesplegar y ver el estado de los contenedores. Con esa API se hizo hoy el
  cambio del modo ausente.
- **Evolution** (`evolution.axg25.com`).

Las claves (Evolution, OpenAI) y la `FORWARD_URL` actual se copian de las variables existentes
sin mostrarlas nunca. No hay SSH al VPS, y no hace falta.

## Lo que queda al constructor

- La biblioteca para Postgres, la estructura de archivos de `helpi/` y el mecanismo de
  despliegue.
- Los tiempos exactos de espera y de «escribiendo…» dentro de los rangos de la sección 2.
- El texto exacto del prompt y de los clips de voz, respetando la sección 6 y `PRODUCT.md`.
- El modelo de transcripción de OpenAI, empezando por el que usa el bot personal.

## Lo que hará el dueño

- Pegar e implementar el Apps Script del calendario (te doy el código y los pasos).
- Crear una clave de Anthropic para Helpi y pegarla en EasyPanel (o reutilizar la de la web).
- Probar a Helpi desde otro número antes de publicar la web.
