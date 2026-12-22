/*
 * Troca os marcadores de condição comercial pelo que está em `settings.json`.
 *
 *   {frete}    → "R$ 199"   (frete grátis a partir de)
 *   {pix}      → "5%"       (desconto à vista)
 *   {parcelas} → "6x"       (máximo sem juros)
 *
 * Item que usa marcador sem valor configurado sai da lista: é melhor um
 * benefício a menos do que uma condição que a loja não pratica.
 */
import { formatMoney } from '@ecomplus/utils';

type Item = { title?: string, subtitle?: string };

export const lerCondicoes = () => {
  const { modules } = globalThis.$storefront.settings as Record<string, any>;
  const pagamento = modules?.list_payments || {};
  const {
    free_shipping_from_value: freteGratis,
  } = modules?.calculate_shipping || {};
  const { discount_option: desconto, installments_option: parcelas } = pagamento;
  return {
    frete: freteGratis ? formatMoney(freteGratis).replace(/,00$/, '') : '',
    pix: desconto?.value && desconto.type === 'percentage' ? `${desconto.value}%` : '',
    parcelas: parcelas?.max_number > 1 && !parcelas.monthly_interest
      ? `${parcelas.max_number}x`
      : '',
  };
};

export const preencherCondicoes = <T extends Item>(items: T[]) => {
  const condicoes = lerCondicoes();
  return items.flatMap((item) => {
    let faltou = false;
    const trocar = (texto?: string) => texto?.replace(/\{(frete|pix|parcelas)\}/g, (_, k) => {
      const valor = condicoes[k as keyof typeof condicoes];
      if (!valor) faltou = true;
      return valor;
    });
    const novo = { ...item, title: trocar(item.title), subtitle: trocar(item.subtitle) };
    return faltou ? [] : [novo];
  });
};
