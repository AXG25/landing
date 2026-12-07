// Records the helpers' audio with ElevenLabs: Yuli's call clips and the chat voice notes.
// Only files that are missing are made: delete one to record it again.
// Run: ELEVENLABS_API_KEY=... node scripts/record-audio.ts
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { FERNANDO_NOTE } from "../src/lib/fernando.ts";
import { JAIRO_NOTE } from "../src/lib/jairo.ts";
import { JHON_NOTE } from "../src/lib/jhon.ts";
import { MAFE_NOTE } from "../src/lib/mafe.ts";
import { MANUELA_NOTE } from "../src/lib/manuela.ts";
import { YULI_CALL, YULI_VOICE } from "../src/lib/yuli.ts";

// ElevenLabs voice library, all paisa / Medellín
const clips = [
  ...Object.entries(YULI_CALL).map(([id, n]) => ({ file: `public/audio/yuli/${id}.mp3`, voice: YULI_VOICE, text: n.say })),
  { file: "public/audio/notas/mafe.mp3", voice: "b2htR0pMe28pYwCY9gnP", text: MAFE_NOTE }, // Sofía
  { file: "public/audio/notas/jhon.mp3", voice: "o2vbTbO3g4GrKUg7rehy", text: JHON_NOTE }, // Cristian Sánchez
  { file: "public/audio/notas/fernando.mp3", voice: "AQkGeuTY47dqKKfZBMOO", text: FERNANDO_NOTE }, // Robert
  { file: "public/audio/notas/manuela.mp3", voice: "J4vZAFDEcpenkMp3f3R9", text: MANUELA_NOTE }, // Valentina
  { file: "public/audio/notas/jairo.mp3", voice: "aFg00FoU2ua9oEoEPiEu", text: JAIRO_NOTE }, // Óscar López
];

for (const { file, voice, text } of clips) {
  if (existsSync(file)) continue;
  mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true });
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_96`, {
    method: "POST",
    headers: { "content-type": "application/json", "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "" },
    body: JSON.stringify({ text, model_id: "eleven_v4", language_code: "es" }),
  });
  if (!res.ok) throw new Error(`${file}: ${res.status} ${await res.text()}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log("recorded", file);
}
