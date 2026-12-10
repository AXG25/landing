// Pruebas del cliente de Google Calendar contra un Google de mentiras en memoria:
// firma del token, horas ocupadas de los dos calendarios, reservas sin choques
// ni repetidas, y lectura de eventos movidos o borrados a mano.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import { crearCalendario } from '../src/calendario.ts';

const PRINCIPAL = 'dueno@gmail.com';
const LLAMADAS = 'llamadas123@group.calendar.google.com';
const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});
const CUENTA = { client_email: 'helpy@proyecto.iam.gserviceaccount.com', private_key: privateKey };
const CFG = { cuenta: CUENTA, principal: PRINCIPAL, llamadas: LLAMADAS };

const h = (iso: string) => new Date(`2026-12-11T${iso}:00-05:00`);
const espera = () => new Promise((r) => setTimeout(r, 5)); // para que dos reservas se crucen de verdad

/** Un Google de mentiras: token, freeBusy y eventos del calendario de llamadas. */
function googleFalso({ compartido = true } = {}) {
  const eventos = new Map<string, any>();
  const ocupadoPrincipal: { start: string; end: string }[] = [];
  const peticiones: string[] = [];
  let tokens = 0;
  let siguienteId = 1;

  const responder = (estado: number, cuerpo?: unknown) =>
    new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado });

  const fn = async (url: string | URL | Request, init: RequestInit = {}) => {
    await espera();
    const u = new URL(String(url));
    const metodo = init.method ?? 'GET';
    peticiones.push(`${metodo} ${u.pathname}`);

    if (u.href === 'https://oauth2.googleapis.com/token') {
      const form = new URLSearchParams(String(init.body));
      assert.equal(form.get('grant_type'), 'urn:ietf:params:oauth:grant-type:jwt-bearer');
      const [cab, datos, firma] = form.get('assertion')!.split('.');
      assert.ok(createVerify('RSA-SHA256').update(`${cab}.${datos}`).verify(publicKey, firma, 'base64url'), 'firma válida');
      const c = JSON.parse(Buffer.from(datos, 'base64url').toString());
      assert.equal(c.iss, CUENTA.client_email);
      assert.equal(c.scope, 'https://www.googleapis.com/auth/calendar');
      assert.equal(c.aud, 'https://oauth2.googleapis.com/token');
      tokens++;
      return responder(200, { access_token: `TOKEN-${tokens}`, expires_in: 3600 });
    }
    assert.equal(new Headers(init.headers).get('authorization'), `Bearer TOKEN-${tokens}`);
    const ruta = u.pathname.replace('/calendar/v3', '');
    const cuerpo = init.body ? JSON.parse(String(init.body)) : null;

    if (ruta === '/freeBusy') {
      const calendars: Record<string, unknown> = {};
      for (const { id } of cuerpo.items) {
        if (id === PRINCIPAL) calendars[id] = compartido ? { busy: ocupadoPrincipal } : { errors: [{ domain: 'global', reason: 'notFound' }], busy: [] };
        else calendars[id] = { busy: [...eventos.values()].filter((e) => e.status !== 'cancelled').map((e) => ({ start: e.start.dateTime, end: e.end.dateTime })) };
      }
      return responder(200, { calendars });
    }
    const lista = `/calendars/${encodeURIComponent(LLAMADAS)}/events`;
    assert.ok(ruta.startsWith(lista), 'solo toca el calendario de llamadas');
    if (ruta === lista) {
      if (metodo === 'GET') {
        const [k, v] = u.searchParams.get('privateExtendedProperty')!.split('=');
        return responder(200, { items: [...eventos.values()].filter((e) => e.status !== 'cancelled' && e.extendedProperties?.private?.[k] === v) });
      }
      const id = `ev${siguienteId++}`;
      eventos.set(id, { ...cuerpo, id, status: 'confirmed' });
      return responder(200, eventos.get(id));
    }
    const id = decodeURIComponent(u.pathname.split('/').pop()!);
    const ev = eventos.get(id);
    if (!ev) return responder(404, { error: { message: 'Not Found' } });
    if (metodo === 'DELETE') {
      if (ev.status === 'cancelled') return responder(410, { error: { message: 'Resource has been deleted' } });
      ev.status = 'cancelled';
      return responder(204);
    }
    if (metodo === 'PATCH') Object.assign(ev, cuerpo);
    return responder(200, ev);
  };
  return { fn: fn as typeof fetch, eventos, ocupadoPrincipal, peticiones, tokens: () => tokens };
}

test('pide el token firmado con la llave de la cuenta robot, lo reutiliza y lo renueva al vencer', async () => {
  const g = googleFalso();
  let ahora = Date.parse('2026-12-10T12:00:00Z');
  const cal = crearCalendario(CFG, g.fn, () => ahora);
  await cal.ocupados(h('08:00'), h('18:00'));
  await cal.ocupados(h('08:00'), h('18:00'));
  assert.equal(g.tokens(), 1);
  ahora += 3600_000;
  await cal.ocupados(h('08:00'), h('18:00'));
  assert.equal(g.tokens(), 2);
});

test('ocupados junta lo ocupado de tu calendario y del de llamadas', async () => {
  const g = googleFalso();
  g.ocupadoPrincipal.push({ start: '2026-12-11T14:00:00Z', end: '2026-12-11T15:00:00Z' });
  const cal = crearCalendario(CFG, g.fn);
  await cal.crear({ inicio: h('15:00'), fin: h('15:30'), titulo: 'Llamada AXG25 · Ana', descripcion: 'x', clave: 'ana|15' });
  const r = await cal.ocupados(h('08:00'), h('18:00'));
  assert.deepEqual(r.map((o) => o.inicio.toISOString()).sort(), ['2026-12-11T14:00:00.000Z', '2026-12-11T20:00:00.000Z']);
  assert.ok(r.every((o) => o.fin instanceof Date));
});

test('ocupados falla si tu calendario no está compartido con Helpy, en vez de darlo por libre', async () => {
  const cal = crearCalendario(CFG, googleFalso({ compartido: false }).fn);
  await assert.rejects(cal.ocupados(h('08:00'), h('18:00')), /no está compartido/);
});

test('crear guarda la clave y un reintento con la misma clave devuelve el mismo evento', async () => {
  const g = googleFalso();
  const cal = crearCalendario(CFG, g.fn);
  const datos = { inicio: h('09:00'), fin: h('09:30'), titulo: 'Llamada AXG25 · Ana', descripcion: 'Chat: https://wa.me/57300', clave: 'ana|09' };
  const id = await cal.crear(datos);
  assert.equal(await cal.crear(datos), id);
  assert.equal(g.eventos.size, 1);
  const ev = g.eventos.get(id);
  assert.equal(ev.summary, 'Llamada AXG25 · Ana');
  assert.equal(ev.description, 'Chat: https://wa.me/57300');
  assert.equal(new Date(ev.start.dateTime).getTime(), h('09:00').getTime());
  assert.equal(new Date(ev.end.dateTime).getTime(), h('09:30').getTime());
});

test('crear rechaza con «ocupado» si se cruza con algo de tu calendario; pegado al final no estorba', async () => {
  const g = googleFalso();
  g.ocupadoPrincipal.push({ start: '2026-12-11T15:00:00Z', end: '2026-12-11T16:00:00Z' }); // 10:00–11:00 Colombia
  const cal = crearCalendario(CFG, g.fn);
  await assert.rejects(cal.crear({ inicio: h('10:30'), fin: h('11:00'), titulo: 't', descripcion: 'd', clave: 'a' }), /ocupado/);
  assert.ok(await cal.crear({ inicio: h('11:00'), fin: h('11:30'), titulo: 't', descripcion: 'd', clave: 'b' }));
  assert.equal(g.eventos.size, 1);
});

test('dos reservas a la misma hora al mismo tiempo: solo una queda', async () => {
  const g = googleFalso();
  const cal = crearCalendario(CFG, g.fn);
  const r = await Promise.allSettled([
    cal.crear({ inicio: h('14:00'), fin: h('14:30'), titulo: 'Ana', descripcion: 'd', clave: 'ana|14' }),
    cal.crear({ inicio: h('14:00'), fin: h('14:30'), titulo: 'Beto', descripcion: 'd', clave: 'beto|14' }),
  ]);
  assert.deepEqual(r.map((x) => x.status), ['fulfilled', 'rejected']);
  assert.equal(g.eventos.size, 1);
});

test('leer da la hora actual (también si la moviste a mano) y null si la borraste', async () => {
  const g = googleFalso();
  const cal = crearCalendario(CFG, g.fn);
  const id = await cal.crear({ inicio: h('09:00'), fin: h('09:30'), titulo: 't', descripcion: 'd', clave: 'a' });
  g.eventos.get(id).start = { dateTime: '2026-12-11T16:00:00-05:00' }; // Abiezer lo movió en Google Calendar
  assert.deepEqual(await cal.leer(id), { inicio: new Date('2026-12-11T21:00:00Z') });
  g.eventos.get(id).status = 'cancelled';
  assert.equal(await cal.leer(id), null);
  assert.equal(await cal.leer('no-existe'), null);
});

test('mover cambia la hora y cancelar no falla si el evento ya no existe', async () => {
  const g = googleFalso();
  const cal = crearCalendario(CFG, g.fn);
  const id = await cal.crear({ inicio: h('09:00'), fin: h('09:30'), titulo: 't', descripcion: 'd', clave: 'a' });
  await cal.mover(id, h('16:00'), h('16:30'));
  assert.deepEqual(await cal.leer(id), { inicio: h('16:00') });
  await cal.cancelar(id);
  await cal.cancelar(id);          // ya borrado: Google responde 410
  await cal.cancelar('no-existe'); // nunca existió: 404
  await assert.rejects(cal.mover('no-existe', h('16:00'), h('16:30')), /no existe/);
});

test('los errores de Google no muestran el token ni la llave', async () => {
  const g = googleFalso();
  const fn = (async (url: string | URL | Request, init?: RequestInit) =>
    String(url).includes('freeBusy') ? new Response('{"error":{"message":"Rate Limit Exceeded"}}', { status: 429 }) : g.fn(url, init)) as typeof fetch;
  const cal = crearCalendario(CFG, fn);
  await assert.rejects(cal.ocupados(h('08:00'), h('18:00')), (e: Error) =>
    /429/.test(e.message) && /Rate Limit/.test(e.message) && !e.message.includes('TOKEN-') && !e.message.includes('PRIVATE KEY'));
});
