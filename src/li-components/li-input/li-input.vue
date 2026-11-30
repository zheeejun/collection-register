<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  type?: string
  modelModifiers?: Record<string, boolean>
}>(), {
  modelValue: '',
  type: 'text',
  modelModifiers: () => ({}),
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

/** 支援 v-model.trim，其餘原生 input 屬性會由 Vue 自動傳到根元素。 */
const model = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', props.modelModifiers.trim ? value.trim() : value),
})
</script>

<template>
  <input v-model="model" :type="type" class="li-input" />
</template>

<style scoped>
@reference "../../styles/theme.css";

@layer components {
  .li-input {
    @apply h-11 w-full min-w-0 rounded-md border border-[color:light-dark(#dfe1eb,#2a3937)] bg-[light-dark(#fff,#0f1918)] px-3 py-0;
    @apply font-body text-base/[normal] font-normal text-[color:light-dark(#222640,#e7efed)];
  }

  .li-input::placeholder {
    @apply text-[color:light-dark(#9698a9,#98a9a5)] opacity-70;
  }

  .li-input:hover {
    @apply border-[color:light-dark(#aebab5,#3e504d)];
  }

  .li-input:focus {
    @apply border-[color:light-dark(#5145a3,#818cf8)] outline-2 outline-solid outline-offset-0 outline-[color:light-dark(#5145a3,#818cf8)];
  }

  .li-input:disabled {
    @apply cursor-not-allowed opacity-50;
  }
}
</style>
