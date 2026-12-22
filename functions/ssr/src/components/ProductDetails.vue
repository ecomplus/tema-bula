<!--
  Página de produto.

  A ficha vem ANTES do preço: neste segmento ela decide se o produto
  serve, e preço de produto errado não interessa a ninguém.

  A barra fixa do celular existe porque a foto ocupa a primeira tela inteira:
  sem ela o botão de compra some assim que a pessoa rola para ler.
-->
<template>
  <section class="!mt-2 ui-section">
    <div
      class="grid grid-cols-1 items-start gap-x-8 gap-y-5 lg:grid-cols-12
      2xl:gap-x-14"
    >
      <div class="lg:col-span-7">
        <ImagesGallery v-if="product.pictures?.length" :pictures="product.pictures" />
      </div>
      <div class="min-w-0 lg:col-span-5">
        <h1 class="text-balance text-2xl leading-tight text-base-900 ui-text-brand lg:text-3xl">
          {{ title }}
        </h1>
        <NichoFicha :product class="my-5" />
        <div v-if="isActive" class="mt-4">
          <Prices :product :variation-id is-big is-literal />
          <div ref="escolha" class="scroll-mt-28">
            <SkuSelector
              v-if="product.variations?.length"
              :variations="product.variations"
              v-model:variation-id="variationId"
              class="my-5"
            />
            <Fade slide="down">
              <div v-if="hasSkuSelectionAlert" class="mb-4 inline-block ui-alert" role="alert">
                {{ $t.i19selectVariationMsg }}
              </div>
            </Fade>
          </div>
          <div ref="compra" class="mt-5 grid grid-cols-[auto_1fr] gap-2.5">
            <QuantitySelector
              v-model="quantity"
              :min="product.min_quantity"
              :max="product.quantity"
              class="rounded border border-base-300"
            />
            <CheckoutLink
              class="flex items-center justify-center text-center ui-btn-lg ui-btn-primary"
              :style="buyCtaColor
                ? `background: ${buyCtaColor}; border-color: ${buyCtaColor}`
                : null"
              to="checkout"
              :cart-item="itemCarrinho"
              @click="checkVariation"
            >
              {{ buyCtaLabel || $t.i19buy }}
            </CheckoutLink>
            <button
              type="button"
              class="col-span-2 border-base-400 bg-transparent
              text-base-900 ui-btn-lg hover:border-base-900"
              :class="isFailedToCart && 'opacity-60 cursor-not-allowed'"
              :disabled="isFailedToCart"
              @click.prevent="addToCart"
            >
              {{ $t.i19addToCart }}
            </button>
          </div>
          <p
            v-if="isFailedToCart"
            class="mx-auto text-balance px-2 pt-2 text-center text-sm text-warning-800"
          >
            {{ $t.i19loadToCartErrorMsg }}
          </p>
          <ul class="mt-5 grid gap-2.5 text-sm text-base-700">
            <li v-if="frete" class="flex items-center gap-2.5">
              <i class="shrink-0 text-xl i-ph-truck"></i>
              Frete grátis a partir de {{ frete }}
            </li>
            <li class="flex items-center gap-2.5">
              <i class="shrink-0 text-xl i-ph-arrows-clockwise"></i>
              <a href="/p/trocas" class="underline">Como funcionam as trocas</a>
            </li>
            <li class="flex items-center gap-2.5">
              <i class="shrink-0 text-xl i-ph-chat-circle"></i>
              <a href="/p/contato" class="underline">Tirar uma dúvida antes de comprar</a>
            </li>
          </ul>
          <div class="mt-5 border-t border-base-200 pt-5">
            <ShippingCalculator :shipped-items has-label />
          </div>
        </div>
        <p v-else class="mt-4 text-base-700">Produto indisponível no momento.</p>
      </div>
    </div>
    <slot name="description" />
    <div
      v-if="isActive"
      class="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between
      gap-4 border-t border-base-200 bg-white px-4 py-2.5
      shadow-[0_-4px_16px_rgb(0_0_0/0.08)] transition-transform lg:hidden"
      :class="temBarra ? null : 'translate-y-full invisible'"
    >
      <Prices
        :product
        :variation-id
        :has-price-options="false"
        :has-cashback="false"
        class="leading-tight"
      />
      <CheckoutLink
        class="shrink-0 ui-btn ui-btn-primary"
        to="checkout"
        :cart-item="itemCarrinho"
        @click="comprarPelaBarra"
      >
        {{ isSkuSelected ? (buyCtaLabel || $t.i19buy) : 'Escolher opção' }}
      </CheckoutLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useElementVisibility } from '@vueuse/core';
import {
  type Props as UseProductDetailsProps,
  useProductDetails,
} from '@@sf/composables/use-product-details';
import { getAbValue } from '@@sf/state/ab-experiment';
import CheckoutLink from '@@sf/components/CheckoutLink.vue';
import QuantitySelector from '@@sf/components/QuantitySelector.vue';
import { lerCondicoes } from '~/lib/condicoes';
import Prices from '~/components/Prices.vue';
import ImagesGallery from '~/components/ImagesGallery.vue';
import NichoFicha from '~/components/NichoFicha.vue';
import SkuSelector from '~/components/SkuSelector.vue';
import ShippingCalculator from '~/components/ShippingCalculator.vue';

export type Props = UseProductDetailsProps
const props = withDefaults(defineProps<Props>(), {
  canUseUrlParams: true,
});
const {
  product,
  variationId,
  title,
  isActive,
  quantity,
  isSkuSelected,
  hasSkuSelectionAlert,
  checkVariation,
  addToCart,
  isFailedToCart,
  shippedItems,
} = useProductDetails(props);
const buyCtaColor = getAbValue('buyCtaColor');
const buyCtaLabel = getAbValue('buyCtaLabel');
const { frete } = lerCondicoes();
const itemCarrinho = computed(() => ({
  product_id: product._id,
  quantity: quantity.value,
  variation_id: variationId.value || undefined,
}));

const escolha = ref<HTMLElement | null>(null);
const compra = ref<HTMLElement | null>(null);
const isCompraVisivel = useElementVisibility(compra);
const isMounted = ref(false);
const temBarra = computed(() => isMounted.value && !isCompraVisivel.value);
const comprarPelaBarra = (ev: Event) => {
  if (checkVariation(ev)) return;
  escolha.value?.scrollIntoView({ behavior: 'smooth' });
};
onMounted(() => {
  isMounted.value = true;
  /* Respiro no fim da página para a barra não cobrir o rodapé. */
  document.body.classList.add('pb-16', 'lg:pb-0');
});
</script>
