<template>
  <div class="flex gap-3">
    <ul
      v-if="pictures.length > 1"
      class="hidden max-h-[44rem] w-20 shrink-0 flex-col gap-2 overflow-y-auto p-0.5 md:flex"
    >
      <li v-for="(picture, i) in pictures" :key="`t-${i}`">
        <button
          type="button"
          class="block w-full overflow-hidden rounded border-2 transition-colors"
          :class="i === activeIndex
            ? 'border-base-900' : 'border-transparent hover:border-base-300'"
          :aria-label="`${$t.i19picture} ${i + 1}`"
          @click="activeIndex = i"
        >
          <AImg :picture="picture" class="aspect-square w-full object-cover" />
        </button>
      </li>
    </ul>
    <div class="relative -mx-4 min-w-0 grow sm:mx-0">
      <Carousel
        as="div"
        v-model:index="activeIndex"
        class="aspect-square w-full overflow-hidden bg-base-100 text-base-600
        sm:rounded [&>*]:h-full [&_i]:mx-2 [&_i]:text-2xl [&_i]:i-arrow-right"
        :class="isLoadingLightbox && 'opacity-80'"
        :id="psId"
      >
        <ALink
          v-for="(picture, i) in pictures"
          :key="`big-${i}`"
          :href="picture.zoom?.size && picture.zoom.url"
          :data-pswp-width="getImgSizes(picture.zoom || '').width"
          :data-pswp-height="getImgSizes(picture.zoom || '').height"
          target="_blank"
          rel="noreferrer"
          class="shrink-0 basis-full"
          :class="picture.zoom?.size && 'cursor-zoom-in'"
          @click.prevent="() => picture.zoom?.size && zoom(i)"
        >
          <AImg
            :picture="picture"
            preferred-size="big"
            class="size-full object-cover"
            :fetchpriority="i === 0 ? 'high' : 'low'"
            :loading="i === 0 ? 'eager' : 'lazy'"
          />
        </ALink>
      </Carousel>
      <i
        v-if="isLoadingLightbox"
        class="absolute left-1/2 top-1/2
        -ml-7 -mt-7 size-14 animate-spin bg-base-200 i-arrow-path"
        :aria-label="$t.i19loading"
      ></i>
      <ul
        v-if="pictures.length > 1"
        class="mt-2 flex justify-center gap-1.5 md:hidden"
      >
        <li v-for="i in pictures.length" :key="`d-${i}`">
          <button
            class="block h-1.5 w-3 rounded-full bg-base-700"
            :class="activeIndex !== i - 1 && 'opacity-40'"
            :aria-label="`${$t.i19picture} ${i}`"
            @click="activeIndex = i - 1"
          />
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Products } from '@cloudcommerce/api/types';
import { imgSizes as getImgSizes } from '@ecomplus/utils';
import { useId } from '@@sf/sf-lib';

export type Props = {
  pictures: Exclude<Products['pictures'], undefined>;
}
defineProps<Props>();
const activeIndex = ref(0);
const psId = ref('');
let lightbox: any;
const isLoadingLightbox = ref(false);
const zoom = (index: number) => {
  psId.value = `ps-${useId()}`;
  if (!lightbox && !isLoadingLightbox.value) {
    isLoadingLightbox.value = true;
    const styleId = 'photoswipe-style';
    Promise.all([
      // @ts-ignore
      import('photoswipe/lightbox'),
      import('photoswipe'),
      !document.getElementById(styleId) && import('photoswipe/style.css?inline'),
    ]).then(([
      { default: PhotoSwipeLightbox },
      { default: pswpModule },
      cssImport,
    ]) => {
      if (cssImport) {
        const { default: css } = cssImport;
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = css;
        document.head.appendChild(style);
      }
      lightbox = new PhotoSwipeLightbox({
        gallery: `#${psId.value} > div`,
        children: 'a',
        pswpModule,
        showAnimationDuration: 300,
        hideAnimationDuration: 300,
      });
      lightbox.init();
      lightbox.loadAndOpen(index);
      isLoadingLightbox.value = false;
    });
  }
};
</script>
