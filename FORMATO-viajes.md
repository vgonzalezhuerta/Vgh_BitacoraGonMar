# Formato de los viajes de Bitácoras

Versión vigente: https://raw.githubusercontent.com/vgonzalezhuerta/Vgh_BitacoraGonMar/main/FORMATO-viajes.md

**Este documento es la única descripción del formato del repositorio.** El esquema no se copia a ningún otro
sitio: `GUIA-bitacoras.md` y `README.md` enlazan aquí. Si cambia el formato en `index.html`, se actualiza aquí
en el mismo commit.

Sirve para dos cosas: consultar el esquema a mano, y dárselo a un proyecto de Claude que prepare viajes (§8).
Si algo de una conversación contradice a este documento, manda el documento.

---

## 0. Plan y diario: quién escribe cada archivo

Un viaje con itinerario puede ir en **dos archivos de la misma carpeta**. Es la forma de trabajar con Claude:

| archivo | quién lo escribe | qué lleva |
|---|---|---|
| `plan-001.json`, `plan-002.json`… | Claude | todo lo de §3 menos los campos de estado, y `logistics` |
| `diario.json` y las fotos | solo la app | reseñas, fotos, capturas, momentos, estado, nombres y trastienda privada |

**Reglas para Claude**

1. Escribe solo archivos `plan-NNN.json`. Nunca abras, leas, busques dentro ni modifiques `diario.json`,
   `bitacora.json`, `bitacora-original.json` ni las fotos. Para localizar la carpeta, busca por nombre y sin extractos.
2. Cada cambio es un archivo nuevo con el número siguiente. No se sobrescribe ni se borra el anterior: la app usa el
   más alto que pueda leer.
3. `trip.id` no cambia nunca: es lo que une el plan con el diario. Si no coincide, la app no abre el viaje.
4. Cada día, cada objetivo de `hunt.items` y cada trámite de `logistics.todo` llevan un `id` fijo, sin `/`. Al
   mover o reescribir algo conserva su `id`; a lo nuevo ponle uno nuevo, y no reutilices el de algo quitado.
5. No incluyas `visited`, `journals`, `caught`, `photoFiles`, `statueFiles` ni `moments`. En `crew`, nada de nombres
   reales de menores: usa motes.

Los archivos `diario (conflicto …).json`, `bitacora (conflicto …).json` y `*.sync-conflict-*.json` son otras versiones de lo
que escribe la app: valen para ellos las mismas reglas que para `diario.json`.

Lo escrito en un día que desaparece del plan no se pierde: la app lo enseña al final del viaje. Si en la carpeta hay
un `bitacora.json`, manda él y los planes se ignoran; el botón **Separar plan y diario** hace el cambio. Los viajes de
vacaciones siguen en un solo archivo.

---

## 1. Qué se produce

Un único archivo `bitacora.json` que describe un viaje entero: días, historia, rutas a pie, caza de tesoros y
vocabulario del viaje. La app no lleva contenido dentro; todo sale de este JSON.

El resultado se guarda como `bitacora.json` dentro de una subcarpeta nueva de la carpeta de viajes del usuario
(por ejemplo `Viajes/costa-fortuna-2026/bitacora.json`). Junto a él puede haber `portada.jpg` y `mapa.jpg`.

**Salida:** solo el JSON, válido, sin comentarios y sin texto alrededor. Si el viaje es largo, entrégalo por
días en mensajes sucesivos, pero cada trozo debe ser pegable en el archivo final sin retoques.

---

## 2. Qué preguntar antes de generar

Si falta algo de esto, pregúntalo. No lo inventes.

- **Viaje:** nombre y tipo (crucero, velero, montaña, playa, ciudad, carretera).
- **Fechas:** inicio y fin. Si es un viaje de backlog todavía sin fechas, dilo y sáltalas (ver §4).
- **Viajeros:** nombres, y edad de los niños si los hay — marca el nivel de los textos y la dificultad de la caza.
- **Itinerario:** una línea por día con fecha, lugar y horas de llegada y salida.
- **Transporte:** barco, furgoneta, tren…, con su nombre si lo tiene.
- **Ritmo:** si quieren días densos o tranquilos, y si hay limitaciones (movilidad, carritos, calor, presupuesto).

Y si además se quiere la **trastienda** (§3.ter), pregunta por: presupuesto aproximado o cerrado, alojamientos
ya reservados, transportes contratados, alternativas que se barajaron y trámites pendientes. Nada de esto es
obligatorio: un viaje sin `logistics` funciona igual.

Con esto ya se puede generar. Todo lo demás (historia, rutas, objetivos, rangos) lo pones tú.

---

## 3. Esquema completo

`schemaVersion` es siempre `2`. Los campos marcados *opcional* pueden omitirse; si se omiten, la app usa su
valor por defecto y no rompe nada.

```jsonc
{
  "schemaVersion": 2,

  "trip": {
    "id": "costa-fortuna-2026",        // identificador en minúsculas y con guiones; da nombre al ZIP de la copia
    "title": "Costa Fortuna",
    "subtitle": "Mediterráneo Oriental · 26 junio – 3 julio 2026",
    "startDate": "2026-06-26",         // ISO. Opcional en un viaje de backlog sin fechas aún
    "endDate": "2026-07-03",
    "status": "pendiente",             // opcional: pendiente | curso | hecho. Ver §4
    "theme": "crucero",                // ver §5
    "crew": ["Teresa", "Víctor", "Lucía", "Daniel", "Lucas"],
    "coverImage": "portada.jpg",       // opcional, archivo en la misma carpeta

    "wording": {                       // opcional, pero rellénalo siempre: da voz al viaje
      "stopSingular": "puerto",
      "stopPlural": "puertos",
      "progressLabel": "Puertos conquistados",
      "huntTitle": "Caza de estatuas",
      "huntUnit": "estatuas",
      "diaryTitle": "El diario de a bordo",
      "crewLabel": "Tripulación",
      "vehicleTitle": "Tu barco: Costa Fortuna"
    },

    "ranks": [                         // opcional. 5 rangos, ordenados por min ascendente
      { "min": 0,    "name": "Grumete en Prácticas", "icon": "⚓" },
      { "min": 400,  "name": "Contramaestre",        "icon": "🪢" }
    ]
  },

  "vehicle": {                          // opcional: barco, furgoneta, tren…
    "icon": "🚢",
    "name": "Costa Fortuna",
    "stats": [
      { "icon": "📏", "value": "272 m", "label": "Eslora", "note": "Como 3 campos de fútbol" }
    ],
    "curiosities": [
      { "icon": "🖼", "title": "El techo del atrio es un museo", "text": "…" }
    ]
  },

  "map": {                              // mapa general del viaje
    "center": [38.5, 27.0],             // [lat, lng]
    "zoom": 5,
    "closeLoop": true,                  // une la última parada con la primera
    "routeColor": "#c0392b",
    "staticImage": "mapa.jpg"           // opcional, mapa ilustrado
  },

  "days": [
    {
      "n": 1,                           // número visible del día
      "emoji": "🏛️",
      "date": "Viernes 26 junio 2026",  // texto libre, en español
      "place": "El Pireo | Atenas",
      "badge": "EMBARQUE",              // opcional: EMBARQUE, NAVEGACIÓN, DESEMBARQUE…
      "hours": "⚓ Salida 23:00",
      "note": "Frase corta de gancho para el día",

      "map": {                          // opcional; sin esto el día no sale en el mapa
        "lat": 37.943,
        "lng": 23.638,
        "label": "Pireo / Atenas",
        "when": "26 jun · 3 jul",
        "color": "#c0392b",
        "image": "data:image/jpeg;…"    // foto para el globo del mapa; las de una web no se cargan
      },

      "history": {
        "paragraphs": ["Párrafo 1…", "Párrafo 2…"],
        "funFact": "El dato más sorprendente; se lleva el recuadro dorado",
        "challenge": "Misión opcional del día"
      },

      "route": {
        "title": "Ruta a pie recomendada — 14:00 a 22:00",
        "alert": "Salida del barco a las 23:00 — volver antes de las 22:30",
        "color": "#8e44ad",             // color de la ruta en el mapa
        "zoom": 12,                     // zoom a partir del cual aparece la ruta
        "line": [[37.9503, 23.6254], [37.9765, 23.7283]],
        "steps": [
          {
            "time": "14:00",
            "place": "Puerto del Pireo → Metro L1",
            "desc": "Línea 1 hasta Monastiraki, 16 min, 1,20 €",
            "icon": "🚇",
            "transit": true,            // desplazamiento: se pinta con el color secundario
            "lat": 37.9503,
            "lng": 23.6254,
            "short": "🚢 Puerto"        // etiqueta corta para el mapa
          }
        ]
      },

      "hunt": {                          // opcional
        "intro": "Texto de introducción a la caza del día",
        "items": [
          {
            "emoji": "🦉",
            "name": "Linterna de Lisícrates",
            "clue": "Dónde está exactamente y cómo reconocerla",
            "pts": 25
          }
        ]
      },

      "journalPlaceholder": "Pregunta que invita a escribir la reseña del día"
    }
  ],

  // ── Lo que escribe la app. En un viaje nuevo van vacíos, siempre presentes ──
  "visited":     [],
  "journals":    {},                     // { "0": "texto de la reseña" }
  "caught":      {},                     // { "2-0": true }
  "photoFiles":  {},                     // { "day-2-0": "foto_dia3_1.jpg" }
  "statueFiles": {},                     // { "2-0": "captura_2-0.jpg" }
  "moments":     {}                      // momentos y sitios fuera de la ruta, por día. Ver abajo
}
```

`moments` va indexado por el índice del día, igual que `journals`, y cada día lleva una lista:

```jsonc
"moments": {
  "2": [
    {
      "id": "mo1751210400000",           // lo pone la app
      "datetime": "2026-06-28T18:30",    // local, sin zona
      "place": "Heladería de la plaza",  // opcional
      "text": "Nos desviamos y acabamos aquí.",
      "lat": 37.9765,                    // opcional: solo si se marcó en el mapa o con el GPS
      "lng": 23.7283,
      "photos": ["momento_dia3_mo1751210400000_0.jpg"]
    }
  ]
}
```

**No lo generes tú.** Es lo que la familia añade sobre la marcha: lo que de verdad pasó, frente a lo que se
planeó en `route`. Un viaje nuevo lo entrega vacío (`{}`) y la app no toca nunca los pasos de `route`, así que
un viaje se puede regenerar sin perder estos momentos siempre que se conserve este campo.

Detalles que se escapan:

- Las claves de `journals`, `caught`, `photoFiles` y `statueFiles` usan el **índice del día en el array**
  empezando por 0, no el `n` visible. `"2-0"` es el primer objetivo del tercer día.
- Si `icon` de un paso está vacío, la app numera el paso automáticamente.
- `line` es la traza dibujada; `steps` con `lat`/`lng` son los puntos marcados. Puedes dar solo `steps` y la
  ruta se dibuja uniéndolos.
- Los emojis van dentro del JSON tal cual, en UTF-8.

---

## 3.bis Viajes de vacaciones, sin itinerario

Hay un segundo tipo de viaje: unas vacaciones sin recorrido preparado, que se van llenando sobre la marcha con
tarjetas —una por día o por plan— con título, fecha, fotos y reseña.

**No los generes tú.** Los crea la app sola (botón *Nuevo viaje de vacaciones*), que escribe la carpeta y este
`bitacora.json`, y luego los llena la familia. Se describen aquí para que se entienda un archivo que te
encuentres, no para producirlos.

```jsonc
{
  "schemaVersion": 2,
  "trip": {
    "id": "verano-en-cadiz-2026",
    "title": "Verano en Cádiz",
    "kind": "album",                  // esto es lo que lo distingue de un viaje con itinerario
    "subtitle": "1 de julio de 2026 – 15 de julio de 2026",
    "startDate": "2026-07-01",
    "endDate": "2026-07-15",
    "theme": "playa",
    "crew": ["Ana", "Lucas"]
  },
  "entries": [
    {
      "id": "e1751210400000",
      "date": "2026-07-03",           // opcional: vacía si se repite a diario o varias veces
      "title": "El parque de atracciones",
      "text": "Lucas se subió dos veces a la montaña rusa.",
      "lat": 36.51,                   // opcional, si se marcó el sitio
      "lng": -6.28,
      "photos": ["tarjeta_e1751210400000_0.jpg"]
    }
  ]
}
```

No lleva `days`, ni `hunt`, ni `route`, ni los campos de estado del itinerario. Las tarjetas salen ordenadas
por fecha, y las que tienen sitio marcado aparecen en un mapa propio.

Si un viaje de estos acaba mereciendo un itinerario preparado, se le añaden `days` y se le quita `kind`: la app
pasa a enseñarlo como viaje con ruta. Ojo, entonces las tarjetas dejan de verse — siguen guardadas en `entries`,
intactas, pero la vista de itinerario no las muestra.

---

## 3.ter La trastienda: `logistics`

Presupuestos, hoteles, billetes y trámites. Es lo necesario para planificar y lo último que apetece ver en un
cuaderno de viaje, así que **la app lo guarda pero no lo enseña con el viaje**: vive detrás del botón
🧰 Trastienda, que solo aparece si la clave trae algo. No sale en el PDF, ni en el recuerdo, ni en el póster.
Sí entra en la copia ZIP, que es un respaldo completo.

Toda la clave es opcional, y dentro de ella lo es cada lista y cada campo. Los importes son números, sin
símbolo de moneda ni separador de miles.

```jsonc
"logistics": {
  "currency": "EUR",                  // opcional, por defecto EUR. Código ISO: EUR, USD, GBP…

  "budget": [                         // la app suma los importes y pone el total al pie
    { "concept": "Crucero, camarote 4 pax",
      "amount": 2100,
      "status": "pagado",             // opcional: pagado | reservado | pendiente
      "note": "Reserva de enero" }
  ],

  "stays": [
    { "name": "Hotel Rialto",
      "place": "Venecia",
      "in": "2026-06-25",             // ISO, sin hora
      "out": "2026-06-26",
      "address": "Calle Larga 1",
      "phone": "+39 041 000000",
      "booking": "ABC123",            // localizador
      "amount": 180,
      "note": "Entrada a partir de las 15:00" }
  ],

  "transport": [
    { "kind": "vuelo",                // vuelo | tren | coche | barco | bus | taxi. Pone el icono
      "title": "Madrid → Venecia",
      "depart": "2026-06-25T07:40",   // con hora si la tiene; sin ella se pinta solo la fecha
      "arrive": "2026-06-25T09:55",
      "operator": "Iberia",
      "booking": "XY7Z",
      "seats": "12A-12D",
      "amount": 480,
      "note": "Facturar maletas antes" }
  ],

  "alternatives": [                   // lo que se barajó y por qué no fue
    { "title": "Crucero por el Adriático",
      "verdict": "descartada",        // opcional: elegida | en estudio | descartada
      "why": "Más barato pero cuatro días menos" }
  ],

  "todo": [                           // lo único que se puede tocar desde la app: tachar
    { "title": "Renovar el DNI de Lucía", "due": "2026-05-01", "done": false }
  ],

  "notes": "Texto libre. Se pinta respetando los saltos de línea."
}
```

**Qué rellena el agente y qué no.** El presupuesto estimado, las alternativas que sopesó y las opciones de
transporte con precios de referencia los puede proponer él, diciendo que son estimaciones. Los localizadores,
los teléfonos y los precios cerrados salen de reservas reales: esos los pone el usuario, y el agente deja el
campo fuera antes que inventárselo.

---

## 4. Estado del viaje: propuesto, en curso, realizado, descartado

La biblioteca agrupa los viajes en cuatro secciones, en este orden: **En curso**, **Propuestos** (lo más
próximo primero), **Realizados** (el más reciente primero) y **Descartados**.

Lo normal es **no poner `status`**: la app lo deduce de las fechas contra el día de hoy.

| situación                        | estado    |
|----------------------------------|-----------|
| `startDate` en el futuro         | propuesto |
| hoy entre `startDate` y `endDate`| en curso  |
| `endDate` ya pasado              | realizado |
| sin `startDate`                  | propuesto |

**Descartado no se deduce nunca**, y por eso existe: un viaje que se preparó, tenía fechas y al final no se
hizo las sigue teniendo, así que por fecha saldría como realizado. Hay que marcarlo a mano.

Se puede hacer desde la app, sin tocar el JSON: al abrir un viaje, arriba del todo hay una barra con los
cuatro estados y un **↺ Automático** que borra la marca y devuelve el mando a las fechas.

Los valores que se guardan en `status` son `pendiente`, `curso`, `hecho` y `descartado`; se aceptan también
`propuesto`, `realizado`, `cancelado` y `anulado`, entre otros sinónimos. Un `status` que no se reconozca se
ignora y mandan las fechas.

Una tarjeta descartada sale atenuada, con el título tachado y sin barra de progreso: no hay nada que medir en
un viaje que no se vivió. Todo lo preparado se conserva, así que basta con volver a ponerlo en propuesto para
recuperarlo si al final se hace.

**Viajes de backlog.** Un viaje puede prepararse entero sin tener fechas: omite `startDate` y `endDate`, deja
`subtitle` con la intención (`"Idea para un puente largo · 4 días"`) y usa `date` de cada día en relativo
(`"Día 1"`, `"Día 2"`) en lugar de un día de la semana concreto. La tarjeta de un viaje propuesto no muestra
progreso: muestra cuántos días y cuántos objetivos trae preparados, y cuánto falta si hay fecha.

---

## 5. Temas visuales

`trip.theme` acepta exactamente uno de estos:

| tema        | para                              |
|-------------|-----------------------------------|
| `crucero`   | cruceros (azul marino, oro, estilo pirata) |
| `velero`    | navegación a vela                 |
| `montana`   | montaña y senderismo (sin ñ)      |
| `playa`     | costa y descanso                  |
| `ciudad`    | escapadas urbanas                 |
| `carretera` | rutas en coche o furgoneta        |

Cada uno cambia paleta, tipografía de titulares e ilustración de cabecera.

---

## 6. Reglas de contenido

Lo que separa un JSON válido de un viaje que apetece leer.

**Historia (`history.paragraphs`).** 3-4 párrafos por día, de historia y curiosidades **reales** del lugar,
escritos para que un niño de 8 años los entienda y un adulto los disfrute. Datos concretos: fechas, cifras,
nombres, anécdotas. Nada de relleno turístico ("una ciudad llena de encanto"). Si no estás seguro de un dato,
no lo pongas. `funFact` se lleva el dato más sorprendente del día, en una o dos frases.

**Rutas (`route`).** Itinerario a pie realista, con las horas encajadas entre la llegada y la salida reales del
día y margen de vuelta. Incluye precios aproximados de entradas y transporte, y `lat`/`lng` de cada parada.
Marca `transit: true` en los desplazamientos. Si el día es de navegación o de carretera, no fuerces una ruta a
pie: omite `route`.

**Caza de tesoros (`hunt.items`).** Entre 3 y 8 objetivos por día: estatuas, escudos, fuentes, detalles
arquitectónicos, azulejos, gárgolas. Todos visibles desde la calle y sin pagar entrada siempre que se pueda.
`clue` dice dónde está exactamente y cómo reconocerlo, sin resolverlo del todo. `pts` entre 20 y 40 según
dificultad. Ajusta la dificultad a la edad de los niños del viaje.

**Vocabulario (`trip.wording`).** Adáptalo al tipo de viaje: en un crucero son puertos y tripulación, en
montaña refugios y cordada, en carretera etapas y expedición.

**Rangos (`trip.ranks`).** Cinco, temáticos, con `min` ascendente empezando en 0. El último debe quedar cerca
del total de puntos posible del viaje, no por encima.

---

## 7. Comprobación antes de entregar

- [ ] JSON válido, sin comentarios, sin comas finales.
- [ ] `schemaVersion` es `2`.
- [ ] Un objeto en `days` por cada día del viaje, en orden, sin saltos en `n`.
- [ ] `trip.id` en minúsculas y con guiones. No tiene que coincidir con el nombre de la carpeta.
- [ ] Si es un viaje de backlog: sin `startDate`/`endDate`, o con `status: "pendiente"` si las fechas ya pasaron.
- [ ] No pongas `status: "descartado"` en un viaje nuevo: eso lo marca el usuario desde la app si no llega a hacerse.
- [ ] `theme` es uno de los seis de §5.
- [ ] Todas las coordenadas son reales y caen donde deben (lat antes que lng).
- [ ] Las horas de cada `route` caben entre llegada y salida del día.
- [ ] `visited`, `journals`, `caught`, `photoFiles`, `statueFiles` y `moments` están presentes y vacíos.
- [ ] Ningún dato histórico inventado.
- [ ] Si hay `logistics`: ningún localizador, teléfono ni precio cerrado inventado. Los importes, números.

Guarda el resultado como `bitacora.json` en una subcarpeta nueva de tu carpeta de viajes y pulsa **Actualizar**
en la app.

---

## 8. Usarlo con un proyecto de Claude

Crea un proyecto y pon esto en sus instrucciones:

> Preparas viajes para la app Bitácoras, que los lee de un archivo `bitacora.json`.
>
> Al empezar cada conversación, lee la versión vigente del esquema en:
> `https://raw.githubusercontent.com/vgonzalezhuerta/Vgh_BitacoraGonMar/main/FORMATO-viajes.md`
>
> Ese documento manda sobre cualquier copia que tengas en el conocimiento del proyecto y sobre cualquier cosa
> que recuerdes del formato. Sigue sus reglas de contenido y su comprobación final al pie de la letra.

Sube además este mismo `.md` a la base de conocimiento del proyecto. Los archivos que se suben ahí son copias
congeladas: no se actualizan solos. La copia sirve de respaldo para las conversaciones sin acceso a la web, y
la URL es la que manda cuando las dos discrepan.

Para una conversación suelta, sin proyecto, basta con adjuntar este documento y los datos del viaje.

---

## 9. Plantilla para encargar un viaje

Lo de abajo es el paquete que se le pasa a un agente de IA: primero el encargo, después el esqueleto. Con
estas dos cosas y los datos del viaje ya puede entregar un `bitacora.json` completo.

### 9.1 El encargo

Copia esto, rellena los corchetes y pégalo junto a este documento:

> Prepárame un `bitacora.json` para la app Bitácoras siguiendo el documento `FORMATO-viajes.md` que te adjunto.
> Ese documento manda sobre cualquier cosa que recuerdes del formato.
>
> **El viaje:** [nombre] · [tipo: crucero, velero, montaña, playa, ciudad o carretera]
> **Fechas:** [del … al …, o «todavía sin fechas»]
> **Viajeros:** [nombres, y edad de los niños]
> **Itinerario:** [una línea por día: fecha, sitio, hora de llegada y de salida]
> **Transporte:** [barco, furgoneta, tren… con su nombre si lo tiene]
> **Ritmo y límites:** [días densos o tranquilos; movilidad, carritos, calor, presupuesto]
> **Trastienda:** [presupuesto, hoteles ya reservados, billetes, alternativas que barajé, trámites
> pendientes — o «no hace falta»]
>
> Antes de generar, pregúntame lo que falte en vez de inventarlo. Pasa la comprobación de §7 antes de
> entregar. Entrégame solo el JSON, válido y sin comentarios; si es largo, por partes pegables.

### 9.2 El esqueleto

JSON válido y pegable tal cual: se rellenan los `…` y se borra lo que sobre. Un día de ejemplo, para copiarlo
tantas veces como haga falta.

```json
{
  "schemaVersion": 2,
  "trip": {
    "id": "nombre-del-viaje-2027",
    "title": "…",
    "subtitle": "…",
    "startDate": "2027-00-00",
    "endDate": "2027-00-00",
    "theme": "ciudad",
    "crew": ["…", "…"],
    "wording": {
      "stopSingular": "parada",
      "stopPlural": "paradas",
      "progressLabel": "Paradas conquistadas",
      "huntTitle": "Caza de tesoros",
      "huntUnit": "tesoros",
      "diaryTitle": "El diario del viaje",
      "crewLabel": "Viajeros",
      "vehicleTitle": "…"
    },
    "ranks": [
      { "min": 0, "name": "…", "icon": "🥾" },
      { "min": 200, "name": "…", "icon": "🧭" },
      { "min": 400, "name": "…", "icon": "🗺️" },
      { "min": 700, "name": "…", "icon": "⭐" },
      { "min": 1000, "name": "…", "icon": "👑" }
    ]
  },
  "map": { "center": [0, 0], "zoom": 6, "closeLoop": false, "routeColor": "#c0392b" },
  "days": [
    {
      "n": 1,
      "emoji": "📍",
      "date": "Lunes 0 de mes de 2027",
      "place": "…",
      "hours": "Llegada 00:00 · Salida 00:00",
      "note": "…",
      "map": { "lat": 0, "lng": 0, "label": "…", "when": "0 mes" },
      "history": {
        "paragraphs": ["…", "…"],
        "funFact": "…",
        "challenge": "…"
      },
      "route": {
        "title": "Ruta a pie — 00:00 a 00:00",
        "color": "#8e44ad",
        "zoom": 12,
        "steps": [
          { "time": "00:00", "place": "…", "desc": "…", "icon": "🚶", "lat": 0, "lng": 0, "short": "…" }
        ]
      },
      "hunt": {
        "intro": "…",
        "items": [
          { "emoji": "🏺", "name": "…", "clue": "…", "pts": 25 }
        ]
      },
      "journalPlaceholder": "…"
    }
  ],
  "logistics": {
    "currency": "EUR",
    "budget": [
      { "concept": "…", "amount": 0, "status": "pendiente", "note": "…" }
    ],
    "stays": [
      { "name": "…", "place": "…", "in": "2027-00-00", "out": "2027-00-00",
        "address": "…", "phone": "…", "booking": "", "amount": 0, "note": "…" }
    ],
    "transport": [
      { "kind": "tren", "title": "…", "depart": "2027-00-00T00:00", "arrive": "2027-00-00T00:00",
        "operator": "…", "booking": "", "seats": "", "amount": 0, "note": "…" }
    ],
    "alternatives": [
      { "title": "…", "verdict": "descartada", "why": "…" }
    ],
    "todo": [
      { "title": "…", "due": "2027-00-00", "done": false }
    ],
    "notes": "…"
  },
  "visited": [],
  "journals": {},
  "caught": {},
  "photoFiles": {},
  "statueFiles": {},
  "moments": {}
}
```

### 9.3 Para unas vacaciones sin itinerario

Mucho más corto, y la app lo crea sola desde **🏖️ Nuevo viaje de vacaciones**. Solo hace falta este esqueleto
si se quiere preparar por fuera, por ejemplo para dejar la trastienda ya puesta:

```json
{
  "schemaVersion": 2,
  "trip": {
    "id": "vacaciones-2027",
    "title": "…",
    "kind": "album",
    "subtitle": "…",
    "startDate": "2027-00-00",
    "endDate": "2027-00-00",
    "theme": "playa",
    "crew": ["…"]
  },
  "entries": [],
  "logistics": { "currency": "EUR", "budget": [], "stays": [], "transport": [], "todo": [], "notes": "" }
}
```
