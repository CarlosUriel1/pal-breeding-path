// Convierte los PNG de public/pals a WebP de 160 px como máximo (el doble del mayor tamaño en
// pantalla) y borra cada PNG convertido.
// Uso: node tools/optimize-icons.mjs
// Usa el Edge o Chrome ya instalado en modo headless; no necesita dependencias. Requiere Node 22+.
// Si el navegador está en otra ruta, indícala en la variable de entorno BROWSER_PATH.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ICONS = path.join(ROOT, 'public', 'pals');
const MAX_SIZE = 160;
const QUALITY = 0.88;

const browserPath = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((candidate) => candidate && fs.existsSync(candidate));

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// Se ejecuta dentro de la página: reescala un PNG y lo devuelve como WebP en base64.
const convertInPage = async (base64, maxSize, quality) => {
  const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob();
  const source = await createImageBitmap(blob);
  const scale = Math.min(1, maxSize / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', quality).split(',')[1];
};

async function openPage(profile) {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let attempt = 0; attempt < 100 && !fs.existsSync(portFile); attempt++) await wait(100);
  const [port] = fs.readFileSync(portFile, 'utf8').split('\n');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const pending = new Map();
  let nextId = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message);
    pending.delete(message.id);
  };
  return async (expression) => {
    const id = ++nextId;
    const reply = await new Promise((resolve) => {
      pending.set(id, resolve);
      socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    if (reply.error || reply.result.exceptionDetails) throw new Error(JSON.stringify(reply.error || reply.result.exceptionDetails));
    return reply.result.result.value;
  };
}

const files = fs.readdirSync(ICONS).filter((file) => file.endsWith('.png'));
if (!files.length) {
  console.log('No hay PNG por convertir en public/pals.');
  process.exit(0);
}
if (!browserPath) {
  console.error('No se encontró Edge ni Chrome. Indica su ruta en BROWSER_PATH.');
  process.exit(1);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pal-icons-'));
const browser = spawn(browserPath, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank',
], { stdio: 'ignore' });
let before = 0;
let after = 0;
try {
  const evaluate = await openPage(profile);
  for (const file of files) {
    const source = path.join(ICONS, file);
    const png = fs.readFileSync(source);
    const webp = Buffer.from(await evaluate(
      `(${convertInPage})(${JSON.stringify(png.toString('base64'))}, ${MAX_SIZE}, ${QUALITY})`
    ), 'base64');
    if (webp.subarray(8, 12).toString('latin1') !== 'WEBP') throw new Error(`El navegador no generó WebP para ${file}`);
    fs.writeFileSync(path.join(ICONS, file.replace(/\.png$/, '.webp')), webp);
    fs.rmSync(source);
    before += png.length;
    after += webp.length;
  }
} finally {
  const closed = new Promise((resolve) => { browser.once('exit', resolve); });
  browser.kill();
  await closed;
  await wait(500);
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  } catch {
    console.warn('No se pudo borrar el perfil temporal:', profile);
  }
}
console.log(`${files.length} iconos: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
