// El cerebro de Helpy: la llamada a Claude (modelo Haiku 5.5).
//
// En cada turno se le manda a Claude:
//   - el prompt de sistema fijo (en caché, ver prompt.ts);
//   - los últimos mensajes del chat, con el texto del cliente entre <cliente> y
//     el de Abiezer entre <abiezer>, para que nunca se confundan con órdenes;
//   - al final, un mensaje de sistema con el contexto del turno.
// Claude puede usar herramientas (ver la agenda, agendar…). Este archivo solo
// las describe; lo que hace cada una está en herramientas.ts. Se repite la
// consulta mientras Claude pida herramientas, como máximo 6 veces.

import type Anthropic from '@anthropic-ai/sdk';
import type { MessageParam, Tool, Usage } from '@anthropic-ai/sdk/resources/messages';
import { SISTEMA } from './prompt.ts';
import { limpiarEntrada } from './guardia.ts';
import { NOMBRES_CLIPS } from './clips.ts';
import type { Mensaje } from './tipos.ts';

export const MODELO = 'claude-haiku-5-5';
const MAX_RONDAS = 6;
// Precio de Haiku 5.5 en dólares por millón de tokens (prompts de hasta 100.000 tokens).
const PRECIO = { entrada: 0.1, salida: 0.5 };

const texto = { type: 'string' } as const;
const textoOpcional = { type: ['string', 'null'] } as const;

/** Arma una herramienta "estricta": Claude solo puede mandar exactamente estos campos. */
function herramienta(name: string, description: string, properties: Record<string, unknown>): Tool {
  return {
    name, description, strict: true,
    input_schema: { type: 'object', properties, required: Object.keys(properties), additionalProperties: false },
  };
}

// Ninguna herramienta recibe un teléfono ni un chat: todas actúan sobre el chat actual.
export const HERRAMIENTAS: Tool[] = [
  herramienta('ver_horarios',
    'Espacios libres para la llamada con Abiezer. Sin día: los próximos (hasta 6). Con día (formato 2026-12-11): todos los de ese día.',
    { dia: textoOpcional }),
  herramienta('agendar',
    'Agenda la llamada de 30 minutos en un espacio que devolvió ver_horarios. inicio en formato 2026-12-11T15:00:00-05:00.',
    { inicio: texto, nombre: texto, negocio: textoOpcional, necesidad: textoOpcional }),
  herramienta('mover_llamada', 'Mueve la llamada que ya tiene esta persona a otro espacio libre.', { inicio: texto }),
  herramienta('cancelar_llamada', 'Cancela la llamada que tiene agendada esta persona.', {}),
  herramienta('guardar_datos',
    'Guarda lo que sabes de esta persona. Pon null en lo que no cambió. nota = algo útil para Abiezer.',
    { nombre: textoOpcional, negocio: textoOpcional, necesidad: textoOpcional, nota: textoOpcional }),
  herramienta('enviar_nota_de_voz', 'Envía una nota de voz corta grabada, además de tu texto.',
    { clip: { type: 'string', enum: [...NOMBRES_CLIPS] } }),
  herramienta('pasar_a_abiezer',
    'Le avisa a Abiezer que tiene que escribirle a esta persona. seguir = true si solo falta una decisión suya y tú puedes seguir resolviendo dudas; false para dejar de responder aquí.',
    { motivo: texto, seguir: { type: 'boolean' } }),
  herramienta('cotizar',
    'El plan y el precio para cierto número de clientes al mes (si te dicen clientes al día, multiplica por 30). Úsala antes de dar el precio del plan Personalizado: nunca lo calcules tú.',
    { clientes_al_mes: { type: 'integer' } }),
];

/**
 * Convierte el historial guardado en los mensajes que entiende Claude.
 * Los mensajes seguidos del mismo lado se juntan en uno solo.
 * Las notas de voz de Helpy no se muestran: siempre van junto a un texto que
 * dice lo mismo, y si Claude las viera escritas, las imitaría en texto.
 */
function armarMensajes(historial: Mensaje[]): MessageParam[] {
  const salida: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const m of historial) {
    if (m.quien === 'helpi' && m.audio) continue;
    const role = m.quien === 'helpi' ? 'assistant' : 'user';
    const etiqueta = m.quien === 'abiezer' ? 'abiezer' : 'cliente';
    const contenido = m.quien === 'helpi'
      ? m.texto
      : `<${etiqueta}>${m.audio ? '(audio) ' : ''}${limpiarEntrada(m.texto)}</${etiqueta}>`;
    const ultimo = salida.at(-1);
    if (ultimo?.role === role) ultimo.content += `\n${contenido}`;
    else salida.push({ role, content: contenido });
  }
  // La conversación que ve Claude siempre empieza con un mensaje de la persona.
  while (salida[0]?.role === 'assistant') salida.shift();
  return salida;
}

/** Lo que costó una consulta, en dólares. */
export function costo(u: Usage): number {
  const entrada = u.input_tokens + (u.cache_creation_input_tokens ?? 0) * 1.25 + (u.cache_read_input_tokens ?? 0) * 0.1;
  return (entrada * PRECIO.entrada + u.output_tokens * PRECIO.salida) / 1e6;
}

export async function pensar(
  p: { historial: Mensaje[]; contexto: string; ejecutar: (nombre: string, input: any) => Promise<string> },
  claude: Pick<Anthropic, 'messages'>,
): Promise<{ texto: string; rechazo: boolean; usd: number }> {
  const messages: MessageParam[] = [...armarMensajes(p.historial), { role: 'system', content: p.contexto }];
  let usd = 0;

  for (let ronda = 0; ronda < MAX_RONDAS; ronda++) {
    const r = await claude.messages.create({
      model: MODELO,
      max_tokens: 2048,
      system: [{ type: 'text', text: SISTEMA, cache_control: { type: 'ephemeral' } }],
      messages,
      tools: HERRAMIENTAS,
      tool_choice: { type: 'auto' },
      thinking: { type: 'adaptive' },
      output_config: { effort: 'low' },
    });
    usd += costo(r.usage);

    // El modelo se negó a responder: quien llama envía la frase segura.
    if (r.stop_reason === 'refusal') return { texto: '', rechazo: true, usd };
    if (r.stop_reason !== 'tool_use') {
      const respuesta = r.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n\n');
      return { texto: respuesta, rechazo: false, usd };
    }

    // Claude pidió herramientas: se ejecutan y se le devuelven los resultados.
    messages.push({ role: 'assistant', content: r.content });
    const resultados = [];
    for (const b of r.content) {
      if (b.type === 'tool_use')
        resultados.push({ type: 'tool_result' as const, tool_use_id: b.id, content: await p.ejecutar(b.name, b.input) });
    }
    messages.push({ role: 'user', content: resultados });
  }
  return { texto: '', rechazo: false, usd }; // demasiadas rondas: la guardia lo rechaza por vacío
}
