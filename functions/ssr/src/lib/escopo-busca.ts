/*
 * Recorte da busca: os "Parâmetros fixados" que o CMS edita em Páginas > Busca
 * (`fixedParams` em `content/pages/search.json`). Vazio = catálogo inteiro.
 *
 * A página de busca já respeita o campo sozinha; o painel de busca do cabeçalho
 * e a vitrine da página de erro, não. Aqui os três leem do mesmo lugar.
 *
 * Na loja de demonstração entra também o recorte de `escopo-demo.ts`.
 */
import { LOJA_DEMO, escopoDemo } from '~/lib/escopo-demo';

export type EscopoBusca = Record<string, string | string[]>;

export const lerEscopoBusca = async ({ storeId, getContent }: {
  storeId?: number,
  getContent: (filename: any) => Promise<any>,
}): Promise<EscopoBusca | undefined> => {
  const pagina = await getContent('pages/search');
  const fixados = pagina?.sections
    ?.find(({ type }: { type: string }) => type === 'search-showcase')
    ?.fixedParams;
  return storeId === LOJA_DEMO ? { ...escopoDemo, ...fixados } : fixados;
};

export const queryEscopoBusca = (escopo?: EscopoBusca) => {
  return Object.entries(escopo || {}).flatMap(([campo, valor]) => {
    return [valor].flat().map((v) => `&${campo}=${encodeURIComponent(v)}`);
  }).join('');
};

/** `/s/<termo>` só existe com SSR; `/s?q=` funciona também no build estático. */
export const urlBusca = (termo: string) => `/s?q=${encodeURIComponent(termo)}`;
