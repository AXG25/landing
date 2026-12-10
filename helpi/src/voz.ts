// Carga las notas de voz de Andrea que viajan dentro del programa.
//
// Los archivos voz/*.mp3 se graban una vez con scripts/generar-voces.ts. Al armar
// el programa (esbuild), cada .mp3 se convierte en texto base64 y queda dentro
// de helpi.mjs, así no hace falta subir archivos aparte al servidor.
//
// Solo main.ts usa este archivo; las pruebas usan clips falsos.

import saludo from '../voz/saludo.mp3';
import un_momento from '../voz/un_momento.mp3';
import agendada from '../voz/agendada.mp3';
import recordatorio from '../voz/recordatorio.mp3';
import despedida from '../voz/despedida.mp3';
import no_entendi from '../voz/no_entendi.mp3';
import { TEXTOS_CLIPS, type NombreClip } from './clips.ts';

const AUDIOS: Record<NombreClip, string> = { saludo, un_momento, agendada, recordatorio, despedida, no_entendi };

export const CLIPS = Object.fromEntries(
  Object.entries(AUDIOS).map(([nombre, base64]) => [nombre, { texto: TEXTOS_CLIPS[nombre as NombreClip], base64 }]),
) as Record<NombreClip, { texto: string; base64: string }>;
