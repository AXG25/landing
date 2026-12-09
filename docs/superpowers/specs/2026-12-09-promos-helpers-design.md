# Promos de los helpers: dos videos de 30 s para la web

Fecha: 2026-12-09. Estado: aprobado por el dueño (2026-12-09).

## Para qué

Dos videos cortos que expliquen en 30 segundos qué hace AXG25: helpers, asistentes con IA
que atienden lo repetitivo del negocio (WhatsApp, pedidos, citas, llamadas) mientras el
dueño y su gente trabajan o descansan. Los helpers aparecen como lo que son en la web:
peluches flotando en el mundo real, al lado de la gente, nunca reemplazándola.

## Lo que decidió el dueño

- Dos videos de unos 30 s cada uno.
- Horizontales (16:9), porque van en la web.
- Cinematográficos y realistas: mundo real, luz real, gente real y helpers de peluche
  fotorrealistas (el dueño pidió no olvidarlo al hacer los videos).
- Hechos en Higgsfield con clips de unos 6 s.
- Los helpers flotan, se mueven y dicen frases muy cortas. Sin sincronía de labios
  (además no tienen boca: `DESIGN.md`).
- Con sonido: voces, efectos y música en ElevenLabs (hay créditos de sobra).
- De las ideas propuestas le gustaron la A ("mientras trabajas / mientras duermes") y la C
  ("un día con un helper").

## Enfoques considerados

1. **Cada video es la historia de un helper y muestra un beneficio (elegido).**
   Video 1: Jhon en una pizzería en plena hora pico (el helper atiende mientras tu equipo
   trabaja). Video 2: Yuli en una veterinaria cerrada de noche (el helper atiende cuando
   cierras). Se sienten como una serie y cada uno explica una sola cosa.
2. **Video 1 = montaje con todos los helpers, video 2 = una historia.** Explica más
   trabajos, pero son dos campañas distintas y el montaje no cabe bien en 30 s.
3. **Presentación del equipo ("El equipo" + "¿Y el tuyo?").** Memorable, pero explica poco
   el problema que resuelven. El dueño eligió A y C.

## Reglas que no se rompen (de `PRODUCT.md`)

- Los helpers trabajan junto a la gente: en cada video la persona sigue siendo la
  protagonista de su oficio.
- Nada de clientes, cifras ni resultados inventados. Horno Rojo y Veterinaria La Manada son
  los negocios de ejemplo de las demos de la web; no se muestran letreros con su nombre.
- Lo que dicen los helpers es lo que de verdad hacen en las demos (`src/lib/jhon.ts`,
  `src/lib/yuli.ts`).

## La estructura (igual en los dos videos)

| Bloque | Tiempo | Qué es | Cómo se hace |
|---|---|---|---|
| 1 | 0:00–0:06 | El problema | Clip Higgsfield |
| 2 | 0:06–0:12 | Llega el helper | Clip Higgsfield |
| 3 | 0:12–0:18 | El helper resuelve | Clip Higgsfield |
| 4 | 0:18–0:24 | El resultado | Clip Higgsfield |
| 5 | 0:24–0:30 | Cierre de marca | Edición (el mismo en los dos videos) |

Son 4 clips de Higgsfield por video, 8 en total. El cierre se arma en edición con los renders
de Blender de los seis helpers: así salen idénticos a la web y no gasta créditos.

**En la web el video arranca sin sonido.** Los navegadores solo reproducen solos los videos
en silencio. Por eso el texto en pantalla cuenta toda la historia, y la voz, los efectos y la
música la mejoran cuando el visitante activa el sonido.

---

## Video 1: "Manos ocupadas" (Jhon, pizzería, viernes 7:40 p. m.)

**La idea en una línea:** tu equipo tiene las manos en el trabajo; Jhon atiende el WhatsApp.

### Bloque 1 · 0:00–0:06 · El problema

- **Se ve:** cocina de una pizzería a la leña, viernes de noche. Un pizzero (hombre de unos
  30 años, delantal, manos con harina) estira una masa; detrás, el horno de leña encendido.
  En primer plano, sobre el mesón, un celular boca arriba se ilumina y vibra una y otra vez.
  Él lo mira de reojo y no puede soltar la masa.
- **Cámara:** acercamiento lento hacia el celular.
- **Texto en pantalla:** 0:00.5 «Viernes, 7:40 p. m.» · 0:03.0 «El WhatsApp no para.»
- **Voz:** ninguna.
- **Sonido:** tres vibraciones (sincronizadas con la pantalla del celular), leña crujiendo,
  murmullo de restaurante. La música entra suave.

### Bloque 2 · 0:06–0:12 · Llega Jhon

- **Se ve:** Jhon entra flotando por la derecha, se detiene sobre el celular a la altura del
  pecho del pizzero, con su vaivén suave, y gira hacia él. El pizzero lo ve, sonríe y vuelve a
  la masa.
- **Cámara:** fija, plano medio.
- **Voz de Jhon** (0:07.5): «Tranquilo. Yo atiendo.»
- **Texto:** la misma frase en burbuja junto a Jhon.
- **Sonido:** «pop» suave cuando aparece (0:06.3).

### Bloque 3 · 0:12–0:18 · Jhon toma el pedido

- **Se ve:** primer plano de Jhon frente al celular; la pantalla le ilumina la cara y él se
  inclina como asintiendo. Detrás, desenfocados, el horno y las llamas.
- **Texto (chat estilo WhatsApp junto a Jhon):**
  0:12.8 cliente: «¿Me mandan una pepperoni grande?» ·
  0:14.5 Jhon: «¡De una! Ya la paso a cocina 🍕» ·
  0:16.0 sello «✓ Pedido confirmado»
- **Voz de Jhon** (0:15.5): «Pedido confirmado. Pasa a cocina.»
- **Sonido:** «tin» de mensaje enviado; impresora de comandas.

### Bloque 4 · 0:18–0:24 · El resultado

- **Se ve:** el pizzero saca una pizza dorada del horno con la pala, la acerca y sonríe. Jhon
  flota a su lado y da un saltito de alegría. La comanda impresa cuelga del riel.
- **Cámara:** se aleja despacio y muestra la cocina trabajando a buen ritmo.
- **Texto:** 0:19.0 «Tú en lo tuyo.» · 0:21.5 «Ellos en lo demás.»
- **Voz:** ninguna; la música sube.
- **Sonido:** pala raspando el horno, chisporroteo.

### Bloque 5 · 0:24–0:30 · Cierre (ver «Cierre de marca»), con la voz de Jhon.

---

## Video 2: "Cuando cierras" (Yuli, veterinaria, 11:47 p. m.)

**La idea en una línea:** cerraste a las siete; Yuli sigue contestando y en la mañana la cita
ya está en la agenda.

### Bloque 1 · 0:00–0:06 · Cerrado

- **Se ve:** recepción de una veterinaria de barrio de noche, luces apagadas, lluvia en el
  vidrio de la puerta y un letrero colgado visto por detrás. Sobre el mostrador, un teléfono
  de escritorio se enciende y timbra; su luz ilumina la recepción en azul.
- **Cámara:** acercamiento lento al teléfono.
- **Texto:** 0:00.5 «11:47 p. m.» · 0:03.0 «Cerrado.»
- **Sonido:** lluvia, reloj de pared, el teléfono timbra dos veces. Música suave de piano.

### Bloque 2 · 0:06–0:12 · Yuli contesta

- **Se ve:** Yuli sube flotando desde detrás del mostrador, se acomoda frente al teléfono y
  la luz de la pantalla le ilumina la cara. El micrófono de su diadema se enciende con un
  puntito de luz.
- **Cámara:** fija, plano medio.
- **Voz de Yuli** (0:07.0): «Veterinaria La Manada, buenas noches. Le habla Yuli.»
- **Texto:** la frase en burbuja junto a Yuli.
- **Sonido:** «pop» suave al aparecer; clic de contestar.

### Bloque 3 · 0:12–0:18 · Yuli agenda a Toby

- **Se ve:** plano más cerrado de Yuli escuchando; se inclina con ternura y asiente con su
  vaivén. Por la ventana sigue lloviendo.
- **Texto (tarjeta de cita que se va llenando):**
  0:12.8 «Toby · 3 meses · Vacuna» · 0:14.5 «Mañana · 10:00 a. m.» ·
  0:16.0 «✓ Confirmación enviada por WhatsApp»
- **Voz de Yuli** (0:13.0): «Listo pues: Toby queda mañana a las diez.»
- **Sonido:** «tin» de WhatsApp al final.

### Bloque 4 · 0:18–0:24 · A la mañana

- **Se ve:** la misma recepción de día, con sol. Un cachorro criollo café entra corriendo
  moviendo la cola, con su dueña en la puerta; la veterinaria (bata, unos 35 años) se agacha a recibirlo y sonríe. Yuli
  flota sobre el mostrador con su vaivén.
- **Cámara:** plano medio abierto, leve movimiento lateral.
- **Texto:** 0:18.5 «10:00 a. m.» · 0:20.0 «Tú cerraste.» · 0:21.5 «Ellos siguieron.»
- **Voz:** ninguna; la música cambia a mañana luminosa.
- **Sonido:** campanita de la puerta, patitas en la baldosa, un ladrido feliz.

### Bloque 5 · 0:24–0:30 · Cierre (ver «Cierre de marca»), con la voz de Yuli.

---

## Cierre de marca (bloque 5, igual en los dos videos)

- **Se ve:** fondo blanco frío de la web (`ground`). Los seis helpers (render de Blender)
  entran flotando uno tras otro, cada uno con su vaivén, como en la foto del hero de la web.
- **Texto:**
  0:24.8 «Refuerzos para tu equipo. Las 24 horas.» (el titular de la web) ·
  0:27.5 «AXG25 · Asistentes con IA para WhatsApp, citas, pedidos y llamadas.» ·
  debajo del logo, pequeña, la firma «Automation Xtreme Generation · 25 hours a day» (la
  exageración es a propósito: no corrige el titular de las 24 horas).
- **Voz** (0:26.5), Jhon en el video 1 y Yuli en el video 2: «Estamos listos para ayudarte.»
- **Sonido:** un «pop» por cada helper (escalonados) y un sello sonoro de marimba de tres notas
  con el logo. El sello es el mismo en los dos videos.

---

## Prompts de Higgsfield

Cada clip se hace en dos pasos:

1. **Imagen inicial** con un modelo de imagen (Nano Banana o Seedream, que no gastan
   créditos en Plus), subiendo el render del helper como referencia.
2. **Video desde esa imagen** (Kling 3.0 o Seedance 2.0), 16:9, 1080p, 6 s (o 5 s si el
   modelo no ofrece 6). Si el clip debe terminar en una pose precisa, usar Start & End Frame.

Los prompts van en inglés porque los modelos los siguen mejor. Todo texto legible (horas,
chats, logo) se pone en edición: la IA deforma las letras.

### Descripción fija de cada helper (pegarla en cada prompt)

- **JHON:** `Jhon, a small plush toy about 25 cm tall: a rounded cube-shaped body covered in short dense tomato-red fur, no arms, no legs, two glossy black bead eyes with a playful wink, no mouth, wearing a blue felt baseball cap with the visor turned slightly to the side. He floats in mid-air with a slow gentle bob and a slight tilt, casting a soft shadow. Photoreal plush, real fur, identical to the reference image.`
- **YULI:** `Yuli, a small plush toy about 25 cm tall: a round ball-shaped body covered in short dense mint-green fur, no arms, no legs, short brown felt curls, a black headset with a boom microphone, two glossy black bead eyes and one raised eyebrow, no mouth. She floats in mid-air with a slow gentle bob and a slight tilt, casting a soft shadow. Photoreal plush, real fur, identical to the reference image.`
- **ESTILO (al final de cada prompt):** `Cinematic live-action, Medellín, Colombia, shot on 35mm, shallow depth of field, natural skin, warm practical lighting, 16:9. No text, no letters, no logos, no watermark.`

### Video 1 · Jhon

| Clip | Imagen inicial | Movimiento (video) |
|---|---|---|
| 1 | `Busy wood-fired pizzeria kitchen on a Friday night. A Colombian pizza maker around 30, apron, flour on his hands, stretching dough on a wooden counter; a glowing wood-fired oven with flames behind him. In the foreground, a smartphone lying face up on the counter, its screen lit.` + ESTILO | `Slow push-in toward the smartphone. The phone screen lights up and vibrates three times. The pizza maker glances at it but keeps stretching the dough with floury hands. Flames flicker in the oven. Nobody speaks.` |
| 2 | `Same pizzeria kitchen and medium shot: the pizza maker stretching dough, the lit smartphone on the counter, and JHON floating above the phone at the pizza maker's chest height.` + ESTILO | `Static medium shot. JHON floats in from the right edge of frame and stops above the phone, bobbing gently, then turns toward the pizza maker. The pizza maker notices him, smiles and goes back to the dough. JHON has no mouth and does not speak.` |
| 3 | `Close-up of JHON floating in front of the smartphone, the screen light softly illuminating his fur; oven flames out of focus behind.` + ESTILO | `Close-up, very slight push-in. JHON leans toward the phone and tilts forward twice like nodding while the screen glows. Gentle bob. Background flames flicker. No mouth movement.` |
| 4 | `The pizza maker pulling a golden pizza out of the wood-fired oven with a long peel, smiling; JHON floating beside him at shoulder height; a printed kitchen ticket hanging on the rail.` + ESTILO | `Slow dolly out revealing the kitchen in a good rhythm. The pizza maker brings the pizza toward camera and smiles. JHON does a small happy hop in the air, then keeps bobbing. Steam rises from the pizza.` |

### Video 2 · Yuli

| Clip | Imagen inicial | Movimiento (video) |
|---|---|---|
| 1 | `Small neighborhood veterinary clinic reception at night, lights off, rain on the glass front door, a hanging door sign seen from behind. On the reception desk, a desk phone with a lit screen casting blue light across the dark room.` + ESTILO (cambiar «warm practical lighting» por «cool blue night light») | `Slow push-in toward the desk phone. The phone screen lights up and rings twice. Raindrops run down the glass. The room stays empty and still.` |
| 2 | `Same dark veterinary reception and framing: YULI floating in front of the ringing desk phone, the screen light on her face.` + ESTILO (luz azul de noche, como el clip 1) | `Static medium shot. YULI rises into frame from behind the reception desk and settles in front of the ringing phone, bobbing gently. A tiny light on her headset microphone turns on. She has no mouth and does not speak.` |
| 3 | `Closer shot of YULI floating by the reception desk, listening, headset on; rain on the window behind her; cozy dark room lit by the phone screen.` + ESTILO | `Close shot, very slight push-in. YULI tilts tenderly to one side and nods twice with her bob, as if listening on a call. Rain keeps falling outside. No mouth movement.` |
| 4 | `The same veterinary reception in bright morning sunlight. A Colombian veterinarian around 35 in a white coat kneels to greet a small brown mixed-breed puppy running in, wagging its tail; a smiling owner at the door; YULI floating above the reception desk.` + ESTILO | `Medium wide shot with a slow lateral move. The puppy runs in wagging its tail, the veterinarian kneels and pets it, smiling. YULI bobs happily above the desk. Sunlight through the window.` |

**Para que no se rompa el helper entre clips:** usar siempre el mismo render de referencia y
la misma descripción; si un clip le cambia la forma (brazos, boca, otro color), se descarta.

---

## Sonido en ElevenLabs

**Voces** (las mismas de la web, `scripts/record-audio.ts`, modelo `eleven_v4`, idioma `es`):

| Helper | Voz | ID |
|---|---|---|
| Jhon | Cristian Sánchez (paisa) | `o2vbTbO3g4GrKUg7rehy` |
| Yuli | Andrea (paisa) | `qHkrJuifPpn95wK3rm2A` |

Frases a grabar: Jhon: «Tranquilo. Yo atiendo.» · «Pedido confirmado. Pasa a cocina.» ·
«Estamos listos para ayudarte.» — Yuli: «Veterinaria La Manada, buenas noches. Le habla Yuli.» ·
«Listo pues: Toby queda mañana a las diez.» · «Estamos listos para ayudarte.»

**Si alguna voz dice la marca** (ninguna de estas frases la dice): AXG25 significa
*Automation Xtreme Generation, 25 hours a day* y se pronuncia en inglés, «ei ex yi tueni
faiv»; «helpers» se dice «jélpers». Escribirlo así en el texto de la voz, porque ElevenLabs
lee tal cual.

**Efectos (Sound Effects):**

- `smartphone vibrating on a wooden counter, three short buzzes`
- `wood fire crackling in a pizza oven, busy restaurant kitchen ambience`
- `soft warm cartoon pop, a small plush toy appearing` (se usa en los dos videos)
- `message sent tick, short and clean`
- `thermal receipt printer printing a short kitchen ticket`
- `pizza peel scraping a stone oven floor, sizzling`
- `rain on a glass door at night, quiet room, wall clock ticking`
- `office desk phone ringing twice`
- `phone handset pickup click`
- `shop door bell chime, morning, birds outside`
- `small puppy paws on tile floor and one happy bark`
- `bright three-note marimba chime, friendly, short logo sting` (el sello de marca)

**Música (Music), instrumental, 30 s:**

- Video 1: `Upbeat Colombian cumbia-pop groove, light percussion, hints of accordion, warm and playful, builds at 18 seconds, softens at 24 seconds for a logo ending. Instrumental.`
- Video 2: `Calm lo-fi piano with a rainy night feel for the first 18 seconds, then warms into bright acoustic guitar morning energy, softens at 24 seconds for a logo ending. Instrumental.`

Mezcla: voces al frente, efectos debajo, música aún más baja cuando habla un helper.

---

## Edición y entrega

- **Proyecto:** 1920×1080, 30 fps, en CapCut u otro editor.
- **Tipografías de la web:** Bricolage Grotesque 800 para los textos grandes; Archivo para
  burbujas y subtítulos. Texto en tinta (`ink`) o papel (`paper`), según el fondo.
- **Burbujas:** esquinas de 18 px, color del helper mezclado con blanco (como los chats de la
  web): Jhon tomate, Yuli menta.
- **Exportar:** MP4 H.264, `public/videos/promo-jhon.mp4` y `public/videos/promo-yuli.mp4`.

## Antes de generar

- **Referencias en alta:** los renders de la web miden 480 px. Sacar los de Jhon y Yuli más
  grandes con el mismo script de Blender:
  `plush.py <carpeta> <helper> --size 1024 --samples 64`, un helper por vez. A 1024 px el pelaje
  ya pide ~11,6 GB de memoria; 2048 px no cupo en 15 GB, y 1024 px basta como referencia. Los
  retratos comparten cámara y escala (`DESIGN.md`), así que en el cierre se montan uno por
  uno igual que las capas de `cast`, y cuestan mucho menos render (2026-12-09: Blender 5.0, 4 CPU).
- **Créditos:** las imágenes iniciales no gastan créditos en Plus, así que se pulen ahí. Con
  la imagen ya aprobada, cada clip debería salir en 2 o 3 intentos: 8 clips × ~2,5 × ~60
  créditos (1080p) ≈ 1.200, el plan Plus de un mes. Probar el primer clip y ajustar.

## Lo que queda a quien produzca

- Elegir entre Kling 3.0 y Seedance 2.0 según cuál respete mejor a los helpers en la prueba.
- Cómo se ven exactamente los personajes humanos y el local, dentro de lo descrito.
- Ajustar los tiempos de texto ±0,5 s al ritmo real de la voz y la música.
- Dónde y cómo se pone el video en la página (otra tarea, después).
