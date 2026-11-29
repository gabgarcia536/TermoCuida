import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { env } from '../config/env.js';

const tabelas = new Set(['estacoes', 'municipios', 'temperaturas', 'populacao_idosa']);
const nomeSQL = nome => '"' + nome.replaceAll('"', '""') + '"';
const valorSQL = valor => typeof valor === 'boolean' ? Number(valor) : valor ?? null;

// Implementa as operações que os quatro serviços usam também no PostgreSQL.
class Consulta {
  constructor(db, tabela) {
    if (!tabelas.has(tabela)) throw Error('Tabela desconhecida');
    this.db = db;
    this.tabela = nomeSQL(tabela);
    this.filtros = [];
    this.valores = [];
    this.ordem = '';
    this.janela = '';
  }

  select(colunas, opcoes = {}) {
    this.contar = opcoes.count === 'exact' && opcoes.head;
    if (colunas !== '*' && !this.contar) throw Error('Seleção não suportada');
    return this;
  }

  filtro(coluna, operador, valor) {
    this.filtros.push(nomeSQL(coluna) + operador + '?');
    this.valores.push(valorSQL(valor));
    return this;
  }

  eq(coluna, valor) { return this.filtro(coluna, '=', valor); }
  lte(coluna, valor) { return this.filtro(coluna, '<=', valor); }

  order(coluna, {ascending}) {
    this.ordem = ' ORDER BY ' + nomeSQL(coluna) + (ascending ? ' ASC' : ' DESC');
    return this;
  }

  range(inicio, fim) {
    this.janela = ' LIMIT ? OFFSET ?';
    this.valores.push(fim - inicio + 1, inicio);
    return this;
  }
  limit(quantidade) { return this.range(0, quantidade - 1); }
  maybeSingle() { this.unico = true; return this; }

  executar() {
    const campos = this.contar ? 'count(*) AS total' : '*';
    const onde = this.filtros.length ? ' WHERE ' + this.filtros.join(' AND ') : '';
    const sql = 'SELECT ' + campos + ' FROM ' + this.tabela + onde + this.ordem + this.janela;
    const linhas = this.db.prepare(sql).all(...this.valores);
    if (this.contar) return {count: linhas[0].total, error: null};
    return {data: this.unico ? linhas[0] ?? null : linhas, error: null};
  }

  then(resolve, reject) { return Promise.resolve().then(() => this.executar()).then(resolve, reject); }

  upsert(dados, {onConflict}) {
    const linhas = Array.isArray(dados) ? dados : [dados];
    if (!linhas.length) return {error: null};
    const chaves = onConflict.split(',');
    const campos = Object.keys(linhas[0]);
    const atualizar = campos.filter(c => !chaves.includes(c)).map(c => nomeSQL(c) + '=excluded.' + nomeSQL(c));
    const sql = 'INSERT INTO ' + this.tabela + '(' + campos.map(nomeSQL).join(',') + ') VALUES (' +
      campos.map(() => '?').join(',') + ') ON CONFLICT(' + chaves.map(nomeSQL).join(',') + ') DO UPDATE SET ' + atualizar.join(',');
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const gravar = this.db.prepare(sql);
      for (const linha of linhas) gravar.run(...campos.map(c => valorSQL(linha[c])));
      this.db.exec('COMMIT');
      return {error: null};
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
}

export function abrirSQLite(arquivo) {
  const db = new DatabaseSync(arquivo);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; BEGIN IMMEDIATE;');
  try {
    if (!db.prepare('PRAGMA user_version').get().user_version) {
      const pasta = join(env.projectRoot, 'termocuida_banco_sql');
      db.exec(readFileSync(join(pasta, 'estrutura_sqlite.sql'), 'utf8'));
      // A carga já versionada serve aos dois bancos. A transação externa inclui esquema e carga.
      const carga = readFileSync(join(pasta, 'carga_real.sql'), 'utf8')
        .replace(/^begin;|^commit;/gim, '').replaceAll('insert into public.', 'insert into ');
      db.exec(carga);
      db.exec('PRAGMA user_version=1');
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    db.close();
    throw error;
  }
  return {from: tabela => new Consulta(db, tabela), close: () => db.close()};
}
