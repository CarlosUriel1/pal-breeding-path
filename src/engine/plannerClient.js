import { codedError } from '../messageCode.js';

let requestCounter = 0;
// El worker se conserva entre búsquedas: crearlo obliga a leer los datos y rehacer la tabla de cruces.
let idleWorker = null;

const createWorker = () => new Worker(new URL('./planner.worker.js', import.meta.url), { type: 'module' });

export function requestCollectionPlan(input, { signal, onProgress } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Planning cancelled.', 'AbortError'));
      return;
    }

    const requestId = ++requestCounter;
    const worker = idleWorker || createWorker();
    idleWorker = null;
    const finish = (callback, value, reusable = false) => {
      signal?.removeEventListener('abort', cancel);
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      // Un worker ocupado no atiende mensajes, así que cancelar exige terminarlo.
      if (reusable && !idleWorker) idleWorker = worker;
      else worker.terminate();
      callback(value);
    };
    const cancel = () => finish(reject, new DOMException('Planning cancelled.', 'AbortError'));

    worker.onmessage = ({ data }) => {
      if (data?.requestId !== requestId) return;
      if (data.type === 'progress') {
        onProgress?.(data.progress);
        return;
      }
      if (data.type === 'result') finish(resolve, data.result, true);
      else if (data.type === 'error') finish(reject, new Error(data.message || 'planner.failed'), true);
    };
    worker.onerror = () => finish(reject, codedError('planner.stopped'));
    worker.onmessageerror = () => finish(reject, codedError('planner.unreadable'));
    signal?.addEventListener('abort', cancel, { once: true });
    worker.postMessage({ type: 'plan', requestId, input });
  });
}
