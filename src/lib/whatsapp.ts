export const WHATSAPP_NUMBER = "573025479797";
export const WHATSAPP_DISPLAY = "+57 302 547 9797";

export function whatsappLink(text = "Hola, vengo de la web de AXG25 y quiero un agente para mi negocio.") {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
