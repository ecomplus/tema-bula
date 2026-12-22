<!--
  Card de produto — variante Bula (farmácia e saúde).

  ── O CARD QUE INVERTE NOME E SUBSTÂNCIA ─────────────────────────────────
  Três coisas só existem aqui:

  1. A TARJA, como faixa no topo do card. Não é um selo decorativo: é a mesma
     faixa que existe na caixa do remédio, e é o que diz se aquele item pode
     ser vendido direto ou depende de receita. Fica acima da foto porque é a
     primeira decisão, não um detalhe da ficha.

  2. O PRINCÍPIO ATIVO acima do nome comercial. É a inversão que define o tema.
     Quem chega com "Novalgina" escrita num papel precisa aprender que o que
     está comprando é dipirona 500 mg — e é lendo essa linha, repetida em toda
     tela, que ele aprende.

  3. O PREÇO POR COMPRIMIDO. Caixa de 10 por R$ 8,90 ou de 20 por R$ 12,90? A
     conta que o cliente faz de cabeça na farmácia sai pronta, calculada da
     apresentação cadastrada.

  ── ⚠️ A TARJA VEM DO CADASTRO, E DE LUGAR NENHUM MAIS ─────────────────
  Nos outros temas o dado errado é uma spec: mostrar "Drop 10 mm" num tênis de
  6 mm é feio. Aqui o dado é CLASSIFICAÇÃO LEGAL, e errar é outra categoria de
  problema.

  Por isso a faixa lê `specifications.tarja` e não tem valor padrão. Produto sem
  tarja cadastrada mostra a classe dele (produto para saúde, suplemento), nunca
  "venda livre" por omissão. Em produção o campo é alimentado pelo cadastro do
  distribuidor.

  Botão dentro de `<a>` navega ao clicar — por isso a linha de ações fica FORA
  do `ALink` e a moldura passou para a div que envolve os dois. Mesma armadilha
  que já custou tempo na Bitola, na Circuito, na Pauta e na Cadência.
-->
<template>
  <article
    ref="card"
    :data-sku="product.sku"
    class="group relative mx-auto h-full max-w-[320px] py-2"
  >
    <div
      class="flex h-full flex-col overflow-hidden rounded border-2
      border-base-200 bg-white transition hover:border-primary"
    >
      <!-- A faixa legal, antes de qualquer outra coisa. -->
      <span
        class="ui-tarja"
        :class="tarja.classe"
      >{{ tarja.rotulo || '&nbsp;' }}</span>

      <ALink :href="link" class="flex grow flex-col p-3 no-underline">
        <div class="relative overflow-hidden rounded bg-base-50">
          <AImg
            v-if="images?.length"
            :picture="images[0]"
            :alt="title"
            class="block aspect-square w-full object-contain transition-transform
            duration-500 md:group-hover:scale-105"
          />
          <div v-else class="aspect-square w-full bg-base-100" />
          <span
            v-if="discountPercentage"
            class=":uno: absolute left-0 top-0 z-20 bg-secondary px-2 py-0.5
            text-xs font-bold text-white"
          >
            -{{ discountPercentage }}%
          </span>
        </div>

        <!-- Substância e dosagem primeiro; nome comercial depois. -->
        <span class="mt-3 ui-ativo">{{ substancia || apresentacao || '&nbsp;' }}</span>
        <component
          :is="headingTag"
          class="mt-0.5 line-clamp-2 text-base font-semibold leading-snug"
          :class="isActive ? 'text-base-900' : 'text-base-500'"
        >
          {{ title }}
        </component>

        <div class="mt-auto pt-3">
          <div v-if="isActive" class="[&_*]:font-bold [&_.text-xl]:text-xl">
            <Prices :product="product" />
          </div>
          <span v-else class="bg-warning-100 text-warning-800 ui-badge">
            {{ !isInStock ? $t.i19outOfStock : $t.i19inactive }}
          </span>

          <!--
            Preço por unidade é o que compara caixa de 10 com caixa de 20, e é
            conta: preço dividido pelo que vem na apresentação.
          -->
          <p v-if="isActive && precoPorUnidade" class="mt-2">
            <span class="ui-economia">{{ precoPorUnidade }}</span>
          </p>
        </div>
      </ALink>

      <div v-if="isActive" class="px-3 pb-3">
        <!--
          Item com tarja não vai para o carrinho pela vitrine. Não é limitação
          de layout: é o fluxo do nicho — precisa de receita conferida por
          farmacêutico, e um botão de compra direta aqui prometeria uma coisa
          que o checkout não pode cumprir.
        -->
        <ALink
          v-if="tarja.exigeReceita"
          :href="link"
          class=":uno: block w-full text-center ui-btn-sm ui-btn-secondary"
        >
          <i class="mr-1 size-4 align-[-0.2em] i-ph-prescription"></i>
          Precisa de receita
        </ALink>
        <div v-else-if="isFailedToCart" class="text-sm text-warning-800">
          {{ $t.i19someItemIsUnavailable }}
        </div>
        <ALink
          v-else-if="hasVariations"
          :href="link"
          class=":uno: block w-full text-center ui-btn-sm ui-btn-primary"
        >
          Ver apresentações
        </ALink>
        <button
          v-else
          class=":uno: w-full ui-btn-sm ui-btn-primary"
          :aria-label="`${$t.i19addToCart}: ${title}`"
          @click.stop.prevent="loadToCart(1)"
        >
          Adicionar
        </button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { formatMoney, price as getPrice } from '@ecomplus/utils';
import {
  type Props as UseProductCardProps,
  useProductCard,
} from '@@sf/composables/use-product-card';
import { numeroSpec, textoSpec, useSpecs } from '~/lib/specs';
import Prices from '~/components/Prices.vue';

export type Props = UseProductCardProps & {
  headingTag?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}
const props = withDefaults(defineProps<Props>(), {
  headingTag: 'h3',
});
const {
  product,
  title,
  link,
  images,
  isInStock,
  isActive,
  discountPercentage,
  hasVariations,
  loadToCart,
  isFailedToCart,
} = useProductCard(props as UseProductCardProps);
const card = ref<HTMLElement | null>(null);

type Tarja = { rotulo: string; classe: string; exigeReceita: boolean };

const specs = useSpecs(product);
const substancia = computed(() => {
  return [textoSpec(specs.value, 'principio_ativo'), textoSpec(specs.value, 'dosagem')]
    .filter(Boolean).join(' ');
});
const apresentacao = computed(() => textoSpec(specs.value, 'apresentacao'));
const tarja = computed<Tarja>(() => {
  const valor = textoSpec(specs.value, 'tarja');
  if (/vermelha/i.test(valor)) {
    return {
      rotulo: 'Venda sob prescrição médica',
      classe: 'ui-tarja-vermelha',
      exigeReceita: true,
    };
  }
  if (/preta/i.test(valor)) {
    return {
      rotulo: 'Venda com retenção de receita',
      classe: 'ui-tarja-preta',
      exigeReceita: true,
    };
  }
  return {
    rotulo: /livre/i.test(valor)
      ? 'Venda livre — sem receita' : textoSpec(specs.value, 'classe'),
    classe: 'ui-tarja-livre',
    exigeReceita: false,
  };
});
const precoPorUnidade = computed(() => {
  const [, unidade] = apresentacao.value.match(/^\d+ (comprimido|cápsula|tira|unidade)s/) || [];
  const quantidade = numeroSpec(specs.value, 'apresentacao');
  if (!unidade || quantidade < 2) return '';
  return `${formatMoney(getPrice(product) / quantidade)} por ${unidade}`;
});
</script>
