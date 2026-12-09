# Sonido de los promos: plan de producción

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generar con ElevenLabs las 6 frases de voz, los 12 efectos y las 2 músicas de los dos promos, listos para la edición.

**Architecture:** Un script, `scripts/record-promos.ts`, copia el patrón de `scripts/record-audio.ts`: una lista de archivos con lo que hay que pedirle a ElevenLabs, y un ciclo que solo genera los que faltan (borrar un archivo = volver a generarlo). Cada entrada dice su tipo (voz, efecto o música) y el script llama al endpoint que toca. Los audios quedan en `promos/audio/` (fuera de `public/`: no se publican en la web) y se suben a la rama.

**Tech Stack:** Node (TypeScript que corre directo, como `record-audio.ts`), API de ElevenLabs, `ffprobe` para medir duraciones.

**Spec:** `docs/superpowers/specs/2026-12-09-promos-helpers-design.md`

## Global Constraints

- Frases exactas: «Tranquilo. Yo atiendo.» · «Pedido confirmado. Pasa a cocina.» · «Estamos listos para ayudarte.» (Jhon) — «Veterinaria La Manada, buenas noches. Le habla Yuli.» · «Listo pues: Toby queda mañana a las diez.» · «Estamos listos para ayudarte.» (Yuli).
- Voces: Jhon `o2vbTbO3g4GrKUg7rehy`, Yuli `qHkrJuifPpn95wK3rm2A`; `model_id: "eleven_v4"`, `language_code: "es"` (igual que `record-audio.ts`).
- Formato: `output_format=mp3_44100_128` en todas las llamadas.
- La clave la pone el proxy: el script manda `xi-api-key` con `process.env.ELEVENLABS_API_KEY ?? ""` y el proxy la reemplaza.
- Créditos: plan Starter con ~37.600 disponibles (2026-12-09). Si una llamada responde que no hay créditos, parar y avisar: no reintentar en ciclo.
- Prompts de efectos y música: copiados tal cual de la sección «Sonido en ElevenLabs» del spec.

## Review Focus

1. **Una frase más larga que su espacio en el video** (p. ej. «Pedido confirmado. Pasa a cocina.» tiene 2,5 s antes de que acabe el bloque): el script mide cada voz con `ffprobe` y falla si se pasa de su `max`; se regenera con `voice_settings.speed` más alto (máximo 1.2).
2. **Música con voz cantada** aunque se pidió instrumental: mandar `force_instrumental: true`.
3. **Corte de red o error a la mitad**: los archivos ya hechos se quedan y volver a correr el script solo genera los que faltan (patrón de `record-audio.ts`); un archivo nunca se escribe si la respuesta no fue `ok`.
4. **Un efecto que dura más o menos que su momento**: cada efecto lleva `duration_seconds` fijo.
5. **Pronunciación** («Toby», «Listo pues», el tono paisa): no se puede medir; el dueño lo escucha y marca cuáles regenerar.

---

### Task 1: Voces

**Files:**
- Create: `scripts/record-promos.ts`
- Create: `promos/audio/voces/*.mp3` (6 archivos)

**Interfaces:**
- Produces: `type Clip = { file: string; kind: "voice" | "sfx" | "music"; text: string; voice?: string; max?: number; seconds?: number }` y el ciclo que las genera. Las tareas 2 y 3 solo agregan entradas y su rama de `fetch`.

- [ ] **Step 1: Escribir `scripts/record-promos.ts`** con las 6 voces:

| file | voice | max (s) |
|---|---|---|
| `promos/audio/voces/jhon-yo-atiendo.mp3` | Jhon | 4.5 |
| `promos/audio/voces/jhon-pedido-confirmado.mp3` | Jhon | 2.5 |
| `promos/audio/voces/jhon-listos.mp3` | Jhon | 3.5 |
| `promos/audio/voces/yuli-buenas-noches.mp3` | Yuli | 5.0 |
| `promos/audio/voces/yuli-toby.mp3` | Yuli | 5.0 |
| `promos/audio/voces/yuli-listos.mp3` | Yuli | 3.5 |

Voz: `POST https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128` con `{ text, model_id: "eleven_v4", language_code: "es" }`. Después del ciclo, medir cada voz con `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>` y terminar con error, listando cuáles, si alguna pasa su `max`.

- [ ] **Step 2: Correr** `node scripts/record-promos.ts`
Esperado: 6 líneas `recorded …` y ninguna voz por encima de su `max`. Si alguna se pasa: borrarla, agregarle `speed` (1.1, luego 1.2) en `voice_settings` y correr otra vez.

- [ ] **Step 3: Commit** `git add scripts/record-promos.ts promos/audio/voces && git commit -m "Promos: voces de Jhon y Yuli"`

### Task 2: Efectos

**Files:**
- Modify: `scripts/record-promos.ts` (12 entradas + rama `sfx`)
- Create: `promos/audio/efectos/*.mp3` (12 archivos)

**Interfaces:**
- Consumes: `Clip` y el ciclo de la tarea 1.

- [ ] **Step 1: Agregar los 12 efectos** (`text` = prompt del spec, `seconds` = duración):
`vibracion` 2 · `lena-cocina` 6 · `pop` 0.5 · `tin-enviado` 0.5 · `impresora` 2 · `pala-horno` 2 · `lluvia-reloj` 6 · `telefono-timbre` 4 · `contestar-clic` 0.5 · `campanita-puerta` 2 · `cachorro` 2 · `sello-marimba` 2.
Efecto: `POST https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128` con `{ text, duration_seconds: seconds }`.

- [ ] **Step 2: Correr** `node scripts/record-promos.ts`
Esperado: 12 líneas `recorded promos/audio/efectos/…`; las voces no se regeneran.

- [ ] **Step 3: Commit** `git add scripts/record-promos.ts promos/audio/efectos && git commit -m "Promos: efectos de sonido"`

### Task 3: Música y entrega

**Files:**
- Modify: `scripts/record-promos.ts` (2 entradas + rama `music`)
- Create: `promos/audio/musica/video1-jhon.mp3`, `promos/audio/musica/video2-yuli.mp3`

**Interfaces:**
- Consumes: `Clip` y el ciclo de la tarea 1.

- [ ] **Step 1: Agregar las 2 músicas** (`text` = prompt del spec de cada video).
Música: `POST https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128` con `{ prompt: text, music_length_ms: 30000, force_instrumental: true }`.

- [ ] **Step 2: Correr** `node scripts/record-promos.ts`
Esperado: 2 líneas `recorded promos/audio/musica/…`, y `ffprobe` da entre 29 y 31 s para cada una.

- [ ] **Step 3: Revisar el total**: `ls promos/audio/*/ | grep -c mp3` da 20.

- [ ] **Step 4: Commit y push** `git add scripts/record-promos.ts promos/audio/musica && git commit -m "Promos: música" && git push`

- [ ] **Step 5: Entregar**: mandarle al dueño los 20 audios (SendUserFile) y decirle cuáles escuchar primero: las 6 voces (pronunciación) y las 2 músicas.
