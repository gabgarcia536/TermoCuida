import fs from 'node:fs/promises';
import { env } from '../config/env.js';

/**
 * Lê a configuração de alerta diretamente do disco para refletir alterações sem recompilação.
 */
export async function loadAlertaConfig(configPath = env.alertaConfigPath) {
  const raw = await fs.readFile(configPath, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Avalia o risco de calor extremo a partir de uma série cronológica diária.
 * Dias sem medição (temperatura_maxima == null) permanecem como lacunas e quebram sequências consecutivas.
 */
export function evaluateHeatAlert(dailySeries, config, codigoEstacao = null) {
  const requiredDays = Number(config?.dias_consecutivos) > 0 ? Number(config.dias_consecutivos) : 3;
  const threshold = config?.limite_temperatura_c;
  const isValidated = Boolean(config?.validado) && typeof threshold === 'number' && Number.isFinite(threshold);

  const escopo = config?.escopo;
  const foraDoEscopo = escopo && (codigoEstacao !== escopo.codigo_estacao || dailySeries.length === 0 || dailySeries.some(day => Number(day?.data_referencia?.slice(5, 7)) !== escopo.mes));
  if (foraDoEscopo) {
    return {
      validado: false, nivel: 'indisponivel', titulo: 'Referência regional indisponível', icone: 'info',
      descricao: 'A referência acadêmica provisória só se aplica à estação A621 em novembro. Não há limiar local disponível para esta estação ou período.',
      limite_temperatura_c: null, dias_consecutivos_regra: requiredDays,
      maior_sequencia_acima: 0, dias_acima_limite: 0, referencia_inmet: config.referencia_inmet,
    };
  }
  if (!isValidated) {
    return {
      validado: false,
      nivel: 'indisponivel',
      titulo: 'Alerta indisponível',
      icone: 'info',
      descricao:
        'O limite de temperatura ainda não foi validado com fonte oficial do INMET. Os dados meteorológicos continuam exibidos sem classificação de risco.',
      limite_temperatura_c: null,
      dias_consecutivos_regra: requiredDays,
      maior_sequencia_acima: 0,
      dias_acima_limite: 0,
      referencia_inmet: config?.referencia_inmet || 'https://portal.inmet.gov.br/',
    };
  }

  let currentStreak = 0;
  let maxStreak = 0;
  let totalDaysAbove = 0;

  for (const day of dailySeries) {
    if (typeof day?.temperatura_maxima === 'number' && Number.isFinite(day.temperatura_maxima)) {
      if (day.temperatura_maxima > threshold) {
        currentStreak += 1;
        totalDaysAbove += 1;
        if (currentStreak > maxStreak) {
          maxStreak = currentStreak;
        }
      } else {
        currentStreak = 0;
      }
    } else {
      // Lacuna de medição nunca é tratada como zero nem preserva sequência consecutiva.
      currentStreak = 0;
    }
  }

  const validDays = dailySeries.filter(day => typeof day?.temperatura_maxima === 'number' && Number.isFinite(day.temperatura_maxima)).length;
  if (maxStreak < requiredDays && (validDays === 0 || validDays < dailySeries.length)) {
    return {
      validado: true, nivel: 'indisponivel', titulo: 'Dados insuficientes', icone: 'info',
      descricao: 'Há lacunas de medição; não é possível excluir uma sequência de calor extremo.',
      limite_temperatura_c: threshold, dias_consecutivos_regra: requiredDays,
      maior_sequencia_acima: maxStreak, dias_acima_limite: totalDaysAbove,
      referencia_inmet: config?.referencia_inmet || 'https://portal.inmet.gov.br/',
    };
  }

  if (maxStreak >= requiredDays) {
    return {
      validado: true,
      nivel: 'vermelho',
      titulo: escopo ? 'Indicador acadêmico: calor acima da referência regional' : 'Alerta de Calor Extremo',
      icone: 'alert-octagon',
      descricao: `Temperatura máxima acima de ${threshold} °C por ${maxStreak} dias consecutivos (regra configurada: ${requiredDays} dias).`,
      limite_temperatura_c: threshold,
      dias_consecutivos_regra: requiredDays,
      maior_sequencia_acima: maxStreak,
      dias_acima_limite: totalDaysAbove,
      referencia_inmet: config?.referencia_inmet || 'https://portal.inmet.gov.br/',
    };
  }

  if (maxStreak === requiredDays - 1 && requiredDays >= 2) {
    return {
      validado: true,
      nivel: 'laranja',
      titulo: 'Atenção: Calor Persistente',
      icone: 'alert-triangle',
      descricao: `Temperatura máxima acima de ${threshold} °C por ${maxStreak} dias consecutivos; próximo ao limiar de ${requiredDays} dias.`,
      limite_temperatura_c: threshold,
      dias_consecutivos_regra: requiredDays,
      maior_sequencia_acima: maxStreak,
      dias_acima_limite: totalDaysAbove,
      referencia_inmet: config?.referencia_inmet || 'https://portal.inmet.gov.br/',
    };
  }

  if (totalDaysAbove >= 1) {
    return {
      validado: true,
      nivel: 'amarelo',
      titulo: 'Observação: Pico de Temperatura',
      icone: 'sun',
      descricao: `${totalDaysAbove} dia(s) com máxima acima de ${threshold} °C no período, sem sequência de ${requiredDays} dias consecutivos.`,
      limite_temperatura_c: threshold,
      dias_consecutivos_regra: requiredDays,
      maior_sequencia_acima: maxStreak,
      dias_acima_limite: totalDaysAbove,
      referencia_inmet: config?.referencia_inmet || 'https://portal.inmet.gov.br/',
    };
  }

  return {
    validado: true,
    nivel: 'normal',
    titulo: 'Dentro do Limite Configurado',
    icone: 'check-circle',
    descricao: `Nenhum dia no período ultrapassou ${threshold} °C.`,
    limite_temperatura_c: threshold,
    dias_consecutivos_regra: requiredDays,
    maior_sequencia_acima: 0,
    dias_acima_limite: 0,
    referencia_inmet: config?.referencia_inmet || 'https://portal.inmet.gov.br/',
  };
}
