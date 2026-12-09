import { WORKERS } from "@/components/landing/workers";
import { createStats } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// only these names are counted, so nobody can fill the file with made-up ones
const EVENTS = new Set(["visita", "tarjeta", "whatsapp", "formulario", ...WORKERS.map((w) => `probar:${w.id}`)]);
// the deploy sets STATS_FILE outside the app folder, which every deploy replaces
const stats = createStats(process.env.STATS_FILE ?? ".stats.json");

export async function POST(req: Request) {
  const event = await req.text();
  if (!EVENTS.has(event)) return new Response(null, { status: 400 });
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  stats.count(event, new Date(), event === "visita" ? ip : undefined);
  return new Response(null, { status: 204 });
}
