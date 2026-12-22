/*
 * Recorte da busca, lido de `content/pages/search.json` (`fixedParams`), o mesmo
 * campo que o CMS edita em Páginas > Busca.
 *
 * Existe porque uma loja pode ter no catálogo mais do que esta vitrine quer
 * mostrar. A página de busca já respeita o campo sozinha; o painel de busca do
 * cabeçalho e a vitrine da página de erro, não. Aqui os três leem do mesmo lugar.
 *
 * Campo vazio = catálogo inteiro, que é o normal numa loja com um tema só.
 */
export type EscopoBusca = Record<string, string | string[]>;

export const lerEscopoBusca = async (
  getContent: (filename: any) => Promise<any>,
): Promise<EscopoBusca | undefined> => {
  const pagina = await getContent('pages/search');
  return pagina?.sections
    ?.find(({ type }: { type: string }) => type === 'search-showcase')
    ?.fixedParams;
};

export const queryEscopoBusca = (escopo?: EscopoBusca) => {
  return Object.entries(escopo || {}).flatMap(([campo, valor]) => {
    return [valor].flat().map((v) => `&${campo}=${encodeURIComponent(v)}`);
  }).join('');
};

/** `/s/<termo>` só existe com SSR; `/s?q=` funciona também no build estático. */
export const urlBusca = (termo: string) => `/s?q=${encodeURIComponent(termo)}`;
