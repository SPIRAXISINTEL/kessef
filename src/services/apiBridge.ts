export type ApiTrace = {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  mode: 'live' | 'simulation';
  status: number;
  durationMs: number;
  timestamp: string;
  kafkaTopic?: string;
};

type TraceListener = (trace: ApiTrace) => void;
const listeners = new Set<TraceListener>();

export function subscribeApiTraces(fn: TraceListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emitTrace(trace: ApiTrace) {
  listeners.forEach((fn) => fn(trace));
}

export async function executeApi<T>(
  method: ApiTrace['method'],
  endpoint: string,
  requestFn: () => Promise<{ data: T }>,
  fallbackData: T,
  kafkaTopic?: string,
): Promise<{ data: T; mode: 'live' | 'simulation' }> {
  const start = performance.now();
  try {
    const res = await requestFn();
    const durationMs = Math.round(performance.now() - start);
    emitTrace({
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      method,
      endpoint,
      mode: 'live',
      status: 200,
      durationMs,
      timestamp: new Date().toLocaleTimeString('fr-FR'),
      kafkaTopic,
    });
    return { data: res.data, mode: 'live' };
  } catch {
    const durationMs = Math.round(performance.now() - start);
    emitTrace({
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      method,
      endpoint,
      mode: 'simulation',
      status: 200,
      durationMs,
      timestamp: new Date().toLocaleTimeString('fr-FR'),
      kafkaTopic,
    });
    return { data: fallbackData, mode: 'simulation' };
  }
}
