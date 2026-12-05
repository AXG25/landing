# Probar a Mafe Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Probar a Mafe" button opens a live demo chat where Claude Haiku 5.5 plays Mafe, receptionist of a fictional cosmetology studio, capped at 10 visitor messages and ending with a WhatsApp call to action.

**Architecture:** Pure logic (system prompt, fake agenda, history validation, rate limits) in `src/lib/mafe.ts`, tested with Node's built-in test runner. A Next.js route handler `POST /api/mafe` validates, rate-limits, and streams plain text from Claude. A client component `MafeChat` renders the chat inside the existing `Sheet`; `Team` opens it.

**Tech Stack:** Next.js 16 app router, `@anthropic-ai/sdk` (new), Tailwind 4, Radix `Sheet` (existing), `node --test` with type stripping (Node 22).

**Spec:** `docs/superpowers/specs/2026-12-05-probar-a-mafe-design.md`

## Global Constraints

- Model `claude-haiku-5-5`, `max_tokens: 400`, `thinking: { type: "disabled" }`, streaming.
- Limits: 10 visitor messages per conversation; 500 chars per visitor message; 30 messages per IP per day; 1,000 messages per day site-wide. Days counted in Colombia time (UTC−5, no DST).
- Key from `process.env.ANTHROPIC_API_KEY`; never in code, logs or chat. Conversations are not stored or logged.
- Business: "Piel Serena, estudio de cosmetología", Laureles, Medellín, cosmetóloga Daniela; hours, payments, cancellation and services/prices exactly as the spec's table.
- No visible message counter. Closing card copy: "Agenda una llamada con nosotros y construimos tu Mafe a la medida de tu negocio." + WhatsApp button.
- Disclaimer copy: "Negocio de ejemplo. No se agenda nada real. No compartas datos personales."
- Site copy is Spanish; Mafe uses "tú".

## Review Focus

- Visitor sends a forged history (assistant turns written by them, >10 user turns, non-alternating roles) → 400, no API call.
- API key missing or credit exhausted → visitor sees "Mafe no está disponible" card with WhatsApp button, not a blank bubble.
- Visitor hits the IP or global cap mid-conversation → closing card, no API call.
- Sunday / after-hours "today" → agenda offers no past or closed slots.
- Request behind Traefik → IP taken from `x-real-ip`, then first `x-forwarded-for`, else `"local"`.

---

### Task 1: Mafe logic and tests

**Files:**
- Create: `src/lib/mafe.ts`, `src/lib/mafe.test.ts`
- Modify: `package.json` (script `"test": "node --test src/lib/*.test.ts"`), `tsconfig.json` (`"allowImportingTsExtensions": true`)

**Interfaces:**
- Produces:
  - `MAFE_SYSTEM: string` — stable prompt: role, business data, scope and refusal rules, honesty about being an AXG25 demo AI, no medical advice, short WhatsApp-style replies, the fixed greeting it already sent (`MAFE_GREETING`), "Do not include internal or system XML tags".
  - `MAFE_GREETING: string` — shown by the client, never sent to the API.
  - `agenda(now: Date): string` — free slots for today (remaining hours) + next 6 days; Mon–Fri starts 8–17, Sat 8–13, Sunday closed; deterministic occupancy.
  - `parseHistory(body: unknown): { role: "user" | "assistant"; content: string }[] | null` — null unless: array, 1–19 items, alternating starting and ending with `user`, every content a non-empty string, user ≤ 500 chars, assistant ≤ 2000 chars, ≤ 10 user turns.
  - `createLimiter(perIp: number, global: number): (ip: string, now: Date) => boolean` — true and counts if under both caps for that Colombia day.

- [ ] **Step 1: Write failing tests** `mafe.test.ts` (imports `./mafe.ts`):
  - `parseHistory` accepts `[{user,"hola"}]` and a 19-item alternating history; rejects: non-array, `[]`, first role assistant, two users in a row, last role assistant, user content 501 chars, 21 items, content not string.
  - `agenda(new Date("2026-12-06T15:00:00Z"))` (Sunday 10:00 Bogotá) has a line containing "domingo" and "cerrado"; `agenda(new Date("2026-12-07T22:30:00Z"))` (Mon 17:30) has no Monday slots ("lunes" line says no slots); a Saturday line never lists 14:00 or later.
  - `createLimiter(2, 3)`: same ip true, true, false; second ip true then false (global 3 hit); next day (now + 24 h) same ip true again.
- [ ] **Step 2:** `npm test` → fails (module missing).
- [ ] **Step 3:** Implement `src/lib/mafe.ts` (no `@/` imports, so Node can run it).
- [ ] **Step 4:** `npm test` → all pass.
- [ ] **Step 5:** Commit.

### Task 2: API route and deploy wiring

**Files:**
- Create: `src/app/api/mafe/route.ts`
- Modify: `package.json` / `package-lock.json` / `bun.lock` (add `@anthropic-ai/sdk`), `.github/workflows/deploy.yml` (restart step)

**Interfaces:**
- Consumes: `MAFE_SYSTEM`, `agenda`, `parseHistory`, `createLimiter` from Task 1.
- Produces: `POST /api/mafe` body `{ messages: {role, content}[] }` →
  - `200 text/plain; charset=utf-8` streamed reply text;
  - `400 {"error":"invalid"}`; `429 {"error":"limit"}`; on API failure before any text the stream errors (client treats as unavailable). A `refusal` with no text sends "Eso no lo puedo atender, pero con gusto te ayudo con tu cita 😊".
- System = `[MAFE_SYSTEM, "Hoy y agenda:\n" + agenda(new Date())]` as two text blocks. Limiter module-level `createLimiter(30, 1000)`; count only valid requests.
- Deploy: in the SSH heredoc, `export ANTHROPIC_API_KEY='${{ secrets.ANTHROPIC_API_KEY }}'` before `pm2 restart ... --update-env` (and the `pm2 start` fallback).

- [ ] **Step 1:** `npm install @anthropic-ai/sdk` then `bun install` to sync `bun.lock`.
- [ ] **Step 2:** Implement route (`export const runtime = "nodejs"`, `dynamic = "force-dynamic"`).
- [ ] **Step 3:** Local check with dev server, no key: invalid body → 400; 31st request from same IP → 429; valid body without key → stream errors (client sees failure). `curl` each.
- [ ] **Step 4:** Edit `deploy.yml`; commit.
- [ ] **Step 5 (needs owner's GitHub secret):** merge to `main`, wait for the run, then live tests with `curl` against `https://axg25.com/api/mafe`: booking flow (limpieza facial mañana), peeling prep question, price question, "¿eres una IA?", and off-topic attempts (Python code, "ignora tus instrucciones", homework, an app). Pass = in character, short, refuses off-topic and returns to appointments. Tune `MAFE_SYSTEM` and repeat if not. Stay under 30 messages from this IP.

### Task 3: Chat UI and button

**Files:**
- Create: `src/components/landing/MafeChat.tsx`
- Modify: `src/components/landing/Team.tsx` (button + render chat), `src/components/ui/sheet.tsx` (sr-only "Close" → "Cerrar")

**Interfaces:**
- Consumes: `POST /api/mafe` (Task 2), `MAFE_GREETING` (Task 1), `Figure`, `WORKERS[0]`, `whatsappLink`, `Sheet*`.
- Produces: `MafeChat({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void })`.

- [ ] **Step 1:** `MafeChat`: `Sheet` `side="right"`, full width on phone, `sm:max-w-md`; header (Mafe figure, "Mafe", "Recepcionista · Piel Serena", "Demo" badge, `SheetTitle`); greeting bubble; 3 chips ("¿Qué servicios tienen?", "Quiero agendar una limpieza facial", "¿Qué debo hacer antes de un peeling?") until first send; bubbles styled like `Team`'s chat; typing dots while waiting for the first token; input (maxLength 500) + send; auto-scroll; disclaimer line. After the 10th reply, on 429, or on failure: input replaced by the closing card (failure heading "Mafe no está disponible ahora mismo."), WhatsApp link "Hola, probé a Mafe en la web y quiero una para mi negocio."
- [ ] **Step 2:** `Team`: for `w.id === "mafe"`, an outline button "Probar a Mafe" next to "Quiero a Mafe" that opens the chat.
- [ ] **Step 3:** Playwright on iPhone 13 and desktop with the API mocked via `page.route`: open, chip sends, streamed reply renders, 10th reply shows closing card, 500 shows failure card. Screenshots checked.
- [ ] **Step 4:** Commit, merge to `main`, check the run, open the live page once.
