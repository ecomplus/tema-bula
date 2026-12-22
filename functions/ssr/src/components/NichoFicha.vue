<!--
  Ficha de farmácia: tarja, substância, dosagem — nesta ordem, antes do preço.

  A faixa reproduz a leitura da embalagem. Item com tarja diz o que acontece
  DEPOIS da compra (o envio da receita), que é onde o cliente abandona.
-->
<template>
  <div class="overflow-hidden rounded-md border border-base-200">
    <span
      v-if="tarja"
      class="!py-2 !text-xs ui-tarja"
      :class="tarja === 'vermelha' ? 'ui-tarja-vermelha' : 'ui-tarja-livre'"
    >
      {{ tarja === 'vermelha' ? 'Venda sob prescrição médica' : 'Venda livre — sem receita' }}
    </span>
    <div class="grid gap-3 bg-white p-4">
      <p v-if="substancia" class="text-sm text-base-600">
        Princípio ativo
        <span class="mt-0.5 !text-lg ui-ativo">{{ substancia }}</span>
      </p>
      <dl class="grid grid-cols-2 gap-3 text-sm">
        <div v-for="{ rotulo, texto } in linhas" :key="rotulo">
          <dt class="text-base-600">{{ rotulo }}</dt>
          <dd class="font-bold text-base-900">{{ texto }}</dd>
        </div>
      </dl>
      <a
        v-if="tarja === 'vermelha'"
        href="/p/receita"
        class="flex items-center gap-2 rounded-md bg-base-100 p-3 text-sm
        font-bold text-base-900"
      >
        <i class="shrink-0 text-xl text-primary i-ph-prescription"></i>
        Você envia a receita depois de fechar o pedido. Veja como
      </a>
      <a
        v-if="substancia && isGenerico"
        href="/p/generico"
        class="text-sm font-bold text-primary underline"
      >
        Genérico: mesma substância e mesma dosagem. Entenda
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Products } from '@cloudcommerce/api/types';
import { formatMoney, price as getPrice } from '@ecomplus/utils';
import { numeroSpec, textoSpec, valorSpec } from '~/lib/specs';

export type Props = { product: Products }
const props = defineProps<Props>();
const specs = computed(() => props.product.specifications);
const tarja = computed(() => valorSpec(textoSpec(specs.value, 'tarja')));
const substancia = computed(() => {
  return [textoSpec(specs.value, 'principio_ativo'), textoSpec(specs.value, 'dosagem')]
    .filter(Boolean).join(' ');
});
const classe = computed(() => textoSpec(specs.value, 'classe'));
const isGenerico = computed(() => /gen[eé]rico/i.test(classe.value));
const apresentacao = computed(() => textoSpec(specs.value, 'apresentacao'));
const precoPorUnidade = computed(() => {
  const [, unidade] = apresentacao.value.match(/^\d+ (comprimido|cápsula|tira|unidade)s/) || [];
  const quantidade = numeroSpec(specs.value, 'apresentacao');
  if (!unidade || quantidade < 2) return null;
  return { rotulo: `Por ${unidade}`, texto: formatMoney(getPrice(props.product) / quantidade) };
});
const linhas = computed(() => [
  { rotulo: 'Apresentação', texto: apresentacao.value },
  { rotulo: 'Classe', texto: classe.value },
  precoPorUnidade.value || { rotulo: '', texto: '' },
].filter(({ texto }) => texto));
</script>
