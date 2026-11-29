"""Importa o histórico diário de cada estação do ZIP anual oficial do INMET."""
import argparse, csv, datetime as dt, io, json, re, unicodedata, zipfile
from pathlib import Path

def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.upper()) if not unicodedata.combining(c)).strip()

def num(s):
    try:
        x=float(s.strip().replace(',','.'))
        return x if -80 <= x <= 65 else None
    except (ValueError,AttributeError):
        return None

def parse_station(z, name):
    match=re.search(r'_([A-Z]\d{3})_',Path(name).name.upper())
    if not match: return None
    code=match.group(1)
    with z.open(name) as raw, io.TextIOWrapper(raw, encoding='latin-1') as f:
        reader=csv.reader(f,delimiter=';')
        header=None
        for line in reader:
            if line and norm(line[0]).startswith('DATA') and len(line)>10 and any('TEMPERATURA' in norm(x) for x in line):
                header=[norm(x) for x in line]; break
        if not header: return None
        def col(*parts):
            return next((i for i,h in enumerate(header) if all(p in h for p in parts)),None)
        ix=col('TEMPERATURA','MAXIMA','HORA'); iy=col('TEMPERATURA','MINIMA','HORA'); iu=col('UMIDADE','RELATIVA','HORARIA')
        if ix is None or iy is None: return None
        dates={}
        def val(row,i): return row[i] if i is not None and i<len(row) else ''
        for row in reader:
            if len(row)<2: continue
            try: date=dt.date.fromisoformat(row[0].strip().replace('/','-'))
            except ValueError: continue
            hour=re.sub(r'\D','',row[1])[:2]
            if len(hour)!=2 or not 0<=int(hour)<24: continue
            hi,lo=num(val(row,ix)),num(val(row,iy))
            if hi is None: continue
            try:
                rh=float(val(row,iu).replace(',','.'))
                if not 0<=rh<=100: rh=None
            except ValueError: rh=None
            dates.setdefault(date,{})[hour]=(hi,lo,rh)
        if not dates: return None
        out=[]
        for date, hours in sorted(dates.items()):
            if not hours: continue
            h=list(hours.values()); lows=[v[1] for v in h if v[1] is not None]; humid=[v[2] for v in h if v[2] is not None]
            out.append(dict(data_referencia=date.isoformat(),fuso_horario='UTC',temperatura_maxima=max(v[0] for v in h),temperatura_minima=min(lows) if lows else None,umidade_media=round(sum(humid)/len(humid),4) if humid else None,registros_validos=len(h)))
        return code,out

def main():
    ap=argparse.ArgumentParser(); ap.add_argument('zip'); ap.add_argument('--ano',type=int,required=True); ap.add_argument('--output',default='data/temperaturas_nacionais_inmet.json'); args=ap.parse_args()
    stations={}
    with zipfile.ZipFile(args.zip) as z:
        for name in z.namelist():
            if not name.lower().endswith('.csv'): continue
            result=parse_station(z,name)
            if result:
                code,rows=result
                rows=[r for r in rows if r['data_referencia'].startswith(str(args.ano))]
                if rows:
                    stations.setdefault(code, []).extend(rows)
    # Não publicar um arquivo vazio ou uma amostra local fingindo cobertura nacional.
    if len(stations)<100: raise SystemExit(f'Cobertura insuficiente: {len(stations)} estações')
    compact={}
    for code, rows in stations.items():
        by_date={}
        for r in rows:
            date=r['data_referencia']
            item=[date,r['temperatura_maxima'],r['temperatura_minima'],r['umidade_media'],r['registros_validos']]
            if date not in by_date or item[4] > by_date[date][4]:
                by_date[date]=item
        compact[code]=[by_date[d] for d in sorted(by_date)]
    dates=[row[0] for rows in compact.values() for row in rows]
    payload=dict(formato='termocuida-diario-v1',fonte=f'https://portal.inmet.gov.br/uploads/dadoshistoricos/{args.ano}.zip',
                 data_coleta=dt.datetime.now(dt.timezone.utc).date().isoformat(), ano=args.ano,
                 periodo_acervo=dict(inicio=min(dates),fim=max(dates)),estacoes=compact)
    destination=Path(args.output)
    if destination.exists():
        previous=json.loads(destination.read_text(encoding='utf-8'))
        for code, old in previous.get('estacoes',{}).items():
            new_dates={r[0] for r in compact.get(code,[])}
            old_dates={r[0] if isinstance(r,list) else r['data_referencia'] for r in old}
            if not old_dates.issubset(new_dates):
                raise SystemExit(f'Arquivo de entrada incompleto: perderia datas da estação {code}.')
    Path(args.output).write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    print('Estações:',len(compact),'dias:',len(dates),'última data:',max(dates))
if __name__=='__main__': main()
