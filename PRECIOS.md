# Precios de AXG25

Lo que se decidió sobre planes y precios, y de dónde salen los números. Al día 2026-12-15. Los planes de la web salen de `src/lib/plans.ts`; si cambias un plan, cámbialo ahí y aquí.

## Planes mensuales

Precios **desde**, en dólares, mes a mes. Todos incluyen lo mismo; cambia cuántos clientes atiende el helper.

| Plan | Desde | Instalación (una vez) | Clientes al mes | Costo estimado | Ganancia |
|---|---|---|---|---|---|
| Básico | 35 USD | 60 USD | 450 | 12,3 USD | 65 % (23 USD) |
| Estándar | 60 USD | 60 USD | 900 | 20,5 USD | 66 % (40 USD) |
| Pro | 110 USD | 60 USD | 1.800 | 36,8 USD | 67 % (73 USD) |
| Plus | 200 USD | 60 USD | 3.600 | 69,4 USD | 65 % (131 USD) |
| Personalizado | según volumen | según el trabajo | más de 3.600 | fórmula abajo | ~67 % |

Regla de Abi: cada plan, también el Personalizado, deja cerca del **67 % del precio como ganancia** (precio = costo ÷ 0,33).

### Qué incluyen

- Responder mensajes.
- Escuchar audios (se transcriben).
- Recibir imágenes de los clientes, sin tope: un mismo cliente puede comprarle varias veces al negocio (Abi, 2026-12-15).
- Enviar imágenes.
- Soporte.

### Qué no incluyen

- Mandar audios que no sean pregrabados.
- Llamadas: son mucho más caras. Tarea pendiente; Abi: "lo resolveremos en Venezuela".

## Costos por cliente al mes (supuestos)

- **Servidor (VPS):** 5 USD fijos por helper.
- **IA que responde:** ~0,01 USD por cliente.
- **Audios:** 1 minuto de audio por cliente, transcrito con `gpt-4o-mini-transcribe` a 0,003 USD el minuto → 0,003 USD por cliente.
- **Imágenes que mandan los clientes:** la foto se achica a 1.024 px, se lee una vez y se guarda como texto: ~0,0003 USD por imagen. Supuesto: 3 imágenes por cliente al mes → 0,0009 USD por cliente.
- **Meta (WhatsApp):** 5 respuestas por cliente; las primeras 1.000 respuestas del mes gratis; de ahí en adelante 2,95 COP cada una. Es una suposición conservadora: si las respuestas de servicio son gratis, la ganancia sale mayor. Falta confirmarlo con Meta.
- **Dólar:** 3.494 COP (2026-12-15). Usar el del día.

No entran en el costo: IVA, comisiones de pago, notas de voz generadas (ElevenLabs), llamadas ni las horas de montaje.

### Riesgos

- Los cupos dejan ~65–67 % porque los audios se transcriben con `gpt-4o-mini-transcribe`, que es lo que ya usa Helpy. Con `whisper-1` o `gpt-4o-transcribe` (0,006 USD/min) la ganancia bajaría a 62–63 %.
- Si las fotos no se achican antes de leerlas, cuestan ~3 veces más y la ganancia baja a 61–63 %.
- Un cliente muy intenso (10 respuestas y 2 minutos de audio por persona) baja la ganancia a 36–44 %. Por eso el tope por mes.
- El tope por plan todavía no existe en el código. Cuando se haga, el helper del cliente nunca se queda callado al llegar al tope: avisa a Abiezer y sigue atendiendo, o pasa la conversación al dueño.

## Personalizado: fórmula

N = clientes al mes. Si el cliente dice clientes al día, N = clientes al día × 30.

```
costo  = 5 + N × 0,013 + máx(0, 5 × N − 1.000) × 2,95 ÷ dólar_en_COP
precio = costo ÷ 0,33, redondeado hacia arriba de a 5 USD, nunca menos de 200 USD
```

La fórmula, igual que `helpi/src/planes.ts`, todavía no suma las imágenes. Con 3 por cliente serían 0,0009 USD más por cliente (`N × 0,0139`): con 5.000 clientes, unos 15 USD más de precio. Si se suman, cambiarlo en los dos lados.

| Clientes al mes | ≈ al día | Costo | Precio |
|---|---|---|---|
| 3.700 | 123 | 67,9 USD | 210 USD |
| 4.000 | 133 | 73,0 USD | 225 USD |
| 5.000 | 167 | 90,3 USD | 275 USD |
| 6.000 | 200 | 107,5 USD | 330 USD |
| 8.000 | 267 | 141,9 USD | 435 USD |
| 10.000 | 333 | 176,4 USD | 535 USD |

Si Helpy da este precio, que la cuenta la haga una herramienta en código, no el modelo. Helpy lo dice como aproximado, y Abiezer lo confirma en la llamada.

Ojo: "65 % sobre los gastos" (costo × 1,65) no sirve. Con eso, un negocio grande paga menos que el Plus: 5.000 clientes saldrían en ~174 USD.

## Precios de transcripción (dic 2026)

Por minuto de audio. Salen de comparadores; no se confirmaron en las páginas oficiales.

| Modelo | USD por minuto |
|---|---|
| `gpt-4o-mini-transcribe` (elegido) | 0,003 |
| `gpt-4o-transcribe` / `whisper-1` | 0,006 |
| ElevenLabs Scribe | ~0,0033 |
| Deepgram Nova-3 | ~0,0043 |
| Groq Whisper turbo | ~0,0007 |

## Implementación

Decidido por Abi el 2026-12-15:

- Pago único de instalación de **60 USD**, igual para todos los planes: armar un helper cuesta casi lo mismo sea Básico o Plus.
- **Gratis si pagan 3 meses por adelantado.** Esto sí va en la web.
- El Personalizado se cotiza aparte, según el trabajo.
- **Los 3 pilotos no pagan instalación.** Esto no va en la web.
- Cubre el montaje: llamada, armar el helper con sus precios y horarios, VPS, conectar el número de Meta, audios pregrabados y pruebas. El soporte después ya va en la mensualidad.
- Se cobra antes de empezar a armar.

## Llamadas

Se queda en la web que los helpers "contestan llamadas". No van en los planes porque valen más; Helpy lo explica cuando pregunten. Su precio está pendiente.

## Plan anual

Decidido por Abi el 2026-12-15 y en la web (selector Mensual / Anual):

- **Pagas 10 meses y recibes 12** (2 meses gratis, ~17 % de ahorro).
- Se paga el año por adelantado y la instalación va gratis.
- Los cupos siguen siendo por mes.
- El Personalizado no tiene plan anual en la web.
- La web muestra el precio del año y cuánto se ahorra, en la moneda elegida. El número sale de `ANNUAL_MONTHS` en `src/lib/plans.ts`.

Ganancia en el año, con los costos de arriba (costo × 12):

| Plan | Mes a mes (12 × precio) | Anual: pagas 10 (en la web) | Si fuera pagas 11 |
|---|---|---|---|
| Básico | 420 USD · 65 % | 350 USD · 58 % | 385 USD · 62 % |
| Estándar | 720 USD · 66 % | 600 USD · 59 % | 660 USD · 63 % |
| Pro | 1.320 USD · 67 % | 1.100 USD · 60 % | 1.210 USD · 64 % |
| Plus | 2.400 USD · 65 % | 2.000 USD · 58 % | 2.200 USD · 62 % |

A cambio de los 6–7 puntos de ganancia se recibe la plata del año por adelantado y un cliente que se queda 12 meses.

Pendiente: qué pasa si alguien cancela a mitad de año (¿se devuelve?).
