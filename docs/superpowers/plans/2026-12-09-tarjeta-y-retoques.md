# Tarjeta, QR y retoques: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Arreglar gafas y lápiz, actualizar los personajes de la web, poner el QR propio y diseñar la tarjeta de 9×5 cm.

**Architecture:** Los personajes salen de `scripts/characters/plush.py` (Blender) y `pack.cjs` los convierte en los archivos de la web. El QR es un redirect de Next más un evento en las estadísticas que ya existen. La tarjeta es un diseño en Claude con PDF de imprenta sacado del mismo HTML con Playwright.

**Tech Stack:** Blender 5 (`bpy`), Node + sharp, Next.js 16, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-tarjeta-y-retoques-design.md`

## Global Constraints

- El render a 1024 px pide ~11,6 GB; el contenedor tiene 15 GB: un helper por proceso.
- Render final para la web: `--size 1000 --samples 128` (los valores por defecto del script).
- QR: `https://axg25.com/tarjeta` → `/?desde=tarjeta`, evento `tarjeta`.
- Tarjeta: 90×50 mm + 2 mm de sangrado, textos del spec tal cual.

## Review Focus

1. Un personaje que no se tocó cambia de aspecto al volver a renderizarlo (otra versión de Blender): comparar el `mafe.webp` nuevo con el viejo antes de publicar.
2. El recorte común de los retratos cambia si el lápiz cambia de tamaño: revisar que los seis sigan a la misma escala en la web.
3. `/tarjeta` debe redirigir aunque falle el conteo; el conteo no debe aceptar eventos inventados.
4. El QR impreso debe leerse con un celular a 2 cm de tamaño.
5. El texto del frente no puede quedar por debajo de ~6,5 pt.

---

### Task 1: Gafas y lápiz

**Files:** Modify `scripts/characters/plush.py` (`fernando()`, `jairo()`)

- [ ] Ajustar las varillas: empiezan en la orilla de cada aro (x = ±(0.27 + 0.22)) y van hacia atrás, metiéndose en el pelaje.
- [ ] Ajustar el lápiz: de lado sobre la parte alta derecha, con la punta a la vista.
- [ ] Probar con `plush.py <dir> fernando jairo --size 512 --samples 16` y mirar el render hasta que se vea bien.
- [ ] Commit.

### Task 2: Personajes nuevos en la web

**Files:** `public/workers/*.webp`, `src/components/landing/feet.json`, `src/app/icon.png`, `src/app/apple-icon.png` (salen de `pack.cjs`)

- [ ] Renderizar `mafe jhon fernando yuli manuela jairo tuyo` y `cast`, cada uno en su propio proceso, a 1000 px y 128 muestras.
- [ ] `node scripts/characters/pack.cjs <dir>`.
- [ ] Comparar el `mafe.webp` nuevo con el viejo y mirar la página con Playwright (hero y equipo).
- [ ] `npm test`, commit.

### Task 3: QR propio

**Files:** Modify `next.config.ts`, `src/components/landing/Stats.tsx`, `src/app/api/stats/route.ts`

- [ ] `redirects()` en `next.config.ts`: `/tarjeta` → `/?desde=tarjeta`, `permanent: false`.
- [ ] `Stats.tsx`: si la URL trae `desde=tarjeta`, `track("tarjeta")`.
- [ ] `route.ts`: agregar `"tarjeta"` a `EVENTS`.
- [ ] Probar con `next dev`: `curl -sI localhost:3000/tarjeta` da 307 a `/?desde=tarjeta`; `POST /api/stats` con `tarjeta` da 204. `npm test`, commit.

### Task 4: La tarjeta

- [ ] Crear el diseño en Claude (tipo Design) con frente y reverso.
- [ ] Sacar el PDF de imprenta (94×54 mm, dos páginas) con Playwright y comprobar que el QR se lee.
- [ ] Entregar el enlace del diseño y el PDF.
