/*
 * Especificação de produto nos cards, lida do cadastro.
 *
 * O `search/v1`, que alimenta vitrine e busca, NÃO devolve `specifications`.
 * Sem isto o card só conseguiria mostrar um texto fixo — e texto fixo num card
 * mente: diz a mesma coisa de produtos diferentes.
 *
 * Dois caminhos para o mesmo dado:
 *
 *   - Vitrine renderizada no servidor: `anexarSpecs` (em `_Sections.astro`)
 *     busca as specs de todas as prateleiras da página em UMA requisição e as
 *     entrega junto com os produtos. O dado já sai no HTML.
 *   - Produto que só aparece no cliente (busca, filtro, relacionados):
 *     `useSpecs` enfileira o id e um debounce curto dispara uma requisição
 *     para o lote inteiro.
 *
 * Card sem spec cadastrada não mostra a linha. Nunca há valor de reserva.
 */
import type { Products } from '@cloudcommerce/api/types';
import api from '@cloudcommerce/api';
import { useDebounceFn } from '@vueuse/core';
import { computed, onMounted } from 'vue';

export type Specs = NonNullable<Products['specifications']>;

type ComSpecs = { _id?: string, specifications?: Specs };

/* Mesma normalização do cadastro: minúsculo e sem acento. */
export const valorSpec = (texto: string) => {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
};

/*
 * Link para uma listagem já filtrada por especificação.
 *
 * O formato `f\<campo>` é o que a vitrine de busca lê da URL no cliente — um
 * `?specifications.x.value=` solto é ignorado. Use a página de uma categoria
 * (`/fixacao`) ou a busca (`/s`), nunca `/s/<termo>`: no build estático essa
 * rota não existe.
 */
export const urlFiltro = (pagina: string, filtros: Record<string, string>) => {
  const query = Object.entries(filtros).map(([chave, valor]) => {
    return `f%5Cspecifications.${chave}.value=${encodeURIComponent(valorSpec(valor))}`;
  });
  return `${pagina}?${query.join('&')}`;
};

export const listaSpec = (specs: Specs | null | undefined, chave: string) => {
  return (specs?.[chave] || []).map(({ text }) => text).filter(Boolean) as string[];
};

export const textoSpec = (
  specs: Specs | null | undefined,
  chave: string,
  separador = ', ',
) => listaSpec(specs, chave).join(separador);

/* Primeiro número do texto: "30 doses" → 30, "1,2 g" → 1.2, "2.000 UI" → 2000. */
export const numeroSpec = (specs: Specs | null | undefined, chave: string) => {
  const [numero] = textoSpec(specs, chave).match(/\d[\d.,]*/) || [];
  if (!numero) return 0;
  return Number(numero.replace(/\.(?=\d{3})/g, '').replace(',', '.')) || 0;
};

/*
 * Peso ou volume em unidade-base (g ou ml), para preço por quilo/litro/100 g.
 * Só aceita medida simples: "12 × 85 g" devolve 0 e o card omite a linha.
 */
export const medidaSpec = (specs: Specs | null | undefined, chave: string) => {
  const [, numero, unidade] = textoSpec(specs, chave)
    .match(/^([\d.,]+)\s*(kg|g|ml|l|litros?)$/i) || [];
  if (!numero) return null;
  const valor = Number(numero.replace(/\.(?=\d{3})/g, '').replace(',', '.'));
  if (!valor) return null;
  const isVolume = /^(ml|l)/i.test(unidade);
  const fator = /^(kg|l)/i.test(unidade) ? 1000 : 1;
  return { base: valor * fator, isVolume };
};

/*
 * Títulos legíveis para as chaves que a loja não cadastrou como grade. A
 * tabela da ficha mostraria "tipo_de_pele" sem isto.
 */
const titulos: Record<string, string> = {
  codigo_original: 'Código de referência',
  composicao: 'Composição',
  dimensoes: 'Dimensões',
  flavors: 'Sabor',
  gravacao: 'Gravação',
  indicacao: 'Indicação',
  ocasiao: 'Ocasião',
  porcoes: 'Porções',
  posicao: 'Posição',
  potencia: 'Potência',
  principio_ativo: 'Princípio ativo',
  proteina_por_dose: 'Proteína por dose',
  restricao: 'Características',
  veiculo: 'Veículo',
  aplicacao: 'Aplicação',
  apresentacao: 'Apresentação',
  certificacao: 'Certificação',
  assinavel: 'Aceita assinatura',
  conexao: 'Conexão',
  tipo_de_pele: 'Tipo de pele',
};

export const tituloSpec = (chave: string, titulo?: string) => {
  if (titulos[chave]) return titulos[chave];
  const texto = (titulo || chave).replace(/_/g, ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

const buscarSpecs = async (ids: string[]) => {
  const porId = new Map<string, Specs>();
  try {
    const { data } = await api.get(
      `products?_id=${ids.join(',')}&fields=_id,specifications&limit=${ids.length}` as 'products',
    );
    data.result.forEach((item) => {
      porId.set(item._id, (item as ComSpecs).specifications || {});
    });
  } catch (err) {
    console.error('specs:', err);
  }
  return porId;
};

/* Servidor: completa os produtos de todas as prateleiras da página. */
export const anexarSpecs = async (produtos: ComSpecs[]) => {
  const faltando = produtos.filter(({ _id, specifications }) => _id && !specifications);
  if (!faltando.length) return;
  const ids = [...new Set(faltando.map(({ _id }) => _id as string))];
  const porId = await buscarSpecs(ids);
  faltando.forEach((produto) => {
    const specs = porId.get(produto._id as string);
    if (specs) produto.specifications = specs;
  });
};

const fila = new Set<string>();
const esperando = new Map<string, Array<(specs?: Specs) => void>>();
const despachar = useDebounceFn(async () => {
  const ids = [...fila];
  if (!ids.length) return;
  fila.clear();
  const porId = await buscarSpecs(ids);
  ids.forEach((id) => {
    const avisar = esperando.get(id) || [];
    esperando.delete(id);
    avisar.forEach((cb) => cb(porId.get(id)));
  });
}, 60);

/* Cliente: devolve as specs reativas e completa o que veio da busca sem elas. */
export const useSpecs = (produto: ComSpecs) => {
  onMounted(() => {
    const { _id: id } = produto;
    if (!id || produto.specifications) return;
    esperando.set(id, [...(esperando.get(id) || []), (specs) => {
      if (specs) produto.specifications = specs;
    }]);
    fila.add(id);
    despachar();
  });
  return computed(() => produto.specifications || null);
};
