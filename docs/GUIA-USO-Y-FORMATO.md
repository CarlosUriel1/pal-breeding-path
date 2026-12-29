# Guía de uso y formatos

**Español** · [English](USAGE-AND-FORMATS.md)

Esta guía describe cómo instalar y usar **Palworld Breeding Path** en tu equipo, qué información
obtiene del guardado y los formatos JSON internos que utiliza. La aplicación es una reconstrucción
independiente inspirada en el flujo de PalBreed; no necesita una cuenta ni un servidor de datos.

## Contenido

- [Instalación local](#instalación-local)
- [Recorrido completo](#recorrido-completo)
- [Privacidad y almacenamiento](#privacidad-y-almacenamiento)
- [Formatos de guardado y limitaciones](#formatos-de-guardado-y-limitaciones)
- [Esquema JSON de una colección](#esquema-json-de-una-colección)
- [Esquema JSON de pasivas bilingües](#esquema-json-de-pasivas-bilingües)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Comandos](#comandos)
- [Actualizar los datos del juego](#actualizar-los-datos-del-juego)

## Instalación local

### Requisitos

- Windows 10 u 11.
- Node.js 20 LTS o superior, con `npm` incluido.
- Una versión reciente de Chrome o Edge. El selector de carpetas y la descompresión `PlZ` dependen de
  funciones modernas del navegador.
- Una copia local de este proyecto.

El [README](../README.md#dispositivos-compatibles) indica qué funciona en otros sistemas, tabletas y
teléfonos.

### Inicio rápido en Windows

1. Abre la carpeta del proyecto.
2. Haz doble clic en `start-local.cmd`.
3. La primera vez se instalan las dependencias con `npm install`.
4. Abre <http://127.0.0.1:5199> en tu navegador.

El servidor de desarrollo solo escucha en `127.0.0.1`. Deja abierta la ventana de la terminal mientras
uses la aplicación. Para detenerla, presiona `Ctrl+C`.

### Inicio desde PowerShell

```powershell
cd C:\ruta\a\pal-breeding-path
npm ci
npm run dev
```

`npm ci` instala exactamente las versiones registradas en `package-lock.json`. Si estás desarrollando y
quieres actualizar ese archivo, usa `npm install`.

## Recorrido completo

El trabajo se divide en siete pasos:

```mermaid
flowchart LR
    A["1. Guardado"] --> B["2. Mundo"]
    B --> C["3. Jugadores"]
    C --> D["4. Colección"]
    D --> E["5. Pal objetivo"]
    E --> F["6. Pasivas"]
    F --> G["7. Árbol o ruta"]
```

### 1. Cargar el guardado

Pulsa la tarjeta **Elegir origen**, abre la pestaña **Importar guardado** y usa una de estas opciones:

- **Elegir carpeta SaveGames**: selecciona la carpeta completa
  `%LOCALAPPDATA%\Pal\Saved\SaveGames`. Es la opción recomendada porque encuentra todos los mundos sin
  entrar en cada subcarpeta.
- **Elegir Level.sav**: abre directamente un archivo `Level.sav`. Es útil para una copia de seguridad o
  un guardado que está fuera de la ruta normal.

En el selector de Windows puedes pegar la ruta anterior en la barra de direcciones, presionar `Enter` y
confirmar **SaveGames**. Las carpetas llamadas `backup` se omiten para evitar duplicados.

Durante la lectura aparecen avisos como **Leyendo los archivos del mundo…**, **Descomprimiendo el
mundo…** y **Leyendo los datos del mundo…**. No cierres la pestaña hasta que termine.

### 2. Elegir el mundo

Si la carpeta contiene más de un `Level.sav`, se muestra una tabla de mundos ordenada por la fecha de
modificación más reciente. Marca el mundo de tu partida y pulsa **Elegir jugadores**.

Cada fila reúne los archivos que pertenecen a la misma carpeta de mundo:

- `Level.sav` aporta los personajes, Pals, grupos y contenedores del mundo;
- `LevelMeta.sav` aporta `WorldName`, `HostPlayerName`, `HostPlayerLevel`, `InGameDay` y la marca de
  tiempo;
- `WorldOption.sav` aporta `OptionWorldData.Settings.bIsMultiplay`, que indica si es multijugador;
- `Players/<PlayerUId>.sav` aporta los identificadores de jugador y de sus contenedores;
- `Players/<PlayerUId>_dps.sav` aporta su Almacén DimensioPal.

Así la tabla puede mostrar el nombre y la fecha del mundo, el día de partida, el anfitrión, su nivel y
si es multijugador. Si falta un archivo auxiliar, el mundo sigue en la lista y el dato que no se pudo
obtener aparece como `—`.

### 3. Elegir jugadores

En un mundo multijugador, marca uno o varios jugadores. Cada fila muestra su nombre, su nivel y cuántos
Pals le corresponden. **Seleccionar todos** marca la lista completa y **Limpiar** quita la selección. El
botón final indica cuántos Pals se importarán.

La asociación se hace así:

1. `PlayerUId` identifica al jugador.
2. `PalStorageContainerId` identifica su Caja Pal.
3. `OtomoCharacterContainerId` identifica su grupo.
4. Esos valores se cruzan con `SlotId.ContainerId` y `OwnerPlayerUId` de cada Pal en `Level.sav`.
5. Solo se conservan los Pals que pertenecen a los jugadores seleccionados.

Los archivos `Players/<PlayerUId>_dps.sav` se detectan por el sufijo `_dps.sav` y se cargan
automáticamente. Los Pals del Almacén DimensioPal que no tienen dueño se añaden una sola vez, siempre
que se importe al menos un jugador. Un Pal de base o de otro contenedor se incluye cuando conserva el
`OwnerPlayerUId` de un jugador seleccionado. Los Pals de base sin dueño verificable se excluyen para no
atribuirlos al jugador equivocado.

Si no hay perfiles que separar pero sí datos del anfitrión, la pantalla ofrece **Colección completa** como
única selección.

### 4. Revisar la colección importada

Cuando termina la lectura, la tarjeta de origen indica cuántos Pals se importaron. El panel de colección
muestra:

- especie y apodo;
- nivel;
- sexo (`♂`, `♀` o desconocido);
- ubicación: Caja Pal, Grupo, Almacén DimensioPal, Base u otro, o desconocida;
- pasivas;
- IV de PV, ataque y defensa;
- favorito y alfa, cuando el guardado lo indica.

El buscador acepta nombre, apodo, número de Paldeck, pasiva o sexo, en español e inglés. La cabecera
resume ejemplares, especies distintas, sexos y pasivas diferentes. Si el guardado contiene una especie
que todavía no existe en `src/data/pals.json`, la aplicación la omite y muestra un aviso.

Los botones disponibles son:

- **Actualizar carpeta**: vuelve a leer `SaveGames` para sustituir la colección activa.
- **Otro Level.sav**: importa un archivo concreto.
- **Quitar**: elimina la colección del navegador. No toca el guardado original.

### 5. Seleccionar el Pal objetivo

Pulsa la tarjeta **Elegir objetivo**. Puedes recorrer la lista completa de especies criables o buscar por
nombre. Al seleccionar una especie, el planificador empieza a calcular con los Pals de tu colección.

El objetivo es la **especie final**, no un ejemplar concreto. Si ya tienes un Pal de esa especie con todas
las pasivas solicitadas, el resultado lo indica y requiere cero cruces.

Panthalus, Astralym, Chikipi dorado y Gumoss con flor no aparecen como objetivo porque ningún cruce los
produce, aunque sí pueden ser padres.

### 6. Seleccionar pasivas

Pulsa **Añadir pasivas** para abrir el selector. La lista solo contiene pasivas presentes en algún Pal de
la colección activa.

1. Busca por el nombre en español o inglés.
2. Selecciona hasta cuatro pasivas.
3. Usa **Limpiar** si quieres empezar de nuevo.
4. Confirma con **Hecho**.

El contador `0/4` indica cuántas pasivas elegiste. Los colores ayudan a reconocer el rango de cada una,
pero el cálculo usa su identificador interno.

La herencia depende del azar. La ruta supone que usas Pastel especial y que repites cada cruce hasta
conseguir un hijo del sexo requerido que conserve las pasivas marcadas. Las pasivas no deseadas se
muestran como competidoras cuando pueden heredarse en lugar de las que buscas.

### 7. Leer la ruta o el árbol

La vista **Ruta de crianza** presenta cada cruce como:

```text
padre + madre → hijo
```

La vista **Árbol de crianza** coloca el objetivo arriba y sus padres debajo, unidos por líneas. Las
etiquetas significan:

- **PROPIO**: un Pal concreto que ya está en el guardado.
- **CRIAR PRIMERO**: un Pal intermedio que debes obtener antes de continuar.
- **OBJETIVO**: el Pal final solicitado.

El árbol es interactivo: arrastra cualquier zona vacía para moverlo, usa la rueda del ratón o los botones
`−` y `+` para cambiar el zoom, y pulsa **Centrar** para ajustar el árbol completo al espacio disponible.
En pantallas táctiles puedes ampliar con un pellizco. Con el teclado, las flechas desplazan el árbol,
`+`/`-` cambian el zoom y `0` vuelve a centrarlo.

El símbolo de sexo forma parte de la instrucción: un Pal de la especie correcta pero del sexo opuesto no
sustituye al indicado. Las pasivas que aparecen en cada tarjeta son las que esa rama debe transportar.

**Guardar ruta** conserva la configuración en el navegador. Una ruta creada desde un guardado solo se
puede abrir si coincide con la colección activa; el plan se vuelve a calcular y no se guarda una copia
del archivo original.

## Privacidad y almacenamiento

La lectura del mundo ocurre en un Web Worker del navegador. El uso normal no sube `Level.sav`,
`LevelMeta.sav`, `WorldOption.sav`, los archivos de `Players/` ni la colección resultante; tampoco envía
datos a una API ni pide iniciar sesión.

La aplicación guarda en tu navegador:

- la colección activa ya procesada, en IndexedDB, base `pal-breeding-path`, almacén `collections`;
- el idioma, el tema, el modo, el objetivo, las pasivas elegidas, las especies del modo manual, las
  traducciones personalizadas y las rutas guardadas, en `localStorage`;
- ningún byte de los archivos `.sav` originales después de completar el análisis.

Ten en cuenta que:

- `npm install` y `npm ci` sí se conectan al registro de npm para descargar dependencias. Esto ocurre
  durante la instalación, no al analizar un guardado.
- El script de mantenimiento `tools/refresh-data.mjs` sí consulta `palbreed.com`.
- Borrar los datos del sitio en el navegador elimina la colección y las rutas guardadas.
- **Quitar** elimina la colección de IndexedDB, pero nunca modifica ni borra los archivos de Palworld.
- Si compartes un JSON o una captura, revisa antes los apodos, las rutas de archivo y cualquier otro dato
  que pueda identificar tu partida.

## Formatos de guardado y limitaciones

### Formatos

| Formato | Estado | Notas |
| --- | --- | --- |
| `PlM1` | Compatible | Contenedor actual Oodle/Kraken; se descomprime en tu equipo con `ooz-wasm`. |
| `PlZ1` | Compatible | Una capa `deflate`; requiere `DecompressionStream`. |
| `PlZ2` | Compatible | Dos capas `deflate`; requiere `DecompressionStream`. |
| `GVAS` | Compatible | Guardado ya descomprimido que contenga `worldSaveData`. |
| `CNK` | No compatible | Contenedor que usan algunos guardados de Xbox. |

El selector de archivo acepta `.sav`, pero el contenido debe ser un `Level.sav` válido. Un
`Players/<id>.sav` suelto no contiene la estructura de mundo que espera esa opción. Para obtener mundos,
jugadores y el Almacén DimensioPal debes seleccionar la carpeta **SaveGames** completa y conservar los
nombres originales.

### Límites de seguridad y tiempo

- Tamaño máximo de cada archivo leído: **512 MiB**.
- Tamaño descomprimido máximo declarado: **1 GiB**.
- Tiempo máximo de análisis: **120 segundos**.
- Las carpetas `backup` se ignoran al buscar mundos.
- Solo se reconocen perfiles `Players/<32 caracteres hexadecimales>.sav` y almacenes
  `Players/<32 caracteres hexadecimales>_dps.sav`.
- Si cargas `Level.sav` directamente, se crea una colección global sin `world`, `players`,
  `selectedPlayerIds`, `sharedPalCount` ni los Pals guardados en archivos `_dps.sav`.
- Al cargar la carpeta, los Pals de base u otros contenedores sin `OwnerPlayerUId` se excluyen. Los que
  sí tienen un dueño seleccionado se conservan.
- Un guardado incompleto, un encabezado desconocido o la falta de memoria detienen la importación sin
  sustituir la colección anterior.

### Límites del cálculo

- Los cruces importados requieren sexos conocidos y compatibles (`M` + `F`).
- Se pueden solicitar como máximo cuatro pasivas y todas deben existir en la colección.
- La especie y la compatibilidad del plan son seguras; el sexo de cada huevo y la herencia de pasivas
  dependen del azar.
- Los IV se usan como criterio secundario para elegir entre Pals equivalentes, pero no se pueden solicitar
  valores mínimos ni garantizar su herencia.
- La búsqueda abarca todas las combinaciones de especie, sexo y pasivas elegidas. Si no existe una ruta,
  la aplicación lo indica en lugar de pedirte que reduzcas la búsqueda.
- La asociación con cada jugador depende de los identificadores que guarda Palworld. Un archivo auxiliar
  ausente o un dueño vacío puede reducir la cuenta, pero no asigna un Pal a otra persona.
- El modo **Seleccionar manualmente** trabaja solo con las especies marcadas. No distingue ejemplares,
  sexo, apodos, IV ni pasivas.
- Los cambios de formato de Pocketpair pueden requerir una actualización del lector y de los datos.

## Esquema JSON de una colección

La colección es el objeto procesado que se almacena en IndexedDB y se entrega al planificador. No es una
copia del guardado, y la interfaz no ofrece un botón para importar este JSON directamente. El esquema
almacenado es la versión `2`; el importador produce una versión `1` equivalente y `App.jsx` la convierte
antes de guardarla.

Ejemplo reducido:

```json
{
  "schemaVersion": 2,
  "importedAt": 1785625200000,
  "format": "PlM1",
  "source": {
    "name": "Level.sav",
    "relativePath": "SaveGames/123456789/0123456789abcdef0123456789abcdef/Level.sav",
    "size": 73400320,
    "lastModified": 1785625100000
  },
  "world": {
    "id": "0123456789abcdef0123456789abcdef",
    "name": "Islas Palpagos",
    "timestampTicks": 639028557000000000,
    "timestamp": "2026-08-01T17:15:00.000",
    "day": 181,
    "hostPlayerName": "Jugador1",
    "hostPlayerLevel": 80,
    "multiplayer": true,
    "format": "PlM1",
    "relativePath": "SaveGames/123456789/0123456789abcdef0123456789abcdef/Level.sav",
    "lastModified": 1785625100000
  },
  "players": [
    {
      "id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "name": "Jugador1",
      "level": 80,
      "palCount": 359,
      "palboxContainerId": "cccccccccccccccccccccccccccccccc",
      "partyContainerId": "dddddddddddddddddddddddddddddddd",
      "lastOnlineTicks": null,
      "platform": "Steam",
      "groupId": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "isHost": true
    }
  ],
  "selectedPlayerIds": ["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"],
  "sharedPalCount": 12,
  "instances": [
    {
      "instanceId": "3f03...:17:0",
      "palId": "anubis",
      "speciesCode": "Anubis",
      "name": "Anubis",
      "nickname": "Constructor",
      "gender": "M",
      "level": 55,
      "passiveIds": ["CraftSpeed_up2", "MoveSpeed_up_3"],
      "passives": ["Artisan", "Swift"],
      "location": "palbox",
      "containerId": "3f03...",
      "slotIndex": 17,
      "ownerPlayerUid": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "groupId": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "favorite": true,
      "alphaOrBoss": false,
      "ivs": {
        "hp": 91,
        "attack": 84,
        "defense": 88
      }
    }
  ],
  "speciesIds": ["anubis"],
  "warnings": {
    "skippedEmpty": 0,
    "skippedParse": 0,
    "unmatchedCodes": {},
    "unmatchedTotal": 0
  }
}
```

### Campos principales

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `schemaVersion` | número | Versión del objeto procesado, no del guardado de Palworld. |
| `importedAt` | número | Fecha de importación en milisegundos Unix. |
| `format` | texto | Formato detectado: `PlM1`, `PlZ1`, `PlZ2` o `GVAS`. |
| `source` | objeto | Datos mínimos del archivo; no contiene sus bytes. |
| `world` | objeto | Datos del mundo tomados de `LevelMeta.sav`, `WorldOption.sav` y `Level.sav`. No existe al importar un archivo suelto. |
| `players` | arreglo | Jugadores seleccionados y sus contenedores conocidos. |
| `selectedPlayerIds` | arreglo | `PlayerUId` elegidos en el asistente. |
| `sharedPalCount` | número | Pals sin dueño del Almacén DimensioPal incluidos automáticamente. |
| `instances` | arreglo | Pals concretos que puede usar el planificador. |
| `speciesIds` | arreglo | Identificadores de las especies presentes, sin repetir. |
| `warnings` | objeto | Registros omitidos o códigos que la aplicación no reconoce. |

### Campos de `instances[]`

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `instanceId` | texto | `InstanceId` (GUID) del guardado; si falta, se forma como `contenedor:posición:índice` de lectura. |
| `palId` | texto | Clave de especie que usan `src/data/pals.json` y el motor. |
| `speciesCode` | texto | Código interno de Palworld. |
| `name` | texto | Nombre de la especie en inglés. |
| `nickname` | texto o `null` | Apodo del Pal. |
| `gender` | `M`, `F` o `""` | Sexo; vacío significa desconocido. |
| `level` | número o `null` | Nivel leído del guardado. |
| `passiveIds` | arreglo | Identificadores internos; son los que se usan para buscar y planificar. |
| `passives` | arreglo | Nombres en inglés obtenidos durante la lectura; se conservan como referencia. |
| `location` | texto | `palbox`, `party`, `dimensional`, `base-or-other` o `unknown`. |
| `containerId` | texto o `null` | Contenedor de Palworld del que salió el registro. |
| `slotIndex` | número o `null` | Posición dentro del contenedor. |
| `ownerPlayerUid` | texto o `null` | `PlayerUId` del dueño; `null` si no tiene. |
| `groupId` | texto o `null` | Grupo o gremio registrado por Palworld, cuando existe. |
| `favorite` | booleano | Marca de favorito, si existe. |
| `alphaOrBoss` | booleano | Indica si el código lleva el prefijo de alfa o jefe. |
| `ivs` | objeto | Valores `hp`, `attack` y `defense`; pueden ser `null`. |

No edites una colección directamente en IndexedDB mientras la aplicación está abierta. El planificador y
las rutas guardadas suponen que `palId`, `gender`, `passiveIds` e `instanceId` son coherentes.

### Campos de `world`

| Campo | Descripción |
| --- | --- |
| `id` | Nombre de la carpeta del mundo, que también es su identificador. |
| `name` | `WorldName` de `LevelMeta.sav`; si falta, el nombre de la carpeta. |
| `timestampTicks` / `timestamp` | Fecha original de Palworld y su versión ISO local, sin convertir la zona horaria. |
| `day` | Día de partida (`InGameDay`). |
| `hostPlayerName` / `hostPlayerLevel` | Nombre y nivel del anfitrión. |
| `multiplayer` | Valor de `bIsMultiplay`. |
| `format` | Formato detectado de `Level.sav`. |
| `relativePath` / `lastModified` | Ubicación relativa y fecha del archivo principal. |

### Campos de `players[]`

| Campo | Descripción |
| --- | --- |
| `id` | `PlayerUId` normalizado. |
| `name` / `level` | Datos del personaje encontrados en `Level.sav`. |
| `palCount` | Pals del jugador, sin contar los del Almacén DimensioPal sin dueño. |
| `palboxContainerId` | `PalStorageContainerId` del perfil. |
| `partyContainerId` | `OtomoCharacterContainerId` del perfil. |
| `lastOnlineTicks` / `platform` | Datos opcionales del archivo de jugador. |
| `groupId` | Identificador de grupo o gremio, cuando está disponible. |
| `isHost` | Indica si coincide con el anfitrión del mundo. |

## Esquema JSON de pasivas bilingües

La aplicación incluye `src/data/passives_i18n.json`. Además, el selector de pasivas permite cargar un
archivo personalizado que sustituye textos por `id` sin modificar el guardado ni el catálogo incluido.

Formato recomendado:

```json
{
  "passives": [
    {
      "id": "CraftSpeed_up2",
      "en": "Artisan",
      "es": "Maestría",
      "esMX": "Espíritu artesano",
      "descriptionEn": "Work Speed +50%",
      "descriptionEs": "Vel. de trabajo +50%",
      "descriptionEsMX": "Velocidad de trabajo +50%",
      "rank": 3
    }
  ]
}
```

### Reglas

- `id` es obligatorio y debe coincidir exactamente con un valor de `passiveIds`. Cambiar mayúsculas,
  guiones bajos o sufijos crea otro identificador y no traduce la pasiva existente.
- `en` es el nombre en inglés.
- `es` es el nombre en español de España.
- `esMX` es el nombre en español de México. La interfaz en español usa `esMX`, después `es` y por último
  `en`.
- Si solo escribes `es` o solo `esMX`, ese texto se usa para las dos variantes.
- `descriptionEn`, `descriptionEs` y `descriptionEsMX` son opcionales.
- `rank` es un número negativo, cero o positivo. Controla el color y el orden, no el resultado del cruce.
- Los demás campos ausentes toman el valor del catálogo incluido cuando existe el mismo `id`.
- Si un `id` se repite dentro del archivo, solo cuenta la primera entrada.
- Las traducciones válidas se combinan con las anteriores y se conservan en `localStorage`.

También se admite un arreglo directo o un objeto indexado por identificador, pero `{"passives": [...]}` es
el formato recomendado. Hay un ejemplo completo en
[`examples/passives.custom.example.json`](../examples/passives.custom.example.json).

El catálogo incluido añade estos datos de procedencia:

```json
{
  "schemaVersion": 1,
  "source": "tylercamp/palcalc",
  "sourceVersion": "v29",
  "passives": []
}
```

Cada entrada incluida también puede contener `randomInheritanceAllowed`. Procede de la base de datos de
origen y el planificador no lo utiliza.

## Estructura del proyecto

| Ruta | Responsabilidad |
| --- | --- |
| `src/App.jsx` | Estado principal, preferencias guardadas y coordinación entre importador, selectores y resultados. |
| `src/components/` | Interfaz: carga, colección, objetivo, pasivas, ayuda, ruta, árbol y rutas guardadas. Cada componente incluye sus textos en ambos idiomas. |
| `src/i18n.js` | Idiomas admitidos, textos de la guía integrada, avisos y errores, y utilidades de traducción. |
| `src/messageCode.js` | Códigos de aviso (`save.unknownFormat\|detalle`) que envían los workers y que la interfaz traduce. |
| `src/data/pals.json` | Especies, rangos, recetas especiales, iconos y nombres en español cuando son distintos. |
| `src/data/passives_i18n.json` | Catálogo incluido de nombres y descripciones bilingües. |
| `src/data/passiveCatalog.js` | Normalización, búsqueda, traducciones personalizadas y estilos por rango. |
| `src/data/passive_names.json` | Nombres en inglés por identificador interno; el lector del guardado los usa para llenar `passives`. |
| `src/engine/breedingRules.js` | Reglas de crianza sin datos; las comparten la aplicación y los scripts de `tools/`. |
| `src/engine/breeding.js` | Motor por especies, nombres, iconos y ruta del modo manual. |
| `src/engine/collectionPlanner.js` | Búsqueda por ejemplar, sexo y conjunto de hasta cuatro pasivas. |
| `src/engine/planner.worker.js` | Ejecuta el planificador sin bloquear la interfaz. |
| `src/engine/plannerClient.js` | Reutiliza el Worker del planificador y gestiona progreso, errores y cancelación. |
| `src/import/gvasParser.js` | Lector binario de las propiedades necesarias de `worldSaveData`. |
| `src/import/saveDecompress.js` | Detección y descompresión de `GVAS`, `PlM` y `PlZ`. |
| `src/import/importPalworldSave.js` | Convierte las filas del lector en la colección: mundo, jugadores, ubicación, dueños y Almacén DimensioPal. |
| `src/import/save.worker.js` | Analiza el guardado fuera del hilo principal. |
| `src/import/workerClient.js` | Prepara los archivos, aplica los límites de 512 MiB y 120 segundos y ejecuta `save.worker.js`. |
| `src/import/findSaveCandidates.js` | Encuentra cada `Level.sav` de la carpeta y agrupa sus archivos auxiliares, omitiendo `backup`. |
| `src/import/collectionStore.js` | Guarda o elimina la colección activa en IndexedDB. |
| `src/vendor/` | Descompresor de terceros incluido en el proyecto. |
| `public/pals/` | Iconos de las especies en WebP. |
| `examples/` | Ejemplos de archivos que puede preparar el usuario. |
| `tools/` | Scripts de mantenimiento de datos; no se ejecutan durante el uso normal. |
| `LICENSES/` | Textos de licencias de componentes de terceros. |
| `start-local.cmd` | Inicio sencillo en Windows. |

## Comandos

Ejecuta los comandos desde la raíz del proyecto.

| Comando | Uso |
| --- | --- |
| `npm ci` | Instala exactamente las dependencias de `package-lock.json`. |
| `npm install` | Instala dependencias y permite actualizar `package-lock.json`. |
| `npm run dev` | Inicia Vite en `http://127.0.0.1:5199`. |
| `npm run build` | Genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve en tu equipo la versión ya generada. |
| `npm audit` | Revisa vulnerabilidades conocidas de las dependencias. |

El proyecto no define scripts `test` ni `lint`. La comprobación mínima antes de entregar cambios es
ejecutar `npm run build` y revisar la importación en Chrome o Edge.

## Actualizar los datos del juego

Cuando Palworld cambie especies, cruces o pasivas:

1. Descarga `db.json` y `breeding.json` de la carpeta
   [`PalCalc.Model`](https://github.com/tylercamp/palcalc/tree/main/PalCalc.Model) de PalCalc, que los
   extrae de los archivos del juego. Guárdalos fuera del repositorio.
2. Actualiza los cruces. El script corrige nombres y rangos, añade los Pals que falten y las recetas
   nuevas, y vuelve a comparar toda la tabla. No escribe nada si queda alguna diferencia.

   ```bash
   node tools/update-breeding-data.mjs <db.json> <breeding.json>
   ```

3. Regenera el catálogo de pasivas:

   ```bash
   node tools/build-passive-catalog.mjs <db.json>
   ```

4. Ejecuta `npm run build` y revisa la aplicación.

`node tools/refresh-data.mjs` vuelve a extraer datos e iconos de PalBreed. Descarga código de ese sitio y
lo ejecuta aislado en Node.js, sustituye `src/data/pals.json` y puede ir por detrás del juego: en
diciembre de 2026 todavía no incluía los cruces de Palworld 1.1. Úsalo solo para conseguir iconos nuevos
y, después, ejecuta `node tools/optimize-icons.mjs` (Node.js 22 o superior, con Edge o Chrome instalado) y
repite los pasos 2 a 4.
