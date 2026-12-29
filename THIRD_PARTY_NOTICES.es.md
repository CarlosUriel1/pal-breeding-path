# Avisos de terceros

**Español** · [English](THIRD_PARTY_NOTICES.md)

Esta es una traducción informativa. Si hay alguna diferencia, vale la versión en inglés y el texto
original de cada licencia.

El código de esta aplicación es Copyright (C) 2026 CarlosUriel1 y se distribuye bajo la GNU GPL v3.0
(`LICENSE`). Los componentes siguientes tienen sus propios términos.

## Lector de guardados de Palworld Smart Breeder

- Origen: https://github.com/JohnnyDalvi/Palworld_Smart_Breeder
- Revisión utilizada: `cbf272afa5aadae8d01eafd1a70d7f1782fe8872`
- Archivos adaptados: `web/savparse.js`, `data/passive_name_map.json`
- Licencia: GNU GPL v3.0 (`LICENSE`)

La aplicación relaciona el resultado del lector con sus propios datos de Pals y lo ejecuta en un Web
Worker.

## ooz-wasm

- Origen: https://github.com/powzix/ooz
- Archivo incluido: `src/vendor/ooz.js`
- Uso: descompresión Kraken/Oodle de los guardados `PlM` actuales de Palworld
- Licencia: GNU GPL v3.0 o posterior, según los encabezados de los archivos de código originales
  (`LICENSES/ooz-wasm-GPL-3.0.txt`)

Se incluye ya compilado (wasm y código de enlace generados con Emscripten). No se registró la revisión
exacta cuando se incorporó; el código fuente en C++ está disponible en el repositorio original.

## Datos de PalCalc

- Origen: https://github.com/tylercamp/palcalc
- Revisión utilizada: `a24a17b10d0a7918af57bebd437dc3de6c86ca82` (base de datos v29, Palworld 1.1)
- Datos adaptados: nombres y descripciones de pasivas en inglés, español y español de México; nombres
  de Pals en español; las recetas especiales de Palworld 1.1 y los Pals añadidos en `src/data/pals.json`
- Archivos leídos: `PalCalc.Model/db.json`, `PalCalc.Model/breeding.json`
- Licencia: MIT (`LICENSES/palcalc-MIT.txt`)

## PalBreed (palbreed.com)

- Origen: https://palbreed.com/breeding-path
- Motor de crianza: `src/engine/breedingRules.js` y `src/engine/breeding.js` son una reimplementación
  independiente de las reglas de crianza observadas en el sitio (PalBreed no publica su código fuente).
  No contienen código de PalBreed.
- Datos: `src/data/pals.json` conserva solo los campos de crianza de cada Pal (rango, prioridad,
  elementos y recetas especiales), que son datos del juego publicados por Pocketpair. Los datos
  iniciales se obtuvieron a través de palbreed.com; los cambios de Palworld 1.1 proceden de PalCalc
  (consulta el apartado anterior).
- Imágenes: los 299 iconos de Pals de `public/pals/` son arte de Pocketpair obtenido de palbreed.com,
  con el tamaño reducido y convertidos a WebP.
- Licencia: PalBreed no publica ninguna.

Estos materiales no están cubiertos por la licencia GPL de este repositorio. Se usan en esta utilidad no
oficial y sin ánimo de lucro solo para identificar a los Pals y reproducir las reglas de crianza del
juego. Si tienes derechos sobre alguno de ellos y quieres que se retire o se acredite de otra forma, abre
un issue.

## Contenido del juego

Los nombres, datos e imágenes de Palworld son propiedad de Pocketpair, Inc. Se incluyen solo como
identificación en esta utilidad no oficial y sin ánimo de lucro, y no están cubiertos por la licencia de
software indicada arriba.
