<template>
  <article class="relative">
    <Fade slide="down">
      <section
        v-if="linkHits.length"
        class="bg-white p-4"
        :class="!isFetching && products.length ? 'lg:rounded-t' : 'lg:rounded'"
      >
        <nav>
          <Carousel :wrapper-key="term" class="px-6 [&>ul]:gap-3">
            <li
              v-for="({ title, href }, i) in linkHits"
              :key="i"
              class="shrink-0"
            >
              <ALink :href="href" class="ui-link">
                {{ title }}
              </ALink>
            </li>
          </Carousel>
        </nav>
      </section>
    </Fade>
    <Skeleton v-if="isFetching" class="absolute top-0 w-full px-5 pt-20" />
    <Fade :is-leave-to="false">
      <ProductShelf
        v-if="!isFetching && products.length"
        :products="products"
        class="!overflow-visible bg-white px-4 [&>*]:m-0 [&>*]:px-0
        lg:[&_[data-carousel-control=next]]:!-right-10
        lg:[&_[data-carousel-control=previous]]:!-left-10"
        :class="linkHits.length ? 'lg:rounded-b' : 'lg:rounded'"
      />
    </Fade>
    <Fade :is-leave-to="false">
      <section
        v-if="!isFetching
          && (searchHistory.length || productCount > products.length)"
        class="grid grid-cols-1 items-center gap-4
        bg-base-100/80 p-4 backdrop-blur-md
        md:grid-cols-2 md:rounded-b lg:mt-5 lg:grid-cols-3 lg:rounded"
      >
        <div class="flex items-center justify-end gap-4 md:order-2">
          <p
            v-if="productCount > 1"
            class="text-right text-sm lowercase text-base-900"
          >
            <strong>{{ productCount }}</strong> {{ $t.i19itemsFound }}
          </p>
          <ALink
            v-if="productCount > products.length"
            :href="urlBusca(term)"
            class="w-auto whitespace-nowrap text-center ui-btn ui-btn-primary"
          >
            {{ $t.i19seeAll }}
          </ALink>
        </div>
        <div class="lg:col-span-2">
          <nav>
            <Carousel :wrapper-key="term" class="px-6 [&>ul]:gap-2.5">
              <li
                v-for="(term, i) in searchHistory"
                :key="i"
                class="shrink-0"
              >
                <a
                  :href="urlBusca(term)"
                  class="text-sm font-normal text-base-700 ui-link"
                >
                  {{ term }}
                </a>
              </li>
              <template #previous>
                <i class="m-0 i-clock" :aria-label="$t.i19searchAgain"></i>
              </template>
            </Carousel>
          </nav>
        </div>
      </section>
    </Fade>
  </article>
</template>

<script setup lang="ts">
import type { EscopoBusca } from '~/lib/escopo-busca';
import {
  type Props as UseSearchModalProps,
  useSearchModal,
} from '@@sf/composables/use-search-modal';
import { SearchEngine } from '@@sf/state/search-engine';
import { urlBusca } from '~/lib/escopo-busca';
import ProductShelf from '~/components/ProductShelf.vue';

export type Props = UseSearchModalProps & { escopo?: EscopoBusca }
const props = defineProps<Props>();
const searchEngine = new SearchEngine({ debounce: 300 });
Object.assign(searchEngine.params, props.escopo);
const {
  searchHistory,
  isFetching,
  products,
  productCount,
  linkHits: todosLinks,
} = useSearchModal({
  /* Getter, e não valor: o composable observa `term` para refazer a busca. */
  get term() { return props.term; },
  searchEngine,
});
/* Sugestão de categoria segue o mesmo recorte da busca. */
const linkHits = computed(() => {
  const nomes = props.escopo?.['categories.name'];
  if (!nomes) return todosLinks.value;
  const { categories = [] } = globalThis.$storefront.data;
  const isDoRecorte = (slug?: string, nivel = 0): boolean => {
    const categoria = categories.find((item) => item.slug === slug);
    if (!categoria) return false;
    return nomes.includes(categoria.name)
      || (nivel < 3 && isDoRecorte(categoria.parent?.slug, nivel + 1));
  };
  return todosLinks.value.filter(({ href }) => isDoRecorte(href.slice(1)));
});
</script>
