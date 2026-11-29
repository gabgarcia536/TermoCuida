export interface Estado {
  id: number;
  sigla: string;
  nome: string;
}

export interface Municipio {
  codigo_ibge: number;
  nome: string;
  uf: string;
  latitude: number | null;
  longitude: number | null;
  codigo_estacao?: string | null;
}

export interface Estacao {
  codigo_estacao: string;
  nome: string;
  uf: string;
  latitude: number;
  longitude: number;
  situacao: string | null;
  entidade: string | null;
  tipo: string | null;
  distancia_km: number;
}

export interface RegistroTemperaturaDiaria {
  data_referencia: string;
  fuso_horario: string;
  temperatura_maxima: number | null;
  temperatura_minima: number | null;
  umidade_media: number | null;
  registros_validos: number;
  sem_medicao: boolean;
}

export interface AlertaCalor {
  validado: boolean;
  nivel: 'indisponivel' | 'normal' | 'amarelo' | 'laranja' | 'vermelho';
  titulo: string;
  icone: string;
  descricao: string;
  limite_temperatura_c: number | null;
  dias_consecutivos_regra: number;
  dias_vermelho: number;
  maior_sequencia_acima: number;
  dias_acima_limite: number;
  referencia_inmet: string;
  referencia_local?: string;
  limites_mensais?: Record<string, number | null>;
}

export interface TemperaturasResponse {
  ok: boolean;
  disponivel: boolean;
  codigo_estacao?: string;
  coletado_em?: string | null;
  data_coleta?: string | null;
  ultima_observacao?: {instante_utc:string; temperatura_c:number; umidade_pct:number | null} | null;
  janela_solicitada?: { inicio: string; fim: string };
  periodo_exibido?: { inicio: string; fim: string } | null;
  serie_7_dias: RegistroTemperaturaDiaria[];
  alerta: AlertaCalor;
  fonte?: string;
  data_referencia?: string;
  modo_offline?: boolean;
  aviso_offline?: string | null;
  erro?: string;
}

export interface PopulacaoResponse {
  ok: boolean;
  disponivel: boolean;
  codigo_ibge: number;
  municipio_nome?: string;
  ano_referencia: number;
  populacao_total?: number;
  populacao_60_mais?: number;
  proporcao_idosos?: number;
  faixas_etarias?: Array<{ codigo: string; faixa: string; populacao: number }>;
  fonte?: string;
  data_referencia?: string;
  modo_offline?: boolean;
  aviso_offline?: string | null;
  aviso_metodologico?: string;
  erro?: string;
}

export interface HistoricoAno {
  ano: number;
  dias_registrados: number;
  dias_avaliados: number;
  dias_no_ano: number;
  cobertura_percentual: number;
  historico_incompleto: boolean;
  data_inicial: string;
  data_final: string;
  dias_calor_extremo: number | null;
  limite_utilizado_c: number | null;
}

export interface HistoricoAnualResponse {
  ok: boolean;
  disponivel: boolean;
  codigo_estacao?: string;
  anos: HistoricoAno[];
  alerta_validado?: boolean;
  fonte?: string;
  data_referencia?: string;
  modo_offline?: boolean;
  aviso_offline?: string | null;
  erro?: string;
}

export interface PainelResponse {
  ok: boolean;
  municipio: Municipio;
  estacao: Estacao | null;
  estacao_automatica: Estacao | null;
  estacoes_proximas: Estacao[];
  temperaturas: TemperaturasResponse;
  populacao: PopulacaoResponse;
  historico_anual: HistoricoAnualResponse;
}

export interface SobreResponse {
  ok: boolean;
  alerta_config: {
    validado: boolean;
    acrescimo_normal_c?: number;
    dias_consecutivos: number;
    referencia_inmet?: string;
    observacao?: string;
  } | null;
  amostras: {
    data_referencia_geral: string;
    arquivos: Array<{
      id: string;
      arquivo: string;
      fonte: string;
      url: string;
      data_coleta: string;
      escopo?: string;
    }>;
  } | null;
  fontes_oficiais: Array<{
    nome: string;
    url: string;
    acesso: string;
  }>;
}
