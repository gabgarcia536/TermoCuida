import type { Estado, Municipio, PainelResponse, SobreResponse } from '../types/api';

const API_BASE = '/api';

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`);
  const data = (await response.json()) as T & { erro?: string };
  if (!response.ok && !('ok' in (data as object))) {
    throw new Error(data.erro || `Erro HTTP ${response.status}`);
  }
  return data;
}

export function getEstados() {
  return fetchApi<{
    estados: Estado[];
    fonte: string;
    data_referencia: string;
    modo_offline: boolean;
    aviso_offline: string | null;
  }>('/estados');
}

export function getMunicipios(uf: string) {
  return fetchApi<{
    ok: boolean;
    municipios: Municipio[];
    fonte: string;
    data_referencia: string;
    modo_offline: boolean;
    aviso_offline: string | null;
    erro?: string;
  }>(`/municipios?uf=${encodeURIComponent(uf)}`);
}

export function getPainelMunicipio(codigoIbge: number, estacaoCodigo?: string) {
  const query = estacaoCodigo ? `?estacao=${encodeURIComponent(estacaoCodigo)}` : '';
  return fetchApi<PainelResponse>(`/municipios/${codigoIbge}/painel${query}`);
}

export function getSobreDados() {
  return fetchApi<SobreResponse>('/sobre');
}
