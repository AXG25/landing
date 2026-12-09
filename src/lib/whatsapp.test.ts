import assert from "node:assert/strict";
import { test } from "node:test";
import { whatsappLink } from "./whatsapp.ts";

// El texto que llega al chat de WhatsApp (searchParams ya lo decodifica).
const texto = (enlace: string) => new URL(enlace).searchParams.get("text");

test("los enlaces de la web empiezan con 📲", () => {
  assert.equal(texto(whatsappLink()), "📲 Hola, vengo de la web de AXG25 y quiero un agente para mi negocio.");
  assert.equal(texto(whatsappLink("Hola, quiero contratar un helper para mi negocio.")), "📲 Hola, quiero contratar un helper para mi negocio.");
});

test("privacidad va sin 📲", () => {
  const consulta = "Hola, quiero hacer una consulta sobre mis datos personales.";
  assert.equal(texto(whatsappLink(consulta, { helpi: false })), consulta);
});
