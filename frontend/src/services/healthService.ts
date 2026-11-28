export interface HealthResult {
  ok: boolean;
  apiOk: boolean;
  databaseOk: boolean;
  elapsedMs: number;
  message: string;
}

interface HealthPayload {
  status?: string;
  api?: string;
  database?: string;
}

function buildFailureResult(message: string, elapsedMs: number, apiOk = false): HealthResult {
  return {
    ok: false,
    apiOk,
    databaseOk: false,
    elapsedMs,
    message,
  };
}

function parseHealthResponse(
  responseOk: boolean,
  data: HealthPayload,
  elapsedMs: number,
): HealthResult {
  const apiOk = data.api === 'ok';
  const databaseOk = responseOk && data.database === 'ok';

  if (apiOk && databaseOk) {
    return {
      ok: true,
      apiOk: true,
      databaseOk: true,
      elapsedMs,
      message: 'API OK · Banco OK',
    };
  }

  const errorMessage = apiOk
    ? 'API respondeu, mas o banco de dados está indisponível (HTTP 503).'
    : 'Resposta inesperada do endpoint /health.';

  return buildFailureResult(errorMessage, elapsedMs, apiOk);
}

export async function checkHealth(): Promise<HealthResult> {
  const baseUrl = (import.meta.env.VITE_API_URL?.trim() ?? '').replace(/\/+$/, '');
  const startedAt = performance.now();

  if (!baseUrl) {
    return buildFailureResult('Variável de ambiente VITE_API_URL não configurada.', 0);
  }

  try {
    const response = await fetch(`${baseUrl}/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const elapsedMs = Math.round(performance.now() - startedAt);
    const data = (await response.json()) as HealthPayload;

    return parseHealthResponse(response.ok, data, elapsedMs);
  } catch {
    const elapsedMs = Math.round(performance.now() - startedAt);
    return buildFailureResult(
      'Não foi possível conectar à API. Verifique a URL ou o CORS.',
      elapsedMs,
    );
  }
}
