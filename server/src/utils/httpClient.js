/**
 * Cliente HTTP compartilhado para chamadas oficiais ao INMET e ao IBGE.
 * Envia User-Agent explícito (exigência observada na API do INMET) e aplica timeout.
 */
export async function fetchJsonWithStatus(url, { timeoutMs = 15000, headers = {} } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'TermoCuida/1.0 (Projeto Academico Vigilancia em Saude)',
        Accept: 'application/json, text/plain, */*',
        ...headers,
      },
    });

    if (response.status === 204) {
      return { ok: false, status: 204, empty: true, data: null, error: 'HTTP 204 No Content' };
    }

    const rawText = await response.text();
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        empty: rawText.length === 0,
        data: null,
        error: `HTTP ${response.status}: ${rawText.slice(0, 120)}`,
      };
    }

    if (!rawText.trim()) {
      return { ok: false, status: response.status, empty: true, data: null, error: 'Resposta vazia' };
    }

    try {
      const parsed = JSON.parse(rawText);
      return { ok: true, status: response.status, empty: false, data: parsed, error: null };
    } catch {
      return {
        ok: false,
        status: response.status,
        empty: false,
        data: null,
        error: `Resposta não-JSON: ${rawText.slice(0, 120)}`,
      };
    }
  } catch (err) {
    return {
      ok: false,
      status: 0,
      empty: true,
      data: null,
      error: err.name === 'AbortError' ? 'Timeout na requisição oficial' : err.message,
    };
  } finally {
    clearTimeout(timer);
  }
}
