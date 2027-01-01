# Bitácoras de viaje — contexto del proyecto

App de una sola página para registrar viajes familiares (itinerario, historia, diario, fotos y caza de
tesoros con puntos) y momentos sueltos. Sin backend, sin base de datos, sin build.

## Restricciones que NO se pueden romper

Estas condicionan casi cada decisión. Antes de proponer un cambio, comprobar que no choca con ninguna:

1. **Se usa desde Chrome en Android**, sobre una carpeta local que sincroniza Syncthing (antes, Google Drive).
   Es el escenario principal, no el de escritorio.
2. **Todo el HTML, CSS y JS va en `index.html`**, en un solo archivo. Sin bundler, sin npm, sin frameworks.
   Se edita, se sube al repo y funciona.
3. **Debe funcionar sin conexión y sin pedir nada fuera.** Las librerías van en `lib/`, sin CDN. La
   `Content-Security-Policy` de `index.html` solo deja conectar con el propio sitio; la única excepción son las
   imágenes del mapa de OpenStreetMap. No relajarla.
   **La app solo se actualiza al pulsar «Actualizar»** (decisión del usuario): `sw.js` apunta la versión elegida en la
   caché `bitacoras-elegida` y sirve siempre esa. No volver a red primero ni a `skipWaiting()` al instalar.
4. **Los datos nunca se guardan en el repositorio.** Viajes, momentos y fotos viven en la carpeta que el
   usuario elige. El repo es solo la app. `.gitignore` bloquea `*.jpg` y `bitacora.json`.
5. **La lectura de la carpeta va por File System Access API** (`showDirectoryPicker`). No sustituir por
   subida de archivos ni por almacenamiento del navegador: el usuario quiere sus archivos en su carpeta.
6. **Español en toda la interfaz**, incluidos mensajes de error.

## Cómo están los datos

```
Carpeta raíz elegida por el usuario
├─ 202606 - CruceroIslasGriegas/
│   ├─ bitacora.json      itinerario + reseñas + índice de fotos
│   ├─ mapa.jpg           opcional
│   └─ *.jpg              fotos del diario y pruebas de capturas
├─ amsterdam-2027/
│   └─ bitacora.json
├─ Momentos/
│   ├─ momentos.json      { people: [], moments: [] }; cada momento puede llevar place, lat y lng
│   └─ momento_*.jpg
└─ Cervezas/
    ├─ cervezas.json      { schemaVersion, beers: [] }
    └─ cerveza_*.jpg
```

Un viaje es cualquier subcarpeta con `bitacora.json`. El esquema completo está en `FORMATO-viajes.md`;
si se cambia el formato, actualizar ese documento en el mismo commit.

Hay dos clases de viaje: con **itinerario** preparado (`days`, historia, rutas, caza de tesoros) y de
**vacaciones** (`trip.kind: "album"`, sin `days`, con tarjetas en `entries`). Los primeros los prepara un
proyecto de Claude; los segundos los crea la propia app.

Un viaje con itinerario puede ir partido en `plan-NNN.json` (lo escribe Claude, la app no lo toca) y `diario.json`
(lo escribe la app). `leeViaje()`, `juntaViaje()` y `sacaDiario()` traducen entre los `id` del disco y las posiciones
de `D`; `D.doble` no es enumerable. Un `diario.json` que existe y no se lee **corta la apertura**: abrirlo vacío lo
borraría al guardar. Reglas en `FORMATO-viajes.md` §0. **Claude no lee nunca el diario ni las fotos.**

`compartePlan()` y `aceptaPlan()` llevan el plan a la app de Claude y lo traen de vuelta, sin conexión propia (decisión
del usuario: nada de API). Se comparte siempre `D.doble.plan`, **nunca `D`**, que ya lleva mezclado el diario. De vuelta puede entrar por el menú de compartir de Android (`share_target` del manifiesto): `sw.js`
recoge el POST y lo deja en la caché, y `miraRecibido()` lo ofrece al abrir.

`logistics` es la trastienda del viaje (presupuesto, hoteles, billetes, trámites): la app la guarda y la
enseña aparte, nunca junto al viaje. El esquema, en `FORMATO-viajes.md` §3.ter; la plantilla para encargarle
un viaje a un agente, en su §9.

Campos de estado dentro de `bitacora.json`, escritos por la app: `visited` (array), `journals`,
`caught`, `photoFiles`, `statueFiles` (objetos indexados por `"díaÍndice"` o `"día-objetivo"`) y `moments`
(por día, lista de momentos con ubicación opcional).

## Arquitectura de `index.html`

Variables globales que llevan el estado: `rootHandle` (carpeta raíz), `tripHandles` (viajes
encontrados), `tripDir` y `D` (viaje abierto), `momDir` y `M` (momentos), `urls` (miniaturas),
`fullUrls` (originales bajo demanda), `pending` (imágenes que fallaron).

Bloques principales, en orden dentro del `<script>`:

- **Temas** — `THEMES` y `HERO_ART`: paletas, tipografías e ilustración SVG de cabecera por tipo de viaje
  (`crucero`, `velero`, `montana`, `playa`, `ciudad`, `carretera`). `applyTheme()` los aplica a variables CSS.
- **Almacenamiento de handles** — `db()`, `rememberRoot()`, `recallRoot()`.
- **Botón atrás** — `marcaPantalla()`, `PADRE` y el `popstate`. La app es una sola página sin historial, así
  que en Android el botón atrás la cerraba. No se guarda un historial completo: se recuerda la pantalla actual
  y atrás sube un escalón según `PADRE` (formulario → su lista → viajes); desde viajes ya sí cierra. Mientras no
  se está en la raíz se mantiene **una** entrada de historial, que es la que recoge el toque. Toda pantalla
  nueva tiene que llamar a `marcaPantalla()` y entrar en `PADRE`, o atrás se saltará un escalón.
- **Escaneo** — `pickRoot()`, `scanTrips()`. `pickerBusy` impide dos selectores a la vez (Chrome falla).
  El arranque no espera al escaneo: `indiceGuardado()` pinta la biblioteca con el índice de la última visita
  (`resumenViaje()` por viaje, guardado en IndexedDB) y `scanTrips()` relee la carpeta por detrás, de dos en dos,
  llamando a `alPintar` con cada viaje que encuentra. Por eso las tarjetas se dibujan desde `t.resumen` y no
  desde `t.data`, que puede no estar todavía: `abreViaje(carpeta)` lee ese `bitacora.json` en el momento de
  abrirlo. Las tarjetas llevan la carpeta y no un índice, porque mientras se escanea la lista se reordena.
- **Biblioteca y momentos** — `showLibrary()`, `showMoments()`, formulario de momentos. Un momento suelto
  guarda, además de fecha, texto, gente y fotos, un `place` de texto y un punto opcional `lat`/`lng`:
  `initMomentFormMap()` deja marcarlo tocando el mapa o arrastrando el marcador, `locateMoment()` lo coge del
  GPS y `initMomentsMap()` pinta en la pestaña los que lo tengan. Mismo aparato que en las cervezas y en los
  momentos de un día, que ya lo tenían.
- **Estado del viaje** — `GRUPOS`, `ORDEN`, `ETIQUETA`, `ALIAS`, `tripStatus()`, `barraEstado()`,
  `cambiaEstado()`. Cuatro estados: propuesto, en curso, realizado y **descartado**, que es el único que las
  fechas no deducen nunca (un viaje que no se hizo las conserva igual, así que saldría como realizado). La
  barra sale arriba de todo en el viaje y escribe `trip.status`; **↺ Automático** borra el campo y devuelve el
  mando a las fechas. Al cambiarlo hay que poner al día `t.status`, `t.resumen`, el orden y el índice de
  IndexedDB: la biblioteca no relee el `bitacora.json`, así que si no, la tarjeta se queda en el grupo viejo.
- **Mapamundi** — `showWorldMap()`, `cargaMundi()`, `mundiFiltra()`, `pintaMundi()`, `irAPunto()`. **Es una
  pestaña más, no una pantalla de los viajes**: enseña las tres fuentes que tienen coordenadas —viajes,
  momentos sueltos y cervezas— y cada una es una capa que se apaga por separado. Los viajes salen agrupados
  (un punto en el centro de sus sitios) o desplegados en todos sus sitios; los momentos y las cervezas van
  **siempre uno a uno**, que es lo que se espera de ellos.
  `cargaMundi()` lee una vez por visita: los viajes del índice (sin abrir ningún `bitacora.json`, los puntos
  van en `resumen.puntos` con su fecha `f`, tope de 80 por viaje) y `momentos.json` y `cervezas.json` enteros.
  Si alguno no se deja leer, el mapa sigue con el resto. La copia que queda en `mundiFuentes` congela los
  viajes, porque el escaneo de fondo reordena `tripHandles` mientras el mapa está abierto.
  Los filtros —capas, modo, texto y rango de fechas— **nunca rehacen el mapa**: `pintaMundi()` vacía la capa de
  marcadores y la vuelve a llenar. Recrearlo perdía el zoom y la posición en cada toque, que era lo que hacía
  incómodo el selector de modo. Por lo mismo, teclear en el buscador no repinta la barra de filtros (se perdería
  el foco), así que nada de esa barra puede depender del texto escrito.
  `mundiLista` guarda lo que se está enseñando y los globos llaman a `irAPunto(i)` sobre esa posición.
- **Caché de miniaturas** — `cacheInit()` detecta si hay IndexedDB (solo por `https`) o cae a
  `localStorage` (necesario en `file://`). `thumbSize()` y `thumbQuality()` aprietan más en localStorage.
- **Render del viaje** — `renderTrip()`, `dayCard()`, `scoreboard()`.
- **Momentos del día** — `renderDayMoments()`, `saveDayMoment()`: lo que pasó fuera del plan, con ubicación
  opcional del GPS o marcada en el mapa. Nunca escribe en `route`: el itinerario preparado es de solo lectura.
- **Cervezas** — `showBeers()`, `renderBeerList()`, formulario y `importKeep()`: las cervezas probadas por el
  mundo, en `Cervezas/cervezas.json`. Cada una lleva `name`, `brewery`, `style`, `place`, `city`, `country`,
  `datetime`, `rating` (0–5), `notes`, `photos` y, opcional, `lat`/`lng`. La ficha enseña **una portada** con
  un `+N`, y `abreGaleria()` abre las demás en el lightbox: pintarlas todas eran cientos de archivos que leer
  antes de ver nada, y enseñar solo la primera sin salida dejaba las otras inalcanzables. `observaMiniaturas()`
  pide cada portada cuando su ficha se acerca a la pantalla; `miniaturaCerveza()` pinta el archivo tal cual y
  deja la miniatura cociéndose en segundo plano para la próxima visita; `enCola()` no deja pasar más de dos
  lecturas a la vez. El mapa de la lista (`initBeerMap()`)
  sigue al buscador; el del formulario (`initBeerFormMap()`) es de una sola cerveza y cualquier toque mueve su
  marcador. Los dos van con `zoomAnimation: false`: al cambiar de pantalla se destruye el mapa y una animación
  de zoom en vuelo revienta al terminar sobre un contenedor que ya no existe. `aplicaUbicaciones()` vuelca un
  `ubicaciones.json` preparado fuera sobre las fichas, casándolo por nombre de nota — aquí no hay geocodificador
  y sin conexión no podría haberlo. El importador lee la carpeta `Keep` de un export de Google Takeout: una
  nota por cerveza, con sus fotos sueltas al lado. `estiloDesdeTitulo()` saca el estilo del título y nunca del
  texto (está lleno de «parecido a una IPA»); `puntuacionDesdeTexto()` deduce la nota del adjetivo y la marca
  con `ratingGuessed` para que se vea que es una propuesta. `source` (`keep:<archivo>`) evita duplicar al
  reimportar.
- **Trastienda** — `showLogistics()`, `hayLogistica()`, `marcaTarea()`: presupuesto, alojamientos,
  transportes, alternativas y trámites, en la clave `logistics` del `bitacora.json`. Se guarda y entra en la
  copia ZIP, pero **no se enseña con el viaje ni sale en el PDF, el recuerdo o el póster**: `cuerpoRecuerdo()`
  lee claves concretas, así que basta con no añadirla ahí. El botón 🧰 solo aparece si la clave trae algo. Lo
  único editable desde la app es tachar un trámite. `repinta()` llama a `marcaPantalla({v:'viaje'})`: sin eso,
  volver de la trastienda dejaba la pantalla actual mal apuntada y el atrás siguiente no salía del viaje.
- **Viajes de vacaciones** — `esAlbum()`, `renderAlbum()`, `saveEntry()`, `createAlbumTrip()`: viajes sin
  itinerario (`trip.kind: "album"`), hechos de tarjetas en `entries`. La app crea su carpeta y su JSON.
  La fecha de una tarjeta es opcional —hay planes que se repiten a diario o varias veces— y sin ella la tarjeta
  se va al final de la lista y no pinta línea de fecha en ningún sitio: ni en el álbum, ni en el globo del mapa,
  ni en el recuerdo.
  `repinta()` decide entre `renderTrip()` y `renderAlbum()`; todo lo demás (fotos, caché, ZIP, PDF) es común.
- **Cámara** — `abreCamara()`, `disparaCamara()`, `usaFotos()`, `cierraCamara()`. El selector de archivos de
  Android deja hacer una foto, pero cierra la cámara en cada disparo; esta se abre dentro de la app, dispara
  las que haga falta y deja elegir en una tira antes de guardar. Devuelve blobs, así que los cinco sitios que
  añaden fotos comparten camino: cada uno declara su `guardaFotosX(archivos)` y `pideFotos()` (carrete) o
  `pideFotosCamara()` (cámara) se lo entrega. El vídeo va por `srcObject`, no por una URL: así no hay petición
  y la CSP no necesita `media-src` —comprobado con cámara falsa y la CSP puesta—. Va con `object-fit: contain`
  porque recortar la vista engañaría: la foto se guarda con todo el encuadre. `cierraCamara()` para las pistas
  del stream siempre, también cuando se sale con el botón atrás, o la cámara se queda encendida.
  `avisaCamara()` pinta el fallo **dentro de la capa**, no en la barra de estado: un `NotAllowedError` llega sin
  que el móvil haya preguntado nada y hace falta sitio para explicar por qué. En Android son dos permisos
  distintos —el de la aplicación en los ajustes y el del sitio dentro del navegador—, y una app instalada es
  otra aplicación que la de Chrome, así que el aviso mira `display-mode: standalone` y
  `permissions.query({name:'camera'})` y da los pasos que tocan, más el estado en crudo para diagnosticar.
  Siempre deja la salida de usar la galería con el mismo destino.
  `abreGrande()` enseña una toma a pantalla completa, que es donde de verdad se decide —en una miniatura de
  74 px no se ve quién salió con los ojos cerrados—, con flechas, contador y el botón de descartar o
  recuperar. Pone la clase `con-grande` en `.cam`, que esconde la barra de arriba, la tira y la de abajo: sin
  eso el botón de descartar caía justo encima de «Usar N» y el toque se lo llevaba ese.
- **Carga de imágenes** — `loadMedia()` y `readPending()`. Lee de dos en dos con 3 reintentos:
  Android sirve los archivos de uno en uno y con más concurrencia caducan.
- **Guardado** — `save()` (con debounce), `writeFile(name, blob, dir)`. Los JSON propios **nunca se escriben a pelo**: pasan por
  `guardaViaje()` o `guardaLista()`, que releen el archivo y, si cambió en otro dispositivo, juntan las tres versiones
  (`junta()`: la leída, la de aquí y la de fuera). `BASE` recuerda el texto leído; todo lo que se lea del disco tiene que
  apuntarse ahí con `apunta()`. Todo va por `enFila()`: no llamarla desde dentro (se bloquea). Un archivo que no se puede leer
  no se pisa. `releeViaje()` y `releePantalla()` traen lo de fuera, sin tocar lo que esté sin guardar.
- **Conflictos de Syncthing** — `buscaConflictos()`, `bannerConflictos()`, `resuelveConflicto()`: los `*.sync-conflict-*.json` se
  avisan y se juntan solo si se pulsa; la copia va a `.papelera/`. Sin versión común, lo borrado puede volver.
- **Tareas del viaje** — viven en Global Manager, no aquí. `urlTareas()` abre su lista y `miraEnlace()`/`abrePedido()` atienden
  la vuelta (`#viaje=carpeta`). Siempre tras la almohadilla: en `?…` llegaría al servidor.
- **Permiso** — solo se puede pedir tras un gesto: `duerme()` deja la carpeta en espera y el primer toque llama a `reconecta()`.
- **Mapa** — Leaflet, `initMap()`. Las rutas a pie aparecen al superar cierto zoom.
- **Recuerdo** — `cuerpoRecuerdo()` y `docRecuerdo()` arman el documento del viaje (portada, días o tarjetas,
  diario, momentos, marcador). De ahí salen tres cosas: `generatePDF()` lo abre en una ventana y lanza el
  diálogo de impresión; `generateKeepsake()` guarda un HTML autocontenido con las fotos en `data:`;
  `generatePoster()` compone un JPG en un canvas. Si se toca la maquetación, cambia en los tres a la vez.

## Al terminar cualquier cambio

1. **Sube `VERSION` en `sw.js`** (`bitacoras-vN` → `vN+1`). Sin eso, la app instalada sigue sirviendo la
   versión cacheada y el cambio no llega. Es el error más fácil de cometer aquí. Ese número es el único que
   se escribe: la insignia de la barra superior se lo pregunta al service worker (`postMessage('version')`),
   así que no hay que tocarlo en `index.html`.
2. Comprobar que el JS sigue siendo válido y que no se han roto los viajes existentes.
3. No dejar `console.log` de depuración; los errores se muestran al usuario con `status(msg, true)`.

## Estilo del código

- Sin punto y coma opcional omitido, comillas simples, `const`/`let`.
- Comentarios en español y solo donde explican un *por qué* no evidente (una limitación de Drive, un fallo
  de Chrome). No comentar lo que el código ya dice.
- Los textos de interfaz se escapan con `esc()` antes de meterlos en plantillas.
- Errores: nunca fallar en silencio. `try/catch` y `status()` con un mensaje que diga qué hacer.
