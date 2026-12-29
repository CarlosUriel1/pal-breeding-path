import { codedError } from '../messageCode.js';

const HEADER_SIZE = 12;
const MAX_UNCOMPRESSED_SIZE = 1024 * 1024 * 1024;

let oozModulePromise = null;

const magicAt = (bytes, offset, length) =>
  String.fromCharCode(...bytes.subarray(offset, offset + length));

async function getOozModule() {
  if (!oozModulePromise) {
    oozModulePromise = import('../vendor/ooz.js').then(({ default: createOozModule }) => createOozModule());
  }
  return oozModulePromise;
}

function oozDecompress(instance, data, rawSize) {
  const compressedPointer = instance._malloc(data.byteLength);
  const outputPointer = instance._malloc(rawSize + 128);
  if (!compressedPointer || !outputPointer) {
    if (compressedPointer) instance._free(compressedPointer);
    if (outputPointer) instance._free(outputPointer);
    throw codedError('save.noMemory');
  }

  try {
    instance.HEAPU8.set(data, compressedPointer);
    const result = instance._Kraken_Decompress(
      compressedPointer,
      data.byteLength,
      outputPointer,
      rawSize
    );
    if (result < 0) throw codedError('save.oodleFailed');
    return instance.HEAPU8.slice(outputPointer, outputPointer + rawSize);
  } finally {
    instance._free(compressedPointer);
    instance._free(outputPointer);
  }
}

async function inflate(bytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw codedError('save.plzUnsupported');
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_UNCOMPRESSED_SIZE) {
      await reader.cancel();
      throw codedError('save.rawTooLarge');
    }
    chunks.push(value);
  }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return output;
}

export async function decompressPalworldSave(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.byteLength < 4) throw codedError('save.empty');

  if (magicAt(bytes, 0, 4) === 'GVAS') {
    return { bytes, format: 'GVAS' };
  }

  if (bytes.byteLength < HEADER_SIZE) {
    throw codedError('save.badHeader');
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const rawSize = view.getUint32(0, true);
  const magic = magicAt(bytes, 8, 3);
  const saveType = bytes[11];

  if (!rawSize || rawSize > MAX_UNCOMPRESSED_SIZE) {
    throw codedError('save.badSize');
  }

  if (magic === 'PlM') {
    if (saveType !== 0x31) {
      throw codedError('save.unsupportedType', `PlM ${saveType}`);
    }
    const instance = await getOozModule();
    return {
      bytes: oozDecompress(instance, bytes.subarray(HEADER_SIZE), rawSize),
      format: `PlM${String.fromCharCode(saveType)}`,
    };
  }

  if (magic === 'PlZ') {
    if (saveType !== 0x31 && saveType !== 0x32) {
      throw codedError('save.unsupportedType', `PlZ ${saveType}`);
    }
    let output = await inflate(bytes.subarray(HEADER_SIZE));
    if (saveType === 0x32) output = await inflate(output);
    return { bytes: output, format: `PlZ${String.fromCharCode(saveType)}` };
  }

  if (magic === 'CNK') {
    throw codedError('save.xboxUnsupported');
  }

  throw codedError('save.unknownFormat', JSON.stringify(magic));
}

