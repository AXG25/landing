import Anthropic from "@anthropic-ai/sdk";
import { createLimiter, parseHistory } from "@/lib/demo";
import { FERNANDO_SYSTEM, fernandoContext } from "@/lib/fernando";
import { JAIRO_SYSTEM, jairoContext } from "@/lib/jairo";
import { JHON_SYSTEM, jhonContext } from "@/lib/jhon";
import { MAFE_SYSTEM, agenda } from "@/lib/mafe";
import { MANUELA_SYSTEM, manuelaContext } from "@/lib/manuela";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// the helpers you can try; the system prompts never reach the browser
const DEMOS: Record<string, { system: string; context: (now: Date) => string; fallback: string }> = {
  mafe: { system: MAFE_SYSTEM, context: agenda, fallback: "Con eso no te puedo ayudar, pero con gusto te ayudo con tu cita 😊" },
  jhon: { system: JHON_SYSTEM, context: jhonContext, fallback: "Con eso no te puedo ayudar, pero con gusto te tomo el pedido 🍕" },
  manuela: { system: MANUELA_SYSTEM, context: manuelaContext, fallback: "Con eso no te puedo ayudar, pero con gusto te ayudo con tu compra o tu pedido 💜" },
  jairo: { system: JAIRO_SYSTEM, context: jairoContext, fallback: "Con eso no le puedo ayudar, pero con gusto le reviso el inventario 📦" },
  fernando: { system: FERNANDO_SYSTEM, context: fernandoContext, fallback: "Con eso no le puedo ayudar, pero con gusto le resuelvo cualquier duda sobre su tatuaje 😊" },
};

const take = createLimiter(30, 1000); // shared by all helpers
const client = new Anthropic(); // reads ANTHROPIC_API_KEY

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!Object.hasOwn(DEMOS, id)) return Response.json({ error: "not found" }, { status: 404 });
  const demo = DEMOS[id];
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
      { type: "text", text: demo.system },
      { type: "text", text: demo.context(new Date()) },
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
    console.error(`demo ${id}:`, err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : err);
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
          if (!sent) controller.enqueue(encoder.encode(demo.fallback));
          controller.close();
        } catch (err) {
          console.error(`demo ${id}:`, err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : err);
          controller.error(err);
        }
      },
    }),
    { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } },
  );
}
