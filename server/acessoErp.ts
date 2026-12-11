import type { Request, Response } from 'express';
import { getIronSession } from 'iron-session';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { sessionOptions, SessionData } from './session.js';
import { masterPool, dbConfig } from './db.js';

// Login do ERP, usado pela tela de login (/api/login) e pela entrada vinda do Master (/api/entrar):
// sys_usuarios.login + senha_hash (bcrypt; aceita legado texto/md5/sha e converte; senha vazia = primeiro acesso)
const EMPRESA_PADRAO = Number(process.env.ID_EMPRESA) || 1;

const VALIDADE_MANTER = 30 * 24 * 60 * 60; // "Manter Conectado": sessão de 30 dias (s)
const CHAVE_LEMBRETE = crypto.createHash('sha256').update(`bmvendas-lembrete:${process.env.SESSION_SECRET}`).digest();

/**
 * Senha lembrada no login (o navegador embutido não tem cofre de senhas): a senha cifrada aqui (AES-256-GCM), presa ao
 * login. O navegador guarda só isto, que só serve para entrar neste app com esse login.
 */
export function cifrarLembrete(login: string, senha: string): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', CHAVE_LEMBRETE, iv);
  const dados = Buffer.concat([c.update(`lembrete:${login.trim().toLowerCase()}:${senha}`, 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), dados]).toString('base64url');
}

/** A senha do lembrete, se ele for deste login; senão null */
export function abrirLembrete(login: string, lembrete: string): string | null {
  try {
    const b = Buffer.from(lembrete, 'base64url');
    const d = crypto.createDecipheriv('aes-256-gcm', CHAVE_LEMBRETE, b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    const t = Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
    const prefixo = `lembrete:${login.trim().toLowerCase()}:`;
    return t.startsWith(prefixo) ? t.slice(prefixo.length) : null;
  } catch {
    return null;
  }
}

const ehBcrypt = (hash: string) => /^\$2[aby]\$/.test(hash);

function senhaConfere(digitada: string, gravada: string): boolean {
  if (!gravada.trim()) return false;
  if (ehBcrypt(gravada)) {
    try {
      if (bcrypt.compareSync(digitada, gravada)) return true;
    } catch {
      // segue para os demais formatos
    }
  }
  if (digitada === gravada) return true;
  return ['md5', 'sha256', 'sha1'].some((alg) => crypto.createHash(alg).update(digitada).digest('hex') === gravada.toLowerCase());
}

const SQL_USUARIO = `
  SELECT u.id, u.login, u.senha_hash, u.empresa_id,
         (SELECT p.nome FROM sys_perfis p WHERE p.id = u.perfil_id) AS perfil
    FROM sys_usuarios u
   WHERE u.ativo = 1 AND LOWER(TRIM(u.login)) = ? LIMIT 1`;

// edicao 'lite' (sys_grupos.config, marcada no Master em Grupos): o grupo usa o BM-ERP Lite (erp-all-in-one), não os módulos
const SQL_FILIAL = `
  SELECT e.id, COALESCE(NULLIF(e.nome_fantasia, ''), e.razao_social) AS nome, e.grupo_id, g.nome AS grupo_nome,
         JSON_UNQUOTE(JSON_EXTRACT(IF(JSON_VALID(g.config), g.config, '{}'), '$.edicao')) AS edicao
    FROM sys_empresas e LEFT JOIN sys_grupos g ON g.id = e.grupo_id`;

export type Filial = { id: number; nome: string; grupo_id: number; grupo_nome: string | null; edicao: string | null };

/** Erro de acesso: a mensagem vai para o usuário */
export class ErroAcesso extends Error {
  constructor(public status: number, mensagem: string) {
    super(mensagem);
  }
}

/**
 * Filiais em que o usuário pode entrar (sys_usuarios_empresas). Sem nenhuma: a empresa do próprio usuário
 * quando ela existe em sys_empresas (a 0 é a de demonstração); senão, a padrão do .env.
 */
async function filiaisDo(u: any): Promise<Filial[]> {
  const [lista]: any = await masterPool.query(
    `${SQL_FILIAL} JOIN sys_usuarios_empresas ue ON ue.empresa_id = e.id WHERE ue.usuario_id = ? AND COALESCE(e.ativo, 1) = 1 ORDER BY e.id`,
    [u.id],
  );
  if (lista.length) return lista;
  const [propria]: any = await masterPool.query(`${SQL_FILIAL} WHERE e.id = ?`, [u.empresa_id]);
  if (propria.length) return propria;
  const [padrao]: any = await masterPool.query(`${SQL_FILIAL} WHERE e.id = ?`, [EMPRESA_PADRAO]);
  return padrao;
}

/** Confere usuário e senha (grava a senha no primeiro acesso) e devolve o usuário e as filiais liberadas */
export async function autenticar(login: string, senha: string): Promise<{ u: any; filiais: Filial[] }> {
  if (!login) throw new ErroAcesso(400, 'Informe o seu usuário.');
  const [rows]: any = await masterPool.query(SQL_USUARIO, [login.toLowerCase()]);
  if (!rows.length) throw new ErroAcesso(401, `O usuário "${login}" não foi localizado ou está inativo.`);

  const u = rows[0];
  const gravada = String(u.senha_hash ?? '');
  if (!gravada.trim() || gravada.toUpperCase() === 'NULL') {
    // Senha em branco no banco = primeiro acesso: grava o que foi digitado em bcrypt
    if (senha.trim().length < 4) throw new ErroAcesso(401, 'Primeiro acesso: defina uma senha com pelo menos 4 caracteres.');
    await masterPool.query('UPDATE sys_usuarios SET senha_hash = ? WHERE id = ?', [bcrypt.hashSync(senha, 10), u.id]);
  } else {
    if (!senhaConfere(senha, gravada)) throw new ErroAcesso(401, 'Usuário/senha inválido(s).');
    // Senha em formato legado passa para bcrypt
    if (!ehBcrypt(gravada)) await masterPool.query('UPDATE sys_usuarios SET senha_hash = ? WHERE id = ?', [bcrypt.hashSync(senha, 10), u.id]).catch(() => {});
  }
  const todas = await filiaisDo(u);
  const filiais = todas.filter((f) => f.edicao !== 'lite');
  if (todas.length && !filiais.length) throw new ErroAcesso(403, 'Sua empresa usa o BM-ERP Lite: entre por ele.');
  if (!filiais.length) throw new ErroAcesso(403, 'Nenhuma empresa liberada para este usuário.');
  return { u, filiais };
}

/** Abre a sessão do vendas na filial escolhida */
export async function abrirSessao(req: Request, res: Response, u: any, f: Filial, manter = false) {
  await masterPool.query('UPDATE sys_usuarios SET ultimo_acesso = NOW() WHERE id = ?', [u.id]).catch(() => {});
  const session = await getIronSession<SessionData>(req, res, manter ? { ...sessionOptions, ttl: VALIDADE_MANTER } : sessionOptions);
  session.userId = Number(u.id);
  session.userName = String(u.login);
  session.empresaId = Number(f.id);
  session.empresaNome = f.nome || `Empresa ${f.id}`;
  session.grupoId = Number(f.grupo_id);
  session.grupoNome = f.grupo_nome || `Grupo ${f.grupo_id}`;
  session.perfil = u.perfil || '';
  // ponytail: o ERP não tem o papel super/admin/operador do estoque antigo; todo usuário ativo entra como admin
  session.role = 'admin';
  session.isLoggedIn = true;
  session.dbConfig = dbConfig;
  await session.save();
  return session;
}

/**
 * UF do PAF-NFC-e que a filial segue (sys_empresas.paf_uf; null = não usa PAF). Cada estado tem os seus requisitos;
 * hoje só o de SC é atendido. Lida a cada chamada: a troca no Master vale na hora, sem novo login.
 */
export async function pafUf(empresaId: number): Promise<string | null> {
  const [[e]]: any = await masterPool.query('SELECT paf_uf FROM sys_empresas WHERE id = ?', [empresaId]).catch((err: any) => {
    // Antes do script extras/2026-11-29_sys_empresas_paf_uf.sql do erp-pdv: o PAF de SC continua ligado, como era
    if (err?.code === 'ER_BAD_FIELD_ERROR') return [[{ paf_uf: 'SC' }]];
    throw err;
  });
  return e?.paf_uf ? String(e.paf_uf).toUpperCase() : null;
}
