import Anthropic from "@anthropic-ai/sdk";
import { MAFE_SYSTEM, agenda, createLimiter, parseHistory } from "@/lib/mafe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const take = createLimiter(30, 1000);
const client = new Anthropic(); // reads ANTHROPIC_API_KEY

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const messages = parseHistory(body?.messages);
  if (!messages) return Response.json({ error: "invalid" }, { status: 400 });

  // Traefik sets x-real-ip; the app itself is only reachable through it
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!take(ip, new Date())) return Response.json({ error: "limit" }, { status: 429 });

  const stream = client.messages.stream({
    model: "claude-haiku-5-5",
    max_tokens: 400,
    thinking: { type: "disabled" },
    system: [
      { type: "text", text: MAFE_SYSTEM },
      { type: "text", text: agenda(new Date()) },
    ],
    messages,
  });
  // wait for Claude to accept the request, so a failure is a real 503 and not a broken 200
  const events = stream[Symbol.asyncIterator]();
  let next;
  try {
    next = await events.next();
  } catch (err) {
    // no conversation content in logs, only the failure
    console.error("mafe:", err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : err);
    const code = err instanceof Anthropic.APIError ? err.status : undefined;
    return Response.json({ error: "unavailable", code, type: err instanceof Error ? err.name : undefined }, { status: 503 });
  }

  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      async start(controller) {
        let sent = false;
        try {
          for (; !next.done; next = await events.next()) {
            const event = next.value;
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              controller.enqueue(encoder.encode(event.delta.text));
              sent = true;
            }
          }
          if (!sent) controller.enqueue(encoder.encode("Con eso no te puedo ayudar, pero con gusto te ayudo con tu cita 😊"));
          controller.close();
        } catch (err) {
          console.error("mafe:", err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : err);
          controller.error(err);
        }
      },
    }),
    { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } },
  );
}
