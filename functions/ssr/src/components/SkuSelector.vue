<template>
  <div>
    <div
      v-for="(options, gridId) in variationsGrids" :key="gridId"
      class="mt-3"
    >
      <span class="text-sm font-medium text-base-700">
        {{ tituloSpec(gridId, getGridTitle(gridId)) }}:
        <strong v-if="selectedOptions[gridId]" class="text-base-800">
          {{ selectedOptions[gridId] }}
        </strong>
      </span>
      <ul class="mt-2 flex flex-wrap gap-2">
        <li v-for="(optionText, i) in options" :key="`${gridId}-${i}`">
          <button
            type="button"
            class="rounded border transition-colors"
            :aria-pressed="selectedOptions[gridId] === optionText"
            :class="[
              selectedOptions[gridId] === optionText
                ? 'border-base-900 font-semibold ring-1 ring-base-900'
                : 'border-base-300 hover:border-base-900',
              gridId === 'colors'
                ? 'size-9 text-[0px]'
                : 'min-w-11 px-3 py-2.5 text-sm leading-none',
              activeVariationsGrids[gridId].includes(optionText)
                ? 'bg-white text-base-900'
                : 'bg-base-50 text-base-400 line-through'
            ]"
            :style="gridId === 'colors' && getColorOptionBg(optionText)"
            @click="selectOption({ optionText, gridId, gridIndex: i })"
          >
            {{ optionText }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  type Props as UseSkuSelector,
  useSkuSelector,
} from '@@sf/composables/use-sku-selector';
import { tituloSpec } from '~/lib/specs';

export type Props = UseSkuSelector
const props = defineProps<Props>();
const emit = defineEmits(['update:variationId']);
const {
  variationsGrids,
  activeVariationsGrids,
  selectOption,
  selectedOptions,
  variationId,
  getGridTitle,
  getColorOptionBg,
} = useSkuSelector(props);
watch(variationId, (_id) => {
  emit('update:variationId', _id);
});
</script>
