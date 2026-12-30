<script setup lang="ts">
import { computed } from "vue";
import LiIcon from "../li-icon/li-icon.vue";

// 非 search 類型維持 input 為根元素，呼叫端會透過 ref 的 $el 操作它。
defineOptions({ inheritAttrs: false });

const inputClass =
  "min-h-10 w-full min-w-0 rounded-md border px-2 py-2 text-sm border-gray-400 hover:border-indigo-400 bg-white placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    type?: string;
    modelModifiers?: Record<string, boolean>;
  }>(),
  {
    modelValue: "",
    type: "text",
    modelModifiers: () => ({}),
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const model = computed({
  get: () => props.modelValue,
  set: (value: string) =>
    emit("update:modelValue", props.modelModifiers.trim ? value.trim() : value),
});
</script>

<template>
  <span v-if="type === 'search'" class="relative block w-full min-w-0">
    <LiIcon
      name="search"
      class="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 "
    />
    <input
      v-bind="$attrs"
      v-model="model"
      type="search"
      class="ps-9"
      :class="[inputClass, model === '' ? 'text-gray-500' : 'text-gray-600']"
    />
  </span>
  <input
    v-else
    v-bind="$attrs"
    v-model="model"
    :type="type"
    :class="[inputClass, model === '' ? 'text-gray-500' : 'text-gray-600']"
  />
</template>
