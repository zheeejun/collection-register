<script setup lang="ts">
import { computed } from 'vue'
import ChevronDownIcon from '../li-icon/ChevronDownIcon.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  modelValue?: string
}>(), {
  modelValue: '',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const model = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value),
})
</script>

<template>
  <label class="li-select relative block min-w-0">
    <select
      v-bind="$attrs"
      v-model="model"
      class="peer block min-h-10 w-full min-w-0 cursor-pointer text-sm appearance-none rounded-md border border-gray-400 bg-white ps-2 pe-8 py-2 hover:border-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 forced-colors:appearance-auto forced-colors:pe-1"
      :class="model === '' ? 'text-gray-500' : 'text-gray-600'"
    >
      <!-- Vue 會展開 template，讓呼叫端傳入的 option 或 optgroup 直接放在 select 內。 -->
      <template v-if="$slots.default">
        <slot></slot>
      </template>
    </select>
    <ChevronDownIcon class="pointer-events-none absolute end-2 top-1/2 size-4 -translate-y-1/2 fill-none text-gray-500 peer-disabled:opacity-50 forced-colors:hidden" />
  </label>
</template>
