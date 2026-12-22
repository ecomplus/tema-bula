<template>
  <header
    ref="header"
    class="relative top-0 z-50 transition-colors"
    :class="[
      isSticky && !isSidenavOpen ? 'bg-white/80' : 'bg-white',
      isSticky ? 'py-2 shadow backdrop-blur-md md:py-3' : 'py-3 md:pt-4 lg:pb-0',
    ]"
  >
    <!--
      CABEÇALHO DE FARMÁCIA (referência: Pague Menos).

      A busca é a loja: quem entra digita o nome do remédio ou da substância.
      Por isso ela fica aberta e larga, inclusive no celular, onde ocupa a
      linha de baixo. "Enviar receita" sai do rodapé e vem para cá porque é a
      segunda ação mais comum, e a única que trava o pedido.
    -->
    <div class="mx-auto flex w-full
      max-w-[calc(100vw-1rem)] flex-wrap
      items-center
      gap-3 sm:max-w-[calc(100vw-3rem)] md:max-w-[calc(100vw-4rem)] lg:gap-x-8 xl:max-w-[min(84rem,calc(100vw-4rem))]">
      <div class="lg:hidden">
        <button
          class="my-1 px-2"
          popovertarget="headerSidenav"
          :aria-label="$t.i19toggleMenu"
          @click="isSidenavOpen = !isSidenavOpen"
        >
          <i
            class="text-3xl text-base-600"
            :class="isSidenavOpen ? 'i-close' : 'i-bars-3-bottom-left'"
          ></i>
        </button>
      </div>
      <slot name="logo" />
      <form
        action="/s"
        method="get"
        class="relative order-last flex w-full items-center lg:order-none
        lg:w-auto lg:flex-1"
      >
        <label for="HeaderSearch" class="sr-only">
          {{ $t.i19searchProducts }}
        </label>
        <input
          ref="searchInput"
          type="search"
          id="HeaderSearch"
          name="q"
          v-model.trim="searchTerm"
          class="w-full rounded-full border-2 border-base-200 bg-base-100
          py-2.5 pl-5 pr-14 text-base text-base-900 ring-0
          placeholder:text-base-600 focus:border-primary focus:bg-white"
          placeholder="Busque pelo remédio ou pela substância"
          @focus="isSearchOpen = true"
        />
        <button
          type="submit"
          :aria-label="$t.i19searchProducts"
          class="absolute right-1.5 grid size-9 place-items-center rounded-full
          bg-primary text-white transition hover:bg-primary-600"
        >
          <i class="size-5 i-magnifying-glass"></i>
        </button>
      </form>
      <div class="ml-auto flex items-center gap-4 text-base-800 lg:ml-0">
        <a
          href="/p/receita"
          class="hidden items-center gap-2 text-sm font-semibold leading-tight
          text-base-800 no-underline hover:text-primary lg:flex"
        >
          <i class="text-2xl text-primary i-ph-prescription"></i>
          Enviar receita
        </a>
        <Suspense>
          <AccountMenu v-if="!isMobile" class="hidden sm:block">
            <template #button="{ open }">
              <i
                class="size-7 i-user-circle hover:text-primary"
                :class="open ? 'text-primary' : null"
              ></i>
            </template>
          </AccountMenu>
        </Suspense>
        <a
          :href="$settings.cartUrl || '/app/'"
          :aria-label="$t.i19openCart"
          @click.prevent="isCartOpen = !isCartOpen"
          class="group relative"
          role="button"
        >
          <i class="size-7 i-shopping-bag group-hover:text-primary"></i>
          <span
            v-if="cartTotalItems"
            class="absolute -right-1.5 -top-1 ui-badge-pill-sm"
          >
            {{ cartTotalItems }}
          </span>
        </a>
      </div>
    </div>
    <div
      v-if="!isMobile && !isSticky"
      class="mt-4 hidden border-y border-base-200 bg-primary/5 lg:block"
    >
      <ShopHeaderMenu
        v-bind="{ inlineMenuTrees, atalhos }"
        class="mx-auto w-full max-w-[calc(100vw-1rem)]
      py-2.5 sm:max-w-[calc(100vw-3rem)]
      md:max-w-[calc(100vw-4rem)]
        xl:max-w-[min(84rem,calc(100vw-4rem))] [&_h3]:text-[0.9375rem] [&_h3]:font-semibold
        [&_ul]:justify-between"
      />
    </div>
    <Drawer
      v-if="!isScreenLg"
      v-model="isSidenavOpen"
      model-to="v-show"
      :has-close-button="false"
      position="absolute"
      id="headerSidenav"
      :popover="isMounted ? null : 'auto'"
      :class="isSticky ? 'mt-2 md:mt-3' : 'mt-3 sm:mt-4 md:mt-5'"
      :style="{
        top: isMounted ? null : sidenavPosTop,
        height: `calc(100vh - ${sidenavPosTop})`,
        maxHeight: `calc(100dvh - ${sidenavPosTop})`,
      }"
    >
      <ShopSidenav class="pt-6" v-bind="{ categoryTrees, atalhos }" />
    </Drawer>
    <Drawer
      v-model="isSearchOpen"
      :is-hidden="!quickSearchTerm"
      :has-close-button="false"
      :anchor-el="searchInput?.parentElement"
      position="absolute"
      placement="top"
      animation="scale"
      max-width="55rem"
      class="bg-transparent lg:mt-12"
      :class="isSticky ? 'mt-2 md:mt-3' : 'mt-3 sm:mt-4 md:mt-5'"
    >
      <Suspense>
        <SearchModal v-if="isSearchOpenOnce" :term="quickSearchTerm" :escopo="escopoBusca" />
        <template #fallback>
          <div class="container mx-auto">
            <Skeleton class="p-6" is-large is-bold />
          </div>
        </template>
      </Suspense>
    </Drawer>
    <Teleport v-if="isMounted" to="#teleported-overlap">
      <Drawer
        v-model="isCartOpen"
        placement="end"
        backdrop-target="#teleported-overlap"
        class="shadow"
      >
        <Suspense>
          <CartSidebar v-if="isCartOpenOnce" @close="isCartOpen = false" />
          <template #fallback>
            <div class="h-full bg-white">
              <Skeleton class="px-6 pt-16" is-bold />
            </div>
          </template>
        </Suspense>
      </Drawer>
    </Teleport>
  </header>
</template>

<script setup lang="ts">
import type { EscopoBusca } from '~/lib/escopo-busca';
import type { Atalho } from '~/components/ShopHeaderMenu.vue';
import {
  type Props as UseShopHeaderProps,
  useShopHeader,
} from '@@sf/composables/use-shop-header';
import { isMobile, isScreenLg, requestIdleCallback } from '@@sf/sf-lib';
import Drawer from '@@sf/components/Drawer.vue';
import ShopSidenav from '~/components/ShopSidenav.vue';
import ShopHeaderMenu from '~/components/ShopHeaderMenu.vue';

export type Props = Omit<UseShopHeaderProps, 'header'> & {
  atalhos?: Atalho[];
  escopoBusca?: EscopoBusca;
}
const SearchModal = defineAsyncComponent(() => import('~/components/SearchModal.vue'));
const CartSidebar = defineAsyncComponent(() => import('~/components/CartSidebar.vue'));
const AccountMenu = defineAsyncComponent(async () => {
  if (!import.meta.env.SSR) {
    await new Promise((resolve) => { requestIdleCallback(resolve); });
  }
  return import('~/components/AccountMenu.vue');
});
const props = defineProps<Props>();
const header = ref<HTMLElement | null>(null);
const searchInput = ref<HTMLInputElement | null>(null);
const {
  isSticky,
  positionY,
  categoryTrees,
  inlineMenuTrees,
  isSearchOpen,
  isSearchOpenOnce,
  searchTerm,
  quickSearchTerm,
  isCartOpen,
  isCartOpenOnce,
  cartTotalItems,
  handleOnMounted,
} = useShopHeader({ ...props, header, searchInput });
const isSidenavOpen = ref(false);
const sidenavPosTop = computed(() => `calc(${(positionY.value || 94)}px - .75rem)`);
const isMounted = ref(false);
onMounted(() => {
  isMounted.value = true;
  handleOnMounted();
});
</script>
