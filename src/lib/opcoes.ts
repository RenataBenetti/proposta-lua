export interface ItemComOpcao {
  opcao?: string | null;
}

export interface GrupoOpcao<T> {
  nome: string;
  itens: T[];
  total: number;
}

/**
 * Itens sem opção valem para todas as opções; itens com opção valem só para ela.
 * Devolve null quando a proposta não usa opções (comportamento de sempre).
 */
export function agruparOpcoes<T extends ItemComOpcao>(
  itens: T[],
  valor: (item: T) => number,
): GrupoOpcao<T>[] | null {
  const nomes: string[] = [];
  for (const item of itens) {
    const nome = item.opcao?.trim();
    if (nome && !nomes.includes(nome)) nomes.push(nome);
  }
  if (nomes.length === 0) return null;

  const comuns = itens.filter((i) => !i.opcao?.trim());
  return nomes.map((nome) => {
    const lista = [...comuns, ...itens.filter((i) => i.opcao?.trim() === nome)];
    return { nome, itens: lista, total: lista.reduce((t, i) => t + valor(i), 0) };
  });
}

/** Total salvo na proposta: soma simples, ou a menor opção quando há opções ("a partir de"). */
export function totalDaProposta<T extends ItemComOpcao>(
  itens: T[],
  valor: (item: T) => number,
): number {
  const grupos = agruparOpcoes(itens, valor);
  if (!grupos) return itens.reduce((t, i) => t + valor(i), 0);
  return Math.min(...grupos.map((g) => g.total));
}
