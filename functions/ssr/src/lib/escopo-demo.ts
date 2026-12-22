/*
 * Recorte da busca na loja de demonstração.
 *
 * A 1011 guarda o catálogo de dezesseis temas. Sem isto, a busca deste
 * mostraria produto dos outros. Em qualquer outra loja nada daqui é usado: a
 * busca cobre o catálogo inteiro, ou o que estiver em "Parâmetros fixados" no
 * CMS, em Páginas > Busca.
 */
export const LOJA_DEMO = 1011;

export const escopoDemo = {
  'categories.name': [
    'Farmacinha',
    'Cuidado contínuo',
  ],
};
