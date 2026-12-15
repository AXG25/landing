# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Owners and managers of small businesses, first of all local service businesses: restaurants, medical clinics, dental practices, barbershops and tattoo studios, plus online stores. They run the business themselves, answer customers on WhatsApp between tasks, and lose bookings and sales when replies are late or appointments are forgotten. They evaluate AXG25 on a phone, often between clients.

## Product Purpose
AXG25 is an automation agency: it builds and runs virtual workers (AI agents) for small businesses. The landing page exists to get the owner to start a WhatsApp conversation to book a call. Success is a qualified WhatsApp message.

## Positioning
AXG25 sells virtual workers, called **helpers** on the page ("un helper", "los helpers"; owner's choice, 2026-12-03): AI agents that work 24/7, each built to the job the business needs (any process can be automated on request), set up and maintained by the agency so the owner never has to learn the software. Owner's words (2026-12-02): "puedo automatizar lo que sea que el cliente necesite, le puedo hacer el trabajador virtual que necesite".

## Operating Context
Leads arrive through the contact form, which opens WhatsApp with a prefilled message (name, business, biggest time/money loss). Automations are built with n8n, OpenAI models, and Evolution API (WhatsApp), hosted on the agency's own VPS.

## Capabilities and Constraints
- Next.js 16 app router, Tailwind 4, framer-motion; deployed via GitHub Actions to the VPS (PM2, port 3001). Spanish-language site.
- Workers offered (owner-confirmed 2026-12-02): appointment booking, food/order taking, answering customer questions (e.g. before a tattoo), phone-call answering agents, e-commerce store administration, inventory administration, plus any custom worker on request.
- Removed by owner decision (2026-12-02): ROI calculator, YouTube demo embeds, Stripe checkout.
- Monthly plans, back at the owner's request (2026-12-15): Básico 35, Estándar 60, Pro 110, Plus 200 USD a month (src/lib/plans.ts), shown in COP by default with a currency picker on the day's rate. Each plan attends up to 450 / 900 / 1.800 / 3.600 customers a month, about 67% profit on the price with voice notes on gpt-4o-mini-transcribe (the daily cap was dropped and the caps raised at the owner's request, 2026-12-15). A fifth, Personalizado, has no price on the page: past 3.600 a month it is quoted on WhatsApp by volume. Prices are "desde" (from). Every plan includes the same: answering messages, listening to voice notes, sending images and support; none includes calls, receiving images or voice notes that are not pre-recorded. A one-time installation of 60 USD for every plan, free when paying 3 months up front, shows above the cards (Personalizado quoted). A Mensual / Anual switch shows the annual price: pay 10 months, get 12, installation free. Calls stay on the page as something helpers do; they are not in the plans and Helpy explains they cost more. Costs, margins, the Personalizado formula and who skips the installation are in PRECIOS.md.
- WhatsApp number for the contact form: +57 302 547 9797 (src/lib/whatsapp.ts).

## Brand Commitments
Name: AXG25, short for "Automation Xtreme Generation, 25 hours a day"; said in English, "ei ex yi tueni faiv" (owner, 2026-12-09), and "helpers" is said "jélpers". No logo asset in the repo. Owner wants the workers presented as friendly characters with personalities (like little figures) so no customer feels excluded; explicitly not an office/corporate look. Workers carry Colombian names (Mafe, Jhon Fredy, Don Hernando, Yuli, Manuela, Don Jairo) and distinct looks; owner asked for glasses on the advisor and a French beret on the e-commerce worker. Voice: Spanish, direct, talks to an owner, not to a corporate buyer.

## Evidence on Hand
None. The previous testimonials, client names and percentage results were invented and must not be reused. Do not fabricate clients, testimonials, metrics, logos or case studies.

## Product Principles
1. Every claim is something AXG25 actually does, never a result it cannot show.
2. Speak the owner's language: lost bookings, unanswered messages, no-shows, not "digital transformation".
3. One action: start the WhatsApp conversation.
4. Phone-first: the owner reads this between customers.
5. Virtual workers support the business's people; never frame them as better than, cheaper than, or replacing human employees. Owner (2026-12-02): "si un trabajador ve la web se va a sentir atacado".
