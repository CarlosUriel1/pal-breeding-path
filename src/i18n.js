import { parseMessageCode } from './messageCode.js';

export const DEFAULT_LOCALE = 'es';

export const SUPPORTED_LOCALES = Object.freeze(['es', 'en']);

export const messages = Object.freeze({
  es: {
    help: {
      trigger: 'Guía',
      dialogLabel: 'Guía de la ruta de crianza',
      close: 'Cerrar guía',
      languageLabel: 'Idioma de la guía',
      spanish: 'Español',
      english: 'English',
      eyebrow: 'GUÍA RÁPIDA',
      title: 'Cómo preparar una ruta',
      intro:
        'Carga tus Pals, define el resultado que buscas y sigue el árbol desde los Pals que ya tienes.',
      steps: [
        {
          number: '1',
          title: 'Importar guardado',
          body:
            'Elige tu carpeta SaveGames o un archivo Level.sav. La aplicación lee la especie, el sexo y las pasivas de cada Pal para formar tu colección de origen.',
          note:
            'El archivo se lee en tu dispositivo: no se sube ni se modifica. Si no quieres importar, “Seleccionar manualmente” calcula solo por especies.',
        },
        {
          number: '2',
          title: 'Objetivo',
          body:
            'Busca y selecciona el Pal que quieres obtener. El plan usará tu colección como punto de partida y ese Pal como destino final.',
        },
        {
          number: '3',
          title: 'Pasivas (máximo 4)',
          body:
            'Elige hasta cuatro pasivas deseadas para el resultado final. La búsqueda acepta sus nombres en español e inglés y solo muestra las que existen en tu colección.',
          note:
            '“Añadir traducciones JSON” permite cargar nombres propios o corregidos. Que la ruta incluya una pasiva no garantiza que un huevo concreto la herede, y esta versión no optimiza los IV de PV, ataque y defensa.',
        },
        {
          number: '4',
          title: 'Leer la ruta',
          body:
            'En “Ruta de crianza”, sigue cada cruce padre + madre → hijo. En “Árbol de crianza”, el objetivo está arriba y cada rama baja hasta los Pals que ya tienes. La cifra cuenta cruces exitosos, no huevos: respeta el sexo indicado y conserva las pasivas marcadas.',
        },
        {
          number: '5',
          title: 'Guardar y reutilizar',
          body:
            'Cuando haya una solución, usa “Guardar ruta”. “Guardadas” conserva el objetivo y las pasivas en este navegador. Una ruta creada desde un guardado se vuelve a calcular al abrirla y necesita la misma colección.',
        },
      ],
      legendTitle: 'Estados del árbol',
      legend: [
        {
          key: 'owned',
          label: 'PROPIO',
          description:
            'Un Pal que ya está en tu colección. Usa el ejemplar y el sexo indicados.',
        },
        {
          key: 'breed',
          label: 'CRIAR PRIMERO',
          description:
            'Un Pal intermedio que debes obtener antes de continuar con el siguiente cruce.',
        },
        {
          key: 'target',
          label: 'OBJETIVO',
          description: 'El Pal final que elegiste, con las pasivas que debes conservar.',
        },
      ],
      sexTitle: 'Sexo y herencia',
      sexBody:
        'Cada cruce necesita un macho (♂) y una hembra (♀). Las pasivas mostradas son las que conviene conservar, pero que el hijo las herede depende del azar en cada huevo.',
      privacyTitle: 'Privacidad local',
      privacyBody:
        'Tus guardados se procesan en este navegador y no se envían a ningún servidor. La colección y las rutas se conservan en el almacenamiento local; puedes borrarlas desde la aplicación o eliminando los datos del sitio.',
    },
    // Avisos que llegan como código desde los workers y el almacenamiento (ver messageCode.js).
    progress: {
      readingFile: 'Leyendo el archivo…',
      readingWorldFiles: 'Leyendo los archivos del mundo…',
      decompressingSave: 'Descomprimiendo el guardado…',
      decompressingWorld: 'Descomprimiendo el mundo…',
      readingPals: 'Leyendo tus Pals…',
      readingWorld: 'Leyendo los datos del mundo…',
    },
    save: {
      noFile: 'No se recibió ningún archivo.',
      noLevel: 'No se recibió ningún Level.sav.',
      unreadable: 'No se pudo leer el guardado.',
      tooLarge: 'El guardado supera el límite de 512 MiB.',
      timeout: 'El análisis tardó más de 120 segundos y se detuvo.',
      readerStopped: 'El lector del guardado se detuvo de forma inesperada.',
      noKnownPals: 'El archivo se leyó, pero no contiene Pals que esta versión de la aplicación reconozca.',
      noMemory: 'No hay memoria suficiente para descomprimir este guardado.',
      oodleFailed: 'No se pudo descomprimir el guardado (Oodle/Kraken).',
      plzUnsupported: 'Este navegador no puede descomprimir guardados PlZ. Actualízalo o usa una versión reciente de Chrome o Edge.',
      rawTooLarge: 'El guardado descomprimido supera el tamaño máximo permitido.',
      empty: 'El archivo está vacío o incompleto.',
      badHeader: 'El archivo no tiene un encabezado de guardado válido.',
      badSize: 'El archivo declara un tamaño descomprimido no válido.',
      unsupportedType: 'Tipo de guardado no compatible ({detail}).',
      xboxUnsupported: 'Los guardados de Xbox en formato CNK todavía no son compatibles.',
      unknownFormat: 'Formato de guardado no reconocido ({detail}).',
      corrupt: 'El archivo de guardado está incompleto o dañado.',
      unknownProperty: 'El guardado contiene un tipo de dato desconocido ({detail}). Puede ser de una versión más reciente de Palworld.',
      notGvas: 'El archivo no es un guardado de Palworld.',
      noCharacters: 'El archivo no contiene los Pals del mundo. Elige Level.sav.',
    },
    storage: {
      unavailable: 'El navegador no permite guardar la colección (IndexedDB no está disponible).',
      openFailed: 'No se pudo abrir el almacenamiento del navegador.',
      failed: 'No se pudo usar el almacenamiento del navegador.',
    },
    planner: {
      failed: 'El planificador falló. Vuelve a intentarlo.',
      stopped: 'El planificador se detuvo de forma inesperada.',
      unreadable: 'El planificador devolvió un resultado que no se puede leer.',
    },
  },
  en: {
    help: {
      trigger: 'Guide',
      dialogLabel: 'Breeding path guide',
      close: 'Close guide',
      languageLabel: 'Guide language',
      spanish: 'Español',
      english: 'English',
      eyebrow: 'QUICK GUIDE',
      title: 'How to prepare a path',
      intro:
        'Load your Pals, define the result you want, and follow the tree from the Pals you already own.',
      steps: [
        {
          number: '1',
          title: 'Import save',
          body:
            'Choose your SaveGames folder or a Level.sav file. The app reads the species, sex, and passives of every Pal to build your source collection.',
          note:
            'The file is read on your device: it is never uploaded or modified. If you prefer not to import, “Select manually” plans by species only.',
        },
        {
          number: '2',
          title: 'Target',
          body:
            'Search for and select the Pal you want to obtain. The plan uses your collection as its starting point and that Pal as the final destination.',
        },
        {
          number: '3',
          title: 'Passives (up to 4)',
          body:
            'Choose up to four passives for the final Pal. Search accepts English and Spanish names and only lists passives present in your collection.',
          note:
            '“Add JSON translations” loads custom or corrected names. A passive being on the path does not guarantee that a given egg inherits it, and this version does not optimize HP, Attack, or Defense IVs.',
        },
        {
          number: '4',
          title: 'Read the path',
          body:
            'In “Breeding Path”, follow each father + mother → child step. In “Breeding Tree”, the target is at the top and each branch leads down to Pals you already own. The number counts successful steps, not eggs: match the sex shown and keep the marked passives.',
        },
        {
          number: '5',
          title: 'Save and reuse',
          body:
            'When there is a solution, use “Save path”. “Saved paths” keeps the target and passives in this browser. A path created from a save is recalculated when you open it and needs the same collection.',
        },
      ],
      legendTitle: 'Tree states',
      legend: [
        {
          key: 'owned',
          label: 'OWNED',
          description:
            'A Pal already in your collection. Use the exact Pal and sex shown.',
        },
        {
          key: 'breed',
          label: 'BREED FIRST',
          description:
            'An intermediate Pal you must breed before moving on to the next step.',
        },
        {
          key: 'target',
          label: 'TARGET',
          description: 'The final Pal you chose, with the passives you need to keep.',
        },
      ],
      sexTitle: 'Sex and inheritance',
      sexBody:
        'Every breeding step needs a male (♂) and a female (♀). The passives shown are the ones to keep, but whether the child inherits them is down to chance with each egg.',
      privacyTitle: 'Local privacy',
      privacyBody:
        'Your saves are processed in this browser and are never sent to a server. The collection and paths are kept in local storage; you can delete them in the app or by clearing this site’s data.',
    },
    // Codes sent by the workers and the storage layer (see messageCode.js).
    progress: {
      readingFile: 'Reading the file…',
      readingWorldFiles: 'Reading the world files…',
      decompressingSave: 'Decompressing the save…',
      decompressingWorld: 'Decompressing the world…',
      readingPals: 'Reading your Pals…',
      readingWorld: 'Reading the world data…',
    },
    save: {
      noFile: 'No file was received.',
      noLevel: 'No Level.sav was received.',
      unreadable: 'The save could not be read.',
      tooLarge: 'The save is over the 512 MiB limit.',
      timeout: 'Parsing took more than 120 seconds and was stopped.',
      readerStopped: 'The save reader stopped unexpectedly.',
      noKnownPals: 'The file was read, but it has no Pals that this version of the app recognizes.',
      noMemory: 'There is not enough memory to decompress this save.',
      oodleFailed: 'The save could not be decompressed (Oodle/Kraken).',
      plzUnsupported: 'This browser cannot decompress PlZ saves. Update it or use a recent version of Chrome or Edge.',
      rawTooLarge: 'The decompressed save is over the maximum allowed size.',
      empty: 'The file is empty or incomplete.',
      badHeader: 'The file does not have a valid save header.',
      badSize: 'The file declares an invalid decompressed size.',
      unsupportedType: 'Unsupported save type ({detail}).',
      xboxUnsupported: 'Xbox saves in CNK format are not supported yet.',
      unknownFormat: 'Unrecognized save format ({detail}).',
      corrupt: 'The save file is incomplete or damaged.',
      unknownProperty: 'The save contains an unknown data type ({detail}). It may come from a newer version of Palworld.',
      notGvas: 'The file is not a Palworld save.',
      noCharacters: 'The file does not contain the world’s Pals. Choose Level.sav.',
    },
    storage: {
      unavailable: 'This browser does not allow saving the collection (IndexedDB is unavailable).',
      openFailed: 'The browser storage could not be opened.',
      failed: 'The browser storage could not be used.',
    },
    planner: {
      failed: 'The planner failed. Please try again.',
      stopped: 'The planner stopped unexpectedly.',
      unreadable: 'The planner returned an unreadable result.',
    },
  },
});

export function normalizeLocale(locale) {
  const candidate = String(locale || DEFAULT_LOCALE).toLowerCase().split('-')[0];
  return SUPPORTED_LOCALES.includes(candidate) ? candidate : DEFAULT_LOCALE;
}

export function translate(locale, key, values = {}) {
  const normalized = normalizeLocale(locale);
  const read = (source) =>
    String(key)
      .split('.')
      .reduce((value, segment) => (value == null ? undefined : value[segment]), source);
  const message = read(messages[normalized]) ?? read(messages[DEFAULT_LOCALE]) ?? key;

  if (typeof message !== 'string') return message;

  return message.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match
  );
}

export function createTranslator(locale) {
  const normalized = normalizeLocale(locale);
  return (key, values) => translate(normalized, key, values);
}

// Traduce un aviso codificado. Si no es un código conocido (por ejemplo, un error del navegador),
// devuelve fallback para no mostrar texto técnico en otro idioma.
export function localizeCode(value, locale, fallback = '') {
  const { code, detail } = parseMessageCode(value);
  const message = translate(locale, code, { detail });
  return typeof message === 'string' && message !== code ? message : fallback;
}
