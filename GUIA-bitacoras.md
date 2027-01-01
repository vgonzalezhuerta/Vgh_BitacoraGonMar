# Bitácoras de viaje — guía de uso

Cómo montar tu carpeta de viajes y usar la app. **El formato del `bitacora.json` no está aquí:** vive en
[FORMATO-viajes.md](FORMATO-viajes.md), que es el único sitio donde se describe.

## Cómo se organizan los archivos

La app se abre desde GitHub Pages; en tu carpeta solo van los viajes.

```
Viajes/                          ← carpeta raíz (la eliges una vez en la app)
├─ costa-fortuna-2026/
│   ├─ bitacora.json             ← TODO el viaje: contenido + reseñas + índice de fotos
│   ├─ mapa.jpg                  ← opcional, mapa ilustrado de la ruta
│   ├─ portada.jpg               ← opcional, portada en la biblioteca
│   ├─ foto_dia3_....jpg         ← fotos del diario (las crea la app)
│   ├─ captura_2-0_....jpg       ← pruebas de capturas (las crea la app)
│   ├─ recuerdo-....html         ← el recuerdo del viaje, si lo generas
│   └─ poster-....jpg            ← el póster para compartir, si lo generas
├─ pirineos-2027/
│   └─ bitacora.json
├─ roma-2027/
│   └─ bitacora.json
├─ Momentos/
│   ├─ momentos.json             ← instantes sueltos (la crea la app sola)
│   └─ ....jpg
└─ Cervezas/
    ├─ cervezas.json             ← las cervezas probadas (la crea la app sola)
    └─ cerveza_....jpg
```

La app recorre las subcarpetas de la raíz y muestra como viaje cualquiera que contenga un `bitacora.json`. No
hay nada codificado dentro del HTML: cambiar un texto, una ruta o un objetivo se hace editando el JSON.

Al abrirla, la biblioteca sale al momento con los viajes de la última visita y la carpeta se vuelve a leer por
detrás; si has añadido o cambiado algo, las tarjetas se actualizan solas en cuanto lo encuentra. El contenido de
cada viaje no se lee hasta que lo abres, así que tener muchos viajes no hace más lento el arranque.

## Viajes propuestos, en curso, realizados y descartados

La biblioteca agrupa los viajes en tres secciones: **En curso** arriba, **Pendientes** en medio (lo más próximo
primero, y las ideas sin fecha al final) y **Hechos** abajo (el último viaje primero).

Para cambiarlo, abre el viaje: arriba del todo hay una barra con los cuatro estados. **Descartado** es el que
no se puede deducir —un viaje que preparaste, tenía fechas y al final no hicisteis las sigue teniendo, así que
por fecha saldría como realizado—, y sale atenuado y tachado en la biblioteca, sin barra de progreso. Todo lo
preparado se conserva: si al final lo hacéis, se vuelve a poner en propuesto y queda como estaba.
El botón **↺ Automático** borra la marca y deja que manden otra vez las fechas.

Normalmente no hay que hacer nada: el estado sale de las fechas del viaje comparadas con hoy. **Un viaje sin
`startDate` es pendiente**, así que puedes preparar viajes de backlog enteros sin haber decidido las fechas. Y
`trip.status` lo fuerza cuando las fechas mienten. Las reglas exactas, en
[FORMATO-viajes.md §4](FORMATO-viajes.md).

La tarjeta de un viaje pendiente no enseña progreso — sería siempre cero. En su lugar muestra cuántos días y
cuántos objetivos trae preparados, y cuánto falta para empezarlo si tiene fecha.

## Viajes de vacaciones (sin itinerario)

No todos los viajes tienen recorrido. Para unas vacaciones —una semana en la playa, unos días en casa de los
abuelos— hay un segundo tipo que no se prepara: se crea vacío y se va llenando.

En la biblioteca, **🏖️ Nuevo viaje de vacaciones** pide nombre, fechas, tipo y quién va. La app crea la
subcarpeta y su `bitacora.json`; no hay que escribir JSON ni pasar por Claude.

Dentro, cada plan es una **tarjeta**: título, fecha, reseña, fotos y, si quieres, el sitio marcado en el mapa.
Un día en el parque de atracciones es una tarjeta con sus diez fotos y su reseña. Las tarjetas se ordenan solas
por fecha, y si alguna tiene sitio, arriba aparece un mapa con todas.

Salen en la biblioteca junto a los demás viajes, con la insignia *vacaciones*, agrupadas igual por En curso,
Pendientes y Hechos según sus fechas. La copia ZIP y el PDF los incluyen como a cualquier otro viaje.

## Crear un viaje nuevo

1. Genera el `bitacora.json` siguiendo [FORMATO-viajes.md](FORMATO-viajes.md). Ese documento incluye un §8 con
   las instrucciones para montar un proyecto de Claude que los prepare por ti.
2. Guárdalo en una subcarpeta nueva de tu carpeta de viajes.
3. Pulsa **Actualizar** en la app.

## Instalar la app en el ordenador

Abre la URL de GitHub Pages en Chrome o Edge de escritorio. Al servirse por `https`, aparece **⬛ Instalar** en
la barra superior (o menú ⋮ → Instalar). Al aceptarlo queda como una aplicación más, con su icono y su ventana
propia, y recuerda la carpeta elegida entre sesiones.

La primera vez que la abras con internet se guarda todo lo que necesita; a partir de ahí funciona sin conexión.
Las tipografías van en el propio repositorio (`lib/fuentes/`), así que la app se ve igual con o sin internet.

El botón atrás del móvil vuelve a la pantalla anterior: de un formulario a su lista, de una lista a los viajes,
y desde los viajes ya sí cierra la app. Con una foto ampliada, atrás la cierra sin moverte de sitio.

En el móvil funciona igual, y de hecho es el uso principal: Chrome en Android abre la carpeta a través del
proveedor de archivos del sistema, así que vale una carpeta sincronizada con Syncthing. En iPhone y iPad no,
porque Safari no trae la API que lee carpetas.

### Si usas la app en dos dispositivos

Al guardar, la app mira si el archivo cambió en otro dispositivo y junta los dos cambios. Si los dos tocaron la misma
reseña, se quedan los dos textos, uno debajo del otro. Si tocaron otro dato igual, vale el de este dispositivo y la otra
versión queda al lado como `… (conflicto <fecha>).json`.

Si Syncthing ha dejado una copia `….sync-conflict-….json`, sale un aviso con el botón **Juntar las dos**. La copia no se
pierde: pasa a la carpeta `.papelera`.

## Uso de la app

1. **Elegir carpeta** → selecciona tu carpeta raíz de viajes. Queda recordada: en visitas siguientes ves la
   última lectura y, al primer toque, el navegador te pide el permiso. Si lo rechazas, pulsa *Reconectar*.
2. Toca un viaje para abrirlo. Marca paradas visitadas, escribe reseñas, añade fotos del día y captura
   objetivos con la cámara.
3. **✓ Tareas**, junto al estado del viaje, abre su lista en Global Manager; la primera vez la crea. Si cambias el nombre de la
   carpeta del viaje, el enlace deja de encontrarlo.
4. Todo se guarda al instante en el `bitacora.json` de ese viaje; las fotos se comprimen y se escriben como
   `.jpg` en su carpeta.
5. **Copia** descarga un ZIP del viaje completo. **PDF** abre el diálogo de impresión: elige *Guardar como PDF*.

La pestaña **Momentos** guarda instantes sueltos fuera de los viajes: fecha y hora, reseña, fotos, quién
estaba y **dónde fue**. Van a `Momentos/momentos.json`, que la app crea sola la primera vez.

El sitio se pone de dos maneras, las mismas que dentro de un viaje: **📍 Estoy aquí** lo coge del GPS, y un
toque en el mapa del formulario lo marca donde quieras (el marcador se arrastra para afinarlo). Además hay un
campo de texto para ponerle nombre — «la heladería de la plaza»—, que es lo que se lee luego en la ficha.

Los momentos con sitio salen en un mapa al principio de la pestaña, y también en el **🌍 Mapa**.

## El mapa

La pestaña **🌍 Mapa** reúne todo lo que tiene coordenadas, venga de donde venga: viajes, momentos sueltos y
cervezas. Ya no cuelga de los viajes, es una pestaña como las demás.

Arriba hay tres botones, uno por fuente, con cuántos sitios aporta cada una. Se encienden y se apagan sueltos,
así que puedes ver solo las cervezas, o los momentos y los viajes sin ellas.

Los **viajes** se enseñan de dos maneras: **un punto por viaje**, en el centro de todo lo que visitaste, o
**todos sus sitios**, con cada parada, tarjeta y momento del día por separado. Los momentos sueltos y las
cervezas van siempre uno a uno.

Debajo hay un **buscador** —por nombre, sitio, ciudad, país o lo que escribieras en la reseña— y un botón
**📅 Fechas** para acotar un periodo. Los filtros se combinan: «cervezas de 2024 en Bélgica» son dos toques y
una palabra. **✕ Quitar filtros** lo devuelve todo.

Al tocar un marcador sale su ficha y un botón que te lleva ahí: al viaje por el día o la tarjeta que sea, al
momento o a la cerveza.

## Momentos y sitios fuera de la ruta

Dentro de un viaje, cada día tiene al final **✨ Momentos y sitios fuera de la ruta**. Sirve para lo que no
estaba en el plan: la heladería que encontrasteis por casualidad, una playa a la que os desviasteis, un rato
que merece recordarse. Cada uno lleva hora, sitio, texto, fotos y, si quieres, un punto en el mapa.

El punto se marca de dos maneras:

- **📍 Estoy aquí** toma tu posición del GPS. Necesita que des permiso de ubicación y que la app esté abierta
  por `https` (la URL de GitHub Pages).
- **🗺️ Marcar en el mapa** te lleva al mapa del viaje; el siguiente toque marca el sitio. Vale también tocar
  encima de una parada o de un paso de la ruta, si el sitio es justo ese.

Los momentos con punto salen en el mapa como marcadores ✨, con otro color que las paradas del itinerario, y
su globo tiene un enlace para saltar al día en el diario. Salen también en el PDF y en la copia ZIP.

**La ruta preparada no se toca nunca.** Los pasos de `route` siguen siendo lo que se planeó; esto se guarda
aparte, en `moments` del `bitacora.json`. Así se puede ver a la vez lo previsto y lo que pasó de verdad, y
regenerar el viaje desde el proyecto de Claude sin perder nada de lo vuestro.

## Cervezas

La pestaña **🍺 Cervezas** es un cuaderno aparte, fuera de los viajes: cada cerveza que pruebas con su nombre,
cervecera, estilo, sitio, país, fecha, puntuación de 0 a 5, notas y fotos. Arriba se ve cuántas llevas, de
cuántos países y la nota media, y el buscador mira en todos los campos a la vez.

Cada ficha enseña una foto de portada con un `+2` si hay más; al tocarla se abren todas en grande, con flechas
para pasar de una a otra. Las fotos se van pidiendo según bajas por la lista, así que con muchas cervezas la
pantalla sale al momento en vez de esperar a que estén todas.

Todo se guarda en `Cervezas/cervezas.json` de tu carpeta raíz. La app crea la carpeta sola la primera vez.

### Traer las cervezas de Google Keep

Si venías apuntándolas en Keep, se importan de una vez. Es más cómodo hacerlo en un ordenador —hay que
descomprimir un zip—, pero desde el móvil también vale si dejas la carpeta descomprimida en el móvil:

1. Entra en [takeout.google.com](https://takeout.google.com), pulsa **No seleccionar ninguno** y marca solo
   **Keep**. Exporta y descarga el zip.
2. Descomprímelo. Dentro de `Takeout/Keep/` hay un `.json` y un `.html` por nota, y las fotos sueltas.
3. En la app, pestaña Cervezas → **📥**, y elige esa carpeta `Keep`.
4. La app te enseña las etiquetas que ha encontrado, con cuántas notas tiene cada una. Marca las de cerveza:
   lo que no marques se queda fuera. Si tienes una etiqueta que se llame «Cervezas» viene marcada de entrada,
   y debajo pone cuántas notas quedan seleccionadas y cuántas fuera. **Si el número que dice importar es mucho
   menor que el de notas encontradas, es que tus notas de cerveza no llevan esa etiqueta:** pulsa *Marcar todas*.
5. Al importar copia las fotos a `Cervezas/` y escribe las fichas.

Vale elegir tanto la carpeta `Keep` como la `Takeout` entera: se recorren también las subcarpetas. Y si el
export venía partido en varios zips —pasa cuando hay muchas fotos—, descomprímelos todos e impórtalos uno a
uno: las notas repetidas se reconocen y se saltan.

**El estilo y la puntuación son una propuesta.** El estilo sale del nombre de la cerveza (nunca del texto,
donde un «parecido a una IPA» engañaría) y la puntuación, del adjetivo que usaste: «riquísima» son cinco
estrellas, «no repetir» una. Las puntuaciones deducidas salen marcadas con **≈ sin confirmar** hasta que abras
la ficha y las edites. El sitio y el país se quedan vacíos: eso lo pones tú, y es lo que alimenta la cuenta de
países.

Reimportar la misma carpeta no duplica nada: las notas que ya entraron se reconocen y se saltan.

### El mapa

Cada cerveza puede llevar un punto en el mapa, además de sitio, ciudad y país. En la ficha, **📍 Estoy aquí**
lo toma del GPS y un toque en el mapa lo pone donde quieras; el marcador se arrastra para afinarlo. Arriba de
la lista sale un mapa con todas: cada chincheta abre su nombre y un botón para saltar a la ficha, y el buscador
también filtra los marcadores, así que buscar «Bélgica» deja en el mapa solo las belgas.

**Las ubicaciones de las notas viejas se preparan fuera.** La app no sabe convertir «en Baños de Montemayor» en
un punto del mapa: eso necesita un geocodificador y aquí no lo hay, porque tiene que funcionar sin conexión.
Se hace en un archivo aparte, `ubicaciones.json`, con una entrada por nota:

```json
{
  "schemaVersion": 1,
  "ubicaciones": [
    { "nota": "Ambiciosas Ambar", "place": "Casa rural", "city": "Baños de Montemayor",
      "country": "España", "lat": 40.3078, "lng": -5.8567 }
  ]
}
```

`nota` es el título de la nota de Keep, que es el nombre de la cerveza. Ese archivo se usa de dos maneras:
déjalo dentro de la carpeta `Keep` antes de importar y se aplica solo, o pulsa **📍** en la pestaña de
Cervezas y elígelo cuando quieras, también sobre cervezas que ya estén dentro. Lo que no cuadre con ninguna
ficha se avisa al terminar.

## Hacer fotos desde la app

Donde se añaden fotos hay dos botones: **🖼 Galería**, que abre el carrete de siempre, y **📷 Cámara**.

La cámara se abre dentro de la app y se queda abierta: dispara todas las que quieras seguidas, sin que se
cierre entre foto y foto. Según las haces van apareciendo abajo en una tira.

**Toca una miniatura y la verás a pantalla completa**, que es donde se decide si alguien salió con los ojos
cerrados. Ahí puedes pasar de una a otra con las flechas y descartar o recuperar la que estés viendo. Si ya lo
tienes claro sin mirarla, la **✕** de la esquina de la miniatura la descarta directamente, y se convierte en
**↺** para recuperarla. Las descartadas se quedan atenuadas, nunca se borran hasta el final.

Cuando acabes, **Usar N** guarda solo las que queden marcadas. El botón 🔄 de arriba cambia entre la cámara trasera y la delantera, y la ✕ cierra sin
guardar nada, igual que el botón atrás del móvil.

Lo que ves en pantalla es exactamente lo que se guarda: la vista no recorta.

La primera vez el navegador pedirá permiso de cámara.

**Si dice que está bloqueada sin haberte preguntado**, es que el permiso está denegado de antes. En Android hay
dos permisos distintos y hacen falta los dos: el de la aplicación, en los ajustes del móvil, y el de este sitio
dentro del navegador, que es el que suele faltar aunque el primero esté dado. Y ojo: si tienes Bitácoras
instalada en la pantalla de inicio, esa es una aplicación distinta de Chrome, con sus propios permisos. El
aviso que sale en pantalla te da los pasos exactos para tu caso y siempre te deja seguir con la Galería.

## La trastienda

Planificar un viaje genera un montón de papeleo que no pinta nada en un cuaderno de recuerdos: lo que costó
cada cosa, el localizador del hotel, la hora del tren, lo que hay que hacer antes de salir. Todo eso va en una
sección aparte, detrás del botón **🧰 Trastienda** de la barra de arriba.

El botón solo aparece en los viajes que la traen. Dentro hay presupuesto con su total, alojamientos,
transportes, las alternativas que se barajaron y una lista de trámites que **sí se puede tachar** desde el
móvil; lo demás es de solo lectura y se rellena en el `bitacora.json`.

**No sale en el PDF, ni en el recuerdo, ni en el póster.** Sí entra en la copia ZIP, que es un respaldo
completo del viaje.

El esquema está en [FORMATO-viajes.md](FORMATO-viajes.md), §3.ter, y la plantilla completa para encargarle un
viaje a un agente de IA —con la trastienda incluida— en su §9.

## Cambiar el plan con Claude

En los viajes separados en plan y diario, al final del todo:

1. **📤 Compartir plan** manda el plan a la app de Claude. Solo el plan: ni reseñas, ni fotos, ni trastienda privada.
2. Le dices qué quieres cambiar y te devuelve un plan nuevo.
3. **📥 Importar plan** lo lee, como archivo o pegado, y enseña qué cambia. Al aceptar se guarda con el número siguiente.

En Android, con la app instalada, también vale al revés: en Claude, comparte el archivo del plan y elige GonMar. La app
se abre con un aviso para revisarlo.

El plan anterior se conserva. La app no se conecta con Claude ni necesita clave.

## El recuerdo del viaje

Cuando un viaje termina, el botón **🎁 Recuerdo** deja dos cosas en su carpeta:

**📖 La página del viaje** — un archivo `recuerdo-<viaje>.html` con *todo* dentro: las fotos y también las
tipografías van incrustadas en el propio archivo, no enlazadas. Eso significa que se abre en cualquier
navegador, en cualquier ordenador o móvil, sin internet, sin la app y sin la carpeta de fotos al lado, y se ve
exactamente igual que en la app. Se manda por WhatsApp o correo como un
archivo más, se deja en Drive y se pasa el enlace, y se imprime con Ctrl+P (o *Compartir → Imprimir* en el
móvil), que es de donde sale el PDF si lo quieres en papel.

Ojo al tamaño: las fotos se meten a 1100 px, así que un viaje con muchas fotos puede pasar de 20 MB. Para
mandarlo por WhatsApp, va como documento, no como foto.

**🖼️ El póster** — un `poster-<viaje>.jpg` con el título, las fechas, quién fue y un mosaico de hasta nueve
fotos repartidas por todo el viaje. Es lo que se ve directamente en un chat, sin que nadie tenga que abrir nada.

Al elegir una de las dos, el panel se cierra y el progreso va saliendo arriba: con muchas fotos tarda un rato,
porque cada una se lee de la carpeta y se mete dentro del archivo. Cuando termina aparece abajo un aviso con el
nombre del archivo y, en el móvil, un botón **📤 Compartir** que abre el menú de Android con él ya listo.

El botón **📄 PDF** sigue donde estaba y hace lo de siempre: abre el diálogo de impresión. La maquetación es la
misma que la del recuerdo, así que los dos se ven igual.

## Al tocar la app

Si cambias `index.html`, sube el número de `VERSION` en `sw.js` (`bitacoras-v7` → `bitacoras-v8`) en el mismo
commit. Sin eso, quien la tenga instalada seguirá viendo la versión guardada en caché. Y si el cambio toca el
formato del JSON, actualiza [FORMATO-viajes.md](FORMATO-viajes.md) a la vez.
