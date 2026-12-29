// Los avisos que nacen en los workers y en el almacenamiento viajan como código ("save.tooLarge" o
// "save.unknownFormat|XYZ") y localizeCode (i18n.js) los traduce al idioma activo al mostrarlos.
const SEPARATOR = '|';

export const messageCode = (code, detail) => (detail == null ? code : `${code}${SEPARATOR}${detail}`);

export const codedError = (code, detail) => new Error(messageCode(code, detail));

export function parseMessageCode(value) {
  const [code, ...detail] = String(value || '').split(SEPARATOR);
  return { code, detail: detail.join(SEPARATOR) };
}
