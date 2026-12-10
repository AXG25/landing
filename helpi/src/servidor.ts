// El servidor web de Helpy (puerto 3000 dentro de EasyPanel). Rutas:
//
//   POST /evolution     Aquí llegan los avisos de WhatsApp. El bot personal de
//                       Abiezer se los reenvía a Helpy, y Helpy le pasa una copia
//                       a n8n (como antes), para que nada se pierda.
//   GET  /salud         Responde "ok" si Helpy está vivo.
//   GET  /chat-activo   ¿Helpy está atendiendo este chat? Lo pregunta el bot
//                       personal antes de su respuesta de "modo ausente", para
//                       que nadie reciba dos respuestas.

import http from 'node:http';

const LIMITE = 25 * 1024 * 1024; // 25 MB: los audios llegan dentro del aviso, en base64

export function crearServidor(h: {
  alEvento(cuerpo: unknown): void;
  chatActivo(jid: string): Promise<boolean>;
  reenviarA?: string;
  limiteBytes?: number;
}): http.Server {
  const limite = h.limiteBytes ?? LIMITE;

  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://helpi');
    const responder = (codigo: number, cuerpo: string, tipo = 'text/plain') => {
      res.writeHead(codigo, { 'content-type': tipo });
      res.end(cuerpo);
    };

    try {
      if (req.method === 'POST' && url.pathname === '/evolution') {
        const partes: Buffer[] = [];
        let tamano = 0;
        for await (const parte of req) {
          tamano += parte.length;
          if (tamano > limite) return responder(413, 'demasiado grande');
          partes.push(parte);
        }
        const crudo = Buffer.concat(partes).toString('utf8');
        responder(200, 'ok'); // se contesta ya: Evolution no tiene que esperar a Helpy

        // Copia para n8n, tal cual llegó. Si falla, no afecta a Helpy.
        if (h.reenviarA)
          fetch(h.reenviarA, { method: 'POST', headers: { 'content-type': 'application/json' }, body: crudo, signal: AbortSignal.timeout(10_000) })
            .catch((error) => console.error('No pude reenviar a n8n:', error.message));

        let cuerpo: unknown;
        try {
          cuerpo = JSON.parse(crudo);
        } catch {
          return; // no era JSON: se ignora
        }
        h.alEvento(cuerpo);
        return;
      }

      if (req.method === 'GET' && url.pathname === '/salud') return responder(200, 'ok');

      if (req.method === 'GET' && url.pathname === '/chat-activo') {
        const activo = await h.chatActivo(url.searchParams.get('jid') ?? '');
        return responder(200, JSON.stringify({ activo }), 'application/json');
      }

      responder(404, 'no existe');
    } catch (error) {
      console.error('Error en el servidor:', error);
      if (!res.headersSent) responder(500, 'error');
    }
  });
}
