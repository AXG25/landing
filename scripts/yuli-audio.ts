// Records Yuli's call clips with ElevenLabs into public/audio/yuli/<id>.mp3.
// Only clips that are missing are made: delete a file to record it again.
// Run: ELEVENLABS_API_KEY=... node scripts/yuli-audio.ts
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { YULI_CALL, YULI_VOICE } from "../src/lib/yuli.ts";

const dir = "public/audio/yuli";
mkdirSync(dir, { recursive: true });
for (const [id, node] of Object.entries(YULI_CALL)) {
  const file = `${dir}/${id}.mp3`;
  if (existsSync(file)) continue;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${YULI_VOICE}?output_format=mp3_44100_96`, {
    method: "POST",
    headers: { "content-type": "application/json", "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "" },
    body: JSON.stringify({ text: node.say, model_id: "eleven_v4", language_code: "es" }),
  });
  if (!res.ok) throw new Error(`${id}: ${res.status} ${await res.text()}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log("recorded", file);
}
