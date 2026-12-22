/*
 * Produtos relacionados, sempre da mesma categoria.
 *
 * A busca por semelhança (`like`) compara texto: sozinha, devolve "Envelope
 * Kraft A4" para "Vestido Envelope". Presa à categoria do produto ela volta a
 * fazer sentido, e o que faltar é completado com o resto da categoria.
 */
import type { Products, SearchItem } from '@cloudcommerce/api/types';
import api from '@cloudcommerce/api';

export const buscarRelacionados = async (produto: Products, limite = 8) => {
  const categorias = (produto.categories || [])
    .map(({ name }) => name && `&categories.name=${encodeURIComponent(name)}`)
    .filter(Boolean).join('');
  if (!categorias) return null;
  const buscar = async (query: string) => {
    const { data } = await api.get(
      `search/v1?limit=${limite + 1}${categorias}${query}` as 'search/v1',
    );
    return data.result as SearchItem[];
  };
  const vistos = new Set<string>([produto._id]);
  const relacionados: SearchItem[] = [];
  const juntar = (itens: SearchItem[]) => itens.forEach((item) => {
    if (vistos.has(item._id) || relacionados.length >= limite) return;
    vistos.add(item._id);
    relacionados.push(item);
  });
  try {
    juntar(await buscar(`&like=${produto._id}`));
    if (relacionados.length < limite) juntar(await buscar('&sort=-sales'));
  } catch (err) {
    console.error('relacionados:', err);
  }
  /* Vazio esconde a prateleira. Melhor que cair na sugestão sem recorte. */
  return relacionados;
};
