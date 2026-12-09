// Records the sound of the two promo videos with ElevenLabs (docs/superpowers/specs/2026-12-09-promos-helpers-design.md).
// Same pattern as record-audio.ts: only files that are missing are made, so delete one to record it again.
// Run: ELEVENLABS_API_KEY=... node scripts/record-promos.ts
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

type Clip = { file: string; kind: "voice" | "sfx" | "music"; text: string; voice?: string; max?: number; seconds?: number };

const JHON = "o2vbTbO3g4GrKUg7rehy"; // Cristian Sánchez, same as the web
const YULI = "qHkrJuifPpn95wK3rm2A"; // Andrea, same as the web
const V = "promos/audio/voces";
const FX = "promos/audio/efectos";
const M = "promos/audio/musica";

// max = seconds the line has before its 6 s block ends in the video
const clips: Clip[] = [
  { file: `${V}/jhon-yo-atiendo.mp3`, kind: "voice", voice: JHON, max: 4.5, text: "Tranquilo. Yo atiendo." },
  { file: `${V}/jhon-pedido-confirmado.mp3`, kind: "voice", voice: JHON, max: 2.5, text: "Pedido confirmado. Pasa a cocina." },
  { file: `${V}/jhon-listos.mp3`, kind: "voice", voice: JHON, max: 3.5, text: "Estamos listos para ayudarte." },
  { file: `${V}/yuli-buenas-noches.mp3`, kind: "voice", voice: YULI, max: 5, text: "Veterinaria La Manada, buenas noches. Le habla Yuli." },
  { file: `${V}/yuli-toby.mp3`, kind: "voice", voice: YULI, max: 5, text: "Listo pues: Toby queda mañana a las diez." },
  { file: `${V}/yuli-listos.mp3`, kind: "voice", voice: YULI, max: 3.5, text: "Estamos listos para ayudarte." },
  { file: `${FX}/vibracion.mp3`, kind: "sfx", seconds: 2, text: "smartphone vibrating on a wooden counter, three short buzzes" },
  { file: `${FX}/lena-cocina.mp3`, kind: "sfx", seconds: 6, text: "wood fire crackling in a pizza oven, busy restaurant kitchen ambience" },
  { file: `${FX}/pop.mp3`, kind: "sfx", seconds: 0.5, text: "soft warm cartoon pop, a small plush toy appearing" },
  { file: `${FX}/tin-enviado.mp3`, kind: "sfx", seconds: 0.5, text: "message sent tick, short and clean" },
  { file: `${FX}/impresora.mp3`, kind: "sfx", seconds: 2, text: "thermal receipt printer printing a short kitchen ticket" },
  { file: `${FX}/pala-horno.mp3`, kind: "sfx", seconds: 2, text: "pizza peel scraping a stone oven floor, sizzling" },
  { file: `${FX}/lluvia-reloj.mp3`, kind: "sfx", seconds: 6, text: "rain on a glass door at night, quiet room, wall clock ticking" },
  { file: `${FX}/telefono-timbre.mp3`, kind: "sfx", seconds: 4, text: "office desk phone ringing twice" },
  { file: `${FX}/contestar-clic.mp3`, kind: "sfx", seconds: 0.5, text: "phone handset pickup click" },
  { file: `${FX}/campanita-puerta.mp3`, kind: "sfx", seconds: 2, text: "shop door bell chime, morning, birds outside" },
  { file: `${FX}/cachorro.mp3`, kind: "sfx", seconds: 2, text: "small puppy paws on tile floor and one happy bark" },
  { file: `${FX}/sello-marimba.mp3`, kind: "sfx", seconds: 2, text: "bright three-note marimba chime, friendly, short logo sting" },
  { file: `${M}/video1-jhon.mp3`, kind: "music", text: "Upbeat Colombian cumbia-pop groove, light percussion, hints of accordion, warm and playful, builds at 18 seconds, softens at 24 seconds for a logo ending. Instrumental." },
  { file: `${M}/video2-yuli.mp3`, kind: "music", text: "Calm lo-fi piano with a rainy night feel for the first 18 seconds, then warms into bright acoustic guitar morning energy, softens at 24 seconds for a logo ending. Instrumental." },
];

const API = "https://api.elevenlabs.io/v1";
const request = (c: Clip): [string, object] => {
  if (c.kind === "voice") return [`${API}/text-to-speech/${c.voice}`, { text: c.text, model_id: "eleven_v4", language_code: "es" }];
  if (c.kind === "sfx") return [`${API}/sound-generation`, { text: c.text, duration_seconds: c.seconds }];
  if (c.kind === "music") return [`${API}/music`, { prompt: c.text, music_length_ms: 30000, force_instrumental: true }];
  throw new Error(`${c.file}: unknown kind ${c.kind}`);
};

for (const c of clips) {
  if (existsSync(c.file)) continue;
  mkdirSync(c.file.slice(0, c.file.lastIndexOf("/")), { recursive: true });
  const [url, body] = request(c);
  const res = await fetch(`${url}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "content-type": "application/json", "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${c.file}: ${res.status} ${await res.text()}`); // stop here: no retry loop that burns credits
  writeFileSync(c.file, Buffer.from(await res.arrayBuffer()));
  console.log("recorded", c.file);
}

const seconds = (file: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());
const long = clips.filter((c) => c.max && seconds(c.file) > c.max).map((c) => `${c.file} (${seconds(c.file).toFixed(2)} s > ${c.max} s)`);
if (long.length) throw new Error(`too long for its spot in the video:\n${long.join("\n")}`);
