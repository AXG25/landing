// Convierte una nota de voz del cliente en texto, con el modelo gpt-4o-mini-transcribe de
// OpenAI (la misma clave que ya usa el bot personal). Las notas de voz de
// WhatsApp son archivos .ogg; llegan en base64 desde Evolution.

export async function transcribir(base64: string, clave: string, fetchFn: typeof fetch = fetch): Promise<string> {
  const form = new FormData();
  form.append('file', new Blob([Buffer.from(base64, 'base64')], { type: 'audio/ogg' }), 'audio.ogg');
  form.append('model', 'gpt-4o-mini-transcribe');
  form.append('language', 'es'); // ayuda a que entienda mejor el español
  const r = await fetchFn('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { authorization: `Bearer ${clave}` },
    body: form,
    signal: AbortSignal.timeout(60_000),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`OpenAI no pudo transcribir (código ${r.status}): ${String(j?.error?.message ?? '').slice(0, 200)}`);
  return String(j.text ?? '').trim();
}
