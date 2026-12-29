# Palworld Breeding Path

**Español** · [English](README.en.md)

Copyright (C) 2026 CarlosUriel1. Publicado bajo la licencia GPL-3.0; consulta [`LICENSE`](LICENSE).

Planificador de crianza para Palworld que trabaja con **tus Pals reales**: importa el guardado del
juego, elige la especie objetivo y hasta cuatro pasivas, y obtén una ruta corta de cruces con
parejas de sexo compatible. Todo se procesa en el navegador; no hay servidor, cuenta ni telemetría.

Los cruces corresponden a **Palworld 1.1**, incluidas las recetas de los Pals de los jefes de torre.

Está inspirado en [PalBreed · Breeding Path](https://palbreed.com/breeding-path), pero no es un
fork: PalBreed no publica su código. La interfaz, los planificadores y la importación de guardados
son una implementación independiente en Vite + React que funciona en cualquier dispositivo con un
navegador moderno, incluido el iPad, donde la herramienta original no resultaba usable.

## Características

- **Importación del guardado**: lee `Level.sav` y los archivos del mundo directamente en el
  navegador (Web Worker) y extrae especie, sexo, nivel, apodo, ubicación, pasivas e IV.
- **Planificador por ejemplar**: usa tus Pals como punto de partida, exige parejas de macho y hembra
  y transporta las pasivas elegidas por las generaciones intermedias.
- **Ruta y árbol de crianza**: cada cruce como `padre + madre → hijo`, con los estados `PROPIO`,
  `CRIAR PRIMERO` y `OBJETIVO`, y la misma información en un árbol que se puede mover y ampliar.
- **Modo manual**: planifica a partir de las especies que tienes, sin importar ningún guardado.
- **Pasivas bilingües**: catálogo de 125 pasivas en inglés, español y español de México, con
  búsqueda en ambos idiomas y traducciones personalizables mediante JSON.
- **Rutas guardadas**: conserva configuraciones para reutilizarlas con la misma colección.
- **Interfaz en español e inglés**, modo día y modo noche, guía integrada y panel lateral plegable
  en pantallas pequeñas.
- **Privacidad total**: nada sale de tu dispositivo. Consulta [Privacidad](#privacidad).

## Capturas de pantalla

Las capturas usan una colección de ejemplo.

| Pantalla principal (escritorio) | Importar guardado |
| --- | --- |
| ![Pantalla principal con el árbol de crianza de Grizzbolt y la colección importada](docs/img/imagen1.png) | ![Panel para importar el guardado con la guía de tres pasos](docs/img/imagen2.png) |

| Ruta de crianza | Árbol de crianza en iPad (modo día) |
| --- | --- |
| ![Ruta de crianza de Grizzbolt en tres cruces](docs/img/imagen3.png) | ![Árbol de crianza en un iPad en vertical con el modo día](docs/img/imagen4.png) |

La [guía de uso y formatos](docs/GUIA-USO-Y-FORMATO.md) explica el recorrido completo, desde el
guardado hasta el árbol de crianza, y los formatos JSON admitidos.

## Dispositivos compatibles

La aplicación se adapta a cualquier tamaño de pantalla: escritorio, portátil, tableta y teléfono. En
pantallas pequeñas la configuración se pliega en un menú, los controles son táctiles y el árbol de
crianza admite arrastre y pellizco para ampliar (Pointer Events).

| Dispositivo | Importar la carpeta `SaveGames` | Importar un `Level.sav` suelto | Planificador y árbol |
| --- | --- | --- | --- |
| Windows, macOS, Linux (Chrome, Edge, Firefox, Safari) | Sí | Sí | Sí |
| iPad / iPadOS (Safari, Chrome) | No: iPadOS no permite elegir carpetas | Sí, desde la app Archivos | Sí, con gestos táctiles |
| iPhone y Android | No | Sí | Sí |

En iPad y teléfonos, copia primero tu `Level.sav` a iCloud Drive, Archivos o Google Drive y usa el
botón **Elegir Level.sav**. Todo el análisis ocurre en el navegador del propio dispositivo.

## Requisitos

- [Node.js](https://nodejs.org/) 20 LTS o superior.
- Un navegador moderno con Web Workers, WebAssembly e IndexedDB.
- Para importar guardados de PC: Palworld instalado, con sus guardados en
  `%LOCALAPPDATA%\Pal\Saved\SaveGames`.

## Instalación y arranque

### Windows

Haz doble clic en `start-local.cmd`. El script instala las dependencias si hacen falta e inicia la
aplicación. Después abre <http://127.0.0.1:5199>; solo escucha en tu propio equipo.

### Cualquier sistema

```bash
npm install
npm run dev
```

Abre <http://127.0.0.1:5199>.

### Usarla desde un iPad u otro dispositivo

La aplicación no necesita servidor propio. Genera la versión estática y publícala con cualquier
servidor HTTP de tu red o en un alojamiento estático (GitHub Pages, Netlify, Vercel, etc.):

```bash
npm run build
npm run preview
```

`npm run preview` sirve la carpeta `dist/` en tu equipo; para abrirla a tu red usa
`npm run preview -- --host` y entra desde el iPad con la IP de tu computadora.

## Cargar tus Pals desde el juego

1. Abre **Importar guardado → Elegir carpeta SaveGames**.
2. Selecciona `%LOCALAPPDATA%\Pal\Saved\SaveGames`.
3. Elige el mundo; la aplicación combina `Level.sav`, `LevelMeta.sav`, `WorldOption.sav` y
   `Players/*.sav`.
4. Marca uno o varios jugadores. Los Pals sin dueño del Almacén DimensioPal (archivos `_dps.sav`) se
   incluyen automáticamente.
5. También puedes usar **Elegir Level.sav** para cargar solo ese archivo, sin separar jugadores.

Los IV de PV, ataque y defensa se muestran como información y solo sirven para desempatar entre Pals
equivalentes: no se pueden pedir como objetivo.

Formatos compatibles: `PlM1` (Oodle/Kraken, el actual de Palworld), `PlZ1`, `PlZ2` y GVAS ya
descomprimido. Los contenedores `CNK` de Xbox todavía no son compatibles. El selector omite las
carpetas `backup` y limita cada archivo a 512 MiB.

## Cómo se usa

1. **Importar guardado** carga la colección y muestra cada Pal con su sexo y sus pasivas.
2. **Elegir objetivo** permite buscar la especie final.
3. **Pasivas deseadas** permite elegir hasta cuatro de las que tienen tus Pals. La búsqueda reconoce
   los nombres en español e inglés.
4. **Ruta de crianza** muestra cada cruce como `padre + madre → hijo`, con los estados `PROPIO`,
   `CRIAR PRIMERO` y `OBJETIVO`.
5. **Árbol de crianza** muestra los mismos cruces en forma jerárquica.
6. **Guardadas** conserva en el navegador las configuraciones que quieras reutilizar. Una ruta creada
   desde un guardado solo se puede abrir con la misma colección cargada, porque se vuelve a calcular.

El botón **Guía** explica cada apartado en español e inglés. El botón de tema alterna entre modo día
y modo noche y recuerda tu elección.

### Pasivas bilingües y archivo personalizado

La aplicación incluye 125 pasivas con sus nombres oficiales en inglés, español y español de México.
En **Pasivas deseadas → Añadir traducciones JSON** puedes cargar tus propios nombres o
descripciones. [`examples/passives.custom.example.json`](examples/passives.custom.example.json)
muestra el formato. El identificador interno debe coincidir con el del guardado; los textos son
libres.

### Qué garantiza el resultado

La especie y la compatibilidad de sexos de la ruta son seguras. La herencia de pasivas y el sexo de
cada huevo dependen del azar: la cifra que se muestra cuenta los cruces exitosos del plan, no los
huevos. Puede hacer falta repetir un cruce hasta obtener el hijo correcto. Las pasivas que sobran se
marcan como competidoras para ayudarte a elegir los ejemplares más limpios.

El modo **Seleccionar manualmente** sigue disponible si no quieres importar un guardado. Calcula por
especies y no tiene en cuenta el sexo ni las pasivas de cada Pal.

## Privacidad

- Los archivos `.sav` se leen en un Web Worker dentro de tu navegador. No se suben a ningún servidor:
  no hay servidor propio, telemetría, anuncios ni recursos web externos.
- La colección ya procesada se guarda en IndexedDB y los `.sav` originales no se conservan. El botón
  **Quitar** borra la colección; nunca toca los archivos del juego.
- El idioma, el tema, el objetivo, las pasivas y las rutas guardadas se conservan en `localStorage`.
- La aplicación nunca escribe en la carpeta de guardados de Palworld.

Más detalles en [Privacidad y almacenamiento](docs/GUIA-USO-Y-FORMATO.md#privacidad-y-almacenamiento).

## Desarrollo

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `127.0.0.1:5199` con recarga en caliente. |
| `npm run build` | Compila la versión estática en `dist/`. |
| `npm run preview` | Sirve `dist/` para probar la compilación. |
| `node tools/update-breeding-data.mjs <db.json> <breeding.json>` | Actualiza los cruces desde una copia local de PalCalc y los comprueba contra la tabla del juego. |
| `node tools/build-passive-catalog.mjs <db.json>` | Regenera el catálogo de pasivas desde una copia local de PalCalc. |
| `node tools/refresh-data.mjs` | Vuelve a extraer datos e iconos de PalBreed. Después hay que ejecutar los otros scripts; lee antes la [guía](docs/GUIA-USO-Y-FORMATO.md#actualizar-los-datos-del-juego). |
| `node tools/optimize-icons.mjs` | Convierte a WebP los iconos PNG nuevos (Node.js 22 o superior). |

### Estructura

| Ruta | Qué es |
| --- | --- |
| `src/engine/breedingRules.js` | Reglas de crianza: recetas especiales, misma especie y fórmula de rango `(a+b+1)>>1`. |
| `src/engine/breeding.js` | Aplica las reglas a los datos de la aplicación; ruta más corta y árbol del modo manual. |
| `src/engine/collectionPlanner.js` | Planificador por ejemplar, sexo y conjunto de pasivas; se ejecuta en un Web Worker. |
| `src/import/` | Descompresión, lector GVAS, Web Worker, selector de mundos y almacenamiento local de la colección. |
| `src/vendor/ooz.js` | Descompresor Kraken/Oodle para los guardados actuales. |
| `src/data/pals.json` | Datos de crianza de los 301 Pals (rango, prioridad, elementos y recetas especiales). |
| `src/data/passives_i18n.json` | Catálogo bilingüe de pasivas generado desde PalCalc. |
| `public/pals/*.webp` | Iconos de los Pals. |
| `src/components/` | Importador, lista de Pals, selectores, guía, ruta, árbol y rutas guardadas. |
| `src/i18n.js` | Textos de la guía, avisos y errores en español e inglés. |
| `src/theme-light.css` | Modo día; `src/styles.css` contiene el modo noche, que es la base. |
| `docs/` | Guía de uso, privacidad y formatos JSON, en español e inglés. |
| `examples/` | Archivos de ejemplo que puede preparar el usuario. |

### Fidelidad de los cruces

`tools/update-breeding-data.mjs` compara el motor con la tabla de crianza que PalCalc extrae de los
archivos del juego. Con los datos de Palworld 1.1 (PalCalc v29) coinciden los 45 452 cruces. El
script no guarda nada si queda alguna diferencia.

## Límites conocidos

- Los contenedores `CNK` de Xbox todavía no se pueden importar.
- En iPadOS, iOS y Android no se puede elegir la carpeta `SaveGames` completa; usa `Level.sav`.
- Al cargar la carpeta completa se excluyen los Pals de base sin dueño verificable. Los del Almacén
  DimensioPal sin dueño se incluyen una sola vez.
- El resultado no garantiza que un huevo concreto herede las pasivas.
- Los IV no se pueden pedir como objetivo.
- Los datos deben actualizarse cuando Pocketpair cambie especies, cruces o pasivas.

## Contribuciones

Los issues y pull requests son bienvenidos, en español o en inglés. Solo el propietario del
repositorio revisa y fusiona cambios en `main` (consulta `.github/CODEOWNERS`). Al enviar un pull
request aceptas que tu aportación se distribuya bajo GPL-3.0. No incluyas archivos `.sav` ni datos de
tu partida en issues o pull requests.

## Licencia y créditos

El código de esta aplicación se distribuye bajo **GPL-3.0** ([`LICENSE`](LICENSE)). Los componentes de
terceros y sus licencias están en [`THIRD_PARTY_NOTICES.es.md`](THIRD_PARTY_NOTICES.es.md):

- El lector GVAS se adaptó de
  [JohnnyDalvi/Palworld_Smart_Breeder](https://github.com/JohnnyDalvi/Palworld_Smart_Breeder),
  basado a su vez en `palworld-save-tools` (GPL-3.0).
- Los guardados actuales se descomprimen con [ooz](https://github.com/powzix/ooz) (GPL-3.0 o
  posterior).
- Los nombres y descripciones de las pasivas y las recetas de Palworld 1.1 proceden de
  [PalCalc](https://github.com/tylercamp/palcalc) (MIT).
- El motor de crianza es una reimplementación independiente del comportamiento observado en
  [PalBreed](https://palbreed.com/breeding-path). Los datos iniciales de `src/data/pals.json` y los
  iconos de `public/pals/` se obtuvieron de ese sitio, que no publica licencia; representan datos y
  arte del juego, no código de PalBreed. Si eres titular de esos materiales y quieres que se retiren o
  se acrediten de otra forma, abre un issue.

Palworld, sus nombres, datos e imágenes pertenecen a Pocketpair, Inc. Esta es una utilidad no oficial
hecha por aficionados, sin ánimo de lucro y sin relación con Pocketpair ni con PalBreed.
