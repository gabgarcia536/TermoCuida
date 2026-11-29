// O serviço publica o CSV horário das estações do INMET com código no cabeçalho.
export function urlCsvRecente(code) {
  return 'https://agenciasertao.com/tempo/stations-api.php?path=' + encodeURIComponent('csv/automaticas/' + code + '.csv');
}

export function lerCsvRecente(text, code) {
  const lines = text.trim().split(/\r?\n/);
  if (!lines.some(line => line.trim() === 'Codigo Estacao: ' + code)) return [];
  const index = lines.findIndex(line => line.startsWith('Data Medicao;Hora Medicao;'));
  if (index < 0) return [];
  const fields = lines[index].split(';');
  const col = name => fields.findIndex(field => field.startsWith(name));
  const max = col('TEMPERATURA MAXIMA NA HORA ANT.');
  const min = col('TEMPERATURA MINIMA NA HORA ANT.');
  const hum = col('UMIDADE RELATIVA DO AR, HORARIA');
  const instant = col('TEMPERATURA DO AR - BULBO SECO, HORARIA');
  if (max < 0 || min < 0 || hum < 0) return [];
  function number(value, lower, upper) {
    if (!value?.trim()) return null;
    const n = Number(value.trim().replace(',', '.'));
    return Number.isFinite(n) && n >= lower && n <= upper ? n : null;
  }
  const byHour = new Map();
  for (const line of lines.slice(index + 1)) {
    const f = line.split(';');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f[0]) || !/^(?:[01]\d|2[0-3])00$/.test(f[1])) continue;
    byHour.set(f[0]+f[1], {CD_ESTACAO:code, DT_MEDICAO:f[0], HR_MEDICAO:f[1],
      TEM_MAX:number(f[max],-80,65), TEM_MIN:number(f[min],-80,65),
      UMD_INS:number(f[hum],0,100), TEM_INS:number(f[instant],-80,65)});
  }
  return [...byHour.values()];
}

export async function buscarCsvRecente(code) {
  if (!/^[A-Z]\d{3}$/.test(code)) return [];
  try {
    const response = await fetch(urlCsvRecente(code), {signal:AbortSignal.timeout(6000)});
    return response.ok ? lerCsvRecente(await response.text(), code) : [];
  } catch {
    return [];
  }
}
