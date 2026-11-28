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

export async function checkHealth(): Promise<HealthResult> {
  const rawBaseUrl = import.meta.env.VITE_API_URL?.trim() ?? '';
  const baseUrl = rawBaseUrl.replace(/\/+$/, '');
  const startedAt = performance.now();

  if (!baseUrl) {
    return {
      ok: false,
      apiOk: false,
      databaseOk: false,
      elapsedMs: 0,
      message: 'Variável de ambiente VITE_API_URL não configurada.',
    };
  }

  try {
    const response = await fetch(`${baseUrl}/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const elapsedMs = Math.round(performance.now() - startedAt);
    const data = (await response.json()) as HealthPayload;

    const apiOk = data.api === 'ok';
    const databaseOk = response.ok && data.database === 'ok';

    if (apiOk && databaseOk) {
      return {
        ok: true,
        apiOk: true,
        databaseOk: true,
        elapsedMs,
        message: 'API OK · Banco OK',
      };
    }

    return {
      ok: false,
      apiOk,
      databaseOk: false,
      elapsedMs,
      message: apiOk
        ? 'API respondeu, mas o banco de dados está indisponível (HTTP 503).'
        : 'Resposta inesperada do endpoint /health.',
    };
  } catch {
    const elapsedMs = Math.round(performance.now() - startedAt);
    return {
      ok: false,
      apiOk: false,
      databaseOk: false,
      elapsedMs,
      message: 'Não foi possível conectar à API. Verifique a URL ou o CORS.',
    };
  }
}
