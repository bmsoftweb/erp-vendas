// Login: "Manter Conectado", último usuário e senha lembrada (cifrada pelo servidor; o navegador guarda só o lembrete).
const P = 'vendas_';

/** O acesso ao storage pode lançar exceção (modo privado, bloqueio de cookies) */
function seguro<T>(fn: () => T, padrao: T): T {
  try {
    return fn();
  } catch {
    return padrao;
  }
}

/** Última escolha do "Manter Conectado" (o toggle do login começa nela) */
export const manterConectado = () => seguro(() => localStorage.getItem(P + 'manter') === '1', false);
export const escolherManter = (v: boolean) => seguro(() => localStorage.setItem(P + 'manter', v ? '1' : '0'), undefined);

/** Último usuário que entrou neste navegador */
export const ultimoLogin = () => seguro(() => localStorage.getItem(P + 'ultimo_login') || '', '');
export const guardarLogin = (login: string) => seguro(() => localStorage.setItem(P + 'ultimo_login', login), undefined);

/** Senha lembrada: o que o servidor devolve no login (a senha cifrada, presa ao login). O login manda isto no lugar da senha. */
export const lembreteDe = (login: string): string =>
  seguro(() => {
    const l = JSON.parse(localStorage.getItem(P + 'lembrete') || 'null') as { login: string; lembrete: string } | null;
    return l && l.login === login.trim().toLowerCase() ? l.lembrete : '';
  }, '');

export function guardarLembrete(login: string, lembrete: string | null) {
  seguro(() => {
    localStorage.removeItem('vendas_lembrar_login'); // "Lembrar neste dispositivo" antigo (senha só em base64)
    if (lembrete) localStorage.setItem(P + 'lembrete', JSON.stringify({ login: login.trim().toLowerCase(), lembrete }));
    else localStorage.removeItem(P + 'lembrete');
  }, undefined);
}
