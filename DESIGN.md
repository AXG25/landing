---
name: AXG25
description: Virtual workers for small businesses, cast as a team of friendly flat figurines.
colors:
  ground: "oklch(0.972 0.005 250)"
  ground-deep: "oklch(0.93 0.008 250)"
  paper: "oklch(0.995 0.002 250)"
  ink: "oklch(0.2 0.02 265)"
  ink-soft: "oklch(0.42 0.02 265)"
  tomato: "oklch(0.62 0.21 30)"
  tomato-deep: "oklch(0.53 0.2 30)"
  tomato-press: "oklch(0.46 0.19 30)"
  sun: "oklch(0.86 0.17 90)"
  cobalt: "oklch(0.52 0.19 262)"
  mint: "oklch(0.82 0.12 165)"
  lilac: "oklch(0.74 0.12 300)"
  tangerine: "oklch(0.75 0.16 58)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(3rem, 9vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 6vw, 4.2rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
  data:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  dot: "9999px"
  field: "14px"
  tile: "12px"
  bubble: "18px"
  chat-card: "22px"
  panel: "28px"
spacing:
  gutter: "16px"
  gutter-wide: "32px"
  section: "96px"
  section-wide: "144px"
  container: "76rem"
components:
  button-primary:
    backgroundColor: "{colors.tomato-deep}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.dot}"
    padding: "16px 28px"
  button-primary-hover:
    backgroundColor: "{colors.tomato-press}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.dot}"
    padding: "12px 20px"
  chip-choice:
    textColor: "{colors.ink}"
    rounded: "{rounded.dot}"
    padding: "6px 14px"
  chip-choice-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  input-field:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "12px 16px"
  input-field-focus:
    backgroundColor: "{colors.paper}"
  card-form:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "36px"
  band-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "64px 48px"
---

# Design System: AXG25

## Overview

**Creative North Star: "The Cast Photo"**

AXG25 is drawn as a team you could hire: six plush toys with real fur, each a soft limbless body (ball, rounded block, pill, stacked ball) in its own saturated colour, with glossy bead eyes and one wearable that tells you who they are, posed together in one studio shot. Everything else on the page exists to frame that cast. The ground is a cool, near-white paper; text is a deep blue-black ink; the only loud colours are the ones the workers wear, and the one action colour, tomato, belongs to hiring.

The world is friendly and plainly made, never an office and never a glowing AI dashboard. Shapes are outlined in the same 3px ink stroke that draws the figurines, so a status dot, a step number and a character all read as the same hand. Depth is soft and rare: a tinted drop sits only under the hire action and the cards that hold a conversation.

The page is phone-first and roomy: one column of generous sections, big heavy display type with tight tracking, and Spanish copy set in a calm grotesque.

**Key Characteristics:**
- A cast of six figurines, one colour and one job prop each, owns the identity.
- Cool off-white ground, near-black ink, cast colours as region fills.
- 3px ink outline is the shared drawing stroke for small markers.
- Pill-shaped actions; tomato is reserved for the WhatsApp hire action.
- Martian Mono appears only on chat and activity data.

## Colors

A quiet ink-on-paper base carrying six saturated cast colours, one per worker.

### Primary
- **Hire Tomato** (tomato-deep): the WhatsApp hiring action, both the hero CTA, the phone sticky bar and the form submit. Darkens to **Tomato Press** (tomato-press) on hover. Plain **Tomato** (tomato) is Jhon's body colour and the caret colour in fields.

### Secondary
- **The Cast** (sun, tomato, cobalt, mint, lilac, tangerine): one colour per worker, in that order (Mafe, Jhon, Fernando, Yuli, Manuela, Jairo). They fill bodies, step numbers, trade dots, fill the selected worker's whole panel at full strength (paper text on cobalt), and are mixed into paper for chat bubbles (35%).
- **Focus Cobalt** (cobalt): also the focus outline and the focused field border.
- **Sun** (sun): also text selection and the timestamps in the night log.

### Neutral
- **Cool Ground** (ground): page background, idle field fill.
- **Ground Deep** (ground-deep): hairline borders, idle chip and field strokes, customer chat bubbles, tab hover.
- **Paper** (paper): form and chat cards, text on ink and tomato.
- **Ink** (ink): text, secondary buttons, the 24/7 band, selected chips.
- **Soft Ink** (ink-soft): supporting copy, nav links, captions.

### Named Rules
**The Cast Owns Colour Rule.** Saturated colour enters the page only as a worker's colour or the hire action. Chrome, borders and type stay in ink and ground.

**The One Hire Colour Rule.** Tomato-deep fills only the WhatsApp hire action. Every other button is ink.

## Typography

**Display Font:** Bricolage Grotesque (with system-ui)
**Body Font:** Archivo (with system-ui)
**Label/Mono Font:** Martian Mono (with ui-monospace), data only

**Character:** A chunky, slightly eccentric grotesque at weight 800 with tight tracking gives the headlines the figurines' personality; Archivo keeps the Spanish copy plain and readable.

### Hierarchy
- **Display** (800, clamp(3rem, 6.4vw, 4.9rem), 0.95): the hero headline only, max ~14ch, "Las 24 horas." on its own line.
- **Headline** (800, clamp(2.4rem, 6vw, 4.2rem), 0.95): section titles, which end with a full stop.
- **Title** (800, 1.6rem to 2rem): step titles, trade names, worker names.
- **Body** (400, relaxed): supporting copy at one step, 1.1rem; the hero lead alone runs 1.15rem to 1.25rem. Soft ink, 30 to 48ch.
- **Label** (600, 14 to 15px): form labels, role lines, button text (buttons go to 700 at 16 to 17px).
- **Data** (Martian Mono, 12 to 13px, tabular): chat card annotation and the night activity log.

### Named Rules
**The Mono Is Data Rule.** Martian Mono marks machine activity (chat, schedule) and nothing else; it never sets headings or labels for sections.

## Layout

A single centred container (max 76rem) with a 16px gutter on phones and 32px from sm up. Sections stack with 96px of top space on phones and 128 to 144px on wider screens. The hero puts headline, lead and CTA first; the cast's group shot sits beside them from lg up (a 1.08fr / 1fr split) and under them on smaller screens: one image, three at the back and three in front. Two-column splits appear only at lg (hero, custom worker, contact). The worker tablist scrolls horizontally on phones and becomes a six-column grid from sm. On phones a sticky bottom bar keeps the hire action under the thumb, and the footer pads for it.

## Elevation & Depth

Mostly flat. Depth comes from paper cards sitting on the cool ground, and from a single soft ink-tinted drop shadow under elements that hold a conversation or an action. Figures carry their own modelled light and self-shadow from the render; a floating figure also casts a soft floor shadow a little below it, so it reads as hovering, not standing.

### Shadow Vocabulary
- **Hire glow** (`0 12px 24px -10px oklch(0.53 0.2 30 / 0.6)`): under the hero hire button; the form submit uses `0 10px 20px -8px` at 0.55.
- **Chat lift** (`0 18px 40px -18px oklch(0.2 0.02 265 / 0.35)`): the sample chat card.
- **Form lift** (`0 24px 60px -30px oklch(0.2 0.02 265 / 0.4)`): the contact form card.
- **Floor shadow** (radial ellipse, 4.5:1, ink at 0.42 fading to 0.16, 3px blur): under every floating figure, placed from `feet.json` (where `plush.py` measured each figure's base) and dropped a few percent below it. It shrinks to 80% and fades to 55% as the figure rises, on the same clock as the float.

### Named Rules
**The Soft Ink Shadow Rule.** Shadows are diffuse, negative-spread, and tinted with ink or tomato, never grey and never hard-offset.

## Shapes

Round and soft. Actions and chips are full pills; containers use large radii (28px panels, 22px chat card, 18px bubbles with one 6px tail corner, 14px fields, 12px tiles). Figure bodies are soft plush volumes with no limbs or feet. The 3px ink stroke recurs on small markers: trade dots, step number circles, check marks. A dashed stroke means "not yet made": the blank custom worker and the open custom-task chips.

## Components

### Buttons
- **Shape:** full pill (9999px).
- **Primary (hire):** tomato-deep with paper text, bold 17px, 16px by 28px, WhatsApp glyph leading, hire glow shadow.
- **Hover / Focus:** lifts 2px and darkens to tomato-press over 200ms; settles on active. Focus is the global 3px cobalt outline at 3px offset.
- **Ink:** ink with paper text, semibold 14 to 15px, for nav "Escríbenos" and per-worker "Quiero a ..." links; same lift on hover.
- **Text link:** semibold underline at 30% ink, full ink on hover.

### Chips
- **Choice (form roles):** 2px ground-deep stroke, pill, 14px; hover strokes ink-soft; selected fills ink with paper text.
- **Custom tasks:** 2px dashed stroke at 40% ink; followed by a solid ink "Pedir el mío" WhatsApp link.

### Cards / Containers
- **Corner Style:** 28px panels.
- **Background:** paper on ground (form), mint (hours band, holding an ink night log), or the active worker colour at full strength (worker panel).
- **Shadow Strategy:** see Elevation; worker panel and ink band are flat.
- **Internal Padding:** 24px phones, 36 to 48px desktop.
- **Plan cards:** flat paper tiles (28px) on ground, four across from lg; a cast-colour dot with an ink stroke beside the plan name, a small "Desde" over the price in display with its currency code at label size, a hairline over the customers-a-month line, and an ink "Quiero el ..." WhatsApp pill. A fifth, price-less Personalizado tile spans the full row below them (stacked on phones), its text left and its "Pedir mi plan" pill right. Above them, what every plan includes as a row of ink checks (two columns on phones) with the exclusions in a muted line, then a Mensual / Anual segmented switch (paper track, ink thumb, a mint "2 meses gratis" pill on Anual), the currency picker, which reuses the choice chips, and one line with the installation or the annual deal. On Anual each card adds a mint "Ahorras ..." pill under the price.

### Inputs / Fields
- **Style:** 2px ground-deep stroke, ground fill, 14px radius, 16px text, ink-soft placeholder at 70%, tomato caret.
- **Focus:** border turns cobalt, fill turns paper, no outline ring.

### Navigation
- **Style:** sticky 64px bar on ground at 90% with blur and a ground-deep hairline; AXG25 wordmark set in display; links 15px medium soft ink, ink on hover; ink pill CTA always visible. Below md the links move behind a round 44px menu button (2px ground-deep stroke) that opens a sheet from the top: the wordmark, then the links in display type between hairlines, closed by a round button in the menu button's place; a link closes the sheet, then scrolls to its section.

### Worker Figure (signature)
A transparent 480 by 480 WebP per worker in `public/workers/` (`<id>.webp`, plus `tuyo.webp`) and the group shot as six layers, `cast-<id>.webp` (one figure each, same camera, stacked back row first), all rendered in Blender Cycles by `scripts/characters/plush.py` and packed by `scripts/characters/pack.cjs`. The portraits share one camera and one crop, so they keep a common scale and can overlap freely. Bodies carry particle fur (short dense pile, darker at the root, bare only right under the eyes); hair, brows, caps and mustaches are shorter felt; eyes, glasses, headset band and pencil are glossy. Studio light: a big soft key from the upper left, a warm rim behind. Faces stay minimal, like a toy: two black bead eyes and at most brows, a wink or closed lids, no mouth. Personality comes from that and one wearable: Mafe (sun ball, lashes, brown felt hair with a bun and tomato scrunchie), Jhon (tomato block, wink, blue felt baseball cap with the visor turned a little to the side), Fernando (cobalt pill, round glasses, white brows and mustache), Yuli (mint ball, brown curls, headset with boom mic, one raised brow), Manuela (lilac pear, sleepy closed eyes, black French beret, beauty mark), Jairo (tangerine pill, white brows, brown handlebar mustache, pencil). No two share a shape-colour-wearable combination; a new worker gets a new one, rendered with the same script. The custom worker ("Tuyo") is a dark grey plush block (`#666a78` fur) with plain bead eyes and a sun-yellow beveled plus standing on top of its head, so it stands out on the light ground (never a red plus: on a light block it reads as the Red Cross emblem). Every figure floats with a 5s bob (4% rise, 1.5° tilt) on its own uneven delay, the hero's six included, so neighbours never rise together; the hero's front-row floor shadows breathe in phase with their figure. Yuli is the favicon: `pack.cjs` trims her portrait to `src/app/icon.png` (192px, transparent) and `apple-icon.png` (180px, on the ground colour, since iOS fills transparency with black).

Tabs show each figure with its name; the selected one hops forward (translateY -14px, scale 1.06, 520ms spring) with a short ink underline bar. The panel below takes the worker colour at full strength and holds name, role, trait, check list and an ink "Quiero a ..." button, beside a paper chat card whose worker bubbles take the colour at 35% and customer bubbles take ground-deep. Reduced motion removes the drift and the hop.

### Motion
One authored moment, then quiet: on load the headline rises out of a 10px blur line by line (800ms, 140ms apart), the lead and CTA follow, and the cast drops in from above (1.1s) while its floor shadows grow under it. After that, motion only answers attention: the sample chat replays when first seen and on every tab change (customer message, then three bouncing dots in the worker's colour for 0.8s, then the reply springs up from its tail); the night log writes itself line by line (clip-path wipe, 380ms apart); the four steps, and the four plan cards, rise in a 90ms stagger; a plan price switched to another currency settles up 8px over 360ms; the phone menu drops from under the bar (460ms) with its links following 45ms apart over an ink overlay, and folds back up in 260ms. All of these are armed only after hydration and fire once, on 30% visibility, so a page without JS shows everything. Every button presses to 0.97 on active. Reduced motion: no float, blur, hop or dots; the phone menu and a switched price only fade; the arrival is a 400ms fade, chat messages fade in order, log lines fade in order, steps simply fade.

## Do's and Don'ts

### Do:
- **Do** give every new worker one body shape from the four, one cast colour, one job prop, and the shared 3px ink stroke.
- **Do** keep the hire action tomato-deep, pill-shaped, with the WhatsApp glyph, and keep the phone sticky bar.
- **Do** let a cast colour own a whole region (worker panel, hours band) and mix it into paper only for small surfaces (35% bubble) rather than adding new hues.
- **Do** use the spring easing only for a figure physically stepping forward; UI chrome uses the 200ms lift.
- **Do** label every sample chat or demo as illustrative.
- **Do** honour reduced motion: no float, no hop, no blur; sequences that carry meaning still fade in, in order.

### Don't:
- **Don't** use dark glowing gradients or an AI-dashboard look; the ground stays cool off-white.
- **Don't** use office or corporate imagery; the workers are figurines, not people at desks.
- **Don't** fill a non-hire button with tomato.
- **Don't** set headings or section labels in Martian Mono.
- **Don't** use grey or hard-offset shadows.

## Voice guardrail

Workers are presented as reinforcements for the business's people, never as better, cheaper or replacing human staff: a human employee reading the page must not feel attacked. Lines like "they never take vacations", "never forgets" or "never makes mistakes" are out, and traits are personality quirks (greets everyone by name, calls everyone "vecino"), not superiority claims; "your team rests, they cover the night" is in.
