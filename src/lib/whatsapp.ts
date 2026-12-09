export const WHATSAPP_NUMBER = "573025479797";
export const WHATSAPP_DISPLAY = "+57 302 547 9797";

// 📲 al inicio le avisa a Helpi (el agente de WhatsApp) que esa persona viene de la web y que la atienda.
export function whatsappLink(text = "Hola, vengo de la web de AXG25 y quiero un agente para mi negocio.", { helpi = true } = {}) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(helpi ? `📲 ${text}` : text)}`;
}
