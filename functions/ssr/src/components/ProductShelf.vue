<template>
  <section class="w-full overflow-x-hidden py-0.5">
    <div class="ui-section">
      <div
        v-if="title"
        class="mb-4 flex items-end justify-between gap-4"
      >
        <h2 class="text-xl font-bold text-base-900 ui-text-brand md:text-2xl">
          {{ title }}
        </h2>
        <ALink
          v-if="titleLink"
          :href="titleLink"
          class="shrink-0 text-sm font-semibold text-primary underline
          underline-offset-4"
          :aria-label="`Ver tudo em ${title}`"
        >
          Ver tudo
        </ALink>
      </div>
      <Component
        :is="isGrid ? 'ul' : 'Carousel'"
        class="group/shelf"
        :class="isGrid && 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'"
      >
        <li
          v-for="(product, i) in products" :key="`${i}-${product._id}`"
          class="shrink-0 basis-[46%] md:basis-1/3 lg:basis-1/4 xl:basis-1/5"
        >
          <ProductCard :product :list-name />
        </li>
        <template v-if="!isGrid" #controls>
          <DefineCarouselControl v-slot="{ isPrev }">
            <CarouselControl
              v-show="products.length > 2"
              class=":uno: !top-1/2 size-12 rounded-full bg-transparent text-3xl
              !leading-none text-primary ring-black/5 backdrop-blur-md transition-opacity
              group-hover/shelf:opacity-90 max-lg:hidden
              lg:bg-white/80 lg:text-2xl lg:opacity-0
              lg:shadow-sm lg:ring-1 lg:hover:bg-primary-200"
              :class="isPrev ? '!-left-4' : '!-right-4'"
              :is-prev="isPrev"
            />
          </DefineCarouselControl>
          <ReuseCarouselControl :is-prev="true" />
          <ReuseCarouselControl />
        </template>
      </Component>
      <slot name="append" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { createReusableTemplate } from '@vueuse/core';
import {
  type Props as UseProductShelfProps,
  useProductShelf,
} from '@@sf/composables/use-product-shelf';
import { useId } from '@@sf/sf-lib';
import ProductCard from '~/components/ProductCard.vue';

export type Props = UseProductShelfProps & {
  isGrid?: boolean;
}
const props = defineProps<Props>();
const [
  DefineCarouselControl,
  ReuseCarouselControl,
] = createReusableTemplate<{ isPrev?: boolean }>();
const {
  title,
  titleLink,
  fetching,
  products,
} = useProductShelf(props);
if (import.meta.env.SSR) {
  await fetching;
}
const listName = title.value || `Shelf ${useId()}`;
</script>
