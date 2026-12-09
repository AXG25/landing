// Records the sound of the two promo videos with ElevenLabs (docs/superpowers/specs/2026-12-09-promos-helpers-design.md).
// Same pattern as record-audio.ts: only files that are missing are made, so delete one to record it again.
// Run: ELEVENLABS_API_KEY=... node scripts/record-promos.ts
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

type Clip = { file: string; kind: "voice" | "sfx" | "music"; text: string; voice?: string; max?: number; seconds?: number };

const JHON = "o2vbTbO3g4GrKUg7rehy"; // Cristian Sánchez, same as the web
const YULI = "qHkrJuifPpn95wK3rm2A"; // Andrea, same as the web
const V = "promos/audio/voces";

// max = seconds the line has before its 6 s block ends in the video
const clips: Clip[] = [
  { file: `${V}/jhon-yo-atiendo.mp3`, kind: "voice", voice: JHON, max: 4.5, text: "Tranquilo. Yo atiendo." },
  { file: `${V}/jhon-pedido-confirmado.mp3`, kind: "voice", voice: JHON, max: 2.5, text: "Pedido confirmado. Pasa a cocina." },
  { file: `${V}/jhon-listos.mp3`, kind: "voice", voice: JHON, max: 3.5, text: "Estamos listos para ayudarte." },
  { file: `${V}/yuli-buenas-noches.mp3`, kind: "voice", voice: YULI, max: 5, text: "Veterinaria La Manada, buenas noches. Le habla Yuli." },
  { file: `${V}/yuli-toby.mp3`, kind: "voice", voice: YULI, max: 5, text: "Listo pues: Toby queda mañana a las diez." },
  { file: `${V}/yuli-listos.mp3`, kind: "voice", voice: YULI, max: 3.5, text: "Estamos listos para ayudarte." },
];

const API = "https://api.elevenlabs.io/v1";
const request = (c: Clip): [string, object] => {
  if (c.kind === "voice") return [`${API}/text-to-speech/${c.voice}`, { text: c.text, model_id: "eleven_v4", language_code: "es" }];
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
