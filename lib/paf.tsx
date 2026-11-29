import React, { useEffect, useState } from 'react';

/**
 * UF do PAF-NFC-e da filial logada (sys_empresas.paf_uf, devolvida pelo /api/user). null = a filial não usa PAF;
 * undefined = ainda não se sabe (sem login, offline ou erro), e aí a tela mostra o que o PAF pede: na dúvida, PAF ligado.
 */
type PafUf = string | null | undefined;

let cache: Promise<PafUf> | null = null;
const ouvintes = new Set<() => void>();

const ler = () =>
  (cache ??= fetch('/api/user')
    .then((r) => (r.ok ? r.json() : null))
    .then((u: any): PafUf => (u && 'pafUf' in u ? u.pafUf : undefined))
    .catch((): PafUf => undefined)
    .then((uf) => {
      if (uf === undefined) cache = null; // sem resposta: tenta de novo na próxima leitura
      return uf;
    }));

/** Chamado no login: outra filial sem recarregar a página (as telas abertas releem) */
export const esquecerPaf = () => {
  cache = null;
  ouvintes.forEach((f) => f());
};

export function usePafUf(): PafUf {
  const [uf, setUf] = useState<PafUf>(undefined);
  useEffect(() => {
    let vivo = true;
    const atualizar = () => void ler().then((v) => vivo && setUf(v));
    atualizar();
    ouvintes.add(atualizar);
    return () => {
      vivo = false;
      ouvintes.delete(atualizar);
    };
  }, []);
  return uf;
}

/** Mostra o conteúdo só quando a filial usa (ou pode usar) o PAF: some só quando se sabe que não usa */
export const SoComPaf: React.FC<{ children: React.ReactNode }> = ({ children }) => (usePafUf() === null ? null : <>{children}</>);
